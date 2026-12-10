# Pangtao `v1.0.0` Independent UAT — Execution Record (UAT Team: ปลวกแดง)

> **Release under test:** `v1.0.0` / commit `37b4793`, Cloud Run revision `pangtao-00014-jsk` (100% traffic, as supplied)
> **URL:** https://pangtao-vowtduxdha-as.a.run.app
> **Plan:** `yakginmomo/pangtao` @ `f0f10dd` → `docs/labs/lab-06/uat.md` (Added UAT, §A0–§A7)
> **Tester for this re-run:** Thanabun Tikaew (67070501021), ปลวกแดง — steps executed by browser automation on the tester's behalf; Siriwan (67070501075) did not execute steps in this re-run and is asked to countersign via PR review
> **Record status:** **COMPLETE — UAT-01..14 all PASS on the clean 18:41 reset. Decision: Accepted.**

---

## 1. Session record (§A7.1)

| Item | Value |
| :--- | :--- |
| Reset run at (Bangkok) | 18:41, 10 Dec 2026, as supplied by the Product Team after their correction note (their first go-ahead messages were sent before the reset; the corrected message supplied this time) |
| Revision serving 100% of traffic | `pangtao-00014-jsk` (as supplied) |
| Its commit; `git diff v1.0.0 <commit> -- server web prisma` empty? | `37b4793`; empty — same commit (as supplied) |
| Announced to the UAT Team at | after the 18:41 reset message |
| Starting state re-verified by tester before writing data | **PASS:** Alice and Bob each had exactly the 9 seed accounts, every balance 0.00 ฿, `GET /api/v1/transactions` total = 0, History empty |

Earlier attempts on 10 Dec are superseded by this clean re-run: the first attempt was BLOCKED because Alice had not been reset (finding `UATF-V1-01`, yakginmomo/pangtao#96), and a second attempt was stopped after a tester-automation error opened Bob's Bank Account instead of Wallet at UAT-06 step 2. Both are recorded in the version history; neither is counted in the results below.

## 2. Execution record (§A7.2)

PASS only if every step matched what was actually seen (with §A5 amendments). Evidence screenshots are in `docs/labs/lab-06/evidence/v1/` as `EV-V1-NN-k.png`.

| Case | Tester | Date/time (Bangkok) | Version checked | Actual result (summary) | Result | Evidence |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| UAT-01 | Thanabun (ปลวกแดง) | 2026-12-10 | No `(67)`; Reports/Favorites present | Steps 1–9 matched: generic invalid-login banner (wrong + unknown), Alice→Dashboard with all 7 links, logout/back to login, ADMIN→`/admin/users` (only Users link), 4 anonymous APIs → 401 `UNAUTHENTICATED` with no data | **PASS** | `EV-V1-00-version`, `EV-V1-01-7-admin-final` |
| UAT-02 | Thanabun | 2026-12-10 | same | Clean zero start; Bank `-100` / `100000000.01` / future-date rejected with expected messages; 50,000 on 01 Dec saved; stale-tab duplicate rejected and unchanged after reload; Wallet 2,000 + Credit Card 3,500 openings saved; income/expense/net stayed 0 | **PASS** | `EV-V1-02-3-bank` |
| UAT-03 | Thanabun | 2026-12-10 | same | Salary split 30,000+500 saved (Bank 80,500; Income +30,500); Wallet spend 2,250.50 → Wallet −250.50 “Negative balance”, Cash 80,249.50; card charge 1,200 → Credit Card 4,700, Expenses 3,450.50; repayment 4,000 → Bank 76,500, Credit Card 700, widget unchanged; SummaryThis Month matches | **PASS** | `EV-V1-03-4-repay` |
| UAT-04 | Thanabun | 2026-12-10 | same | Payment and Receive allocation/amount/date/target checks all rejected or disabled exactly as specified, including §A5 target groups (Transfer to/from, Borrow); nothing saved — History stayed “Showing 1–7 of 7” | **PASS** | — |
| UAT-05 | Thanabun | 2026-12-10 | same | Re-login persisted balances; History 1–7 newest-first; Show-lines expanded Dining 450.50 + Groceries 1,800.00; salary detail (URL-A captured in-session) showed Receipt 30,500 with Salary 30,000 + Interest 500; Summary presets/Custom matched; API returned satang income 3050000 / expense 345050 / net 2704950 | **PASS** * | `EV-V1-05-2-history`, `EV-V1-05-3-lines`, `EV-V1-05-4-detail` |
| UAT-06 | Thanabun | 2026-12-10 | same | Bob clean start; Wallet opening 0.00 on 01 Dec saved; Bob receipt 1,000 “UAT bob private” → Wallet 1,000; Alice opening Bob's detail → “Transaction not found.” and API → 404 `NOT_FOUND` with no leak; Alice totals unchanged (Income +30,500); Bob receipt unchanged on reload | **PASS** | `EV-V1-06-1-bob-start`, `EV-V1-06-2-wallet-opening`, `EV-V1-06-6-alice-notfound` |
| UAT-07 | Thanabun | 2026-12-10 | same | Admin users screen has no financial data; typed `/`, `/transactions`, `/summary`, `/transactions/new`, Bob-receipt URL all end at `/admin/users` with no memo leak; admin financial APIs → 403 `FORBIDDEN`; admin users API total=3 with only public fields; Alice `/admin/users` → “Not permitted / Your account does not have access to this page.” | **PASS** * | `EV-V1-07-2-admin-urlb`, `EV-V1-07-7-not-permitted` |
| UAT-08 | Thanabun | 2026-12-10 | same | System Admin self-disable button disabled with tooltip “You cannot disable your own account”; Disable Bob → confirmation → Status Disabled; Bob open session revoked to `/login`; correct-password login got generic invalid banner; Enable → Active; Bob logs in again with Wallet 1,000.00 and History 1–2 of 2 (data intact) | **PASS** | `EV-V1-08-2-self-disable`, `EV-V1-08-4-disabled`, `EV-V1-08-8-bob-restored` |
| UAT-09 | Thanabun | 2026-12-10 | same | Savings created; duplicate name rejected; Loan to Bob / Loan from Mom created; Old Cash renamed to Old Wallet and archived (Archived (1)); target groups matched (Transfer to/Lend/Loan repayment); same-source line rejected; transfer 10,000, lend 2,000, repay 500, borrow 5,000 all saved with expected balances; Loans page totals 1,500 owed-to-me / 5,700 owed; Summary unchanged by transfers/loans | **PASS** | `EV-V1-09-2-duplicate`, `EV-V1-09-6-same-source`, `EV-V1-09-11-loans` |
| UAT-10 | Thanabun | 2026-12-10 | same | Bank opening edit −1 rejected, 55,000 saved (Bank 70,000); Savings opening 100 set then removed (back to 10,000, Set button returns); bills edit to Electricity 900 over-allocated (−200, save disabled) then total 1,400 saved and marked Edited (Credit Card 900); repayment 4,000 voided (Voided badge, no Edit/Void; Bank 74,000, Credit Card 4,900); voided edit URL → “already been voided”; opening-balance row → “Change it from the Dashboard”; History 1–12 of 12 with both voided rows | **PASS** | `EV-V1-10-5-edit-over`, `EV-V1-10-8-voided`, `EV-V1-10-11-history` |
| UAT-11 | Thanabun | 2026-12-10 | same | Category Dining → 1 match; Savings filter (URL-S captured) → 2 matches incl. voided opening; min>max inline error + Apply disabled; amount 1,000–1,500 → edited 1,400 payment; text SALARY (case-insensitive) → salary receipt; clear → 1–12; API min>max → 400 `VALIDATION_ERROR`; salary + dinner favorited, voided row has **no** favorite toggle; Favorites newest-first dinner then salary; Duplicate form prefilled (Wallet 2,250.50, Dining 450.50, Groceries 1,800.00, memo, today) with History capture at 12 before save (ID-A captured); save → Wallet 2,499.00, Expenses 5,901.00, History 1–13; Favorites still the original two | **PASS** * | `EV-V1-11-3-minmax`, `EV-V1-11-7-api-error`, `EV-V1-11-8-voided-row`, `EV-V1-11-10-duplicate-form`, `EV-V1-11-12-favorites` |
| UAT-12 | Thanabun | 2026-12-10 | same | After logout/re-login balances persisted; Reports by category Groceries 3,600.00 (61.01%), Dining 901.00 (15.27%), Electricity 900.00 (15.25%), Telecom 500.00 (8.47%), total 5,901.00; Summary This Month expenses agree at 5,901.00; invalid From>To message with table unchanged; monthly December Income 30,500 / Expense 5,901 / Net 24,599, other months 0; year 1999 rejected, year 2020 → “No income or expense recorded in 2020.” | **PASS** | `EV-V1-12-2-reports`, `EV-V1-12-5-monthly` |
| UAT-13 | Thanabun | 2026-12-10 | same | Invalid email/short password rejected with Create disabled; Carol created (Active, role User, password nowhere on screen; tester-chosen password used only in-session and not recorded); case-insensitive duplicate rejected (one Carol remains); admin API total=4 with Carol entry containing only id/email/displayName/role/isActive/createdAt; Carol logs in to an empty dashboard/history and out | **PASS** | `EV-V1-13-2-created`, `EV-V1-13-3-duplicate`, `EV-V1-13-5-carol-login` |
| UAT-14 | Thanabun | 2026-12-10 | same | Bob: Favorites empty, Loans has none of Alice's loans, Reports has none of Alice's 5,901.00 spending; URL-S as Bob → “That account was not found” with filter cleared; accountId API → 404 `NOT_FOUND`; ID-A detail/edit/duplicate as Bob → “Transaction not found.” with no leak; Bob admin API → 403; Admin typed financial routes all end at `/admin/users`; Admin 5 financial APIs → 403 `FORBIDDEN`; anonymous same 5 APIs → 401 `UNAUTHENTICATED`; logged out everywhere | **PASS** | `EV-V1-14-3-api`, `EV-V1-14-4-notfound`, `EV-V1-14-7-admin-api` |

\* Transparency notes (tester automation, not product defects): UAT-05 steps 3–4 and UAT-07 step 2.5 were completed on a read-only retry after selector/URL-construction misses (no data was changed by the retry). UAT-11 step 8's voided-row star absence was verified by row-scoped DOM check (`EV-V1-11-8-voided-row`), step 10 prefill by screenshot, and step 11 Wallet balance by accounts API (249900 satang). URL-A, URL-B, the voided-payment id, URL-S and ID-A were captured in-session for later steps and are not printed here.

## 3. Findings (§A7.3)

- **No open product findings from this clean re-run.** UAT-01..14 are PASS (14/14).
- `UATF-V1-01` / yakginmomo/pangtao#96 (Alice not reset in the first attempt) was resolved by the Product Team's corrective 18:41 reset, re-verified clean by the tester before UAT-02. Product Team triage/closure of #96 remains theirs.
- The aborted second attempt (tester wrong-account opening at UAT-06) and its automation fixes are superseded by this re-run; no product defect is claimed from them.

## 4. Acceptance decision (§A7.3)

| Item | Value |
| :--- | :--- |
| Release tested for the decision | `v1.0.0` / `37b4793`, revision `pangtao-00014-jsk`, reset 18:41 on 10 Dec 2026 (as supplied and re-verified clean) |
| Cases run | UAT-01..14 in order, one session, all PASS |
| Open findings | None from this re-run (#96 reset precondition resolved by the corrective reset) |
| Decision | **Accepted** |
| Conditions / accepted minor limitations | None |
| Recorded by | Thanabun Tikaew (67070501021), ปลวกแดง, 10 Dec 2026 (Bangkok). Siriwan (67070501075) did not execute steps in this re-run; countersignature is requested via PR review in the UAT Team repo. |

Session ended with all users logged out. The Product Team may now run the §A4 reset.

## 5. Version history
| Version | Date | Change |
| :--- | :--- | :--- |
| v1.0 | 10 Dec 2026 | Preparation before first go-ahead; passive check only. |
| v1.1 | 10 Dec 2026 | First attempt BLOCKED: Alice not reset (finding #96). |
| v1.2 | 10 Dec 2026 | Corrected 18:41 reset re-verified clean; UAT-01..05 + UAT-07 PASS, UAT-06 FAIL (tester wrong-account opening), UAT-08 aborted, UAT-09..14 not run. |
| v1.3 | 10 Dec 2026 | Resume options (full vs Bob-only reset) added. |
| v2.0 | 10 Dec 2026 | Clean re-run after fresh reset verified: UAT-01..14 all PASS, decision Accepted. No credential appears in this document or evidence filenames. |
