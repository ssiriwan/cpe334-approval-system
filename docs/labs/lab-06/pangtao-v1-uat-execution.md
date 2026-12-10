# Pangtao `v1.0.0` Independent UAT — Execution Record (UAT Team: ปลวกแดง)

> **Release under test:** `v1.0.0` / commit `37b4793` · **URL:** https://pangtao-vowtduxdha-as.a.run.app
> **Plan:** `yakginmomo/pangtao` @ `f0f10dd` → `docs/labs/lab-06/uat.md` (Added UAT, §A0–§A7)
> **Testers:** Thanabun (67070501021), Siriwan (67070501075) — neither is in the Pangtao Product Team
> **Record status:** **NOT STARTED — waiting for the Product Team's reset/go-ahead message** (§A0 step 2)

---

## 1. Why no case has been executed yet

§A0 step 2 and the handoff message both require: *"The Product Team resets the data (§A4) and sends the reset time and the revision name. Do not start before that message."* No reset time or revision name has been received, so executing any case now would produce wrong expected figures (the ledger may not be clean) and would violate the handoff.

**Requested from the Product Team before the session starts:**
1. Reset run time (Bangkok) after the §A4 SQL is applied.
2. Cloud Run revision serving 100% of traffic and its commit, plus confirmation that
   `git diff v1.0.0 <commit> -- server web prisma` is empty.
3. Go-ahead message in this channel.

## 2. Passive pre-session check (no login, no data change)

| Check | Method | Observed |
| :--- | :--- | :--- |
| Service reachable | `GET /` | **HTTP 200**, 888 bytes |
| Lab 6 version marker absent | search response text for `(67)` | **absent** — consistent with `v1.0.0` (PR #90) |
| Pangtao branding present | search response text for `Pangtao` | present |

This is **not** the §A1 version check: that check is performed after logging in as USER-A on a desktop-width window, where the top bar must show **Dashboard, Accounts, History, Favorites, Summary, Reports, Loans** (capture `EV-V1-00`). It will be executed as UAT-01 step 4.

## 3. Execution record (§A7.2) — reserved, not yet filled

PASS is only entered when every step, including §A5 amendments, matched what was actually seen. No expected result has been copied into the "Actual result" column.

| Case | Tester | Date/time (Bangkok) | Version checked | Inputs used | Actual result | First failed step | PASS/FAIL/BLOCKED | Evidence |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| UAT-01 | T & Oum | — | pending `EV-V1-00` | wrong pw / unknown email / 2 valid logins | not started | — | NOT STARTED | `EV-V1-00` reserved |
| UAT-02 | Oum | — | — | 50,000 Bank; 2,000 Wallet; 3,500 Card; 999 duplicate | not started | — | NOT STARTED | `EV-V1-02-k` reserved |
| UAT-03 | Oum | — | — | salary 30,500; spend 2,250.50; charge 1,200; repay 4,000 | not started | — | NOT STARTED | `EV-V1-03-k` reserved |
| UAT-04 | T | — | — | allocation / amount / date / target boundaries | not started | — | NOT STARTED | `EV-V1-04-k` reserved |
| UAT-05 | T | — | — | history, detail, summary, re-login persistence → **URL-A** | not started | — | NOT STARTED | `EV-V1-05-k` reserved |
| UAT-06 | T & Oum | — | — | USER-B vs USER-A records → **URL-B** | not started | — | NOT STARTED | `EV-V1-06-k` reserved |
| UAT-07 | Oum | — | — | ADMIN denied financial data; `total` = rows | not started | — | NOT STARTED | `EV-V1-07-k` reserved |
| UAT-08 | Oum | — | — | disable / re-enable USER-B, session revocation | not started | — | NOT STARTED | `EV-V1-08-k` reserved |
| UAT-09 | Oum | — | — | Savings, Loan to Bob, Loan from Mom, transfers | not started | — | NOT STARTED | `EV-V1-09-k` reserved |
| UAT-10 | Oum | — | — | edit opening, edit 1,200→1,400, void 4,000 → void id | not started | — | NOT STARTED | `EV-V1-10-k` reserved |
| UAT-11 | T | — | — | Dining/Savings filters, favoriting, duplicate → **URL-S**, **ID-A** | not started | — | NOT STARTED | `EV-V1-11-k` reserved |
| UAT-12 | T | — | — | category report, monthly report, persistence | not started | — | NOT STARTED | `EV-V1-12-k` reserved |
| UAT-13 | Oum | — | — | ADMIN creates USER-C (private password, not recorded) | not started | — | NOT STARTED | `EV-V1-13-k` reserved |
| UAT-14 | T & Oum | — | — | USER-B / ADMIN / anonymous on added routes | not started | — | NOT STARTED | `EV-V1-14-k` reserved |

## 4. Values to capture during the session (§A0 step 8)

| Value | Source | Needed by |
| :--- | :--- | :--- |
| **URL-A** | UAT-05 step 4, "UAT salary" detail | UAT-05 |
| **URL-B** | UAT-06 step 5, USER-B's receipt | UAT-06, UAT-07 |
| Voided "UAT card repayment" id | UAT-10 step 7 URL | UAT-10 step 9 |
| **URL-S** | UAT-11 step 2, Savings filter URL | UAT-14 steps 2–3 |
| **ID-A** | UAT-11 step 10, original "UAT dinner and groceries" id | UAT-14 step 4 |

## 5. Handoff rules we will follow

- Two browsers/two sessions for UAT-06..08 and UAT-14; private window for anonymous API checks.
- Run UAT-01..14 **in order in one sitting**; a failure is captured once and later figure drift is noted, not double-failed.
- No login-rate-limit test (AC-01.12); password is copy-pasted, never written in an Issue, document, filename or screenshot.
- Each failure → GitHub Issue in `yakginmomo/pangtao`, label `bug`, title `UAT-NN step k: ...`, with §7.2 fields and a captioned screenshot named `EV-V1-NN-k.png` (no credential in the name).
- Decision (§A7.3) recorded by the UAT Team only, after any retest: Accepted / Accepted with minor limitations / Not Accepted. No Acceptance while Critical/Major is open or a case is BLOCKED.

## 6. Version history
| Version | Date | Change |
| :--- | :--- | :--- |
| v1.0 | 10 Dec 2026 | Preparation and honest NOT-STARTED status; passive reachability/version-marker check; execution table reserved. Awaiting reset/go-ahead. |
