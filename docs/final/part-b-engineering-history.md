# Engineering Process, Release History & Team Evidence (Part B)

> **CPE 334 Final Delivery — Part B (15 pts)** · **Issue:** #109  
> **Project:** Corporate Expense & Purchase Request Approval System · **Theme 5**  
> **Team:** Pluak Daeng (ปลวกแดง) — Siriwan Yindeephot (`67070501075`, `@ssiriwan`, Oum) & Thanaboon Tikaew (`67070501021`, `@thhanabun`, T)  
> **Repository:** `https://github.com/ssiriwan/cpe334-approval-system`  
> **Final Assessed Tag / Commit:** `v1.0.0-final` · `2cf88693fbdcefdd12f490175f42873d41af4d70`

---

## 1. Engineering Chain Integrity Across All Three Sprints

Across Sprints 1, 2, and 3 (including Labs 5–7 and the final post-UAT hotfix), the team enforced a strict, traceable engineering chain on GitHub:

1. **Specifications & Contracts Before Implementation:** Baseline SRS/SDS/Feature Inventory (`#1`, `#2`), Sprint 1 contracts (`#4`, `#5`), Lab 7 CR-04 change contract (`#57`), Sprint 2 contracts & CR-05 (`#67`), and Sprint 3 final contracts (`#97`) were merged and reviewed before feature implementation.
2. **Issue-Scoped Feature & Fix Branches:** Every slice branched from its sprint staging branch (`sprint-1-staging`, `sprint-2-staging`, `sprint-3-staging`, or `main` for hotfix `#127`) using bounded naming (`feature/<issue>-<slug>`, `fix/<issue>-<slug>`, `docs/<slug>`).
3. **Meaningful TDD (RED -> GREEN):** Failing automated integration tests were committed before implementation on core domain, lifecycle, security, and defect work (see §4).
4. **Automated CI Quality Gate (`CI and Docker`):** Every PR ran PostgreSQL 17 migrations (`prisma migrate deploy`), demo seed, full Vitest server + client suite, TypeScript + Vite production build, Docker image build, and `/api/health` container smoke test.
5. **Strict Non-Author Peer Review & Staging Integration:** Neither student ever self-approved or self-merged a PR. Substantive reviews caught real defects prior to merge (notably PR `#117` and PR `#120` in Sprint 3).
6. **Recorded `main` Releases & Immutable Tags:** Each sprint integrated into `main` via a reviewed Release PR (`#18` -> `v0.1.0-sprint1`, `#94` -> `v0.2.0-sprint2`, `#125` -> `v1.0.0-final`, followed by post-UAT hotfix `#128` updating `v1.0.0-final` to `2cf8869`).

---

## 2. Three-Sprint Release & Workflow History Table

| Sprint | Issue(s) | Branch | PR | Author | Reviewer (Non-Author) | Merge Commit & Date (UTC) | Target / Release Tag |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| S1 | `#1`, `#2` | `feature/1-baseline-docs`, `feature/2-system-sds-sprint-plan` | `#11`, `#10` | Oum / T | T / Oum | `ffcb38b`, `cf5d4da` (2026-11-08) | `sprint-1-staging` -> `v0.1.0-sprint1` |
| S1 | `#3` | `feature/3-auth-foundation` | `#12` | T | Oum | `ad10d0b` (2026-11-10) | `sprint-1-staging` -> `v0.1.0-sprint1` |
| S1 | `#4` | `feature/4-requester-slice` | `#15` | Oum | T | `fd0c875` (2026-11-12) | `sprint-1-staging` -> `v0.1.0-sprint1` |
| S1 | `#5` | `feature/5-reviewer-slice` | `#16` | T | Oum | `2bcbf4a` (2026-11-12) | `sprint-1-staging` -> `v0.1.0-sprint1` |
| **S1 Rel** | `#6` | `sprint-1-staging -> main` | `#18` | T | Oum | `9551f5f` (2026-11-13) | **`v0.1.0-sprint1`** (`f35ad24`) |
| L5–L7 | `#13`..`#22`, `#39`..`#41`, `#57`..`#58` | `lab5-staging`, `fix/lab6-uat-defects`, `feature/58-cr04-dynamic-reviewer` | `#25`, `#51`, `#63`, `#64` | T / Oum | Oum / T | `e695264`, `a5b9636` (2026-11-21..27) | `main` (Docker/Cloud Run, Lab 6 fixes, CR-04) |
| S2 | `#67`, `#77` | `feature/67-sprint2-contracts`, `feature/77-sprint2-migration` | `#83`, `#84` | T | Oum | `47e6d62`, `94cbc23` (2026-11-28) | `sprint-2-staging` -> `v0.2.0-sprint2` |
| S2 | `#68`, `#69` | `feature/68-audit-view`, `feature/69-return-resubmit` | `#85`, `#86` | T / Oum | Oum / T | `ab4b7cd`, `4dbf566` (2026-11-28) | `sprint-2-staging` -> `v0.2.0-sprint2` |
| S2 | `#70`, `#71`, `#72` | `feature/70-multistage`, `feature/71-attachments`, `feature/72-sprint3-progress` | `#87`, `#89`, `#88` | T / Oum / T | Oum / T / Oum | `9be78cb`, `12ffc9e`, `50e3bf2` (2026-11-28) | `sprint-2-staging` -> `v0.2.0-sprint2` |
| **S2 Rel** | `#74`, `#75` | `sprint-2-staging -> main` | `#94`, `#95` | T | Oum | `125a6cb`, `ed8fb1b` (2026-11-28) | **`v0.2.0-sprint2`** (`7f5e9cb`) |
| S3 | `#110`, `#97` | `feature/110-ci-sprint3`, `feature/97-final-contracts` | `#115`, `#116` | T | Oum | `32c9e3e`, `9b28ed3` (2026-12-10) | `sprint-3-staging` -> `v1.0.0-final` |
| S3 | `#98` | `feature/98-reporting` | `#117` | T | Oum (Req. Changes -> Approve) | `f02076c` (2026-12-10) | `sprint-3-staging` -> `v1.0.0-final` |
| S3 | `#99`, `#100` | `feature/99-admin` | `#120` | T | Oum (Req. Changes -> Approve) | `8d06bbd` (2026-12-10) | `sprint-3-staging` -> `v1.0.0-final` |
| S3 | `#101`, `#104` | `feature/101-hardening`, `feature/104-final-docs` | `#118`, `#119` | T | Oum | `8429107`, `bf87b6e` (2026-12-10) | `sprint-3-staging` -> `v1.0.0-final` |
| S3 | `#78`, `#102` | `feature/78-ui-conventions`, `feature/102-final-e2e` | `#122`, `#123` | Oum | T | `2463a6b`, `42130ef` (2026-12-10) | `sprint-3-staging` -> `v1.0.0-final` |
| **S3 Rel** | `#106` (+ 9 issues) | `sprint-3-staging -> main` | `#125` | Oum | T | `a206778` (2026-12-10) | Initial `v1.0.0-final` (`sd3cdaba1-00017-6v9`) |
| **Hotfix** | `#127` (`D-UAT103-01`) | `fix/127-attachment-upload -> main` | `#128` | T | Oum | `2cf8869` (2026-12-11) | **Final `v1.0.0-final`** (`sd3cdaba1-00018-nm2`) |
| UAT Rec | `#103` | `docs/pangtao-uat-message -> main` | `#126` | T | Oum | `5a13ed8` (2026-12-11) | `main` (14/14 PASS independent UAT record) |

---

## 3. Two Selected Issue/PR Chains from Different Sprints

### Chain 1 — Sprint 1: Issue `#5` -> PR `#16` (Reviewer Slice & BR-01/BR-05 Enforcement)

- **Issue:** `#5` — Reviewer slice: assigned queue, decision workflow, BR-01/BR-05 enforcement
- **Branch:** `feature/5-reviewer-slice` -> `sprint-1-staging`
- **PR:** `#16` (`feat(review): reviewer slice - queue, decision workflow, BR-01/BR-05 enforcement (#5)`)
- **Author:** `@thhanabun` (T) · **Reviewer:** `@ssiriwan` (Oum)
- **Timeline:** Opened `2026-11-12T07:12:11Z` · Reviewed & Approved `2026-11-12T09:42:35Z` · Merged `2026-11-12T09:42:39Z`
- **TDD / Contract Chain:** Contract `docs/sprints/sprint-1/feature-02.md` (`4d3731a`) -> RED `2c74f2c` (`TEST-05..13`) -> GREEN `4f5b2a9` -> Docs/Traceability `59d33fb`
- **CI Quality Gate:** Run `43173750247` — **PASS** (`2m 6s`, 7 test files / 34 tests passed, Playwright 3/3 passed)
- **Staging Merge & Release:** Merge commit `2bcbf4a` into `sprint-1-staging` -> Release PR `#18` (`9551f5f`) -> Tag **`v0.1.0-sprint1`** (`f35ad24`)

**Verbatim Substantive Review Comment (`@ssiriwan`, `2026-11-12T09:42:35Z`):**
```text
## Review: Issue #5 F-04/F-05 Reviewer Slice (Contract E2)

I pulled `feature/5-reviewer-slice` (`59d33fb`), reviewed the contract, backend, UI, and tests against Issue #5 and Contract E2 (`docs/sprints/sprint-1/feature-02.md`), and ran the full test suite locally against PostgreSQL.

### Verified
- **TDD / Contract-first history:** `4d3731a` (Contract E2) -> `2c74f2c` (TEST-05..13 red) -> `4f5b2a9` (implementation) -> `59d33fb` (docs & traceability).
- **Backend enforcement & transaction safety (`server/src/services/review.service.ts`, `server/src/routes/requests.ts`):**
  - `GET /api/requests/pending` scopes to `assignedReviewerId = currentUser.id` and `status = PENDING` in FIFO order (`createdAt ASC`), with `PUBLIC_USER_SELECT` (no `passwordHash`).
  - `POST /api/requests/:id/review` follows the exact Contract E2 check order (`401` -> `403 FORBIDDEN` -> `404` -> `403 SELF_APPROVAL_NOT_ALLOWED` before assignment -> `403 ACCESS_DENIED` -> `400 INVALID_STATE_TRANSITION` -> `400 VALIDATION_ERROR`).
  - Decision update uses a conditional `updateMany({ where: { id, status: PENDING } })` + `approvalHistory.create` inside `prisma.$transaction`, and no update/delete history routes exist.
- **Reviewer UI (`PendingReviewsPage`, `ReviewDetailPage`, `App.tsx`, `LoginPage.tsx`):**
  - `REVIEWER` login redirects to `/reviewer/pending` and `ReviewerPlaceholderPage` is cleanly removed.
  - `ReviewDetailPage` handles loading/403/404 states, validates `REJECT` comment length (3-500 chars), keeps the form submit-capable so backend enforcement (`SELF_APPROVAL_NOT_ALLOWED`, `ACCESS_DENIED`) is demonstrable, and updates state only from server responses.
- **Checks (verified locally & on CI):**
  - `npx prisma migrate deploy` & `npm run prisma:seed` succeed against PostgreSQL.
  - `npm test` -> **7 test files / 34 tests passed** (`review`, `requests`, `auth`, `health`, `Reviews`, `Requests`, `App`).
  - `npm run build` -> client + server pass.
  - `npx playwright test` -> **3 passed (28.5s)** (`E2E-01`, `E2E-02`, `E2E-03`).
  - `CI quality gate` green on `59d33fb` (`2m6s`).

No blockers found. Approved and ready to merge into `sprint-1-staging`.
```

---

### Chain 2 — Sprint 3: Issue `#98` -> PR `#117` (F-09 Reporting Aggregation — Real CI Failure -> Request Changes -> Fix -> Approve)

- **Issue:** `#98` — F-09 reporting aggregation (`/api/requests/reports/summary`, `/review-summary`, `SummaryCard`)
- **Branch:** `feature/98-reporting` -> `sprint-3-staging`
- **PR:** `#117` (`feat: F-09 reporting aggregation (#98)`)
- **Author:** `@thhanabun` (T) · **Reviewer:** `@ssiriwan` (Oum)
- **Timeline:** Opened `2026-12-10T09:11:17Z` · CI Fail (`48558882917`) -> **CHANGES_REQUESTED** `2026-12-10T14:00:32Z` -> Fix `9c1b4fe` `2026-12-10T14:53:18Z` -> CI Green (`48573235896`) -> **APPROVED** `2026-12-10T15:21:59Z` -> Merged `2026-12-10T15:23:43Z`
- **TDD / Contract Chain:** Contract `#97` (`9b28ed3`) -> RED `32231ea` (`2026-12-10 15:51 +0700`) -> GREEN `3213912` (`2026-12-10 16:10 +0700`) -> Review Fix `9c1b4fe` (`2026-12-10 21:52 +0700`)
- **Staging Merge & Release:** Merge commit `f02076c` into `sprint-3-staging` -> Release PR `#125` (`a206778`) -> Hotfix `#128` -> Tag **`v1.0.0-final`** (`2cf8869`)

**Verbatim Review 1 — `CHANGES_REQUESTED` (`@ssiriwan`, `2026-12-10T14:00:32Z` on `f4f44e6`):**
```text
### PR #117 Review — F-09 Reporting Aggregation (#98)

**Verdict:** **REQUEST CHANGES**

`CI quality gate` failed on `feature/98-reporting` (run `48558882917`: 4 failed tests, 3 unhandled errors) and caught two real bugs that need to be fixed before merging:

1. **Clock-dependent CR-04 failure in `server/tests/reporting.test.ts:99` (`TEST-18.8`):**
   - `expect(idsSeen).not.toContain(ids[2])` failed when CI ran at `13:41Z` (20:41 ICT, after 18:00 ICT).
   - Under CR-04, after 18:00 ICT even low-value `TRAVEL` requests (1,500 THB) escalate to `manager.hybrid@cpe334.local`.
   - **Fix:** Freeze the clock to in-hours ICT (e.g., `vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-11-28T03:00:00Z'));` with `vi.useRealTimers()` in `afterAll`), matching the F-06 fix (`00bc3ba`).

2. **`SummaryCard.tsx:54` crash breaking 3 client test files (`Filters.test.tsx`, `Requests.test.tsx`, `Reviews.test.tsx`):**
   - `TypeError: Cannot convert undefined or null to object` at `Object.entries(data.byStatus)`.
   - `import.meta.env?.VITEST` is undefined in Vite/Vitest client tests, so `enabled` stayed `true` and `SummaryCard` consumed the list pages' mocked `{ requests: [...] }` response (which has no `byStatus`/`byCategory`).
   - **Fix:**
     - Use `import.meta.env.MODE !== 'test'` (or update page test fetch mocks to handle `/api/requests/reports/*` cleanly) AND add defensive guards (`data.byStatus ?? {}`, `data.byCategory ?? {}`) in `SummaryCard.tsx`.
     - Ideally also add a dedicated component test for `SummaryCard` (loading/empty/error/populated states) to satisfy `AC-17.8` UI verification cleanly.

**Verified as good (no change needed):**
- `report.service.ts` correctly composes base scope (`requesterId` / `assignedReviewerId`) with `filterWhere(filters)` via `AND`, preventing filter-based privilege widening (BR-03/BR-05), and uses `Prisma.Decimal` for 2-decimal totals.
- Routes are registered before `/:id`, and `/reports/review-summary` enforces `requireRole(Role.REVIEWER)`.
- `amountTotal` sums all matched rows and `SummaryCard` labels it `Total:` consistently.

Please push the fixes so CI turns green, then I will re-review and approve.
```

**Verbatim Author Fix Response (`@thhanabun`, `2026-12-10T14:53:18Z`):**
```text
Fixed in 9c1b4fe — thanks for catching both:
1. Clock (TEST-18.8): `reporting.test.ts` now freezes Date to in-hours ICT (`2026-11-28T03:00:00Z` = 10:00 ICT) in `beforeAll` and restores real timers in `afterAll`, matching the F-06 fix.
2. SummaryCard crash: pages now gate on `import.meta.env.MODE !== 'test'`, `SummaryCard` defensively defaults `byStatus`/`byCategory`/`count`/`amountTotal`, and I added `SummaryCard.test.tsx` (populated / empty / malformed-payload / error states).
Local verification: 16 files / 82 tests passed, `npm run build` clean.
```

**Verbatim Review 2 — `APPROVED` (`@ssiriwan`, `2026-12-10T15:21:59Z` on `9c1b4fe`):**
```text
### PR #117 Re-Review — F-09 Reporting Aggregation (#98)

**Verdict:** **APPROVE**

Verified fix commit `9c1b4fe` against all requested changes:
- [x] **CR-04 clock determinism (`server/tests/reporting.test.ts`):** Clock frozen to 10:00 ICT (`2026-11-28T03:00:00Z`) via `vi.useFakeTimers({ toFake: ['Date'] })` with `vi.useRealTimers()` cleanup in `afterAll`.
- [x] **Client test compatibility (`MyRequestsPage.tsx`, `PendingReviewsPage.tsx`):** Updated guard to `import.meta.env?.MODE !== 'test'`; existing page test suites (`Filters`, `Requests`, `Reviews`) all pass.
- [x] **Defensive rendering & UI test coverage (`SummaryCard.tsx`, `SummaryCard.test.tsx`):** Added null-safe defaults (`?? {}`, `?? 0`, `?? '0.00'`) plus 4 new component tests covering populated, empty, malformed-payload, and API error states (`AC-17.8`).
- [x] **CI quality gate:** Green (`2m14s`, run `48573235896`).

All blockers resolved. Approved and ready to merge into `sprint-3-staging`.
```

> *Note on Reciprocal Ownership:* In Sprint 2 (`#71`/PR `#89`, `#69`/PR `#86`) and Sprint 3 (`#78`/PR `#122`, `#102`/PR `#123`, Release PR `#125`), `@ssiriwan` served as author and `@thhanabun` performed substantive review and non-author merge. In PR `#120` (F-10 Admin), `@ssiriwan` similarly caught two blocking UI bugs via review (`AdminPage` calling `/api/requests/pending` -> 403 and missing `/admin` nav/redirect), fixed by `@thhanabun` in `75b1f0f` prior to merge.

---

## 4. Meaningful TDD (RED -> GREEN) Evidence Across Sprints 1–3

| Sprint | Feature / Change | Issue / PR | RED Commit (Date, +07:00) | GREEN Commit (Date, +07:00) | Verified Rule / Defect |
| :---: | :--- | :---: | :--- | :--- | :--- |
| S1 | F-01 Auth foundation | `#3` / `#12` | `66f13e0` (2026-11-10 15:51) | `ad10d0b` (merge) | `TEST-AUTH-01`..`05`: bcrypt, JWT cookie, 401/403 |
| S1 | F-02/F-03 Requester slice | `#4` / `#15` | `d80cc44` (2026-11-11 22:14) | `fd0c875` (merge) | `TEST-01`..`04`: validation, assignment, isolation |
| S1 | F-04 Reviewer slice | `#5` / `#16` | `2c74f2c` (2026-11-12 14:02) | `4f5b2a9` / `2bcbf4a` | `TEST-05`..`13`: BR-01, BR-02, BR-05, BR-07 |
| L6 | Partner UAT defects `F-PB-01`/`02` | `#39` / `#51` | `97a01a6` (2026-11-22 22:16) | `854aa67` (2026-11-22 22:19) | Partner UAT defect regression protection |
| L7 | CR-04 Dynamic reviewer assignment | `#58` / `#63` | `2b56a7b` (2026-11-26 02:10) | `fede788` (2026-11-26 02:23) | `TEST-01a`..`01f`: > 5,000 THB & out-of-hours escalation |
| S2 | F-05 Read-only audit view | `#68` / `#85` | `50692ed` (2026-11-28 01:42) | `25296cb` (2026-11-28 01:42) | `TEST-14.1`..`14.4`: chronological audit & BR-03 |
| S2 | F-06 Return & resubmit | `#69` / `#86` | `b54d01f` (2026-11-28 15:35) | `1302efb` (2026-11-28 15:42) | `TEST-15.1`..`15.6`: `RETURNED -> PENDING` & owner-only |
| S2 | F-07 Two-stage approval | `#70` / `#87` | `9f76c59` (2026-11-28 16:10) | `142bbe6` (2026-11-28 16:12) | `TEST-16.1`..`16.6`: `PENDING_STAGE2`, Stage-2 BR-01 |
| S2 | F-08 Attachments | `#71` / `#89` | `7e9d98b` (2026-11-28 16:40) | `8ae1271` (2026-11-28 16:44) | `TEST-17.1`..`17.6`: MIME/size, path-stripping, dynamic auth |
| S3 | F-09 Search & filter | `#72` / `#88` | `bc89416` (2026-11-28 16:29) | `75af0f5` (2026-11-28 16:32) | `TEST-18.1`..`18.5`: ICT date bounds & scope isolation |
| S3 | F-09 Reporting aggregation | `#98` / `#117` | `32231ea` (2026-12-10 15:51) | `3213912` (16:10) + `9c1b4fe` | `TEST-18.6`..`18.8` + `SummaryCard.test.tsx` (4 UI tests) |

---

## 5. Justified Contract & Scope Change History

| Change ID | Scope / Sprint | Reason for Change | Affected AC / TEST / SDS | Approval & Implementation |
| :---: | :--- | :--- | :--- | :--- |
| **CR-01..03** | Baseline (S1) | Theme 5 selection; allow `REVIEWER` to create own requests (needed to verify BR-01); deterministic category reviewer mapping | `FR-02`, `FR-06`, `BR-01`, `BR-05` | Approved D1 (`docs/srs.md` §8) |
| **CR-04 (D1)** | F-05 Split (S1/S2) | Split F-05 into history write in S1 and read-only audit timeline view in S2 for clean vertical slices | `AC-06`/`11` (S1), `AC-13.1`..`13.4` (S2) | Approved D1; completed `#68` |
| **CR-04 (Lab 7)** | Dynamic Assignment (L7) | Escalate requests > 5,000 THB or submitted outside 08:00–17:59 ICT to `manager.hybrid` | `BR-05`, `TEST-01a`..`01f`, SDS §4 | Contract `#57`; PR `#63`/`#64` |
| **CR-05** | Lifecycle Extension (S2) | Additive Prisma migration (`20261127183708...`) adding `RETURNED`, `PENDING_STAGE2`, `stage`, and `Attachment` | `BR-02`, `BR-06`, `F-06`..`F-08`, SDS §3 | Contract `#67`; PR `#84` |
| **F-07 v1.1** | Third Reviewer Seed (S2) | Add `finance.reviewer@cpe334.local` so Stage-2 assignee is always distinct from Stage-1 and requester under CR-04 | `AC-15.1`, `TEST-16.1`, `prisma/seed.ts` | PR `#87` (`96a8d0c`) |
| **F-10/F-11 v1.1** | Final Sprint 3 Contracts (S3) | Lock `ADMIN` role schema, 2 additive audit migrations, admin endpoints, and 5-endpoint NFR p95 targets | `AC-18.1`..`18.6`, `AC-19.1`..`19.6`, `TEST-19.1`..`19.9` | Contract `#97` (PR `#116`); PR `#120`, `#118` |
| **Hotfix `#127`** | Runtime Upload Dir (Final) | Independent UAT (`D-UAT103-01`) found `POST /attachments` 500 on Cloud Run due to missing `node`-owned `/app/uploads` | `Dockerfile` (+7 lines), `UAT103-08` | Issue `#127`; PR `#128` (`2cf8869`); re-tested PASS |

---

## 6. Team Contribution Table (Single Authoritative Summary)

> *Per Final Delivery §4.1, this table is stated once here and cross-referenced from other sections.*

| Work Area & Sprint | Siriwan Yindeephot (`67070501075`, Oum / `@ssiriwan`) | Thanaboon Tikaew (`67070501021`, T / `@thhanabun`) |
| :--- | :--- | :--- |
| **Baseline Specs & Architecture (S1)** | Author: SRS, Feature Inventory, Traceability Matrix (`#1`, PR `#11`) | Author: System-Level SDS & 3-Sprint Plan (`#2`, PR `#10`); Reviewer (`#11`) |
| **Sprint 1 Core Slices (F-01..F-05 write)** | Author: F-02/F-03 Requester slice (`#4`, PR `#15`); Substantive Reviewer: Auth (`#12`), Reviewer slice (`#16`), Release `#18` | Author: F-01 Auth (`#3`, PR `#12`), F-04 Reviewer slice (`#5`, PR `#16`), Release PR `#18`; Reviewer (`#15`) |
| **Cloud CI/CD, Lab 6 UAT & Lab 7 CR-04** | Author: Lab 7 CR-04 implementation & tests (`#58`, PR `#63`), Lab 6/7 PDFs; Reviewer: Lab 5 Docker/Cloud Run & Lab 6 fixes | Author: Docker/Cloud Run pipeline (`#13`..`#22`), Lab 6 UAT defect fixes (`#39`, PR `#51`), CR-04 contract (`#57`); Reviewer (`#63`) |
| **Sprint 2 Core Slices (F-05..F-08, F-09 filters)** | Author: F-06 Return/Resubmit (`#69`, PR `#86`), F-08 Attachments (`#71`, PR `#89`), Part A continuity (`#66`); Reviewer: `#83`, `#84`, `#85`, `#87`, `#88`, `#94` | Author: S2 contracts (`#67`), CR-05 migration (`#77`), F-05 Audit view (`#68`), F-07 Two-stage (`#70`), F-09 Filters (`#72`), Release PR `#94`; Reviewer: `#86`, `#89` |
| **Sprint 3 Implementation & Hardening (F-09..F-11)** | Author: UI Conventions & 360 px / Role Nav tests (`#78`, PR `#122`), Playwright E2E final journeys & 10 screenshots (`#102`, PR `#123`); Substantive Reviewer catching real defects on PR `#117` (F-09) & PR `#120` (F-10), plus `#115`, `#116`, `#118`, `#119` | Author: Sprint 3 CI (`#110`), Contracts (`#97`), F-09 Reporting (`#98`, PR `#117`), F-10 Admin (`#99/#100`, PR `#120`), F-11 NFR Measurements (`#101`, PR `#118`), Final C Docs (`#104`, PR `#119`); Reviewer & Merger: `#122`, `#123` |
| **Final Release, Hotfix, Independent UAT & Final Docs** | Author: Release PR `#125` (`v1.0.0-final`), Final Delivery Parts A/B/D & Video Storyboard docs, Final PDF assembly; Reviewer & Merger: Hotfix PR `#128`, Pangtao UAT PR `#126`, Reciprocal UAT PR `#121` | Author: UAT Tester Pack (`#103`, PR `#124`), Cloud Run deploy runs (`48626281660`, `48785595087`), Hotfix PR `#128` (`#127`), Pangtao UAT logging (`#126`), Reciprocal UAT (`#121`); Reviewer & Merger: Release PR `#125` & Final Docs/PDF PRs |
| **Final Demo Video (Part E)** | Co-presenter together in single recording (live workflow & persistence walkthrough) | Co-presenter together in single recording (domain rules, backend rejection & closing) |

Both students contributed substantially across specifications, backend & frontend code, automated & E2E tests, substantive peer reviews, cloud deployment/verification, independent UAT coordination, and live demonstration.

---

## 7. AI-Use Declaration (Single Authoritative Statement)

> *Per Final Delivery §4.1, this declaration is stated once here and cross-referenced from other sections.*

- **Tools Used:** General-purpose AI coding assistants (Antigravity / Gemini, OpenCode / Claude-family, and Cursor-style IDE agents).
- **Tasks Assisted:** Drafting and refining Markdown specifications and contracts, generating initial Vitest/Playwright test scaffolds, assisting with repetitive TypeScript/React refactoring, formatting CI/UAT evidence tables, and generating Python-to-LaTeX PDF build scripts.
- **Human Engineering Control:** Both students reviewed every generated diff line-by-line, executed migrations/tests/E2E suites locally and in GitHub Actions CI, inspected live Cloud Run behavior and logs, conducted all substantive non-author PR reviews (including requesting changes on real CI/UI defects in PR `#117` and PR `#120`), coordinated independent UAT with the Pangtao team, and performed every approval and merge. No AI agent approved or merged any PR.
- **Data & Secret Hygiene:** No real production passwords, JWT signing keys, session cookies, or GCP credentials were shared with AI tools or committed to Git/PDF artifacts. All demo data and test accounts are synthetic; production secrets remain isolated in GCP Secret Manager (`sd3cdaba1-demo-password`, `sd3cdaba1-admin-password`) and private course handoff channels.
