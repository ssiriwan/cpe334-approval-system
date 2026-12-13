# CPE 334 — Workflow and Approval System

> **Final Integrated Product Release — `v1.0.0-final` (Sprints 1–3 Complete)**  
> **Course:** CPE 334 Introduction to Software Engineering in the Age of AI Agents (Semester 1/2026)  
> **Theme:** Theme 5 — Workflow and Approval System (Corporate Expense & Purchase Requests)  
> **Live Deployment:** `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` (`v1.0.0-final` · `2cf8869` · pinned live revision `sd3cdaba1-00021-f4n`, serving the assessed `2cf8869` digest; UAT round-2 revision was `sd3cdaba1-00018-nm2`)  
> **Authors (Team Pluak Daeng / ปลวกแดง):**
> - Siriwan Yindeephot / Oum (`67070501075`, `@ssiriwan`)
> - Thanaboon Tikaew / T (`67070501021`, `@thhanabun`)

---

## 1. Prerequisites

- **Node.js:** `>= 20.x`
- **npm:** `>= 10.x`
- **PostgreSQL:** `>= 17.x` (local instance or Docker container on host port `5434`)

---

## 2. Quickstart & Local Setup

### 2.1 Clone Repository
```bash
git clone https://github.com/ssiriwan/cpe334-approval-system.git
cd cpe334-approval-system
```

### 2.2 Install Dependencies
```bash
npm install
```

### 2.3 Environment Configuration
Copy the example environment file:
```bash
cp .env.example .env
```
Ensure `DATABASE_URL` points to your PostgreSQL instance (default port: `5434`):
```env
DATABASE_URL="postgresql://approval_user:approval_pass@localhost:5434/approval_db?schema=public"
JWT_SECRET="development_jwt_secret_change_in_production_min32chars"
PORT=3000
NODE_ENV="development"
CLIENT_ORIGIN="http://localhost:5173"
COOKIE_SECURE="false"

# Attachment storage (names only — no real secret or absolute path is committed)
UPLOAD_DIR="uploads"
MAX_ATTACHMENT_MB="5"
```

The complete list of variables and their defaults is in `.env.example`. Environment
values are read through `server/src/config.ts`; never commit a real secret.

### 2.4 Database Migration & Seed
Run Prisma migrations and populate seed accounts:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Four additive migrations are applied in order:
1. `20261110084745_init_schema` (Sprint 1 baseline tables & enums)
2. `20261127183708_sprint2_lifecycle_and_attachments` (CR-05: `RETURNED`, `PENDING_STAGE2`, `stage`, `Attachment`)
3. `20261210092816_admin_history_actions` (F-10: `ADMIN_ROLE_CHANGED`, `ADMIN_REASSIGNED`)
4. `20261210092916_nullable_history_request_for_admin_audit` (F-10: nullable `requestId` for system-level admin audit)

For released/production environments use `npx prisma migrate deploy --schema prisma/schema.prisma`, then verify with `npx prisma migrate status`. Details and the rollback note are in `docs/sprints/sprint-2/migration-note.md`.

### 2.5 Seed Accounts (Local Testing Only)
Local synthetic demo accounts default to `DEMO_USER_PASSWORD` (local dev fallback `Password123!`); `ADMIN` uses `ADMIN_PASSWORD ?? DEMO_USER_PASSWORD`. Production Cloud Run reads separate passwords from GCP Secret Manager (`sd3cdaba1-demo-password`, `sd3cdaba1-admin-password`).

| Email | Role | Purpose / Scope |
| :--- | :---: | :--- |
| `oum.requester@cpe334.local` | `REQUESTER` | Create, edit/resubmit, attach receipts, filter & view reports |
| `t.reviewer@cpe334.local` | `REVIEWER` | Review assigned requests (`EQUIPMENT`, `TRAVEL`) |
| `manager.hybrid@cpe334.local` | `REVIEWER` | Review requests (`SOFTWARE`, `SUPPLIES`); CR-04 escalation for > 5,000 THB / out-of-hours; test BR-01 |
| `finance.reviewer@cpe334.local` | `REVIEWER` | Distinct stage-2 reviewer for F-07 multi-stage approval |
| `admin@cpe334.local` | `ADMIN` | Manage user roles and reassign active requests (F-10; barred from approving/rejecting requests) |

---

## 3. Running the Application

### Development Mode (Concurrent)
Run both frontend and backend dev servers:
```bash
# Terminal 1: Backend API (Express on port 3000)
npm run dev:server

# Terminal 2: Frontend Client (Vite on port 5173)
npm run dev:client
```
Access the application at `http://localhost:5173`.  
Backend healthcheck is available at `http://localhost:3000/api/health`.

---

### 3.1 Sprint 2 / Sprint 3 endpoints

All endpoints use the standard `{ data }` / `{ error: { code, message, details? } }`
envelope and require the HTTP-only `token` cookie unless stated otherwise.
Role/ownership is always enforced by the backend, not only by the UI.

| Method | Path | Purpose |
| :---: | :--- | :--- |
| GET | `/api/requests/:id/history` | Read-only audit trail (F-05) |
| POST | `/api/requests/:id/return` | Reviewer returns a `PENDING` request with a 3–500 char reason (F-06) |
| POST | `/api/requests/:id/resubmit` | Owner edits and resubmits a `RETURNED` request (F-06) |
| POST | `/api/requests/:id/attachments` | Multipart upload, field `file`, PDF/PNG/JPEG ≤ 5 MB (F-08) |
| GET | `/api/requests/:id/attachments` | Attachment metadata — never exposes the disk path |
| GET | `/api/attachments/:id` | Authorized file download; rights re-checked at request time |
| GET | `/api/requests/my`, `/api/requests/pending` | Optional `status`, `category`, `from`, `to` filters plus `count` (F-09) |
| GET | `/api/requests/reports/summary`, `/api/requests/reports/review-summary` | Scoped count, status/category breakdowns, and exact 2-decimal `amountTotal` (F-09) |
| GET | `/api/admin/users`, `/api/admin/requests` | Admin user list (no `passwordHash`) and assignable active requests (`ADMIN` only, F-10) |
| PATCH | `/api/admin/users/:id/role`, `/api/admin/requests/:id/assignment` | Audited role updates and active-stage reviewer reassignment (`ADMIN` only, F-10) |

High-value requests (`amount > 5000.00` THB) use two approval stages: stage 1
approve moves to `PENDING_STAGE2`, stage 2 approve finalises to `APPROVED`.
A request that is already decided cannot be decided again; self-approval is
blocked with `403 SELF_APPROVAL_NOT_ALLOWED` at every stage.

---

## 4. Testing & Verification

Run automated test suites across all workspaces:
```bash
# Run unit & API integration tests
npm test

# Run client tests only
npm run test:client

# Run server tests only
npm run test:server

# Run Playwright E2E journeys
npm run e2e
```

> **Note:** Server API tests are integration tests against the real PostgreSQL
> database configured by `DATABASE_URL`. Make sure PostgreSQL is running and the
> migration/seed steps in section 2.4 have been applied before running them. The
> auth tests create and remove their own `@cpe334.local` test users. Attachment
> tests write synthetic files under `UPLOAD_DIR` (gitignored) and clean them up.

On `v1.0.0-final` (`2cf8869`, CI run `48754035145`) the expected result is **19 test files / 98 tests passed** (11 server integration files / 73 tests + 8 client UI/component files / 25 tests; 0 failed, 0 skipped), a clean `npm run build`, and **3/3 Playwright final journeys passed** (`e2e/final-journeys.spec.ts`). AC-to-test mapping is in `docs/traceability.md`.

### Build Verification
```bash
npm run build
```

---

## 5. Docker and CI/CD (Lab 5)

The application is packaged as one container that serves both the built React
client and the Express API. Every setting is read from the environment.

### 5.1 Run the full stack locally

```bash
cp .env.example .env
docker compose up --build

# Optional: create the three demo accounts
docker compose --profile seed run --rm seed
```

Open `http://localhost:3000`. The health endpoint is
`http://localhost:3000/api/health` and reports the running commit through the
`commit` field.

### 5.2 Image commands

```bash
npm run docker:build   # build approval-system:local
npm run docker:up      # build and start db + migrate + app
npm run docker:down    # stop the stack
npm run docker:seed    # run the one-off seed job
```

### 5.3 Database migrations inside Docker

The compose `migrate` service runs `prisma migrate deploy` as a one-off job that
must finish before the application container starts. The same image is used in
CI and in the Cloud Run migration job, so schema changes follow one path in every
environment.

### 5.4 Pipelines

| Workflow | Trigger | What it does |
| :--- | :--- | :--- |
| `.github/workflows/ci-docker.yml` | Pull request or push to `lab5-staging` / `sprint-1-staging` / `sprint-2-staging` / `sprint-3-staging` / `main` | Starts PostgreSQL, runs `prisma migrate deploy`, `npm test`, `npm run build`, builds the Docker image, and smoke-tests the running container. |
| `.github/workflows/deploy.yml` | Push to `main` or manual dispatch | Builds and pushes an image tagged with the commit SHA, runs migrations as a Cloud Run job, deploys the image by digest, and verifies `/api/health` reports the release commit. |

`CI quality gate` is the required status check configured for `main`.

See `docs/labs/lab-05/deployment.md` for the complete environment variable table,
GCP resources, release procedure, rollback, and evidence mapping.

---

## 6. Branching & Git Workflow Rules

1. **Base Branch:** Sprint 1 used `sprint-1-staging`; Sprint 2 used `sprint-2-staging`; Sprint 3 used `sprint-3-staging`; post-release hotfixes and final docs target `main` via reviewed PRs.
2. **Never commit directly** to `main` or any staging branch.
3. **Branch Naming:** `feature/<issue-no>-<slug>`, `fix/<issue-no>-<slug>`, `docs/<slug>`, or `chore/<issue-no>-<slug>`.
4. **Peer Review:** Every PR must be substantively reviewed and approved by the teammate. **Authors never self-approve or self-merge.**
5. **Release PR:** Once tests pass on staging, open a release PR to `main`, tag the release (`v0.1.0-sprint1`, `v0.2.0-sprint2`, **`v1.0.0-final`** at `2cf8869`). `deploy.yml` deploys automatically on push to `main` or manual dispatch.

---

## 7. Project Documentation & Artifacts

- **Authoritative Plan & Rules:** `AGENTS.md` / `MASTER_PLAN.md`
- **Final Delivery Package (Parts A–E):** `docs/final/` (`part-a-working-product.md`, `part-b-engineering-history.md`, `part-d-qa-dod-report.md`, `e2e-program-demonstrations.md`, `nfr-measurements.md`, `uat-103-execution-log.md`, `video-storyboard.md`)
- **Final Specifications & Traceability (Part C):** `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, `docs/traceability.md` (v2.1)
- **Sprint 1–3 Feature Contracts:** `docs/sprints/sprint-1/`, `docs/sprints/sprint-2/`, `docs/sprints/sprint-3/`
- **Deployment Guide & Migration Notes:** `docs/labs/lab-05/deployment.md`, `docs/sprints/sprint-2/migration-note.md`
