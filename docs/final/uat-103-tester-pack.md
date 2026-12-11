# Final Independent UAT Tester Pack for Pangtao Team (#103)

> **Product Team:** Oum (`67070501075`, `@ssiriwan`) and T (`67070501021`, `@thhanabun`)
> **UAT Team (executing these cases):** Pangtao team (`yakginmomo/pangtao`) — independent tester for the final release
> **Issue:** #103 · **Pack author:** T · **Status:** READY TO HAND OFF — execution starts only after the §1.3 release gate is green and the Product Team sends the “ready” signal.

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
- [ ] “Ready” signal sent to Pangtao with: deployed URL, health commit, revision, execution window (**next step — not sent yet**)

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

## 4. What “done” means for #103

Tester names, session date/times (ICT), tested commit/version, deployed URL/revision, per-case expected/actual/PASS-FAIL-BLOCKED, and evidence IDs are complete in §5–§6; every FAIL appears in §7 with severity; created `requestNo`s are listed. The Product Team commits your returned record **verbatim** as the execution evidence (verdicts are never edited by us), triages defects, and — for any fix — deploys a **new** version and asks you to re-test only the affected cases. No unresolved critical defect will be left undisclosed in our submission.

## 5. Execution record (UAT Team fills; Product Team completes the release fields at handoff)

| Field | Value |
| :--- | :--- |
| Tester(s) name(s) / team | _Pangtao team — names filled by UAT Team_ |
| Tested commit / release tag | `v1.0.0-final` → `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (from `/api/health`, re-verified 11 Dec 2026) |
| Deployed URL / revision | https://sd3cdaba1-4d7hbszvwq-as.a.run.app / revision `sd3cdaba1-00017-6v9` |
| Session started / finished (ICT) | _filled by UAT Team_ |
| Data reset before session? | No destructive reset. Release deploy run 48626281660 (11 Dec 2026, ~02:23 ICT) applied migrations and **demo-seeded by upsert** (5 synthetic accounts; passwords from Secret Manager). Pre-existing synthetic requests from earlier deploys remain — hence the `UAT103-` title prefix. No redeploy/reset during the session except the agreed UAT103-14 check. |

## 6. Results (UAT Team fills Actual / Verdict / Evidence / Time — do not edit Expected)

| Case | Expected (see §2) | Actual | Verdict | Evidence ID | Time (ICT) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| UAT103-01 | Session lifecycle | _pending execution_ | — | — | — |
| UAT103-02 | Create valid request | _pending execution_ | — | — | — |
| UAT103-03 | Boundary rejection | _pending execution_ | — | — | — |
| UAT103-04 | Data isolation 403 | _pending execution_ | — | — | — |
| UAT103-05 | Assigned-only queue | _pending execution_ | — | — | — |
| UAT103-06 | Return & resubmit | _pending execution_ | — | — | — |
| UAT103-07 | Multi-stage approval | _pending execution_ | — | — | — |
| UAT103-08 | Attachment upload/download/access | _pending execution_ | — | — | — |
| UAT103-13 | Decision validation | _pending execution_ | — | — | — |
| UAT103-09 | Reject + state guard + audit | _pending execution_ | — | — | — |
| UAT103-10 | Forbidden decisions (a/b/c) | _pending execution_ | — | — | — |
| UAT103-11 | Filter & reporting persistence | _pending execution_ | — | — | — |
| UAT103-12 | Admin management | _pending execution_ | — | — | — |
| UAT103-14 | Persistence & health | _pending execution_ | — | — | — |

**UAT decision:** ☐ Accepted ☐ Accepted with defects (see §7) ☐ Rejected — _UAT Team signs here after execution_
*(Wording clarified 11 Dec 2026: use these three §6 options in this record. If your worksheet uses “Accepted with documented minor limitations” / “Not Accepted”, they map to “Accepted with defects” (only documented defects in §7, none critical) / “Rejected” respectively — please keep the §6 tick and §7 consistent.)*

## 7. Defect reports (UAT Team fills; write “none” explicitly if there are none)

For each FAIL provide: defect ID, case ID, tested version, numbered steps, expected vs actual, severity by user impact (Critical/High/Medium/Low), and evidence ID.

| Defect ID | Case | Severity | Expected vs actual | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | _none recorded yet — UAT Team completes this section_ | — |

## 8. Return package checklist (send back to Product Team)

- [ ] §5–§7 completed (actual results, verdicts, times, defect reports or explicit “none”)
- [ ] Screenshots/transcripts named `EV-UAT103-<case>-<note>` (no credentials in names or images)
- [ ] List of every `requestNo` created during the session
- [ ] Any clarification questions asked before testing, with our answers noted
