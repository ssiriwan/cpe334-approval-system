# Feature Inventory

> **CPE 334 Final Delivery — Feature Inventory (Part C)**
> **Project:** Corporate Expense & Purchase Request Approval System
> **Theme:** Theme 5 — Workflow and Approval System
> **Authors:** Oum (67070501075) & T (67070501021)
> **Status:** Sprint 1 released (`v0.1.0-sprint1`); Sprint 2 released (`v0.2.0-sprint2`); **Sprint 3 final release `v1.0.0-final` (`2cf8869`, 11 Dec 2026 — all 11 features Accepted/PASS)**

---

## 1. Feature Inventory Table

| Feature ID | Feature Name | Related Requirements | Dependencies | Planned Sprint | Verification (actual IDs / status) | Final Release Status (`v1.0.0-final`) |
| :---: | :--- | :--- | :--- | :---: | :--- | :--- |
| **F-01** | Authentication & Session Management | FR-01, NFR-01, NFR-04 | — | S1 | TEST-AUTH-01..05, `UAT103-01` | **Accepted (PASS)** (`2cf8869`) |
| **F-02** | Request Creation & Validation | FR-02, BR-04, BR-05, NFR-04 | F-01 | S1 | TEST-01, TEST-02, CR-04 TEST-01a..01f, `E2E-04/05`, `UAT103-02/03` | **Accepted (PASS)** (`2cf8869`) |
| **F-03** | My Requests & Data Isolation | FR-03, BR-03, NFR-03 | F-01, F-02 | S1 | TEST-03, TEST-04, `E2E-04/06`, `UAT103-02/04` | **Accepted (PASS)** (`2cf8869`) |
| **F-04** | Review Queue & Decision Workflow | FR-04, FR-06, BR-01, BR-02, BR-05, BR-06, BR-07 | F-01, F-02 | S1 | TEST-05..TEST-13, `E2E-05/06`, `UAT103-05/09/10/13` | **Accepted (PASS)** (`2cf8869`) |
| **F-05** | Approval History & Audit View | FR-05, BR-06, NFR-03 | F-04 | S1 write / S2 view | TEST-06, TEST-13, **TEST-14.1..14.4**, `E2E-04`, `UAT103-07/14` | **Accepted (PASS)** (`2cf8869`) |
| **F-06** | Return for Revision & Resubmission | FR-07, BR-02, BR-06 | F-04, CR-05 | S2 | **TEST-15.1..15.6** (RED `b54d01f` → GREEN `1302efb`), `E2E-04`, `UAT103-06` | **Accepted (PASS)** (`2cf8869`) |
| **F-07** | Multi-Stage Approval Workflow | FR-08, BR-01, BR-02, BR-05, BR-06 | F-06, CR-05, CR-04 | S2 | **TEST-16.1..16.6** (RED `9f76c59` → GREEN `142bbe6`), `E2E-04`, `UAT103-07` | **Accepted (PASS)** (`2cf8869`) |
| **F-08** | Document & Receipt Attachments | FR-09, BR-03, NFR-01, NFR-04, NFR-06 | F-02, F-07 | S2 | **TEST-17.1..17.6** (RED `7e9d98b` → GREEN `8ae1271`), `E2E-04`, `UAT103-08` re-test | **Accepted (PASS)** (`2cf8869`, `#128`) |
| **F-09** | Search, Filter & Expense Reporting | FR-10, BR-03, BR-05, NFR-02 | F-03, F-04, F-05 | S3 | **TEST-18.1..18.8** (#72 + #98), `SummaryCard.test.tsx`, `E2E-04`, `UAT103-11` | **Accepted (PASS)** (`2cf8869`) |
| **F-10** | Admin User & Assignment Management | FR-11, BR-05 | F-01, F-04, F-07 | S3 | **TEST-19.1..19.9**, `AdminPage.test.tsx`, `RoleNavigation.test.tsx`, `E2E-04/06`, `UAT103-12` | **Accepted (PASS)** (`2cf8869`) |
| **F-11** | System Hardening, Regression & Deployment | NFR-01..NFR-06 | F-01..F-10 | S3 | **TEST-20.1..20.6** (`docs/final/nfr-measurements.md`), CI `48754035145`, Deploy `48785595087`, `UAT103-14` | **Accepted (PASS)** (`2cf8869`) |

> F-05 split (write in S1 / view in S2) and CR-04 (Lab 7) are approved changes recorded in `docs/srs.md` §8 and `docs/traceability.md` §3.

---

## 2. Feature Dependency Graph

```text
F-01 (Auth & Session)
  ├──► F-02 (Request Creation) ──► F-03 (My Requests & Isolation)
  │        │                            │
  │        ├──► F-04 (Review Queue & Decision) ──► F-05 (History write S1 / view S2)
  │        │        │                                   │
  │        │        ├──► F-06 (Return/Resubmit) ──► F-07 (Two-stage) ──► F-08 (Attachments auth)
  │        │        │
  │        │        └──► F-09 (Filters; S3 progress) ──┐
  │        └──► F-08 (storage/limits)                  ├──► F-11 (Hardening & deploy)
  └──► F-10 (Admin; S3 planned) ────────────────────────┘
```

**Cross-cutting constraints**
- CR-04 dynamic assignment applies to F-02, F-06 (resubmit) and F-07 (stage-1 reviewer).
- BR-01 self-approval is enforced at every decision/return stage regardless of role.
- BR-06 append-only history is shared by F-04, F-05, F-06 and F-07.

---

## 3. Sprint Allocation Summary

* **Sprint 1 (Deliverable 1 — released `v0.1.0-sprint1`):** F-01, F-02, F-03, F-04, F-05 (write).
* **Sprint 2 (Deliverable 2 candidate):** F-05 (view), F-06, F-07, F-08 + additive migration bundle + third reviewer seed.
* **Sprint 3 (Final — released `v1.0.0-final` `2cf8869`):** F-09 (filters + reporting), F-10 (admin user/role/assignment), F-11 (measured NFRs, UI conventions `#78`, E2E `#102`, Cloud Run deploy `#106`, independent UAT `#103` 14/14 PASS, hotfix `#127`/PR `#128`).

---

## 4. Coverage Gaps & Honest Disclosure

* All 11 baseline features (`F-01`..`F-11`), NFR measurements (`docs/final/nfr-measurements.md`), final E2E journeys (`#102`), and independent Pangtao UAT (`#103`, 14/14 PASS) are complete on `v1.0.0-final` (`2cf8869`).
* Accepted minor limitations are disclosed once in `docs/final/part-d-qa-dod-report.md` §4 (container-local attachments across Cloud Run revisions, no UI viewer for `ADMIN_ROLE_CHANGED` rows, 2-stage cap without Stage-2 return, declared-MIME check, stateless JWT expiry).
* No requirement was silently deleted or moved to a later sprint without an approved change record.
