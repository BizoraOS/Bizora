# infra

Infrastructure and deployment configuration:

- Firestore security rules and composite indexes. Rules enforce `businessId`
  scoping.
- Cloud Run service definitions for `web` and `api`.
- Deployment config for Secret Manager, Cloud KMS, Cloud Storage and Cloud
  Logging.

Never commit secrets or credentials here. Reference Secret Manager entries by name.
