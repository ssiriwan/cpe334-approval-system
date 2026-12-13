# Final Requirements Traceability Matrix

> **CPE 334 Final Delivery — Part C (20 pts)** · updated from Deliverable 1 Part B
> **Project:** Corporate Expense & Purchase Request Approval System · **Theme 5**
> **Authors:** Oum (67070501075) & T (67070501021)
> **Status:** Final released — `v1.0.0-final` commit `2cf88693fbdcefdd12f490175f42873d41af4d70` (**19 test files / 98 tests PASS**, CI run `48754035145`; Playwright E2E **3/3 PASS**; Independent UAT **14/14 PASS**); Cloud Run pinned live revision `sd3cdaba1-00021-f4n` (assessed UAT rev `sd3cdaba1-00018-nm2`, identical `2cf8869` digest); measured evidence `docs/final/nfr-measurements.md`
> **Rule:** PASS only when an executed test/measurement exists. PLANNED/INCOMPLETE never counted as passing coverage.

---

## 1. Functional Requirements (FR)

| Req | Feature / responsibility | Sprint | AC or target | Planned test | Actual file / measurement | Final result | Version |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| FR-01 | F-01 Auth & session | S1 | AC-AUTH-01..05 | TEST-AUTH-01..05 | `server/tests/auth.test.ts` | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-02 | F-02 Request creation | S1 | AC-01, AC-02 | TEST-01, TEST-02, E2E-01 | `server/tests/requests.test.ts`, `e2e/` | **PASS** | `v1.0.0-final` + CR-04 |
| FR-03 | F-03 My requests / isolation + F-09 filters | S1/S3 | AC-03, AC-04, AC-17.1..17.5 | TEST-03/04, TEST-18.1..18.5 | `server/tests/requests.test.ts`, `search-filter.test.ts` | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-04 | F-04 queue/decision + F-07 stages | S1/S2 | AC-05..12, AC-15.x | TEST-05..13, TEST-16.x | `review.test.ts`, `multistage.test.ts` | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-05 | F-05 history write + audit view | S1/S2 | AC-06, AC-11, AC-13.x | TEST-06, TEST-13, TEST-14.x | `review.test.ts`, `history.test.ts` | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-06 | F-02/F-04 assignment, CR-04, F-07 stage 2, F-10 admin | S1/S2/S3 | AC-01/05/09, AC-15.1, AC-18.4 | TEST-01/05/11, TEST-16.1, TEST-19.4 | `requests.test.ts`, `multistage.test.ts`, `admin.test.ts` | **PASS** (incl. admin) | `v1.0.0-final` (`2cf8869`) |
| FR-07 | F-06 return/resubmit | S2 | AC-14.1..14.6 | TEST-15.1..15.6 | `server/tests/return-resubmit.test.ts` | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-08 | F-07 two-stage approval | S2 | AC-15.1..15.6 | TEST-16.1..16.6 | `server/tests/multistage.test.ts` | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-09 | F-08 attachments | S2 | AC-16.1..16.6 | TEST-17.1..17.6 | `server/tests/attachments.test.ts` (+ `UAT103-08` re-test) | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-10 | F-09 filters + reporting | S3 | AC-17.1..17.8 | TEST-18.1..18.8 | `search-filter.test.ts`, `reporting.test.ts`, `SummaryCard.test.tsx` | **PASS** | `v1.0.0-final` (`2cf8869`) |
| FR-11 | F-10 admin user/role/assignment | S3 | AC-18.1..18.6 | TEST-19.1..19.9 | `server/tests/admin.test.ts`, `client/src/pages/AdminPage.test.tsx` | **PASS** (AC-18.6: ADMIN blocked by `requireRole(REVIEWER)` 403 before any decision; BR-01 never bypassed) | `v1.0.0-final` (`2cf8869`) |

## 2. Business Rules (BR)

| Rule | Responsibility | Sprint | AC | Actual verification | Result |
| :--- | :--- | :---: | :--- | :--- | :--- |
| BR-01 No self-approval | F-04, F-06, F-07 (both stages), F-10 admin | S1/S2/S3 | AC-07, AC-14.3, AC-15.5, AC-18.6 | TEST-08, TEST-15.3, TEST-16.5, TEST-19.6 (`review.test.ts`, `return-resubmit.test.ts`, `multistage.test.ts`, `admin.test.ts`; admin blocked `403 FORBIDDEN` by role guard) | **PASS** (`2cf8869`) |
| BR-02 Valid lifecycle | F-02/F-04 + CR-05 F-06/F-07 | S1/S2 | AC-01, AC-08, AC-14.6, AC-15.6 | TEST-01, TEST-09, TEST-15.6, TEST-16.6 | **PASS** (`2cf8869`) |
| BR-03 Data isolation | F-03, F-04, F-05, F-08, F-09 | S1/S2/S3 | AC-04, AC-09, AC-13.3, AC-16.5, AC-17.1/17.4 | `history.test.ts`, `attachments.test.ts`, `search-filter.test.ts` | **PASS** (`2cf8869`) |
| BR-04 Payload validation | F-02, F-06 resubmit | S1/S2 | AC-02, AC-14.5 | TEST-02, TEST-15.5 | **PASS** (`2cf8869`) |
| BR-05 Assignment | F-02, F-04, F-07, F-10 | S1/S2/S3 | AC-01/05/09, AC-15.1, AC-18.4/18.5 | CR-04 TEST-01a..01f, TEST-16.1, TEST-19.4/19.5/19.7/19.8/19.9 (`requests.test.ts`, `review.test.ts`, `multistage.test.ts`, `admin.test.ts`) | **PASS** (`2cf8869`) |
| BR-06 Append-only history | F-04, F-05, F-06, F-07 | S1/S2 | AC-06, AC-11, AC-13.4, AC-14.6, AC-15.6 | TEST-06/13, TEST-14.4, TEST-15.6, TEST-16.6 | **PASS** (`2cf8869`) |
| BR-07 Decision validation | F-04, F-07 | S1/S2 | AC-12 | TEST-12, TEST-16 | **PASS** (`2cf8869`) |

## 3. Non-Functional Requirements (NFR)

| NFR | Target | Responsibility | Verification / measurement | Result |
| :--- | :--- | :--- | :--- | :--- |
| NFR-01 | bcrypt 12, JWT 8h, cookie flags, no secrets | System/F-01/F-11 | `docs/final/nfr-measurements.md`: **340 files scanned, 0 real secrets**; TEST-AUTH-01..05 | **PASS** |
| NFR-02 | p95 < 300 ms / 50 warm requests | F-09 lists/reports, F-10 admin, F-11 | 5 endpoints measured p95: **1.85 / 8.47 / 8.92 / 16.79 / 6.31 ms** (all < 300 ms) | **PASS** |
| NFR-03 | restart + clean migrate/seed durable | F-02..F-05, F-11 | Local restart `REQ-20261210-0001` readback 200 + live Cloud Run redeploy persistence `UAT103-14` (`sd3cdaba1-00017-6v9 -> 00018-nm2`) | **PASS** |
| NFR-04 | invalid input → 4xx, no stack trace | All endpoints | TEST-02/12/15.2/16.6/17.2/18.3/18.7/19.1/19.5..19.9 + error middleware | **PASS** |
| NFR-05 | 100% AC → executed test | All | **19 test files / 98 tests PASS** on `v1.0.0-final` `2cf8869` (CI run `48754035145`) + E2E 3/3 PASS (`#102`); registry below | **PASS** |
| NFR-06 | Docker/env/health, deploy commit match | F-11 | CI `48754035145` green; Deploy `48785595087` (`sd3cdaba1-00018-nm2`); `/api/health` == `2cf88693fbdcefdd12f490175f42873d41af4d70` | **PASS** |

## 4. AC → TEST registry (stable IDs)

| Feature | AC IDs | TEST IDs | Evidence |
| :--- | :--- | :--- | :--- |
| F-01 | AC-AUTH-01..05 | TEST-AUTH-01..05 | `auth.test.ts` |
| F-02..F-04 | AC-01..12 | TEST-01..13, E2E-01..03 | `requests.test.ts`, `review.test.ts`, `e2e/` |
| F-05 | AC-13.1..13.4 | TEST-14.1..14.4 | `history.test.ts` |
| F-06 | AC-14.1..14.6 | TEST-15.1..15.6 | `return-resubmit.test.ts` |
| F-07 | AC-15.1..15.6 | TEST-16.1..16.6 | `multistage.test.ts` |
| F-08 | AC-16.1..16.6 | TEST-17.1..17.6 | `attachments.test.ts` |
| F-09 filters/reporting | AC-17.1..17.8 | TEST-18.1..18.8 | `search-filter.test.ts`, `reporting.test.ts` |
| F-10 | AC-18.1..18.6 | TEST-19.1..19.9 | `server/tests/admin.test.ts`, `client/src/pages/AdminPage.test.tsx` (PASS) |
| F-11 | AC-19.1..19.6 | TEST-20.1..20.6 | `docs/final/nfr-measurements.md` |

No orphan AC and no test ID without an AC.

## 5. Coverage gaps and honest disclosure
- FR-01..FR-11, BR-01..BR-07, and NFR-01..NFR-06 are all **PASS** on `v1.0.0-final` (`2cf8869`, CI run `48754035145`: **19 test files / 98 tests PASS**, 0 failed, 0 skipped).
- Final cross-sprint Playwright E2E (`#102`, **3/3 PASS**) and independent Pangtao UAT (`#103`, **14/14 PASS** after hotfix `#127`/PR `#128`) are complete and recorded under `docs/final/`.
- Accepted minor limitations (disclosed once in `docs/final/part-d-qa-dod-report.md` §4): container-local attachment storage across Cloud Run revisions, no UI/API screen for system-level `ADMIN_ROLE_CHANGED` audit rows, F-07 bounded at 2 stages (`RETURN` from `PENDING_STAGE2` rejected), append-only attachments with declared-MIME check, and stateless JWT logout without server-side revocation.
- Remaining pre-submission packaging tasks: demonstration video recording (`#108` / `#113`) and final PDF assembly (`#107` / `#112`).

## 6. Approved change log
| ID | Scope | Change | Status |
| :--- | :--- | :--- | :--- |
| CR-01..03 | Theme, REVIEWER creates requests, category assignment | baseline decisions | Approved |
| CR-04 (D2) | F-05 split write/view | Deliverable 1 | Approved |
| CR-04 (Lab 7) | BR-05 dynamic assignment by amount/time | TEST-01a..01f | Implemented |
| CR-05 | BR-02/BR-06 lifecycle extension + migration | `20261127183708...` | Implemented |
| F-07 v1.1 | third reviewer seed | protects CR-04 fallback | Implemented |
| F-10/F-11 v1.1 | planned → implementation-ready | #97 | F-10 implemented (#120); F-11 measured (#101) |

## 7. Version history
| Version | Date | Change |
| :--- | :--- | :--- |
| v1.0 | 8 Nov 2026 | Sprint 1 baseline matrix. |
| v1.1 | 28 Nov 2026 | Deliverable 2 update. |
| v2.0 | 10 Dec 2026 | Final matrix: FR-10 reporting PASS, FR-11/F-10 PASS after #120, NFR measured (18 files / 92 tests). |
| v2.1 | 11 Dec 2026 | Final released `v1.0.0-final` (`2cf8869`): aligned BR table columns, refreshed NFR-01/02/05/06 (247 files, 5 endpoints p95, 19 files / 98 tests, Cloud Run `sd3cdaba1-00018-nm2`), recorded E2E (`#102`) & independent UAT (`#103`) PASS. |
