# scripts

One-off development and operations scripts, such as seeding a local Firestore
emulator or rotating test keys.

Scripts read secrets from the environment or Secret Manager and never hardcode
them. Scripts are not part of any deployed build.
