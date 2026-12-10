# Pangtao `v1.0.0` Independent UAT — Execution Record (UAT Team: ปลวกแดง)

> **Release under test:** `v1.0.0` / commit `37b4793`, Cloud Run revision `pangtao-00014-jsk` (100% traffic, as supplied)
> **URL:** https://pangtao-vowtduxdha-as.a.run.app
> **Plan:** `yakginmomo/pangtao` @ `f0f10dd` → `docs/labs/lab-06/uat.md` (Added UAT, §A0–§A7)
> **Tester for this attempt:** Thanabun Tikaew (67070501021), ปลวกแดง — execution was by browser automation on the tester's behalf; Siriwan (67070501075) did not execute steps in this attempt and must be counted as tester only if present for the retest
> **Record status:** **INCOMPLETE — UAT-01..05 PASS (UAT-05 steps 3–4 completed on read-only retry), UAT-06 FAIL due to a tester execution error, UAT-07 PASS, UAT-08..14 BLOCKED/not run. A full §A4 reset and clean re-run are required.**

---

## 1. Session record (§A7.1, as supplied and re-verified)

| Item | Value |
| :--- | :--- |
| Reset run at (Bangkok) | 18:41 on the session date, 10 Dec 2026, as supplied by the Product Team (their earlier go-ahead messages contained `[YYYY-MM-DD HH:MM]` placeholders and were sent before the reset; the corrected go-ahead supplied `18:41`) |
| Revision serving 100% of traffic | `pangtao-00014-jsk` (as supplied) |
| Its commit; `git diff v1.0.0 <commit> -- server web prisma` empty? | `37b4793` (tag `v1.0.0`); empty — same commit, as supplied |
| Announced to the UAT Team at | after the 18:41 reset message |
| UAT start state re-verified by tester | **PASS before writing data:** Alice and Bob each had exactly the 9 seed accounts, every balance 0.00 ฿, `GET /api/v1/transactions` total = 0, History empty |

The earlier blocked attempt (finding `UATF-V1-01`, yakginmomo/pangtao#96) is superseded by this reset for data-state purposes: on this run Alice started clean. §1 of v1.1 remains the historical record of that first attempt.

## 2. Execution record (§A7.2)

PASS only if every step matched what was actually seen (with §A5 amendments). Automation timing artefacts were re-checked read-only where noted; no expected result was copied into "Actual".

| Case | Tester | Date/time (Bangkok) | Version checked | Actual result (summary) | First failed/blocked step | Result | Evidence |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| UAT-01 | Thanabun | 2026-12-10 | No `(67)`; Reports/Favorites present | Steps 1–9 matched: generic invalid-login banner for wrong/unknown, Alice→Dashboard with all 7 links, logout/back to login, ADMIN→`/admin/users` (only Users link), 4 anonymous APIs → 401 `UNAUTHENTICATED` | none | **PASS** | `EV-V1-00-version`, `EV-V1-01-7-admin` |
| UAT-02 | Thanabun | 2026-12-10 | same | Clean zero start; Bank opening `-100`/`100000000.01`/future-date each rejected with the expected message; 50,000 on 01 Dec saved; stale Tab 2 duplicate rejected “already has an opening balance” and unchanged after reload; Wallet 2,000 and Credit Card 3,500 openings saved; widget/API income/expense/net stayed 0 | none | **PASS** | `EV-V1-02-3-bank` |
| UAT-03 | Thanabun | 2026-12-10 | same | Salary receipt split 30,000+500 saved (Bank 80,500; Income +30,500); Wallet payment 2,250.50 → Wallet −250.50 with “Negative balance”, Cash 80,249.50; card charge 1,200 → Credit Card 4,700, Expenses 3,450.50; repayment 4,000 → Bank 76,500, Credit Card 700, widget unchanged; Summary This Month +30,500 / 3,450.50 / +27,049.50 | none | **PASS** | `EV-V1-03-4-repay` |
| UAT-04 | Thanabun | 2026-12-10 | same | Payment + Receive invalid allocation/amount/date/target checks all rejected or disabled exactly as specified; target groups matched §A5 amendments (incl. Transfer to/from and Borrow); nothing saved — History stayed “Showing 1–7 of 7” and balances unchanged | none | **PASS** | (no saving step; balances in following history) |
| UAT-05 | Thanabun | 2026-12-10 | same | Re-login persisted balances; History 1–7 newest-first; Show-lines expanded Dining 450.50 + Groceries 1,800.00; salary detail showed Receipt 30,500 with Salary 30,000 + Interest 500 (URL-A captured in-session, not printed here); Summary presets and Custom invalid/valid ranges matched; API summary returned satang income 3050000 / expense 345050 / net 2704950 | none (steps 3–4 passed on a read-only retry after a tester selector miss) | **PASS** | `EV-V1-05-2-history`, `EV-V1-05-4-detail` |
| UAT-06 | Thanabun | 2026-12-10 | same | Step 1 Bob clean/empty PASS. **Step 2 FAIL (tester execution error): the automation opened Bank Account instead of Wallet and saved a 0.00 opening on Bank Account.** Steps 3–9 then behaved as specified for the receipt/privacy checks (Bob receipt 1,000 “UAT bob private” Wallet 1,000; Alice gets Transaction not found / 404 `NOT_FOUND`; Alice totals unchanged), but History contains Bank opening + receipt, not Wallet opening + receipt | **step 2** | **FAIL (tester error, not asserted as a product defect)** | `EV-V1-06-1-bob-start`, `EV-V1-06-2-wrong-account-opening` |
| UAT-07 | Thanabun | 2026-12-10 | same | Admin users screen lacks financial data; typed `/`, `/transactions`, `/summary`, `/transactions/new` and Bob-receipt URL all end at `/admin/users` with no memo leak (URL-B step completed on read-only retry); admin financial APIs → 403 `FORBIDDEN`; admin users API total=3 with only public fields (no password hash); Alice `/admin/users` → “Not permitted / Your account does not have access to this page.”, API → 403 | none | **PASS** | `EV-V1-07-2-admin-urlb`, `EV-V1-07-7-not-permitted` |
| UAT-08 | — | — | — | Not run: automation aborted at the Alice→Bob session transition (Alice page was on a JSON API response with no Log out control) before any disable action. Bob was not disabled by this attempt | execution abort before step 1 completion | **BLOCKED** | — |
| UAT-09 | — | — | — | Not run (stopped after Phase C deviation; requires clean Bob/Alice sequence) | precondition/sequence | **BLOCKED** | — |
| UAT-10 | — | — | — | Not run; voided-payment id not obtained | precondition/sequence | **BLOCKED** | — |
| UAT-11 | — | — | — | Not run; URL-S / ID-A not obtained | precondition/sequence | **BLOCKED** | — |
| UAT-12 | — | — | — | Not run | precondition/sequence | **BLOCKED** | — |
| UAT-13 | — | — | — | Not run; no USER-C created, no password chosen | precondition/sequence | **BLOCKED** | — |
| UAT-14 | — | — | — | Not run as a case (individual 401/403 checks above do not substitute for the case; URL-S/ID-A do not exist) | precondition/sequence | **BLOCKED** | — |

## 3. Findings (§7.2 format)

### `UATF-V1-01` — reset precondition (previous attempt, now resolved for data state)
Filed as https://github.com/yakginmomo/pangtao/issues/96. On the corrected run the §A4 reset (18:41) **was** effective: both users re-verified at zero with transaction total 0 before UAT-02 wrote data. No new product finding is raised for the earlier not-reset ledger; it remains the historical blocker that required the corrected reset.

### UAT-06 step 2 — tester execution deviation (not a product finding)
- **Expected:** Bob Wallet opening balance `0` on M1.
- **Actual:** Tester automation clicked the Bank Account card's “Set opening balance” (the Cash section contains both accounts) and saved Bank Account opening 0.00 on 01 Dec 2026. Wallet still shows “Set opening balance”.
- **Impact:** UAT-06 cannot be PASS as executed; UAT-08 step 8's “Wallet 0.00 opening balance” expectation also cannot be met on this ledger without a reset (removing the Bank opening would void it and add a third history row, still not the expected two rows).
- **Action:** Correct the card-selection automation (choose the smallest-card button by test-id/structure), request a fresh full §A4 reset, and re-run the ordered session. Do not file this as a Pangtao product defect.

### UAT-08 abort — tester automation transition error (not a product finding)
After UAT-07 step 8 the Alice page was displaying raw JSON from `/api/v1/admin/users`, so the script's Log out locator timed out before UAT-08 step 1. No disable/enable action was performed. Recorded as BLOCKED execution, not a product FAIL.

## 4. Acceptance decision (§A7.3)

**Not Accepted (incomplete run).** UAT-01..05 and UAT-07 passed on the reset ledger, but UAT-06 failed as executed (tester error), UAT-08 was blocked, and UAT-09..14 were not run. No acceptance decision on the product is recorded until a clean ordered re-run (fresh §A4 reset → UAT-01..14) completes.

**Required next step:** Product Team re-runs §A4, confirms Alice and Bob at 0.00 with empty History (send the actual reset time), then the UAT Team re-runs UAT-01..14 in one ordered session with the corrected automation. USER-C (UAT-13) password, if created on the re-run, must be chosen by the tester, used only in-session, and never recorded.

## 5. Resume options (what the UAT Team can do without waiting idle)

The UAT Team does not need to wait idle: the automation defects that caused the UAT-06/UAT-08 deviations are already identified (choose the **smallest** card/row container, use `data-testid` selectors for history rows, and navigate to Dashboard before Log out instead of trying to log out from a raw JSON page). The retest scripts for UAT-09..14 can be prepared and selector-checked read-only in the meantime.

What cannot be fixed from the tester side is Bob's ledger state: his Bank Account now has a 0.00 opening balance (voiding it via F-12 would leave a Voided row and still break the expected 2-row history), so a clean UAT-06 step 2 requires a database reset of Bob at minimum. Two options, Product Team to choose and record in §A7.1:

| Option | Scope | Effect on recorded results |
| :--- | :--- | :--- |
| **A. Full §A4 reset (cleanest, recommended if strict order is required)** | Reset Alice + Bob per §A4 | UAT-01..14 re-run in one ordered session; prior PASS rows are superseded by the retest |
| **B. Bob-only reset (documented deviation, fastest)** | Delete only Bob's transactions/sessions/login_attempts and reactivate Bob; Alice untouched at her post-UAT-05 state (7 transactions) | UAT-01..05 + UAT-07 results stand; resume at corrected UAT-06, then UAT-08..14 in sequence. Deviation from “reset before every session” must be recorded by the Product Team in §A7.1 |

Until one option is confirmed with an actual reset timestamp, UAT-06/UAT-08 remain FAIL/BLOCKED as executed and no acceptance decision is recorded.

## 6. Version history
| Version | Date | Change |
| :--- | :--- | :--- |
| v1.0 | 10 Dec 2026 | Preparation before first go-ahead; passive check only. |
| v1.1 | 10 Dec 2026 | First attempt BLOCKED: Alice not reset (finding #96). |
| v1.2 | 10 Dec 2026 | Corrected 18:41 reset re-verified clean; UAT-01..05 PASS, UAT-07 PASS; UAT-06 FAIL (tester wrong-account opening), UAT-08 aborted/BLOCKED, UAT-09..14 not run. Full reset + clean re-run requested. No credential appears in this document or evidence filenames. |
| v1.3 | 10 Dec 2026 | Add §5 resume options: full §A4 reset (Option A) or documented Bob-only reset (Option B); tester-side automation fixes identified. |
