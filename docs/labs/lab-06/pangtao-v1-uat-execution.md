# Pangtao `v1.0.0` Independent UAT — Execution Record (UAT Team: ปลวกแดง)

> **Release under test (as supplied):** `v1.0.0` / commit `37b4793`, Cloud Run revision `pangtao-00014-jsk`
> **URL:** https://pangtao-vowtduxdha-as.a.run.app
> **Plan:** `yakginmomo/pangtao` @ `f0f10dd` → `docs/labs/lab-06/uat.md` (Added UAT, §A0–§A7)
> **Tester for this attempt:** Thanabun Tikaew (67070501021), ปลวกแดง — Siriwan (67070501075) did not execute steps in this attempt
> **Record status:** **BLOCKED after UAT-01 — §A4 reset precondition was not met for Alice; UAT-02..14 not run**

---

## 1. Go-ahead received, then precondition checked before mutating data

The Product Team sent the go-ahead three times with the same text. It supplied the revision/commit above, but the reset time was supplied literally as `[YYYY-MM-DD HH:MM]` (placeholder), so no actual reset timestamp exists in the handoff.

Before writing any UAT data, we verified the §A4 starting state read-only. Bob met it; Alice did not:

| Account | Expected after §A4 reset | Observed live (10 Dec 2026, Bangkok) |
| :--- | :--- | :--- |
| USER-A cash / accounts | every balance `0.00 ฿`, History empty | Cash **118,500.00 ฿**; Bank Account **103,498.00 ฿** (opening 55,000.00 ฿ on 01 Nov 2026); Savings **10,002.00 ฿**; Wallet **5,000.00 ฿**; Credit Card 0.00 ฿ with Set opening balance; Loan from Mom **5,000.00 ฿**; Loan to Bob **1,500.00 ฿** |
| USER-A history | `No transactions recorded yet.` | Non-empty; `GET /api/v1/transactions` (authenticated as Alice) returned `"total":11`; visible rows dated 27 Nov 2026, including voided rows |
| USER-B | every balance `0.00 ฿`, History empty | **Met**: all zero; history text `No transactions recorded yet.`; transactions API `"total":0` |

Evidence: `EV-V1-00-version.png` (Alice dashboard), `EV-V1-00-pre-alice-history.png` (Alice History), `EV-V1-00-pre-bob-dashboard.png` (Bob dashboard).

Because UAT-02..14 share Alice's ledger and every expected figure assumes the clean starting state (§A4/§A6), running them now would both produce invalid figures and write into a contaminated ledger. Per §A0 step 10 we stopped, recorded BLOCKED, and did not retry or "clean up" Alice's data ourselves.

## 2. UAT-01 completed before the blocker

UAT-01 steps 2–3 (one wrong password for Alice, one for an unknown email) were executed in the first partial run of this attempt; steps 1, 4–9 were then re-run/verified with proper waits. No further wrong-password attempts were made.

| Step | Actual result | Verdict |
| :---: | :--- | :---: |
| 1 | Redirected to `/login`; subtitle **“Log in to your Pangtao account”** with no `(67)` marker | PASS |
| 2 | `alice@example.test` + wrong password → banner **“Invalid email or password”**, still on `/login` | PASS |
| 3 | `nobody@example.test` + wrong password → exactly the same generic banner | PASS |
| 4 | Alice lands on `/`; top bar shows **Dashboard, Accounts, History, Favorites, Summary, Reports, Loans**, “Alice User”, **Log out** — this is the §A1 version check | PASS (`EV-V1-00-version.png`) |
| 5 | Log out → back on `/login` | PASS |
| 6 | Back-button/navigation attempt shows no Dashboard greeting; ends on `/login` | PASS |
| 7 | ADMIN lands on `/admin/users`; nav contains only **Users** (plus skip link), no Dashboard | PASS (`EV-V1-01-7-admin.png`) |
| 8 | ADMIN log out → `/login` | PASS |
| 9 | Anonymous `GET /api/v1/accounts`, `/transactions`, `/summary/income-expense`, `/admin/users` each → **401** `{"code":"UNAUTHENTICATED","message":"Authentication required"}` with no user/account/transaction data | PASS |

**UAT-01 verdict: PASS.** This verifies the deployed UI is the expected `v1.0.0` shape (Reports/Favorites present, `(67)` gone), but it does **not** verify the supplied revision/commit by itself.

## 3. Execution record (§A7.2)

PASS is only entered when every step matched what was actually seen (with §A5 amendments).

| Case | Tester (name, team) | Date/time (Bangkok) | Version checked | Actual result | First failed/blocked step | Result | Evidence IDs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| UAT-01 | Thanabun (ปลวกแดง) | 2026-12-10 | No `(67)`; Reports/Favorites present (EV-V1-00) | See §2 above | none | **PASS** | `EV-V1-00-login-final` (local), `EV-V1-00-version`, `EV-V1-01-7-admin` |
| UAT-02 | Thanabun (ปลวกแดง) | 2026-12-10 | same | Starting state already non-zero for Alice (see §1); opening-balance steps not attempted | step 1 (precondition) | **BLOCKED** | `EV-V1-00-version`, `EV-V1-00-pre-alice-history` |
| UAT-03 | — | — | — | Not run — depends on UAT-02 clean ledger | precondition | **BLOCKED** | — |
| UAT-04 | — | — | — | Not run — must save nothing on a clean ledger; cannot be judged on contaminated data | precondition | **BLOCKED** | — |
| UAT-05 | — | — | — | Not run; URL-A not obtained | precondition | **BLOCKED** | — |
| UAT-06 | — | — | — | Not run as a case (Bob's zero start was observed, but Alice-side steps require the UAT-02..05 sequence) | precondition | **BLOCKED** | `EV-V1-00-pre-bob-dashboard` |
| UAT-07 | — | — | — | Not run as a case (admin API denial was incidentally verified during UAT-01 checks, but the full case was not executed in sequence) | precondition | **BLOCKED** | — |
| UAT-08 | — | — | — | Not run — disable/re-enable must not be attempted on an unreset session | precondition | **BLOCKED** | — |
| UAT-09 | — | — | — | Not run | precondition | **BLOCKED** | — |
| UAT-10 | — | — | — | Not run; voided-payment id not obtained | precondition | **BLOCKED** | — |
| UAT-11 | — | — | — | Not run; URL-S / ID-A not obtained | precondition | **BLOCKED** | — |
| UAT-12 | — | — | — | Not run | precondition | **BLOCKED** | — |
| UAT-13 | — | — | — | Not run; no USER-C created | precondition | **BLOCKED** | — |
| UAT-14 | — | — | — | Not run as a case (one USER-B/admin API denial was checked during UAT-01, but URL-S/ID-A do not exist) | precondition | **BLOCKED** | — |

## 4. Finding report (§7.2 format)

| Field | Content |
| :--- | :--- |
| Issue ID | `UATF-V1-01` — GitHub: https://github.com/yakginmomo/pangtao/issues/96 (`bug` label requested; UAT account has READ-only permission on that repo, so a maintainer may need to apply it) |
| Title | `UAT-02 step 1: Alice ledger was not reset before the v1.0.0 UAT session` |
| Product (owning team) | Pangtao, team ผิงโหด |
| Reporter, team, date | Thanabun Tikaew (67070501021), ปลวกแดง, 2026-12-10 (Bangkok) |
| Tested version | As supplied: `v1.0.0` / `37b4793`, revision `pangtao-00014-jsk`; UI check: no `(67)`, Reports/Favorites present |
| Linked case / requirement | UAT-02 step 1; §A4 starting state; AC-04.1 (opening balances) |
| Preconditions and data | Go-ahead claimed §A4 reset done and Alice/Bob verified at 0.00 ฿ with empty History; reset time was supplied as the literal placeholder `[YYYY-MM-DD HH:MM]` |
| Steps to reproduce | 1) Log in as Alice. 2) Read Dashboard balances. 3) Open History / `GET /api/v1/transactions`. |
| Expected result | Every Alice balance 0.00 ฿; History empty; no opening balances |
| Actual result | Alice Cash 118,500.00 ฿ (Bank 103,498.00 with 55,000.00 opening, Savings 10,002.00, Wallet 5,000.00), Loan from Mom 5,000.00, Loan to Bob 1,500.00; transactions total **11**. Bob correctly starts at zero with total **0**. |
| Severity | **Major (execution blocker)** — UAT-02..14 cannot be accepted until the reset is actually applied and re-verified. Whether this is classified as a handoff defect vs product defect is for Product Team triage (cf. Lab 6 `UATF-01`). |
| Evidence | `EV-V1-00-version.png`, `EV-V1-00-pre-alice-history.png`, `EV-V1-00-pre-bob-dashboard.png` |
| Defect or enhancement | Defect against the §A4 handoff precondition (reset not effective for Alice). No product-code defect is asserted from this observation. |

## 5. Values not obtained (because the run stopped)

URL-A, URL-B, the voided-payment id, URL-S and ID-A were not obtained. USER-C was not created. No UAT-13 password was chosen or recorded.

## 6. Acceptance decision (§A7.3)

**Not Accepted — incomplete run.** UAT-01 PASS is recorded above, but UAT-02..14 are BLOCKED, so no acceptance decision can be recorded yet (§A0 step 14). Required next step: Product Team re-runs the §A4 reset, confirms Alice **and** Bob at 0.00 ฿ with empty History, sends the actual reset timestamp + revision, and the UAT Team re-runs UAT-01..14 in one ordered session on the reset ledger.

## 7. Version history
| Version | Date | Change |
| :--- | :--- | :--- |
| v1.0 | 10 Dec 2026 | Preparation before go-ahead; passive reachability check only. |
| v1.1 | 10 Dec 2026 | Go-ahead received; UAT-01 executed and PASS; §A4 precondition for Alice found not met; UAT-02..14 BLOCKED; finding `UATF-V1-01` recorded and filed as yakginmomo/pangtao#96 (`bug` label requested; READ-only account cannot apply labels). No credential appears in this document or evidence filenames. |
