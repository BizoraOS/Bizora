#!/usr/bin/env bash
# One-time Google Cloud setup for one StellarOS environment (staging or production).
# Explained in docs/architecture/google-cloud.md.
#
#   PROJECT_ID=stellaros-staging scripts/gcp-setup.sh            # run, asking before risky steps
#   PROJECT_ID=stellaros-staging scripts/gcp-setup.sh --dry-run  # only print the commands
#
# Every command is printed before it runs. Steps that change IAM policy or create
# resources that can never be deleted (KMS key rings and keys) ask for confirmation.
# Re-running is safe: existing resources are skipped.
#
# Optional overrides (defaults in brackets):
#   REGION [us-central1]              Artifact Registry and KMS location
#   KMS_KEY_RING [stellaros]          must match KMS_KEY_RING in services/api/.env
#   KMS_KEY [stellar-signing]         must match KMS_KEYS in services/api/src/modules/gcp/kms.service.ts
#   KMS_PROTECTION_LEVEL [software]   or "hsm"
#   SA_NAME [stellaros-api]           API runtime service account
#   AR_REPO [stellaros]               Docker repository for the web and api images
#   BUCKET [$PROJECT_ID.firebasestorage.app]  Firebase Storage bucket (FIREBASE_STORAGE_BUCKET)
#   DEV_MEMBER                        e.g. user:you@example.com; may impersonate the service
#                                     account locally (needed to sign Storage URLs with ADC)
set -euo pipefail

DRY_RUN=false
case "${1:-}" in
  --dry-run) DRY_RUN=true ;;
  "") ;;
  *) echo "Usage: PROJECT_ID=<project> $0 [--dry-run]" >&2; exit 2 ;;
esac

: "${PROJECT_ID:?Set PROJECT_ID, e.g. PROJECT_ID=stellaros-staging}"
REGION="${REGION:-us-central1}"
KMS_KEY_RING="${KMS_KEY_RING:-stellaros}"
KMS_KEY="${KMS_KEY:-stellar-signing}"
KMS_PROTECTION_LEVEL="${KMS_PROTECTION_LEVEL:-software}"
SA_NAME="${SA_NAME:-stellaros-api}"
AR_REPO="${AR_REPO:-stellaros}"
BUCKET="${BUCKET:-$PROJECT_ID.firebasestorage.app}"
DEV_MEMBER="${DEV_MEMBER:-}"

SA_EMAIL="$SA_NAME@$PROJECT_ID.iam.gserviceaccount.com"
SA_MEMBER="serviceAccount:$SA_EMAIL"

show() {
  printf '\n+'
  printf ' %q' "$@"
  printf '\n'
}

# Prints, then runs.
run() {
  show "$@"
  if [[ "$DRY_RUN" == false ]]; then "$@"; fi
}

# Prints, then runs only after an explicit "y".
confirm() {
  show "$@"
  if [[ "$DRY_RUN" == true ]]; then return 0; fi
  local answer
  read -r -p "  Run this command? [y/N] " answer
  if [[ "$answer" == [yY] ]]; then "$@"; else echo "  Skipped."; fi
}

# True when a describe command succeeds, i.e. the resource already exists.
exists() {
  "$@" --project="$PROJECT_ID" >/dev/null 2>&1
}

step() {
  printf '\n== %s\n' "$1"
}

command -v gcloud >/dev/null || { echo "gcloud is not installed: https://cloud.google.com/sdk/docs/install" >&2; exit 1; }

echo "Project: $PROJECT_ID  Region: $REGION  Service account: $SA_EMAIL"
[[ "$DRY_RUN" == true ]] && echo "Dry run: nothing will be changed."

step "1. Enable APIs"
run gcloud services enable \
  aiplatform.googleapis.com \
  secretmanager.googleapis.com \
  cloudkms.googleapis.com \
  storage.googleapis.com \
  iamcredentials.googleapis.com \
  logging.googleapis.com \
  clouderrorreporting.googleapis.com \
  cloudtrace.googleapis.com \
  artifactregistry.googleapis.com \
  run.googleapis.com \
  --project="$PROJECT_ID"

step "2. API runtime service account"
if exists gcloud iam service-accounts describe "$SA_EMAIL"; then
  echo "Exists: $SA_EMAIL"
else
  run gcloud iam service-accounts create "$SA_NAME" \
    --display-name="StellarOS API (Cloud Run)" \
    --project="$PROJECT_ID"
fi

step "3. Project-level roles (changes the project IAM policy)"
for role in \
  roles/aiplatform.user \
  roles/secretmanager.secretAccessor \
  roles/datastore.user \
  roles/firebaseauth.admin; do
  confirm gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="$SA_MEMBER" --role="$role" --condition=None
done

step "4. Let the service account sign its own blobs (V4 signed Storage URLs)"
confirm gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" \
  --member="$SA_MEMBER" --role=roles/iam.serviceAccountTokenCreator \
  --project="$PROJECT_ID"

if [[ -n "$DEV_MEMBER" ]]; then
  echo "Lets $DEV_MEMBER impersonate the service account for local development."
  confirm gcloud iam service-accounts add-iam-policy-binding "$SA_EMAIL" \
    --member="$DEV_MEMBER" --role=roles/iam.serviceAccountTokenCreator \
    --project="$PROJECT_ID"
fi

step "5. Cloud KMS key ring and key (permanent: key rings and keys can never be deleted)"
if exists gcloud kms keyrings describe "$KMS_KEY_RING" --location="$REGION"; then
  echo "Exists: key ring $KMS_KEY_RING"
else
  confirm gcloud kms keyrings create "$KMS_KEY_RING" \
    --location="$REGION" --project="$PROJECT_ID"
fi

if exists gcloud kms keys describe "$KMS_KEY" --keyring="$KMS_KEY_RING" --location="$REGION"; then
  echo "Exists: key $KMS_KEY"
else
  next_rotation="$(date -u -d '+90 days' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null \
    || date -u -v+90d +%Y-%m-%dT%H:%M:%SZ)"
  confirm gcloud kms keys create "$KMS_KEY" \
    --keyring="$KMS_KEY_RING" --location="$REGION" \
    --purpose=encryption --protection-level="$KMS_PROTECTION_LEVEL" \
    --rotation-period=90d --next-rotation-time="$next_rotation" \
    --project="$PROJECT_ID"
fi

echo "Encrypt/decrypt is granted on this key only, not the whole project."
confirm gcloud kms keys add-iam-policy-binding "$KMS_KEY" \
  --keyring="$KMS_KEY_RING" --location="$REGION" \
  --member="$SA_MEMBER" --role=roles/cloudkms.cryptoKeyEncrypterDecrypter \
  --project="$PROJECT_ID"

step "6. Object access on the Firebase Storage bucket only"
if exists gcloud storage buckets describe "gs://$BUCKET"; then
  confirm gcloud storage buckets add-iam-policy-binding "gs://$BUCKET" \
    --member="$SA_MEMBER" --role=roles/storage.objectUser \
    --project="$PROJECT_ID"
else
  echo "Bucket gs://$BUCKET not found. Enable Firebase Storage (or set BUCKET) and re-run."
fi

step "7. Artifact Registry repository for container images"
if exists gcloud artifacts repositories describe "$AR_REPO" --location="$REGION"; then
  echo "Exists: $REGION-docker.pkg.dev/$PROJECT_ID/$AR_REPO"
else
  run gcloud artifacts repositories create "$AR_REPO" \
    --repository-format=docker --location="$REGION" \
    --description="StellarOS web and api images" \
    --project="$PROJECT_ID"
fi

cat <<EOF

Done. Next:
  - Deploy the api with --service-account=$SA_EMAIL
  - Set GCP_PROJECT_ID=$PROJECT_ID, KMS_LOCATION=$REGION, KMS_KEY_RING=$KMS_KEY_RING
  - Push images to $REGION-docker.pkg.dev/$PROJECT_ID/$AR_REPO
EOF
