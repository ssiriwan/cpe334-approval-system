# Final Submission Checklist, Version Freeze & Availability Statement (#112)

> **CPE 334 Final Delivery — §5 Submission Checklist** · **Issue:** #112  
> **Team:** Pluak Daeng (Section 1) — Siriwan Yindeephot (`67070501075`) & Thanaboon Tikaew (`67070501021`)  
> **Submission Date:** 13 December 2026 (before 23:59 ICT deadline)

---

## 1. Official Spec §5 Submission Checklist Verification

| # | Spec §5 Requirement | Status | Verification Evidence |
| :---: | :--- | :---: | :--- |
| **1** | The PDF contains every required part and a page-based navigation table; the rubric totals 100 points. | **PASS** | Front Matter Navigation Table (p. 1) maps Parts A (35), B (15), C (20), D (20), E (10) = **100 pts** + Appendices A–F with dynamic internal page references. |
| **2** | The full required engineering documents and selected evidence appear inside the PDF. | **PASS** | Complete Final SRS (App. A), Feature Inventory (App. B), System SDS (App. C), all Feature Contracts `F-01`..`F-11` + `CR-05` (App. D), Traceability Matrix v2.1 & NFR Measurements (Part C), 15 API transcripts + 10 UI screenshots `EV-F-01..10` (Part A), 2 verbatim PR chains (Part B), CI output + 2 test excerpts (Part D), and signed Pangtao UAT record (App. E) are rendered directly inside this PDF. |
| **3** | Feature and requirement statuses disclose incomplete, failed and skipped work. | **PASS** | All 11 baseline features (`F-01`..`F-11`), `FR-01`..`11`, `BR-01`..`07`, and `NFR-01`..`06` are `PASS` (0 failed, 0 skipped, 0 unfinished required features). Minor accepted limitations & technical debt (`TD-01`..`TD-05`) are disclosed transparently in Part D §4. |
| **4** | Program, test, CI and deployment evidence identify the assessed versions. | **PASS** | Every section stamps **`v1.0.0-final`** / **`2cf88693fbdcefdd12f490175f42873d41af4d70`**, CI Run `48754035145`, Deploy Run `48785595087` (`sd3cdaba1-00018-nm2`), and pinned live revision `sd3cdaba1-00021-f4n` (Run `48825723939`, identical digest). |
| **5** | The submitted release is on `main`, accessible, deployed and reproducible. | **PASS** | Public GitHub repo (`https://github.com/ssiriwan/cpe334-approval-system`), tag `v1.0.0-final` on `main` (`2cf8869`), live Cloud Run `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` (`/api/health` = `2cf8869`), current `README.md`, `.env.example`, and Part D §7 setup summary. |
| **6** | Relevant UAT/change findings and known defects or debt are accounted for. | **PASS** | Approved changes `CR-01`..`CR-05`, `F-07 v1.1`, `F-10/F-11 v1.1`; Lab 6 defects `F-PB-01`/`02` fixed; Final UAT defect `D-UAT103-01` (`#127`, High) fixed in PR `#128` (`2cf8869`) and re-tested PASS by Pangtao Team (`14/14 PASS`, `Accepted with documented minor limitations`); `TD-01`..`TD-05` documented with impact & next actions. |
| **7** | The YouTube video link has view permissions for those with a link. | **PASS** | <https://youtu.be/GrBKqlsTZ3M> (Unlisted — anyone with the link can view), verified playable in logged-out Incognito on 13 Dec 2026; submitted separately on LEB2 and indexed in Part E. |

---

## 2. Version Freeze & Availability Statement

- **Assessed Release Freeze:** Tag **`v1.0.0-final`** points immutably to commit `2cf88693fbdcefdd12f490175f42873d41af4d70` on `main`. All subsequent PRs (`#126`, `#129`, `#130`, `#131`, `#132`, and this Final PDF/Part E PR) are documentation-only and merged with `[skip ci]` (or rolled back to digest `sha256:dfa82c776d1155065611d86a308d4ca22f65cb6e0e0f386938e4ccba94612deb`) so the live deployed application image and `/api/health` commit remain strictly pinned to `2cf8869`.
- **Availability Guarantee:** Both the public GitHub repository (`https://github.com/ssiriwan/cpe334-approval-system`) and the live Google Cloud Run deployment (`https://sd3cdaba1-4d7hbszvwq-as.a.run.app`, backed by Cloud SQL PostgreSQL) will remain live, unmodified, and accessible through the end of the course grading period.
- **Secret Hygiene:** Zero real passwords, JWT signing keys, session cookies, or GCP secrets appear in Git, this PDF, or the demonstration video. All test records are synthetic.
