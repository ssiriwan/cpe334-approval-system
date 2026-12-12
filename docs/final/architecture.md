# Architecture — Corporate Expense & Purchase Approval System

Interactive diagram: [`architecture.html`](./architecture.html) (single file, no build step — open in a browser; pick a flow tab and step through it with `→`/`Space`, press `F` for presentation fullscreen). Built with the [architecture-diagram skill](https://github.com/konraddzbik/architecture-diagram-skill) template v1.7.0 from the codebase at commit `95be51a`; `spec.js lint` passes clean (exit 0). A screenshot of the Request Lifecycle flow is embedded in the video intro slides (`architecture-diagram.png`).

## Components (GCP project `cpe-se-course-2026`, region `asia-southeast1`)

| Node | Role | What it is | Evidence |
| :--- | :--- | :--- | :--- |
| User Browser | user | Requester / Reviewer / Admin views (React SPA served by the API container) | `client/src/App.tsx` |
| Cloud Run · `sd3cdaba1` | orch | Single Docker image: Express API + built React client; Prisma ORM; httpOnly JWT cookie (8h), bcrypt cost 12 | `Dockerfile`; `.github/workflows/deploy.yml` |
| Cloud SQL · PostgreSQL 17 | vector | `sd3cdaba1-pg` (db-f1-micro); tables `User`, `ApprovalRequest`, `ApprovalHistory`, `Attachment`; local mode: Docker PostgreSQL on `:5434` | `prisma/schema.prisma` |
| Secret Manager | ext | `sd3cdaba1-database-url`, `sd3cdaba1-admin-password`, `sd3cdaba1-demo-password` — mounted by name, values never printed | `deploy/release.sh:71-79` |
| Artifact Registry | vector | Repo `sd3cdaba1`; images tagged by commit SHA, deployed by immutable digest | `deploy/release.sh` |
| GitHub Actions | ext | CI quality gate + deploy via Workload Identity Federation as `sd3cdaba1-deployer@…` (keyless) | `.github/workflows/deploy.yml` |
| Migrate Job | seed | Cloud Run Job `sd3cdaba1-migrate`: `prisma migrate deploy` (+ opt-in demo seed) **before** traffic switch; a failed job blocks the deploy | `deploy/release.sh:66-82` |

Modes: **Local Docker** (compose/PostgreSQL `:5434`) vs **Cloud Run prod** (labels/ports swap in place).

## Flows

- **Request Lifecycle** (6 steps): login → validate+route (BR-04/BR-05/CR-04) → persist request + `SUBMITTED` history in one transaction (BR-06) → reviewer decision with fixed guard order (BR-01 → assignment → state BR-02 → payload BR-07) → atomic state+history append → durable read-back with server-side summary (FR-09; proven across redeploy in UAT103-14).
- **Deploy Pipeline** (6 steps): CI gate (migrate+seed+98 tests+build+Docker smoke) → push image by SHA → execute migrate job via WIF → load Secret Manager values → `prisma migrate deploy` (4 additive migrations) → deploy Cloud Run by digest + `/api/health` smoke checks the deployed commit.

## Evidence

Grounded at commit `95be51a` (`SOURCE.commit` in the HTML; every node/step cites `file:lines` in the side panel). Deployed facts (revision `sd3cdaba1-00021-f4n` serving the `2cf8869` image digest, tag `v1.0.0-final`) are recorded in `docs/final/part-d-qa-dod-report.md` §6.

## Assumptions

None marked assumed — every node and step above traces to a file in this repo. Attachment bytes are stored on the container filesystem by design decision (known limitation TD-01 in `docs/final/part-d-qa-dod-report.md` §4); the diagram shows metadata flow only.

## Flows (static)

### Request Lifecycle (Cloud Run)

One approval request from submission to terminal state ΓÇö every guard runs server-side.

```mermaid
sequenceDiagram
  participant n_browser as User Browser
  participant n_cloudrun as Cloud Run ┬╖ sd3cdaba1
  participant n_cloudsql as Cloud SQL ┬╖ PostgreSQL 17
  autonumber 1
  n_browser->>n_cloudrun: Log in ΓÇö JWT cookie issued ΓÇö POST /api/auth/login
  n_cloudrun->>n_cloudrun: Validate + route (BR-04, BR-05, CR-04) ΓÇö POST /api/requests
  n_cloudrun->>n_cloudsql: Persist request + SUBMITTED history ΓÇö Prisma $transaction ┬╖ SQL
  n_browser->>n_cloudrun: Reviewer decision ΓÇö guards in order ΓÇö POST /api/requests/:id/review
  n_cloudrun->>n_cloudsql: State change + history append ΓÇö updateMany + history.create (tx)
  n_browser->>n_cloudrun: Requester reads back durable state ΓÇö GET /api/requests/my + /reports/summary
```

### Deploy Pipeline (Cloud Run)

Push to main ΓåÆ CI ΓåÆ image ΓåÆ migrate job ΓåÆ Cloud Run by digest. Keyless auth via Workload Identity Federation.

```mermaid
sequenceDiagram
  participant n_gha as GitHub Actions
  participant n_registry as Artifact Registry
  participant n_migrate as Migrate Job
  participant n_secrets as Secret Manager
  participant n_cloudsql as Cloud SQL ┬╖ PostgreSQL 17
  participant n_cloudrun as Cloud Run ┬╖ sd3cdaba1
  autonumber 1
  n_gha->>n_gha: CI quality gate ΓÇö prisma migrate deploy ┬╖ npm test ┬╖ build
  n_gha->>n_registry: Push image tagged by commit SHA ΓÇö docker push ┬╖ digest-pinned
  n_gha->>n_migrate: Execute migrate job (WIF, no key file) ΓÇö gcloud run jobs execute --wait
  n_migrate->>n_secrets: Load secrets from Secret Manager ΓÇö --set-secrets (mounted, never printed)
  n_migrate->>n_cloudsql: Apply migrations ΓÇö prisma migrate deploy
  n_gha->>n_cloudrun: Deploy by digest + smoke test ΓÇö services update ┬╖ traffic ΓåÆ latest
```
