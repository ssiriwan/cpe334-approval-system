# Final QA Report, Product DoD, Defect/Debt Register & Deployment Record (Part D)

> **CPE 334 Final Delivery — Part D (20 pts)** · **Issues:** #105, #103, #106  
> **Project:** Corporate Expense & Purchase Request Approval System · **Theme 5**  
> **Team:** Pluak Daeng (ปลวกแดง) — Siriwan Yindeephot (`67070501075`, Oum) & Thanaboon Tikaew (`67070501021`, T)  
> **Assessed Final Release:** `v1.0.0-final` · Commit `2cf88693fbdcefdd12f490175f42873d41af4d70`  
> **Live Cloud Run Service:** `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` · Pinned live revision `sd3cdaba1-00021-f4n` (assessed UAT rev `sd3cdaba1-00018-nm2`, identical digest)

---

## 1. Final Build, Automated Regression & CI Output (`v1.0.0-final`)

All automated unit, API integration, UI component, build, Docker, and smoke-test checks were executed against the exact submitted commit **`2cf88693fbdcefdd12f490175f42873d41af4d70`** (`v1.0.0-final`) in GitHub Actions **`CI and Docker`** Run **`48754035145`** (`2026-12-11T09:26:04Z`, conclusion: **`success`**). Zero tests were disabled, weakened, failed, or skipped.

### 1.1 Commands Executed in CI (`CI quality gate`, Run `48754035145`)
```bash
npx prisma migrate deploy --schema prisma/schema.prisma
npm run prisma:seed
npm test
npm run build
docker build --build-arg GIT_COMMIT=2cf88693fbdcefdd12f490175f42873d41af4d70 -t approval-system:ci .
# Container smoke test against live PostgreSQL:
curl -fsS http://127.0.0.1:3000/api/health
```

### 1.2 Verbatim Test, Build & Container Smoke Output (Commit `2cf8869`)
```text
4 migrations found in prisma/migrations

 ✓ |@approval-system/server| tests/requests.test.ts (14 tests) 5784ms
 ✓ |@approval-system/server| tests/review.test.ts (11 tests) 6075ms
 ✓ |@approval-system/server| tests/attachments.test.ts (6 tests) 2219ms
 ✓ |@approval-system/server| tests/return-resubmit.test.ts (6 tests) 1695ms
 ✓ |@approval-system/server| tests/multistage.test.ts (6 tests) 9338ms
 ✓ |@approval-system/server| tests/admin.test.ts (9 tests) 6610ms
 ✓ |@approval-system/server| tests/history.test.ts (4 tests) 1680ms
 ✓ |@approval-system/server| tests/auth.test.ts (8 tests) 2144ms
 ✓ |@approval-system/server| tests/search-filter.test.ts (4 tests) 3372ms
 ✓ |@approval-system/server| tests/reporting.test.ts (3 tests) 3629ms
 ✓ |@approval-system/server| tests/health.test.ts (2 tests) 18ms
 ✓ |@approval-system/client| src/pages/Requests.test.tsx (5 tests) 654ms
 ✓ |@approval-system/client| src/pages/Reviews.test.tsx (5 tests) 537ms
 ✓ |@approval-system/client| src/pages/AdminPage.test.tsx (4 tests) 216ms
 ✓ |@approval-system/client| src/components/RoleNavigation.test.tsx (3 tests) 277ms
 ✓ |@approval-system/client| src/components/AttachmentSection.test.tsx (2 tests) 198ms
 ✓ |@approval-system/client| src/components/SummaryCard.test.tsx (4 tests) 134ms
 ✓ |@approval-system/client| src/pages/Filters.test.tsx (1 test) 260ms
 ✓ |@approval-system/client| src/App.test.tsx (1 test) 132ms

 Test Files  19 passed (19)
      Tests  98 passed (98)
   Duration  57.08s (transform 411ms, setup 469ms, collect 5.12s, tests 44.97s, environment 3.89s, prepare 903ms)

> @approval-system/client@0.1.0 build
✓ built in 2.78s
> @approval-system/server@0.1.0 build

# Docker container smoke check (/api/health):
{"status":"ok","commit":"2cf88693fbdcefdd12f490175f42873d41af4d70","timestamp":"2026-12-11T09:28:49.125Z"}
```

### 1.3 Playwright E2E & Measured NFR Summary
- **Playwright Cross-Sprint E2E (`#102`, `e2e/final-journeys.spec.ts`):** `npx playwright test e2e/final-journeys.spec.ts --reporter=list` -> **3 passed (25.9s)** (`E2E-04`, `E2E-05`, `E2E-06`), producing 10 UI screenshots (`EV-F-01`..`EV-F-10`) and 15 verbatim API transcripts (`docs/final/e2e-program-demonstrations.md`). *Note: `a206778...2cf8869` changed only `Dockerfile` (+7 lines for `/app/uploads`), zero app code changes.*
- **Measured NFRs (`#101`, `docs/final/nfr-measurements.md`):**
  - `NFR-01` Secret Scan: **247 tracked files scanned, 0 real secrets**.
  - `NFR-02` Performance (50 warm sequential requests / endpoint, target p95 < 300 ms): `/api/health` **1.85 ms**, `/api/requests/my` **8.47 ms**, `/api/requests/pending` **8.92 ms**, `/api/requests/reports/summary` **16.79 ms**, `/api/admin/users` **6.31 ms** (all **PASS**).
  - `NFR-03` Restart & Redeploy Persistence: local API restart readback `200` (`REQ-20261210-0001`) + live Cloud Run redeploy persistence `PASS` (`UAT103-14`).

---

## 2. Two Selected Verbatim Automated Test Excerpts

### Excerpt 1 — Domain / Cross-Feature Rule (`BR-01` Self-Approval & `F-07` Two-Stage Enforcement)
- **File:** `server/tests/multistage.test.ts` (lines 195–241)
- **Test ID:** `TEST-16.5` (covers `BR-01`, `BR-05`, `F-07 AC-15.5`)
- **CI Execution Result (`48754035145`, commit `2cf8869`):** `✓ F-07 multi-stage approval (TEST-16.1..16.6) > TEST-16.5: self-approval blocked at both stages; unrelated reviewer and requester denied 2403ms` (**PASS**)

```ts
  it('TEST-16.5: self-approval blocked at both stages; unrelated reviewer and requester denied', async () => {
    // Stage 1: a REVIEWER owning an ordinary request cannot decide it.
    const ownLow = await createRequest(await loginCookie(STAGE1_EMAIL), { amount: 1500 });
    expect(ownLow.status).toBe(201);
    const ownLowId = ownLow.body.data.request.id as string;
    createdRequestIds.push(ownLowId);
    const self1 = await request(app)
      .post(`/api/requests/${ownLowId}/review`)
      .set('Cookie', await loginCookie(STAGE1_EMAIL))
      .send({ decision: 'APPROVE' });
    expect(self1.status).toBe(403);
    expect(self1.body.error.code).toBe('SELF_APPROVAL_NOT_ALLOWED');

    // Stage 2: simulate the current assignee being the requester, then verify
    // BR-01 is still checked before assignment.
    const id = await createHighValueRequest();
    await request(app)
      .post(`/api/requests/${id}/review`)
      .set('Cookie', await loginCookie(STAGE1_EMAIL))
      .send({ decision: 'APPROVE', comment: 'Stage 1 approved' });
    await prisma.approvalRequest.update({
      where: { id },
      data: { requesterId: stage2Id },
    });
    const self2 = await request(app)
      .post(`/api/requests/${id}/review`)
      .set('Cookie', await loginCookie(STAGE2_EMAIL))
      .send({ decision: 'APPROVE' });
    expect(self2.status).toBe(403);
    expect(self2.body.error.code).toBe('SELF_APPROVAL_NOT_ALLOWED');
    await prisma.approvalRequest.update({ where: { id }, data: { requesterId: ownerId } });

    const unrelated = await createHighValueRequest();
    const wrong = await request(app)
      .post(`/api/requests/${unrelated}/review`)
      .set('Cookie', await loginCookie(STAGE2_EMAIL))
      .send({ decision: 'APPROVE' });
    expect(wrong.status).toBe(403);
    expect(wrong.body.error.code).toBe('ACCESS_DENIED');

    const requester = await request(app)
      .post(`/api/requests/${unrelated}/review`)
      .set('Cookie', await loginCookie(OWNER_EMAIL))
      .send({ decision: 'APPROVE' });
    expect(requester.status).toBe(403);
    expect(requester.body.error.code).toBe('FORBIDDEN');
  });
```

### Excerpt 2 — Backend Access Restriction (`F-10` Admin Route Guard & `BR-01` Separation of Duty)
- **File:** `server/tests/admin.test.ts` (lines 48–52, 97–106, 149–156)
- **Test IDs:** `TEST-19.1`, `TEST-19.6`, `TEST-19.9` (covers `F-10 AC-18.1`, `AC-18.6`, `BR-01`, `BR-05`)
- **CI Execution Result (`48754035145`, commit `2cf8869`):** `✓ |@approval-system/server| tests/admin.test.ts (9 tests) 6610ms` (including `TEST-19.1` 330ms, `TEST-19.6`, `TEST-19.9` — all **PASS**)

```ts
  it('TEST-19.1: non-admin is forbidden', async () => {
    const r = await request(app).get('/api/admin/users').set('Cookie', await cookie(OWNER));
    expect(r.status).toBe(403);
    expect(r.body.error.code).toBe('FORBIDDEN');
  });

  it('TEST-19.6: admin has no review power (BR-01 cannot be bypassed via admin)', async () => {
    // ADMIN is distinct from REVIEWER (single-valued role), so the review role
    // guard blocks it before any decision; an admin cannot approve its own or
    // anyone else's request.
    const id = await makeRequest();
    const review = await request(app).post(`/api/requests/${id}/review`)
      .set('Cookie', await cookie(ADMIN)).send({ decision: 'APPROVE' });
    expect(review.status).toBe(403);
    expect(review.body.error.code).toBe('FORBIDDEN');
  });

  it('TEST-19.9: GET /api/admin/requests lists only assignable requests for ADMIN', async () => {
    const id = await makeRequest();
    const asAdmin = await request(app).get('/api/admin/requests').set('Cookie', await cookie(ADMIN));
    expect(asAdmin.status).toBe(200);
    expect((asAdmin.body.data.requests as Array<{ id: string }>).map((x) => x.id)).toContain(id);
    const asUser = await request(app).get('/api/admin/requests').set('Cookie', await cookie(OWNER));
    expect(asUser.status).toBe(403);
  });
```

---

## 3. Independent UAT & Re-Test Summary (Issue `#103`)

Independent acceptance testing was performed by the **Pangtao Team (Chawin & Supichaya)** — an external student team with no code authorship on this repository — against the live Cloud Run deployment (`https://sd3cdaba1-4d7hbszvwq-as.a.run.app`). Full case-by-case tables, browser checks, clarifications, and 15 verbatim API transcripts are archived in `docs/final/uat-103-tester-pack.md`, `docs/final/uat-103-execution-log.md`, and `docs/final/evidence/uat103/`.

| Field | Recorded Fact |
| :--- | :--- |
| **Independent Testers** | Chawin & Supichaya (Pangtao Team) |
| **Execution Dates (ICT)** | **Round 1:** 2026-12-11 14:41–14:44 (`a206778`, `sd3cdaba1-00017-6v9`) · **Round 2 (Fix Re-Test + Redeploy Persistence):** 2026-12-11 19:59–20:03 (`2cf8869`, `sd3cdaba1-00018-nm2`) |
| **Scope & Reuse** | 14 acceptance cases (`UAT103-01`..`UAT103-14`) reusing Lab 6 core scenarios (`F-PB-01`/`02` regressions, isolation, persistence) plus Sprint 2–3 features (F-05..F-11) |
| **Round 1 Result** | 12/13 PASS (`UAT103-01`..`07`, `09`..`13`); 1 High defect found: **`D-UAT103-01` (`#127`)** — `UAT103-08` `POST /attachments` returned `500 INTERNAL_ERROR` on Cloud Run |
| **Hotfix & Round 2 Re-Test** | Product Team fixed `Dockerfile` in PR `#128` (`2cf8869`), redeployed (`sd3cdaba1-00018-nm2`, run `48785595087`, no DB reset). Pangtao re-tested **`UAT103-08` -> PASS** (upload `201`, download SHA-256 match, unrelated user `403`, anonymous `401`), **`UAT103-14` -> PASS** (`REQ-20261211-0003` + 4 history rows intact across redeploy, `/api/health` = `2cf8869`), and browser sub-steps `01/03/11/12` -> **PASS** |
| **Final UAT Score & Sign-Off** | **14 / 14 PASS** · Signed off by Chawin & Supichaya (2026-12-11): **Accepted with documented minor limitations** (`Accepted with defects` in pack §6 taxonomy; 0 open Critical/High defects) |

---

## 4. Defect Register, Known Limitations & Technical Debt (Single Authoritative Register)

> *Per Final Delivery §3.4 and §4.1, all defects, known limitations, and technical debt are stated once here and cross-referenced elsewhere. Technical debt describes genuine architectural/implementation compromises — never unfinished required features.*

### 4.1 Defect Register (All Sprints & Independent UAT)

| Defect ID / Issue | Source & Version Found | Severity | Affected Behavior & Root Cause | Fix Commit / PR | Re-Test Version & Status |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **`F-PB-01`** (`#39`) | Lab 6 Partner UAT (`v0.1.0-sprint1`, runtime `f371c23`) | **Major** | Valid 2-decimal amount `1234567.89` rejected — float `v*100` rounding (`123456788.99999999`) in client+server validation (case `UAT-PB-03`, AC-01/BR-04) | `854aa67`, merge `90e9fac` (PR `#51`, TDD RED `97a01a6`) | Partner re-test **PASS** on corrected release rev `sd3cdaba1-00010-lxj` (23 Nov 2026; acceptance Decision B signed after retest); regression preserved in suite (`requests.test.ts` F-PB-01) |
| **`F-PB-02`** (`#39`) | Lab 6 Partner UAT (`v0.1.0-sprint1`, runtime `f371c23`) | **Minor** | Oversized request body returned `500 INTERNAL_ERROR` instead of 4xx — `entity.too.large` unmapped in the error handler (case `UAT-PB-04`, AC-02/AC-04/NFR-04) | `854aa67`, merge `90e9fac` (PR `#51`, TDD RED `97a01a6`) | Partner re-test **PASS** on rev `sd3cdaba1-00010-lxj` (live smoke: 200k body → `400 VALIDATION_ERROR`); regression preserved (`requests.test.ts` F-PB-02) |
| **`D-UAT103-01`** (`#127`) | Final UAT Round 1 (`a206778`, rev `sd3cdaba1-00017-6v9`) | **High** | `POST /api/requests/:id/attachments` returned `500 INTERNAL_ERROR` on Cloud Run because the container ran as `USER node` without a writable `/app/uploads` directory | `9bdfbb0` / `2cf8869` (PR `#128`: `RUN mkdir -p /app/uploads && chown -R node:node /app/uploads`) | Re-tested **PASS** by Pangtao on `2cf8869` / `sd3cdaba1-00018-nm2` (2026-12-11 20:00 ICT, `EV-UAT103-08-retest-api.md`) |

**Unresolved Critical / High Blockers:** **None (0 open blockers).**

### 4.2 Accepted Minor Limitations & Technical Debt Register

| ID | Type | Description | User / Engineering Impact | Sensible Next Action |
| :---: | :--- | :--- | :--- | :--- |
| **TD-01** | Technical Debt / Known Limitation | **Container-local attachment storage (`UPLOAD_DIR`) on Cloud Run:** Uploaded receipt files live on the ephemeral container filesystem, whereas request metadata and history persist in Cloud SQL PostgreSQL. | New Cloud Run revision deploys wipe previously uploaded binary files (PostgreSQL records remain intact, verified in `UAT103-14`). | Migrate `attachment.service.ts` storage adapter to Google Cloud Storage (GCS) bucket with signed download URLs. |
| **TD-02** | Known Limitation | **No UI/API viewer for system-level `ADMIN_ROLE_CHANGED` audit rows:** Role changes write a valid `ApprovalHistory` row with `requestId = null` (verified by `TEST-19.3`), but no screen lists system-level audit events. | Admins verify role changes via the `/admin` users list rather than an audit log screen (accepted by UAT team per `UAT103-12` clarification 4). | Add `GET /api/admin/audit` (admin-only) and an audit table section on `AdminPage`. |
| **TD-03** | Design Constraint | **F-07 bounded at 2 stages; no `RETURN` from `PENDING_STAGE2`:** Stage-2 reviewers can `APPROVE` or `REJECT`, while `POST /return` at Stage 2 returns `400 INVALID_STATE_TRANSITION`. | Multi-stage workflows requiring > 2 tiers or Stage-2 revision loops require a schema/lifecycle change. | Generalize `stage` into a configurable approval-chain table if stakeholder policy expands beyond 2 tiers. |
| **TD-04** | Technical Debt | **Append-only attachments & declared-MIME check:** Attachments cannot be deleted; MIME allowlist (`PDF`, `PNG`, `JPEG`) validates the uploaded `Content-Type` header rather than sniffing binary magic bytes. | A spoofed `Content-Type` header on a non-image file passes MIME validation (mitigated by UUID filenames and `Content-Disposition` download). | Add magic-byte validation (e.g., `file-type`) before disk/GCS write and optional soft-delete with audit trail. |
| **TD-05** | Deferred Hardening | **Stateless JWT expiry & deferred security controls:** Logout clears the `httpOnly` cookie without server-side token revocation; CSRF token, API rate limiting, and audit export are documented deferred decisions (`docs/final/nfr-measurements.md`). | A stolen JWT remains valid until its 8-hour expiry; high-volume abuse is not rate-limited at the Express tier. | Add `express-rate-limit`, CSRF double-submit token middleware, and short-lived access + revocable refresh tokens. |

---

## 5. Product Definition of Done (DoD) Review

| DoD Criterion | Required Standard | Evidence & Verdict |
| :--- | :--- | :--- |
| **1. Required Behavior** | All baseline features `F-01`..`F-11` + approved CRs implemented and working end-to-end | **MET** — 11/11 features `Accepted (PASS)` (`docs/final/part-a-working-product.md` §1) |
| **2. Automated Tests** | Full build + regression suite green on final commit; meaningful assertions; 0 disabled/skipped | **MET** — CI Run `48754035145` on `2cf8869`: **19 files / 98 tests PASS**, `0 failed`, `0 skipped`; E2E **3/3 PASS** |
| **3. Review & Integration** | Contract-first, bounded branches, non-author reviews, staging integration, recorded main releases | **MET** — Verified across all 3 sprints (`docs/final/part-b-engineering-history.md`, PR `#16`, `#117`, `#125`, `#128`) |
| **4. Independent Acceptance** | Independent partner UAT executed on final deployment; defects fixed & re-tested | **MET** — Pangtao Team **14/14 PASS** (`D-UAT103-01` fixed in `#128`, re-tested PASS; `docs/final/uat-103-execution-log.md`) |
| **5. Deployment & Persistence** | Deployed from `main` via pipeline; `/api/health` matches tag; durable data survives redeploy | **MET** — Deploy Run `48785595087`, `sd3cdaba1-00021-f4n` (pinned; same digest as assessed `00018-nm2`), `/api/health` = `2cf8869`, `UAT103-14` PASS |
| **6. Engineering Documents** | Final SRS, Feature Inventory, System SDS, all contracts/AC/STS, Traceability Matrix match code | **MET** — Updated & verified in `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, `docs/traceability.md`, `docs/sprints/` |
| **7. Configuration & Secrets** | Reproducible Docker/env/migration/seed setup; synthetic data only; 0 real secrets in repo/PDF | **MET** — `secret_scan.py`: **340 files, 0 real secrets**; `.env.example` & `README.md` current; Cloud SQL + Secret Manager |

---

## 6. Final Release Deployment & Post-Deploy Persistence Record (Issue `#106`)

| Release Artifact | Verified Record |
| :--- | :--- |
| **Release PR -> `main`** | PR `#125` (`sprint-3-staging -> main`, author `@ssiriwan`, reviewer/merger `@thhanabun`, merge commit `a206778`, `2026-12-10T18:52:20Z`) |
| **Post-UAT Hotfix PR -> `main`** | PR `#128` (`fix/127-attachment-upload -> main`, author `@thhanabun`, reviewer/merger `@ssiriwan`, merge commit `2cf8869`, `2026-12-11T09:26:02Z`) |
| **Immutable Release Tag** | **`v1.0.0-final`** -> **`2cf88693fbdcefdd12f490175f42873d41af4d70`** |
| **Delivery Pipeline Run** | `.github/workflows/deploy.yml` Run **`48785595087`** (`2026-12-11T12:46:56Z` – `12:52:26Z`, **success**) |
| **Cloud Run Migration Job** | `sd3cdaba1-migrate` execution **`sd3cdaba1-migrate-8f8jr`** (`prisma migrate deploy` — 4 migrations already applied, no data reset) |
| **Deployed Image Digest** | `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/sd3cdaba1/sd3cdaba1@sha256:dfa82c776d1155065611d86a308d4ca22f65cb6e0e0f386938e4ccba94612deb` |
| **Public URL & Active Revision** | `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` · **`sd3cdaba1-00021-f4n`** pinned live (100% traffic; rollback-pin to the assessed `2cf8869` image — UAT round-2 revision was `sd3cdaba1-00018-nm2`, identical digest) |
| **Post-Deploy Health Check** | `GET /api/health` -> `commit: "2cf88693fbdcefdd12f490175f42873d41af4d70"` (verified both in deploy smoke step and by Pangtao at 19:59 ICT) |
| **Post-Deploy Persistence Proof** | `UAT103-14` (`EV-UAT103-14-api.md`): `REQ-20261211-0003` created before redeploy (`sd3cdaba1-00017-6v9`) retrieved intact after redeploy (`sd3cdaba1-00018-nm2`) with `status=APPROVED`, `stage=2`, `amount=8600.00`, and all 4 identical `ApprovalHistory` rows |
| **Availability & Freeze Statement** | Tag `v1.0.0-final` (`2cf8869`), the GitHub repository, and Cloud Run service `sd3cdaba1` remain live and accessible through the grading period. Subsequent commits on `main` are documentation-only and do not alter the deployed application image or tag `v1.0.0-final`. |

---

## 7. Concise Reproducible Setup & Deployment Summary

*(Mirrors `README.md` and `.env.example`; contains variable names and synthetic local examples only — zero real secrets.)*

- **Dependencies:** Node.js `>= 20.x`, npm `>= 10.x`, PostgreSQL `>= 17.x` (or Docker Engine + Docker Compose v2).
- **Required Environment Variables (`.env.example`):**
  - `DATABASE_URL` (PostgreSQL connection string; local default port `5434`)
  - `JWT_SECRET` (`>= 32` chars; unique per environment) and `JWT_EXPIRES_IN_SECONDS` (`28800`)
  - `PORT` (`3000`), `NODE_ENV` (`development` | `production`), `CLIENT_ORIGIN` (`http://localhost:5173`), `COOKIE_SECURE` (`false` local HTTP / `true` HTTPS), `GIT_COMMIT` (set by CI/CD)
  - `UPLOAD_DIR` (`uploads`), `MAX_ATTACHMENT_MB` (`5`)
  - Seed-only (optional): `SEED_DEMO_DATA` (`true` | `false`), `DEMO_USER_PASSWORD`, `ADMIN_PASSWORD` (provided via GCP Secret Manager in production; local dev fallback is synthetic only).
- **Local Setup, Migrations (4) & Seed (5 Synthetic Accounts):**
  ```bash
  git clone https://github.com/ssiriwan/cpe334-approval-system.git
  cd cpe334-approval-system && npm install && cp .env.example .env
  npm run prisma:generate
  npx prisma migrate deploy --schema prisma/schema.prisma   # applies 4 additive migrations
  npm run prisma:seed                                       # idempotent upsert of 5 synthetic accounts
  ```
- **Docker Full-Stack Run:**
  ```bash
  docker compose up --build                     # starts db -> migrate -> app on http://localhost:3000
  docker compose --profile seed run --rm seed   # optional one-off demo seed
  ```
- **Build & Test Verification:**
  ```bash
  npm test            # 19 test files / 98 tests (server PostgreSQL integration + client Vitest)
  npm run build       # builds client (Vite) + server (tsc)
  npm run e2e         # Playwright cross-sprint E2E journeys
  ```
- **Cloud Run Deployment Pipeline (`.github/workflows/deploy.yml`):** Builds multi-stage Docker image tagged with commit SHA -> pushes to Artifact Registry -> runs `sd3cdaba1-migrate` Cloud Run Job (`prisma migrate deploy`, optional `--demo` seed) -> deploys `sd3cdaba1` by immutable digest -> verifies public `/api/health` commit equals deployed SHA and `/` returns HTTP 200.
