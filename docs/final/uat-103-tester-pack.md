# Final Independent UAT Tester Pack for Pangtao Team (#103)

> **Product Team:** Oum (`67070501075`, `@ssiriwan`) and T (`67070501021`, `@thhanabun`)
> **UAT Team (executing these cases):** Pangtao team (`yakginmomo/pangtao`) — independent tester for the final release
> **Issue:** #103 · **Pack author:** T · **Status:** EXECUTED — 14/14 PASS, decision **Accepted with defects** (see §5–§7 below; verbatim record in `docs/final/uat-103-execution-log.md`, evidence in `docs/final/evidence/uat103/`).

Thank you for acting as our independent UAT team for the final release (in Lab 6 we performed the reciprocal role on your Pangtao v1.0.0 release). These cases were authored by us for **our** product, following the Final Delivery requirement to reuse the Lab 6 independent UAT journeys where relevant and to re-test affected journeys after Sprint 2/3 changes.

---

## 1. Version and handoff

| Item | Value |
| :--- | :--- |
| Application | CPE 334 Theme 5 — Workflow and Approval System (corporate expense & purchase requests) |
| Repository | <https://github.com/ssiriwan/cpe334-approval-system> |
| Public (deployed) URL | <https://sd3cdaba1-4d7hbszvwq-as.a.run.app> |
| Baseline release | tag `v1.0.0-final` → commit `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (release PR #125 merge, #106) |
| Running commit (health) | `a20677822c2efa341a97e5fca2db2c81d6a89a0d` — verified via `GET /api/health` on 11 Dec 2026 ICT (equals tag target) |
| Deployed revision | `sd3cdaba1-00017-6v9` (latest, 100% traffic; re-check before each case) |
| Accepted-for-test scope | **Final product, Sprints 1–3:** auth/session, request creation, my-requests/isolation, assigned review & decision, self-approval/state/assignment guards, append-only history, return-for-revision & resubmission, multi-stage approval, attachments, search/filter/reporting, admin user/role/assignment |
| Handoff date | _filled when sent_ |

### 1.1 Release gate (Product Team completes before Pangtao starts)

- [x] Release PR `sprint-3-staging → main` merged (#106, PR #125 merge commit `a206778…`); tag `v1.0.0-final` pushed at that commit
- [x] Deployed from the tagged release; `GET /api/health` commit == tag target (`a20677822c2efa341a97e5fca2db2c81d6a89a0d`, revision `sd3cdaba1-00017-6v9`)
- [x] Database migrated to release; demo seeding triggered in the same deploy run (`demo=true`) — deploy run 48626281660 **success** (migrate+seed job completed the demo-account upserts from Secret Manager passwords; public smoke test passed). Account logins themselves are first exercised by the UAT Team in UAT103-01.
- [x] “Ready” signal sent to Pangtao with: deployed URL, health commit, revision, execution window (sent 11 Dec 2026; Pangtao round 1 started 14:41 ICT; round 2 after the #128 fix deploy)

> Deployment history (kept honest): the first deploy attempt after the release merge (run 48621362631) failed at the migration job because the Cloud SQL instance was STOPPED (`P1001`, proxy `409 invalidState`); the service was left untouched serving the previous revision. The instance was then started (`activationPolicy: ALWAYS`), and the redeploy+seed run 48626281660 succeeded. Do not start execution until the final checkbox above is sent.

### 1.2 Safe test accounts (labels only — passwords sent privately, separately)

| Label | Email | Role | Notes |
| :--- | :--- | :--- | :--- |
| Requester | `oum.requester@cpe334.local` | `REQUESTER` | Creates/tracks requests; must not be able to review |
| Reviewer-A | `t.reviewer@cpe334.local` | `REVIEWER` | Primary reviewer for `EQUIPMENT`/`TRAVEL` (in-hours, ≤ 5,000 THB) |
| Reviewer-B | `manager.hybrid@cpe334.local` | `REVIEWER` | Primary for `SOFTWARE`/`SUPPLIES`; escalation reviewer for > 5,000 THB; used for self-approval case |
| Reviewer-C | `finance.reviewer@cpe334.local` | `REVIEWER` | Distinct stage-2 reviewer for multi-stage (F-07) |
| Admin | `admin@cpe334.local` | `ADMIN` | User/role/assignment management only; must never decide a request |

**Never** write a password, token or connection string in the returned results, a filename, or a screenshot.

### 1.3 Data setup, sequencing, cleanup and freeze

- **Synthetic data only.** Prefix every title with `UAT103-` so your records are separable. There is no delete endpoint — **return the list of every `requestNo` you created** with your results.
- **Run in this order:** 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 13 → 09 → 10 → 11 → 12 → 14. Later cases depend on records from earlier ones (noted per case).
- **Freeze:** after the “ready” signal the Product Team will not redeploy, reset data, or change accounts during your session — except the single planned restart/redeploy inside case 14, which we trigger at the agreed moment. If you are blocked, tell us before improvising; a blocked case recorded honestly is a valid result.
- **API checks from your logged-in browser:** where a case says “via API”, run it in the logged-in tab’s DevTools console, e.g. `await fetch('/api/...', {credentials:'include'})`, or with any API client using the session cookie. Do not paste cookies/tokens into evidence.
- **Assignment note:** the assigned reviewer is deterministic by category, amount and Bangkok time (in-hours ≤ 5,000 THB → category primary; > 5,000 THB or outside 08:00–17:59 ICT → `manager.hybrid`; if that reviewer is the requester, it falls back to the other reviewer). Always record the assignee actually shown — do not assume.

---

## 2. Cases

| ID | Journey | Expected observable result | Evidence |
| :--- | :--- | :--- | :--- |
| UAT103-01 | Session lifecycle (F-01) | Logged-out → login required/401; login → My Requests; reload keeps session; logout → protected pages require login again; `/api/auth/me` returns user **without** `passwordHash` (401 after logout) | EV-UAT103-01 |
| UAT103-02 | Create valid request (F-02/BR-04/BR-05) | Success; `PENDING`; unique `requestNo`; assignee shown; `SUBMITTED` history | EV-UAT103-02 |
| UAT103-03 | Boundary rejection (BR-04) | Amount `0`, 2-char title, non-whitelist category, empty description each rejected `400 VALIDATION_ERROR` with field detail; no new record | EV-UAT103-03 |
| UAT103-04 | Data isolation (F-03/BR-03) | A non-owner/non-assignee opening another user’s detail URL gets `403 ACCESS_DENIED`, no private fields | EV-UAT103-04 |
| UAT103-05 | Assigned-only queue (F-04/BR-05) | Non-assignee’s pending queue excludes the request; assignee’s queue lists it `PENDING` | EV-UAT103-05 |
| UAT103-06 | Return & resubmit (F-06) | Assignee “Return for Revision” + comment → `RETURNED` + history; requester edits + resubmits → actionable again, `RESUBMITTED` history, edited values | EV-UAT103-06 |
| UAT103-07 | Multi-stage (F-07) + admin stage-2 reassignment (F-10) | > 5,000 THB: stage-1 approve → `PENDING_STAGE2` (not final); admin reassigns stage 2 → `ADMIN_REASSIGNED`; stage-2 approve → `APPROVED`; both approvals in history by distinct actors | EV-UAT103-07 |
| UAT103-08 | Attachment (F-08) | Owner uploads a small synthetic PNG → listed; download returns same file; an unrelated user fetching it → `403` | EV-UAT103-08 |
| UAT103-13 | Decision validation (BR-07) | REJECT with empty comment and with 2-char comment → `400 VALIDATION_ERROR`; request stays `PENDING` | EV-UAT103-13 |
| UAT103-09 | Reject + state guard + audit (F-04/F-05/BR-02/BR-06) | Assignee rejects with comment → `REJECTED` + history carrying the comment; second decision → `400 INVALID_STATE_TRANSITION`, no new history | EV-UAT103-09 |
| UAT103-10 | Forbidden decisions (BR-01/BR-03/BR-05) | (a) REQUESTER review → `403 FORBIDDEN`; (b) REVIEWER deciding **own** request → `403 SELF_APPROVAL_NOT_ALLOWED`; (c) unrelated REVIEWER → `403 ACCESS_DENIED`; statuses unchanged | EV-UAT103-10 |
| UAT103-11 | Filter & reporting (F-09) | Filtered list matches category/status; SummaryCard count/total equal the filtered records; filtered URL + results survive reload | EV-UAT103-11 |
| UAT103-12 | Admin (F-10) | Users list; role change persists + revert; pending reassignment persists; terminal reassignment → `400`; ADMIN deciding → `403`; non-admin `/admin` → forbidden | EV-UAT103-12 |
| UAT103-14 | Persistence & health (F-11/NFR-03/NFR-06) | After the agreed restart/redeploy, the case-07 request + full history are unchanged; `/api/health` shows the same release commit | EV-UAT103-14 |

### 2A. Numbered actions (synthetic inputs)

**UAT103-01 — Session.** (1) Logged out, open `/requests/my`. (2) Log in as Requester → lands on My Requests. (3) Reload → still logged in. (4) `GET /api/auth/me` → your user, no `passwordHash` field. (5) Log out → `/requests/my` requires login; `/api/auth/me` → `401 UNAUTHORIZED`.

**UAT103-02 — Create.** (1) Login Requester. (2) New Request: title `UAT103 laptop for finance team`, amount `1500.00`, category `EQUIPMENT`, description `UAT103 case 02 synthetic`. (3) Submit → success. (4) My Requests: top row `PENDING` with `requestNo`; note it. (5) Open detail: assignee name/email + history `SUBMITTED` by you. Record assignee + requestNo for later cases.

**UAT103-03 — Boundaries.** As Requester try separately: amount `0`; title `AB`; empty description (UI); category outside `EQUIPMENT|TRAVEL|SOFTWARE|SUPPLIES` (via API). Expected: `400 VALIDATION_ERROR` naming the field; My Requests count unchanged after each.

**UAT103-04 — Isolation.** (1) Login Reviewer-B (`manager.hybrid`), create `UAT103 owner only check` (any valid inputs), note its detail URL/`requestId`. (2) Logout; login Requester; paste that URL → forbidden (`403 ACCESS_DENIED`), none of its fields shown. (3) Back as Reviewer-B: request unchanged.

**UAT103-05 — Queue.** (1) Login a reviewer who is **not** case-02’s assignee → Pending Reviews does not list case-02. (2) Login case-02’s assignee → queue lists it `PENDING` with stage indicator.

**UAT103-06 — Return/resubmit.** (1) As case-02 assignee open it, choose **Return for Revision**, comment `UAT103 please revise description`, submit → `RETURNED` visible + history entry. (2) As Requester open it, edit description to `UAT103 revised` (and amount to `1600.00`), resubmit → pending again, history shows `RESUBMITTED`, edited values visible.

**UAT103-07 — Multi-stage.** (1) As Requester create title `UAT103 stage2 equipment`, amount `8600.00`, `SOFTWARE`, description `UAT103 case 07 synthetic`. *(Erratum acknowledged 11 Dec 2026: the word “equipment” in the title is only a label — using the inputs exactly as written (`SOFTWARE`, `8600.00`) is correct; routing is driven by category + amount, not by the title.)* (2) Stage-1 assignee (shown on detail; expect escalation reviewer) opens it, **Approve** + comment `UAT103 stage1 ok` → `PENDING_STAGE2`, **not** APPROVED. (3) As Admin open `/admin`, reassign this request’s stage 2 to Reviewer-C (`finance.reviewer`) → success + `ADMIN_REASSIGNED` history. (4) As Reviewer-C approve + comment `UAT103 stage2 ok` → `APPROVED`; history shows both approvals by distinct actors. Note the `requestNo` for case 14.

**UAT103-08 — Attachment.** (1) As owner (Requester) of case-06’s request, upload a small synthetic `.png` from the detail/edit view. (2) Attachment listed; download → same file opens. (3) As an unrelated user (e.g. a reviewer who is not its assignee), fetch the attachment/detail → `403`.

**UAT103-13 — Decision validation.** (1) As Requester create fresh `UAT103 decision check`, `SUPPLIES`, `800.00`. (2) As its assignee: REJECT with empty comment → `400 VALIDATION_ERROR`. (3) REJECT with comment `no` → `400 VALIDATION_ERROR`. (4) Request still `PENDING`, no decision history added.

**UAT103-09 — Reject + state guard.** (1) As Requester create fresh `UAT103 reject me`, `SUPPLIES`, `1200.00`. (2) As assignee REJECT + comment `UAT103 reject-check` → `REJECTED`; history `REJECTED` carries the comment. (3) Try to decide it again → `400 INVALID_STATE_TRANSITION`; history count unchanged.

**UAT103-10 — Forbidden decisions.** (a) As Requester attempt the review action/route → `403 FORBIDDEN`. (b) As Reviewer-B create your **own** valid request (`UAT103 self check`, `EQUIPMENT`, `900.00`); then attempt to approve it → `403 SELF_APPROVAL_NOT_ALLOWED` (must fire even though it is not assigned to you). (c) As Reviewer-C attempt to decide case-02’s request → `403 ACCESS_DENIED`. Confirm all three statuses unchanged afterwards.

**UAT103-11 — Filter/report.** (1) As Requester on My Requests filter Category=`EQUIPMENT`, Status matching your case-02/06 request. (2) SummaryCard count + total amount: compare against the listed rows (count them; sum the amounts). (3) Reload → same filtered URL/results. (4) Clear filters → full list returns.

**UAT103-12 — Admin.** (1) As Admin open `/admin` → all seeded users listed with roles. (2) Change Reviewer-C's role to `REQUESTER`, confirm it persists (users list after reload shows the new role), change back to `REVIEWER` immediately. *(Clarified 11 Dec 2026: the role change also writes an `ADMIN_ROLE_CHANGED` audit row in the database in the same transaction, but the final product exposes history only per-request (`GET /api/requests/:id/history`); system-level audit rows have no UI/API viewer in this release. Verify persistence via the users list — do not fail this step for the missing viewer; record the clarification as the actual result for that sub-point.)* (3) Reassign one still-pending request (e.g. case-13’s if still pending, else create `UAT103 admin check`) to another eligible reviewer → detail/queue shows the new assignee; reassign back if needed for later cases. (4) Try to reassign case-07’s APPROVED request → rejected (`400`). (5) As Admin attempt to approve any request → `403 FORBIDDEN`. (6) As non-admin open `/admin` → forbidden page. **Run this case last among functional cases; revert every change you made.**

**UAT103-14 — Persistence/health (last, agreed timing).** (1) Note case-07 `requestNo` + history count/actions. (2) Tell the Product Team “ready for restart check”; we trigger the agreed restart/redeploy. (3) Re-open the request: identical status + full history. (4) `GET /api/health` → same release commit as §5.

---

## 3. Stop conditions and clarifications

Stop and record **BLOCKED** (never force a verdict) if: login fails for a seeded account; the deployed version does not match §5; a needed record cannot be created; or an expected result is ambiguous. Ask us **before** testing when behaviour is unclear — and record the clarification with your results. A tester-side mistake (wrong input, wrong account) is recorded as such with a clean re-run; keep both attempts visible.

### 3A. Clarifications asked and answered (recorded 11 Dec 2026, verbatim from the returned log)

Product Team answers recorded in [#103](https://github.com/ssiriwan/cpe334-approval-system/issues/103#issuecomment-7614135645); pack fixes in PR #126 (`0c62188`).

| # | Question | Product Team answer |
| :--- | :--- | :--- |
| 1 | Revision and reset/seed before the session | Revision `sd3cdaba1-00017-6v9` (health `a206778`, = tag at the time). No reset: deploy run `48626281660` did migrations + upsert seed of the 5 accounts; earlier synthetic data kept. |
| 2 | UAT103-07 title "equipment" vs category `SOFTWARE` | Use inputs as written; the title is only a label (our erratum). Routing depends on `SOFTWARE` + `8600.00`. |
| 3 | Decision wording | Use pack §6 wording: Accepted / Accepted with defects / Rejected. Course "Accepted with documented minor limitations" = Accepted with defects; "Not Accepted" = Rejected. |
| 4 | UAT103-12 "audit entries appear" | The final release has no page or API for role-change audit (`ADMIN_ROLE_CHANGED` rows have no request, so they never appear in per-request history). Verify via the users list and record the clarification as the actual; not a failure. We list it as a known limitation. |

UAT103-14 timing: the redeploy of the #127 fix serves as the restart (agreed in issue #103). Because the #128 fix deploy is the restart, the expected `/api/health` commit is the **new commit announced on #103** (`2cf8869…`), not `a206778`.

## 4. What “done” means for #103

Tester names, session date/times (ICT), tested commit/version, deployed URL/revision, per-case expected/actual/PASS-FAIL-BLOCKED, and evidence IDs are complete in §5–§6; every FAIL appears in §7 with severity; created `requestNo`s are listed. The Product Team commits your returned record **verbatim** as the execution evidence (verdicts are never edited by us), triages defects, and — for any fix — deploys a **new** version and asks you to re-test only the affected cases. No unresolved critical defect will be left undisclosed in our submission.

## 5. Execution record (returned verbatim from the UAT Team log, 11 Dec 2026)

| Field | Value |
| :--- | :--- |
| Tester(s) name(s) / team | Chawin, Supichaya — Pangtao team |
| Method | Scripted API calls (curl, one cookie session per account) against the deployed URL; UI-only sub-steps checked in a browser by the testers (see "Browser checks" in §6) |
| Tested commit / release tag | Round 1 (cases 01–13): `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`v1.0.0-final` at the time; `/api/health` 14:11 and 14:38 ICT). Round 2 (case 14, case 08 re-test): `2cf88693fbdcefdd12f490175f42873d41af4d70` (PR #128 merge; `v1.0.0-final` moved here by the Product Team; `/api/health` 19:59 ICT) |
| Deployed URL / revision | https://sd3cdaba1-4d7hbszvwq-as.a.run.app / round 1 `sd3cdaba1-00017-6v9`, round 2 `sd3cdaba1-00018-nm2` |
| Session started / finished (ICT) | 2026-12-11 round 1 14:41:28 / 14:44:35; round 2 19:59:39 / 20:00:18 (browser UI sub-steps done by 20:03 ICT) |
| Data reset before session? | No data deleted. Deploy run `48626281660` applied migrations and an upsert seed of the 5 accounts only; earlier synthetic data remains. No redeploy/reset during sessions except the agreed UAT103-14 redeploy (the #128 fix deploy). |

Ran inside 08:00–17:59 ICT (assignment window).

## 6. Results (UAT Team fills Actual / Verdict / Evidence / Time — do not edit Expected)

| Case | Expected (see §2) | Actual (observed, verbatim from returned log) | Verdict | Evidence ID | Time (ICT) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| UAT103-01 | Session lifecycle | Logged out: `GET /api/requests/my` and `/api/auth/me` → `401 UNAUTHORIZED`. Login Requester → `200`, user `{id,email,name,role}`. Repeat `/api/auth/me` with same session → `200`, same user; response has no `passwordHash` field. Logout → `200 "Logged out."`; session cookie removed; `/api/auth/me` and `/api/requests/my` → `401`. | PASS | EV-UAT103-01-api, EV-UAT103-01-ui | 14:41:28–14:41:39 |
| UAT103-02 | Create valid request | `POST /api/requests` (title `UAT103 laptop for finance team`, `1500.00`, `EQUIPMENT`, `UAT103 case 02 synthetic`) → `201`, `REQ-20261211-0001`, `PENDING`, stage 1, assignee T Reviewer (`t.reviewer`). Top row of My Requests; count after create 20 (count before not captured). History: `SUBMITTED` by Oum Requester. | PASS | EV-UAT103-02-api | 14:41:52 |
| UAT103-03 | Boundary rejection | Amount `0` → `400 VALIDATION_ERROR` (`amount`); title `AB` → `400` (`title`); description `""` → `400` (`description`); category `FOOD` → `400` (`category`). My Requests count stayed 20. | PASS | EV-UAT103-03-api, EV-UAT103-03-ui | 14:42:03 |
| UAT103-04 | Data isolation 403 | Reviewer-B created `UAT103 owner only check` (`500.00`, `TRAVEL`) → `REQ-20261211-0002`, assignee `t.reviewer`. Requester `GET` detail / history / attachments → all `403 ACCESS_DENIED`, no request fields in body. Reviewer-B detail afterwards: `PENDING`, unchanged. | PASS (API) | EV-UAT103-04-api | 14:42:11–14:42:18 |
| UAT103-05 | Assigned-only queue | Pending queue: Reviewer-B (count 1) and Reviewer-C (count 0) do not list REQ-0001; Reviewer-A (assignee) lists it `PENDING`, stage 1. | PASS (API) | EV-UAT103-05-api | 14:42:12 |
| UAT103-06 | Return & resubmit | Reviewer-A `return` with `UAT103 please revise description` → `RETURNED`; history `RETURNED` by `t.reviewer` with the comment. Requester `resubmit` (description `UAT103 revised`, amount `1600.00`) → `PENDING`, stage 1; detail shows `1600.00` / `UAT103 revised`; history `SUBMITTED, RETURNED, RESUBMITTED`; back in Reviewer-A queue with `1600.00`. | PASS (API) | EV-UAT103-06-api | 14:42:26–14:42:27 |
| UAT103-07 | Multi-stage approval | Requester created `UAT103 stage2 equipment` (`8600.00`, `SOFTWARE`) → `REQ-20261211-0003`, stage-1 assignee `manager.hybrid`. Stage-1 APPROVE `UAT103 stage1 ok` → `PENDING_STAGE2` (stage 2, auto-assigned `t.reviewer`), not APPROVED. Admin reassigned stage 2 to `finance.reviewer` → `200`, history `ADMIN_REASSIGNED` (stage 2). Reviewer-C APPROVE `UAT103 stage2 ok` → `APPROVED`. History (4): `SUBMITTED`(oum) · `APPROVED` st1 (manager.hybrid) · `ADMIN_REASSIGNED` st2 (admin) · `APPROVED` st2 (finance.reviewer). Tester mistake: first reassignment call used a wrong path (`/api/requests/:id/assignment` → `404` route not found); clean re-run on `/api/admin/requests/:id/assignment`. | PASS (API) | EV-UAT103-07-api | 14:42:35–14:42:44 |
| UAT103-08 | Attachment upload/download/access | Requester (owner) upload of a valid 70-byte synthetic PNG (`image/png`, field `file`) to REQ-0001 → **`500 INTERNAL_ERROR`** "An unexpected error occurred."; retry at 14:43:14 → `500` again. Attachment list stays `[]`. Control: a `text/plain` upload is correctly rejected `400 INVALID_ATTACHMENT_TYPE`, so auth/ownership/file/MIME/size checks pass and the failure is in the store step. Step 2 (list/download) and step 3 (unrelated user → 403 on the file) could not run: no attachment exists. Unrelated Reviewer-B listing REQ-0001's attachments → `403 ACCESS_DENIED`. | **FAIL** (D-UAT103-01) | EV-UAT103-08-api | 14:42:57–14:43:15 |
| UAT103-13 | Decision validation | Requester created `UAT103 decision check` (`800.00`, `SUPPLIES`) → `REQ-20261211-0004`, assignee `manager.hybrid`. REJECT with `""` → `400 VALIDATION_ERROR` (`comment`); REJECT with no comment → `400`; REJECT with `no` → `400`. Still `PENDING`, history only `SUBMITTED`. | PASS (API) | EV-UAT103-13-api | 14:43:34–14:43:35 |
| UAT103-09 | Reject + state guard + audit | Requester created `UAT103 reject me` (`1200.00`, `SUPPLIES`) → `REQ-20261211-0005`, assignee `manager.hybrid`. REJECT `UAT103 reject-check` → `REJECTED`; history `REJECTED` carries the comment (2 entries). Second APPROVE → `400 INVALID_STATE_TRANSITION`; return → `400 INVALID_STATE_TRANSITION`; history still 2. | PASS (API) | EV-UAT103-09-api | 14:43:35–14:43:36 |
| UAT103-10 | Forbidden decisions (a/b/c) | (a) Requester `POST /review` on REQ-0001 → `403 FORBIDDEN`. (b) Reviewer-B created `UAT103 self check` (`900.00`, `EQUIPMENT`) → `REQ-20261211-0006`, assignee `t.reviewer`; Reviewer-B APPROVE → `403 SELF_APPROVAL_NOT_ALLOWED`. (c) Reviewer-C APPROVE REQ-0001 → `403 ACCESS_DENIED`. After: REQ-0001 `PENDING` (history 3), REQ-0006 `PENDING` (history 1). | PASS (API) | EV-UAT103-10-api | 14:43:45–14:43:46 |
| UAT103-11 | Filter & reporting persistence | Requester filter `category=EQUIPMENT&status=PENDING` → 14 rows, all EQUIPMENT/PENDING; summed amounts 17,046,630.69 THB. Summary endpoint with same filter: count 14, amountTotal `17046630.69` (match). Cleared filters: list 23 = summary 23. Browser: SummaryCard, reload persistence and clear filters checked (see Browser checks). | PASS | EV-UAT103-11-api, EV-UAT103-11-ui | 14:43:53–14:43:54 |
| UAT103-12 | Admin management | (1) 5 seeded users listed with roles. (2) Reviewer-C → `REQUESTER` (`200`, persisted in users list; Reviewer-C's queue now `403`) → back to `REVIEWER` within 1 s (persisted; queue `200`). Audit entries: no page or endpoint shows role-change audit; per Product Team clarification 4 this is recorded as observed, verified via the users list instead, and not a failure (they log it as a known limitation). (3) REQ-0004 reassigned `manager.hybrid` → `t.reviewer` (moved between queues), then **reverted** to `manager.hybrid`; two `ADMIN_REASSIGNED` history entries. (4) Reassign APPROVED REQ-0003 → `400 INVALID_STATE_TRANSITION`. (5) Admin APPROVE REQ-0004 → `403 FORBIDDEN`; still `PENDING`. (6) Requester and Reviewer-A `GET /api/admin/users` → `403 FORBIDDEN`. All changes reverted. | PASS | EV-UAT103-12-api, EV-UAT103-12-ui | 14:44:20–14:44:35 |
| UAT103-14 | Persistence & health | Restart = Product Team's #128 redeploy (agreed). Before: REQ-0003 `APPROVED`, stage 2, 4 history entries. After (revision `sd3cdaba1-00018-nm2`): `APPROVED`, stage 2, same amount/category/title, 4 history entries identical (action, stage, actor, comment). `/api/health` = `2cf88693…` = announced commit (agreed expected). Existing session still valid after redeploy. | PASS | EV-UAT103-14-api | 19:59:39–20:00:04 |
| UAT103-08 re-test | Attachment upload/download/access (on `2cf8869`) | On `2cf8869` / `sd3cdaba1-00018-nm2`: owner upload of the same 70-byte PNG to REQ-0001 → `201`, attachment `38179ad6-…`, size 70; listed; download → `200 image/png`, sha256 identical to the upload; assignee Reviewer-A download → `200`; unrelated Reviewer-B and Reviewer-C → `403 ACCESS_DENIED`; anonymous → `401`. | PASS (D-UAT103-01 fixed) | EV-UAT103-08-retest-api | 20:00:16–20:00:18 |

**Browser checks (UI-only sub-steps)** — checked by the testers in a browser on `2cf8869` / `sd3cdaba1-00018-nm2`, 2026-12-11 (by 20:03 ICT):

| Case | Check | Result | Evidence |
| :--- | :--- | :--- | :--- |
| 01 | Logged-out `/requests/my` shows login; login lands on My Requests; page reload keeps the session | PASS | EV-UAT103-01-ui.png |
| 03 | Empty description is blocked in the New Request form | PASS | EV-UAT103-03-ui.png |
| 11 | SummaryCard count/total match the filtered rows; filtered URL + results survive a reload; clearing filters restores the list | PASS | EV-UAT103-11-ui.png |
| 12 | Non-admin opening `/admin` sees the forbidden page | PASS | EV-UAT103-12-ui.png |

**requestNo register (all created this session; no delete):**

| requestNo | Case | Created by | Title | Amount / category | Assignee shown | Status at 14:44 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| REQ-20261211-0001 | 02 (+06, 08, 10) | Requester | UAT103 laptop for finance team | 1500.00 → 1600.00 EQUIPMENT | t.reviewer | PENDING |
| REQ-20261211-0002 | 04 | Reviewer-B | UAT103 owner only check | 500.00 TRAVEL | t.reviewer | PENDING |
| REQ-20261211-0003 | 07 | Requester | UAT103 stage2 equipment | 8600.00 SOFTWARE | manager.hybrid → (st2) finance.reviewer | APPROVED |
| REQ-20261211-0004 | 13 (+12) | Requester | UAT103 decision check | 800.00 SUPPLIES | manager.hybrid (reassigned and reverted) | PENDING |
| REQ-20261211-0005 | 09 | Requester | UAT103 reject me | 1200.00 SUPPLIES | manager.hybrid | REJECTED |
| REQ-20261211-0006 | 10b | Reviewer-B | UAT103 self check | 900.00 EQUIPMENT | t.reviewer | PENDING |

No request was created by the rejected case-03 attempts or the failed case-08 uploads. Attachment created in the re-test: `38179ad6-3ef8-4870-ba5e-cc430da0f0cd` (`EV-UAT103-08-synthetic.png`) on REQ-20261211-0001. UAT103-12 reverts verified: Reviewer-C back to `REVIEWER`; REQ-0004 back at `manager.hybrid`.

**UAT decision: ☑ Accepted with defects** ☐ Accepted ☐ Rejected (course wording: *Accepted with documented minor limitations*)
*(Wording clarified 11 Dec 2026: “Accepted with documented minor limitations” = “Accepted with defects”; “Not Accepted” = “Rejected”.)*

| Field | Value |
| :--- | :--- |
| Accepted release | `v1.0.0-final` = `2cf88693fbdcefdd12f490175f42873d41af4d70`, revision `sd3cdaba1-00018-nm2`, https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Scope | Final product, Sprints 1–3, as listed in pack §1 (UAT103-01 to UAT103-14) |
| Testers / team | Chawin, Supichaya (Pangtao team, independent UAT) |
| Date | 2026-12-11 |
| Case results | 14 / 14 PASS. UAT103-01 to 13 on `a206778`; UAT103-14 and the UAT103-08 re-test on `2cf8869`; browser sub-steps of 01, 03, 11, 12 on `2cf8869` |
| Defects | D-UAT103-01 (#127, High): attachment upload 500. Fixed in `2cf8869` (PR #128) and re-tested PASS. No open critical or high defects |

**Reasons:** every case passed on the accepted release, either directly or after the D-UAT103-01 fix and re-test, and no release-blocking defect remains open. Cases 01–07 and 09–13 were executed on `a206778`. Those cases were not re-run on `2cf8869`: the GitHub compare `a206778...2cf8869` shows 2 commits (PR #128) changing only `Dockerfile`, and the Product Team confirmed no migration and no data reset.

**Accepted minor limitations** (disclosed by the Product Team and accepted by the UAT Team):
1. Attachments are stored on the container disk and are lost whenever a new Cloud Run revision is deployed. Request and history data in PostgreSQL are not affected. The Product Team plans to move attachments to object storage.
2. Role changes write an `ADMIN_ROLE_CHANGED` audit record, but no page or API shows it. Role changes can be verified only through the admin users list (UAT103-12 clarification 4).

Signed: Chawin · Supichaya · 2026-12-11

## 7. Defect reports (UAT Team fills; write “none” explicitly if there are none)

For each FAIL provide: defect ID, case ID, tested version, numbered steps, expected vs actual, severity by user impact (Critical/High/Medium/Low), and evidence ID.

| Defect ID | Case / step | Severity | Expected vs actual (steps, tested version, status) | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| D-UAT103-01 ([#127](https://github.com/ssiriwan/cpe334-approval-system/issues/127)) | UAT103-08 step 1, tested on `a206778` (`v1.0.0-final`) | **High**: F-08 is unusable on the release; no requester can attach a receipt. Steps 2–3 of the case are blocked by it. **Status: fixed in `2cf8869` (PR #128), re-tested PASS 20:00 ICT** ([re-test comment](https://github.com/ssiriwan/cpe334-approval-system/issues/127#issuecomment-7621332716)) | Expected: `201`, attachment listed, downloadable. Actual: upload of a valid 70-byte PNG (`image/png`, field `file`) by the owner to own `PENDING` request REQ-20261211-0001 → `500 INTERNAL_ERROR` on both attempts (14:42:57, 14:43:14 ICT); list stays empty. A `text/plain` upload gets the expected `400 INVALID_ATTACHMENT_TYPE`, so validation passes and the failure is at the store step. Root cause confirmed by Product Team from Cloud Run logs (500s at 14:42:56 and 14:43:14 on `sd3cdaba1-00017-6v9`): image runs as `node`, `/app` is root-owned, no writable `/app/uploads` → permission denied. Fix: PR #128 (merged as `2cf8869`, deployed as `sd3cdaba1-00018-nm2`). Disclosed limitation: attachments live on the container disk and are lost on each new revision. | EV-UAT103-08-api, EV-UAT103-08-retest-api |

## 8. Return package checklist (send back to Product Team)

- [x] §5–§7 completed (actual results, verdicts, times, defect reports or explicit “none”) — received 11 Dec 2026, filled verbatim above; original kept at `docs/final/uat-103-execution-log.md`
- [x] Screenshots/transcripts named `EV-UAT103-<case>-<note>` (no credentials in names or images) — API transcripts + re-test + synthetic PNG received under `docs/final/evidence/uat103/` (secret-scanned by Product Team: 0 hits). Note: browser `EV-UAT103-xx-ui.png` files cited in the log were not present in the received zip — no credentials issue; API transcripts cover the same behaviours.
- [x] List of every `requestNo` created during the session — REQ-20261211-0001…0006 (see §6 register)
- [x] Any clarification questions asked before testing, with our answers noted — see §3A and issue #103 comments
