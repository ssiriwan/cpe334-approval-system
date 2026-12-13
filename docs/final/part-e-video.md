# Demonstration Video Record & Timestamp Index (Part E)

> **CPE 334 Final Delivery — Part E (10 pts)** · **Issues:** #108, #113  
> **Team:** Pluak Daeng (Section 1) — Siriwan Yindeephot (`67070501075`, Oum) & Thanaboon Tikaew (`67070501021`, T)  
> **Assessed Final Release:** `v1.0.0-final` · Commit `2cf88693fbdcefdd12f490175f42873d41af4d70`  
> **Live Cloud Run Service:** `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` (Revision `sd3cdaba1-00021-f4n`, serving identical `2cf8869` image digest)

---

## 1. Published Video Metadata & Access Verification

| Field | Verified Final Record |
| :--- | :--- |
| **Video Title** | `CPE 334 Final Project Delivery — Corporate Approval System (Team Pluak Daeng \| Sec 1 \| v1.0.0-final)` |
| **YouTube Access Link** | <https://youtu.be/GrBKqlsTZ3M> |
| **Visibility & Access Check** | **Unlisted ("Anyone with the link can view")** — verified playable in a logged-out Incognito browser window on 13 Dec 2026 |
| **Duration** | **5:04** (within the 10-minute ceiling: Final Delivery §2 allows at most 10 minutes, and the course TA adjusted the §3.5 four-minute maximum to 10 minutes on 13 Dec 2026) |
| **Co-Presenters** | Siriwan Yindeephot (`67070501075`, Oum) & Thanaboon Tikaew (`67070501021`, T) — presenting together side-by-side in the same physical room and single camera frame, both visible on camera throughout the recording (not separate video-call windows) |
| **Assessed Release Shown** | Tag **`v1.0.0-final`** (`2cf8869`) deployed live at `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` (no mockups; live DB records created and persisted during recording) |
| **LEB2 Submission** | YouTube link submitted separately in LEB2 alongside this self-contained Final PDF |

---

## 2. Timestamp Index & Rubric Coverage

| Timestamp | Segment / Topic | Lead Presenter | Observable Evidence & Requirement Coverage |
| :---: | :--- | :---: | :--- |
| `0:00` | Introduction, Team & Release `v1.0.0-final` (`2cf8869`) | T & Oum | Both students introduce themselves (names & IDs), Theme 5, Cloud Run deployment URL, tag `v1.0.0-final (2cf8869)`, and verification strip (`98 automated tests · E2E 3/3 · Independent UAT 14/14 PASS`) |
| `0:11` | Roles, Permissions & Status Flow | T | Explains the 3 roles (`Requester`, `Reviewer`, `Admin`), server-enforced boundaries (`BR-01`, `BR-03`, `BR-05`), and full lifecycle strip (`BR-02`, `CR-05`) |
| `0:24` | End-to-End System Workflow & `BR-01` Rule | T | Walks through Submit -> Auto-Assign (`CR-04`) -> Decide/Return -> Immutable Audit History (`BR-06`) and `BR-01` no-self-approval rule |
| `0:39` | Three-Tier Architecture & GCP Cloud Run | T | Interactive architecture diagram: React client <-> Express API <-> Prisma <-> Cloud SQL PostgreSQL 17, Secret Manager, Artifact Registry, Cloud Run migrate job & WIF |
| `0:57` | Three-Sprint Scope Overview (`F-01` to `F-11`) | T | Summarizes all 11 baseline features across Sprints 1–3, business rules `BR-01..07`, and approved changes `CR-04`/`CR-05` |
| `1:16` | Live Demo: Create High-Value Request (`8,500 THB`) | Oum | On live Cloud Run (`oum.requester`), creates `Demo7` (`8,500 THB`, `EQUIPMENT`, `REQ-20261213-0007`) -> `PENDING`, Stage 1, auto-assigned to `Manager Hybrid` (`FR-02`, `BR-05`, `CR-04`) |
| `1:41` | Live Demo: Reviewer Returns Request (`F-06`) | Oum | Switches to `Manager Hybrid` (`/reviewer/pending`, `Stage 1 / 2`) -> selects **Return for Revision** with comment -> status becomes `RETURNED` (`F-06`, `BR-07`) |
| `2:01` | Live Demo: Requester Edits (`8,600 THB`) & Resubmits | Oum | Reloads as `oum.requester`, sees `RETURNED` banner -> updates amount to `8,600.00 THB` and clicks **Resubmit Request** -> returns to `PENDING` (`F-06`) |
| `2:15` | Live Demo: Stage-1 Approval -> `PENDING_STAGE2` | Oum | `Manager Hybrid` clicks **Approve** -> transitions to `PENDING_STAGE2` (`Stage 2 / 2`, auto-assigned to distinct Stage-2 reviewer `T Reviewer` — `F-07`) |
| `2:42` | Live Demo: Admin Reassigns Stage 2 (`F-10`) | Oum | `System Admin` (`/admin`) views 5 users (no `passwordHash`) and reassigns `REQ-20261213-0007` (Stage 2) to `Finance Reviewer`; verified on `oum.requester` after browser reload (`3:00`) |
| `3:08` | Live Demo: Stage-2 Approval, Persistence & Audit Trail | Oum | `Finance Reviewer` approves Stage 2 -> `APPROVED`; `oum.requester` reloads and inspects full append-only **Approval History** (`SUBMITTED` -> `RETURNED` -> `RESUBMITTED` -> `APPROVED` st1 -> `ADMIN_REASSIGNED` st2 -> `APPROVED` st2 — `F-05`, `F-07`, `NFR-03`) |
| `3:39` | Business Rules: Input Validation Rejection (`BR-04`) | T | Submits `Amount = 0` and empty description on `/requests/new` -> blocked with explicit near-field validation errors |
| `3:59` | Backend Proof: Self-Approval Blocked (`403` in DevTools) | T | `Manager Hybrid` opens own request `/reviewer/requests/<id>` and clicks **Submit Decision** -> **DevTools Network shows HTTP `403`** (`POST …/review`) and banner `SELF_APPROVAL_NOT_ALLOWED` (`BR-01`) |
| `4:26` | Role Access Boundary: Requester -> `/admin` (`403`) | T | `oum.requester` navigates directly to `/admin` -> blocked with `403 — Forbidden` (`F-10`, `BR-05`) |
| `4:39` | Closing Summary & Disclosed Minor Limitations | Oum & T | Summarizes completed `F-01`–`F-11` scope and honestly discloses container-local attachment storage across Cloud Run revisions (while PostgreSQL request & history persist) and no separate UI log screen for Admin role changes |

---

## 3. Part E Readiness & Verification Checklist (`#113` -> `#108`)

- [x] Both students (`Siriwan Yindeephot` & `Thanaboon Tikaew`) appear together in the same frame and share narration cleanly.
- [x] Live deployed `v1.0.0-final` (`2cf8869`) Cloud Run product executed end-to-end (no mockups, no secrets on screen).
- [x] Major workflows, durable database persistence (reload + audit timeline), business rules, and live backend `403` rejection shown.
- [x] Closing states completed scope and honest known limitations.
- [x] Uploaded to YouTube as **Unlisted ("Anyone with the link can view")** and verified playable in a logged-out Incognito window (`https://youtu.be/GrBKqlsTZ3M`).
- [x] Title, link, assessed release, and complete timestamp index embedded here in Final PDF Part E.
