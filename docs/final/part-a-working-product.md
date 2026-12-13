# Final Working Product — Completion Table & Cross-Sprint Journeys (Part A)

> **CPE 334 Final Delivery — Part A (35 pts)** · **Issue:** #111  
> **Project:** Corporate Expense & Purchase Request Approval System · **Theme 5**  
> **Team:** Pluak Daeng (ปลวกแดง) — Siriwan Yindeephot (`67070501075`, Oum) & Thanaboon Tikaew (`67070501021`, T)  
> **Assessed Final Release:** `v1.0.0-final` · Commit `2cf88693fbdcefdd12f490175f42873d41af4d70`  
> **Deployed URL & Revision:** `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` · pinned live `sd3cdaba1-00021-f4n` (assessed UAT rev `sd3cdaba1-00018-nm2`, identical `2cf8869` digest)  
> **Integrated Verification:** CI `48754035145` (**19 test files / 98 tests PASS**, 0 failed, 0 skipped) · Playwright E2E (**3/3 PASS**) · Independent UAT by Pangtao Team (**14/14 PASS**, Accepted with documented minor limitations)

---

## 1. Complete Feature & Completion Table (`F-01`..`F-11`)

Every required baseline feature across Sprints 1–3 (including approved changes `CR-01`..`CR-05`, `F-07 v1.1`, and `F-10/F-11 v1.1`) is implemented, integrated on `main`, tested by automated regression suites, and verified by independent UAT on the deployed `v1.0.0-final` release. Zero required features remain planned, partial, or skipped.

| Feature ID | Feature Name | Sprint | Scope / Requirements | AC Coverage | Automated & Independent Verification IDs | Final Status & Version |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| **F-01** | Authentication & Session Management | S1 | FR-01, NFR-01, NFR-04 | `AC-AUTH-01`..`05` | `TEST-AUTH-01`..`05` (`auth.test.ts`), `E2E-04`/`06`, `UAT103-01` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-02** | Request Creation & Validation (+ CR-04 Dynamic Routing) | S1 / L7 | FR-02, BR-04, BR-05, NFR-04 | `AC-01`, `AC-02`, CR-04 | `TEST-01`, `TEST-02`, `TEST-01a`..`01f` (`requests.test.ts`), `E2E-01`/`04`/`05`, `UAT103-02`/`03` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-03** | My Requests & Data Isolation | S1 | FR-03, BR-03, NFR-03 | `AC-03`, `AC-04` | `TEST-03`, `TEST-04` (`requests.test.ts`), `Requests.test.tsx`, `E2E-04`/`06`, `UAT103-02`/`04` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-04** | Review Queue & Decision Workflow | S1 | FR-04, FR-06, BR-01, BR-02, BR-05, BR-06, BR-07 | `AC-05`..`12` | `TEST-05`..`13` (`review.test.ts`), `Reviews.test.tsx`, `E2E-02`/`03`/`05`/`06`, `UAT103-05`/`09`/`10`/`13` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-05** | Approval History & Audit View | S1 write / S2 view | FR-05, BR-06, NFR-03 | `AC-06`, `AC-11`, `AC-13.1`..`13.4` | `TEST-06`, `TEST-13`, `TEST-14.1`..`14.4` (`history.test.ts`), `E2E-04`, `UAT103-02`/`06`/`07`/`14` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-06** | Return for Revision & Resubmission | S2 | FR-07, BR-02, BR-04, BR-06 | `AC-14.1`..`14.6` | `TEST-15.1`..`15.6` (`return-resubmit.test.ts`), `E2E-04`, `UAT103-06` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-07** | Multi-Stage Approval Workflow (> 5,000 THB) | S2 | FR-08, BR-01, BR-02, BR-05, BR-06 | `AC-15.1`..`15.6` | `TEST-16.1`..`16.6` (`multistage.test.ts`), `E2E-04`, `UAT103-07` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-08** | Document & Receipt Attachments | S2 | FR-09, BR-03, NFR-01, NFR-04, NFR-06 | `AC-16.1`..`16.6` | `TEST-17.1`..`17.6` (`attachments.test.ts`), `AttachmentSection.test.tsx`, `E2E-04`, `UAT103-08` re-test | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`, fixed `#127`) |
| **F-09** | Search, Filter & Expense Reporting | S3 | FR-10, BR-03, BR-05, NFR-02 | `AC-17.1`..`17.8` | `TEST-18.1`..`18.8` (`search-filter.test.ts`, `reporting.test.ts`), `Filters.test.tsx`, `SummaryCard.test.tsx`, `E2E-04`, `UAT103-11` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-10** | Admin User, Role & Assignment Management | S3 | FR-11, BR-01, BR-05 | `AC-18.1`..`18.6` | `TEST-19.1`..`19.9` (`admin.test.ts`), `AdminPage.test.tsx`, `RoleNavigation.test.tsx`, `E2E-04`/`06`, `UAT103-07`/`12` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |
| **F-11** | System Hardening, Regression & Deployment | S3 | NFR-01..NFR-06, UI `#78` | `AC-19.1`..`19.6` | `TEST-20.1`..`20.6` (`docs/final/nfr-measurements.md`), `docs/final/ui-conventions-checklist.md`, CI `48754035145`, Deploy `48785595087`, `UAT103-14` | **Accepted (PASS)** · `v1.0.0-final` (`2cf8869`) |

> **Honest Disclosure:** No baseline requirement was dropped or left unfinished. Minor design/deployment limitations (container-local attachment storage across Cloud Run revisions, no UI viewer for system-level `ADMIN_ROLE_CHANGED` rows, two-stage ceiling without Stage-2 return, declared-MIME check, stateless JWT expiry) are documented once in `docs/final/part-d-qa-dod-report.md` §4 and accepted by the independent UAT team.

---

## 2. Cross-Sprint Major Journeys Matrix (`S1`–`S3`)

The primary integrated journey spans all three sprints in sequence, demonstrating transitions, calculations, and side effects across related tables (`User`, `ApprovalRequest`, `ApprovalHistory`, and `Attachment`). Detailed screenshots and verbatim JSON transcripts appear in `docs/final/e2e-program-demonstrations.md` and `docs/final/uat-103-execution-log.md`.

| Step | Journey Stage | Role / Actor | Features & ACs | Action Performed | Observed State Transition & Related Record Effects | Program Demo & UAT Evidence |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | Session & Auth | `REQUESTER` (`oum.requester`) | F-01 (`AC-AUTH-01`, `03`, `05`) | Log in via `/login` (`POST /api/auth/login`), verify `/api/auth/me`, reload page, and later log out | Sets `httpOnly`, `sameSite=lax` JWT cookie (`secure` in prod); `/api/auth/me` returns user without `passwordHash`; post-logout `/api/auth/me` and `/api/requests/my` return `401 UNAUTHORIZED` | `EV-UAT103-01-api`, `EV-UAT103-01-ui`, `API-E2E06-01` |
| **2** | High-Value Request Creation (CR-04) | `REQUESTER` (`oum.requester`) | F-02 (`AC-01`), CR-04 | Create `SOFTWARE` request for `8500.00` THB (`REQ-20261210-0008` in E2E; `REQ-20261211-0003` `8600.00` THB in UAT) | Persists `ApprovalRequest` (`status=PENDING`, `stage=1`, `assignedReviewerId=manager.hybrid` per CR-04 escalation > 5,000 THB) + appends `SUBMITTED` row in `ApprovalHistory` | `API-E2E04-01`, `EV-UAT103-02-api`, `EV-UAT103-07-api` |
| **3** | Return for Revision | `REVIEWER` (`manager.hybrid` / `t.reviewer`) | F-06 (`AC-14.1`), F-05 | Stage-1 assignee calls `POST /api/requests/:id/return` with mandatory comment (3–500 chars) | Updates `ApprovalRequest.status` `PENDING -> RETURNED`; leaves `stage=1`; appends `RETURNED` row with actor & comment to `ApprovalHistory`; removes from pending queue | `EV-F-01`, `EV-UAT103-06-api` |
| **4** | Owner Edit, Resubmit & Receipt Upload | `REQUESTER` (`oum.requester`) | F-06 (`AC-14.2`, `14.4`), F-08 (`AC-16.1`, `16.3`) | Edit description & amount (`8500 -> 8600.00` THB), submit `POST /resubmit`, then upload synthetic PNG receipt (`POST /attachments`) | Updates `ApprovalRequest` fields and restores `status=PENDING`; appends `RESUBMITTED` in `ApprovalHistory`; stores UUID file on disk & creates `Attachment` row (no server path exposed); re-appears in reviewer queue | `EV-F-02`, `API-E2E04-02`, `EV-UAT103-06-api`, `EV-UAT103-08-retest-api` |
| **5** | Stage-1 Approval -> Stage-2 Transition | `REVIEWER` (`manager.hybrid`) | F-07 (`AC-15.1`, `15.2`), F-04 | Approve high-value request (> 5,000 THB) at Stage 1 | Atomically updates `status=PENDING_STAGE2`, `stage=2`, and reassigns `assignedReviewerId` to distinct Stage-2 reviewer; appends `APPROVED (stage=1)` to `ApprovalHistory` | `EV-F-03`, `EV-UAT103-07-api` |
| **6** | Admin User Governance & Stage-2 Reassignment | `ADMIN` (`admin@cpe334.local`) | F-10 (`AC-18.2`..`18.4`), `#78` | View `/admin` users list (no `passwordHash`), toggle/revert user role (`PATCH /users/:id/role`), and reassign Stage-2 request to `finance.reviewer` (`PATCH /admin/requests/:id/assignment`) | Role change updates `User.role` & writes `ADMIN_ROLE_CHANGED` audit row; reassignment updates `assignedReviewerId` in `PENDING_STAGE2` & appends `ADMIN_REASSIGNED (stage=2)` to `ApprovalHistory` | `EV-F-04`, `API-E2E04-03`, `EV-UAT103-07-api`, `EV-UAT103-12-api` |
| **7** | Stage-2 Final Approval & Audit Verification | `REVIEWER` (`finance.reviewer`) | F-07 (`AC-15.3`), F-05 (`AC-13.1`, `13.2`) | Approve Stage-2 request in `/reviewer/pending`; inspect read-only timeline (`GET /history`) | Updates `status=APPROVED` (terminal), clears both reviewer queues; `ApprovalHistory` preserves complete append-only chain: `SUBMITTED -> RETURNED -> RESUBMITTED -> APPROVED (st1) -> ADMIN_REASSIGNED (st2) -> APPROVED (st2)` | `EV-F-05`, `API-E2E04-05`, `EV-UAT103-07-api` |
| **8** | Filtered List, Server Aggregation & Reload Persistence | `REQUESTER` (`oum.requester`) | F-03, F-09 (`AC-17.1`..`17.7`), NFR-03, `#78` | Filter `/requests/my?status=APPROVED&category=SOFTWARE`, reload browser, compare `SummaryCard` against `/api/requests/reports/summary`, download attachment bytes, verify 360 px mobile layout | Query params & filtered results persist across full reload; `SummaryCard` count & exact 2-decimal `Prisma.Decimal` `amountTotal` match filtered rows (`3` rows = `25700.00` THB in E2E; `14` rows = `17046630.69` THB in UAT); attachment download matches SHA-256 / PNG magic bytes; 0 horizontal overflow at 360 px | `EV-F-06`, `EV-F-10`, `API-E2E04-04`, `EV-UAT103-11-api`, `EV-UAT103-11-ui` |
| **9** | Durable Persistence Across Redeploy | Independent UAT (`Pangtao`) | NFR-03, NFR-06, `#106` | Replace live Cloud Run revision (`sd3cdaba1-00017-6v9 -> sd3cdaba1-00018-nm2`, commit `2cf8869`), re-query `/api/health`, `REQ-20261211-0003` detail, and history | `/api/health` matches `2cf88693fbdcefdd12f490175f42873d41af4d70`; `REQ-20261211-0003` retains `APPROVED`, stage 2, amount `8600.00`, and all 4 identical `ApprovalHistory` entries | `EV-UAT103-14-api`, Deploy run `48785595087` |

---

## 3. Negative, Boundary & Invalid State Transition Matrix

All business rules and boundary checks are enforced on the server (Zod validation + service-layer guards inside Prisma transactions) with structured `4xx` error payloads and zero stack traces (`NFR-04`).

| Case | Rule / AC | Input / Trigger Condition | Expected & Observed Backend Response | Related Record Effect | Automated Test & Demo Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Invalid request amount** | BR-04, F-02 (`AC-02`) | `amount = 0` (UI) or `-100` (API) | UI near-field error; API `400 VALIDATION_ERROR` (`amount`) | No `ApprovalRequest` created | `TEST-02`, `EV-F-07`, `API-E2E05-01`, `UAT103-03` |
| **Invalid title / description / category** | BR-04, F-02 (`AC-02`), F-06 (`AC-14.5`) | Title `"AB"` (< 3 chars), empty description `""`, category `"FOOD"` | `400 VALIDATION_ERROR` with field-level `details` | Request count unchanged; `RETURNED` request unaltered | `TEST-02`, `TEST-15.5`, `UAT103-03` |
| **Missing or short rejection/return comment** | BR-07, F-04 (`AC-12`), F-06 (`AC-14.1`) | `REJECT` or `RETURN` with `""`, omitted comment, or `"no"` (< 3 chars) | `400 VALIDATION_ERROR` (`comment`) | Request remains `PENDING`; no history added | `TEST-12`, `TEST-15.2`, `API-E2E05-02`, `UAT103-13` |
| **Invalid filter date range / bad enum** | F-09 (`AC-17.3`, `17.7`), NFR-04 | `from > to`, malformed date, or unknown category/status | `400 VALIDATION_ERROR` | Safe error message; no 500 | `TEST-18.3`, `TEST-18.7` |
| **Invalid attachment MIME / oversize** | F-08 (`AC-16.2`), NFR-04 | `text/plain` upload or file > 5 MB | `400 INVALID_ATTACHMENT_TYPE` / `400 VALIDATION_ERROR` (`ATTACHMENT_TOO_LARGE`) | No file stored; no `Attachment` DB row | `TEST-17.2`, `TEST-17.3`, `UAT103-08` |
| **Decision on already-decided request** | BR-02, F-04 (`AC-08`), F-07 (`AC-15.6`) | Second `APPROVE`/`REJECT` or `RETURN` on `APPROVED` / `REJECTED` request | `400 INVALID_STATE_TRANSITION` | Status and `ApprovalHistory` unchanged | `TEST-09`, `TEST-16.6`, `API-E2E05-03`, `UAT103-09` |
| **`RETURN` attempted at Stage 2** | BR-02, F-07 (`AC-15.6`) | Stage-2 reviewer calls `POST /return` on `PENDING_STAGE2` request | `400 INVALID_STATE_TRANSITION` | Remains `PENDING_STAGE2`; history append-only | `TEST-16.6` (`multistage.test.ts`) |
| **Admin reassignment stage mismatch or terminal state** | BR-05, F-10 (`AC-18.4`, `18.5`) | Reassign `PENDING` (st1) with `stage=2`, or reassign `APPROVED` request | `400 INVALID_STATE_TRANSITION` | Assignee & stage unchanged | `TEST-19.7`, `TEST-19.8`, `UAT103-12` |
| **Admin assigns non-reviewer as reviewer** | BR-05, F-10 (`AC-18.5`) | `PATCH /api/admin/requests/:id/assignment` targeting a `REQUESTER` user | `400 VALIDATION_ERROR` | Assignment unchanged | `TEST-19.5` (`admin.test.ts`) |

---

## 4. Persistence, Backend Authentication & Access Restrictions Matrix

Security and access isolation are enforced by Express middleware (`requireAuth`, `requireRole`) and service-layer ownership/assignment checks on **every** protected route, including all Sprint 2 and Sprint 3 endpoints (`/history`, `/return`, `/resubmit`, `/attachments`, `/reports/*`, `/admin/*`). UI route guards (`403 — Forbidden` page) complement but never replace backend enforcement.

| Protection Area | Rule / AC | Attempted Operation | Backend Enforcement Result | Automated Test & Live Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **Unauthenticated access** | F-01 (`AC-AUTH-03`), F-08 (`AC-16.5`) | Anonymous `GET /api/requests/my`, `/api/auth/me`, `/api/attachments/:id`, `/api/admin/users` | `401 UNAUTHORIZED` | `TEST-AUTH-03`, `TEST-17.5`, `API-E2E06-01`, `UAT103-01`, `UAT103-08` |
| **Forbidden role (Requester -> Reviewer / Admin)** | BR-05, F-04, F-09 (`AC-17.8`), F-10 (`AC-18.1`) | `REQUESTER` calls `GET /api/requests/pending`, `POST /review`, `GET /reports/review-summary`, `GET /api/admin/users`, or visits `/admin` | Backend `403 FORBIDDEN`; UI `/admin` shows `403 — Forbidden` | `TEST-05`, `TEST-18.8`, `TEST-19.1`, `TEST-19.9`, `EV-F-08`, `API-E2E06-02`/`03`, `UAT103-10`/`12` |
| **Forbidden role (Admin -> Review decision)** | BR-01, F-10 (`AC-18.6`) | `ADMIN` calls `POST /api/requests/:id/review` or opens `/requests/my` | Backend `403 FORBIDDEN` (`requireRole(REVIEWER)` blocks before any decision; BR-01 cannot be bypassed via admin) | `TEST-19.6`, `API-E2E06-07`, `UAT103-12` |
| **Cross-user record isolation** | BR-03, F-03 (`AC-04`), F-05 (`AC-13.3`), F-08 (`AC-16.5`) | Non-owner `REQUESTER` or unrelated `REVIEWER` fetches `GET /requests/:id`, `/history`, `/attachments`, or `/attachments/:id` | `403 ACCESS_DENIED` with empty/error-only body (no record leakage) | `TEST-04`, `TEST-14.3`, `TEST-17.4`/`17.5`, `API-E2E06-04`, `UAT103-04`, `UAT103-08` |
| **Unassigned reviewer decision** | BR-05, F-04 (`AC-09`), F-06 (`AC-14.3`) | Unrelated `REVIEWER` calls `POST /review` or `POST /return` | `403 ACCESS_DENIED` (`This request is not assigned to you.`) | `TEST-10`, `TEST-15.3`, `TEST-16.5`, `API-E2E06-05`, `UAT103-10` |
| **Self-approval blocked at every stage** | BR-01, F-04 (`AC-07`), F-06 (`AC-14.3`), F-07 (`AC-15.5`) | `REVIEWER` who owns a request calls `POST /review` or `POST /return` (checked before assignment at Stage 1 & Stage 2) | `403 SELF_APPROVAL_NOT_ALLOWED` | `TEST-08`, `TEST-15.3`, `TEST-16.5`, `EV-F-09`, `API-E2E06-06`, `UAT103-10` |
| **Filter scope isolation** | BR-03, BR-05, F-09 (`AC-17.1`, `17.4`, `17.8`) | Requester/reviewer applies filters (`status`, `category`, `from`, `to`) on lists and summary endpoints | Base scope (`requesterId` / `assignedReviewerId`) composed with `AND`; cannot widen visibility | `TEST-18.1`, `TEST-18.4`, `TEST-18.8` |
| **Durable persistence** | NFR-03 | Browser reload (`EV-F-06`), API process restart (`REQ-20261210-0001`), and live Cloud Run redeploy (`sd3cdaba1-00017-6v9 -> 00018-nm2`) | All PostgreSQL records (`ApprovalRequest`, `ApprovalHistory`, `User`) retrieved intact | `docs/final/nfr-measurements.md`, `EV-F-06`, `EV-UAT103-14-api` |
