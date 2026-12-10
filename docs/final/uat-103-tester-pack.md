# Final Independent UAT Tester Pack (#103)

> **Issue:** #103 · **Product:** CPE 334 Workflow and Approval System (final candidate)
> **Test target:** the **deployed** final release (after #106). Baseline candidate at pack creation: `42130ef` on `sprint-3-staging`; the tester records the actual deployed commit shown by `/api/health` — that is the tested version.
> **Tester:** Oum (independent tester for this re-test — the pack author does not execute/sign these results)
> **Pack author:** T
> **Status:** READY FOR EXECUTION — no case below is marked PASS until the tester runs it and fills §6.

## 1. Handoff & preconditions (read first)

1. **Version lock (cloud-first):** the signed execution runs on the **deployed URL** after #106. Before starting, `GET /api/health` must show the final release commit (tag `v1.0.0-final` target) — record that commit + the deployed URL + Cloud Run revision in §5. A local run on `sprint-3-staging` is allowed only as a rehearsal/smoke check; if cloud execution is impossible, a local execution must be disclosed as a limitation (tested ≠ deployed environment). Do not start if health shows an older commit (at pack creation the cloud still served Sprint 2-era `26f0746…`).
2. **Reset / accounts:** the deployed DB must be migrated to the release and demo-seeded (opt-in demo seeding, PR #96) before the session, and demo login must be smoke-tested by the Product Team first. Original migration history must never be edited. Use only the synthetic demo accounts listed in `README.md` (passwords are supplied privately / from the README demo table — never write a real credential into this document, a filename, or a screenshot name). If a destructive reset is needed, it is agreed with the Product Team in advance and recorded in §5 — never mid-session except the planned UAT103-14 restart/redeploy check.
3. **Accounts you will use** (roles): `oum.requester@…` (REQUESTER), `t.reviewer@…` (REVIEWER), `manager.hybrid@…` (REVIEWER), `finance.reviewer@…` (REVIEWER, stage-2), `admin@…` (ADMIN).
4. **Test data rules:** synthetic requests only; use distinctive titles prefixed `UAT103-` so your records are findable and separable from other data. Do not delete history (the system is append-only).
5. **One ordered session:** run the cases in order where a later case depends on an earlier record (create → return → resubmit → approvals). Note any blocker instead of improvising around it.
6. **Evidence:** for each case capture at least one screenshot (or API transcript for backend-only checks) named `EV-UAT103-<case>-<short-note>.png` under `docs/final/evidence/` in your execution PR. Never put passwords/tokens in filenames or captions.
7. **Verdicts:** PASS = expected == actual; FAIL = reproducible mismatch (log a defect in §7); BLOCKED = cannot execute (state the exact blocker). A tester-side mistake is recorded as such, not hidden — fix the condition and re-run, keeping both attempts in §6 notes.

## 2. Cases (Lab 6 regression journeys + Sprint 3 affected journeys)

| ID | Journey (in order) | Expected observable result | Evidence |
| :--- | :--- | :--- | :--- |
| UAT103-01 | **Session lifecycle (F-01):** open a protected page logged out → log in as requester → reload → log out → open `/api/auth/me` | Logged-out access redirects/401; login lands on My Requests; logout then working-session pages require login again; `/me` returns the user without `passwordHash` | EV-UAT103-01 |
| UAT103-02 | **Create valid request (F-02/BR-04/BR-05):** as requester create `UAT103-…` title, amount `1500.00`, category `EQUIPMENT`, description | 201/success screen; status `PENDING`; unique `requestNo`; an assigned reviewer (note who); `SUBMITTED` history entry | EV-UAT103-02 |
| UAT103-03 | **Boundary rejection (BR-04):** try amount `0`, then title of 2 chars, then a non-whitelist category | Each rejected with a validation error naming the field/code; no new request created | EV-UAT103-03 |
| UAT103-04 | **Isolation (F-03/BR-03):** as requester open the detail URL of a request owned by another user (paste a known other-user `requestId` you noted) | `403 ACCESS_DENIED`; no private fields of that request shown | EV-UAT103-04 |
| UAT103-05 | **Review queue = assigned only (F-04/BR-05):** log in as a reviewer who is **not** the assignee from 02; open pending queue; then log in as the assignee | Non-assignee queue does not list `UAT103-…`; assignee queue lists it as `PENDING` | EV-UAT103-05 |
| UAT103-06 | **Return & resubmit (F-06):** assignee returns it for revision with a comment (≥3 chars); requester edits amount/description and resubmits | Status leaves pending-back-to-requester state with `RETURNED` history; after resubmit it is actionable again with `RESUBMITTED` history and edited values | EV-UAT103-06 |
| UAT103-07 | **Multi-stage (F-07):** use a high-value request (> 5,000 THB) so stage 2 applies; stage-1 assignee approves; stage-2 reviewer approves finally | After stage 1: `PENDING_STAGE2` (not final); after stage 2: `APPROVED`; history shows both stage approvals with distinct actors | EV-UAT103-07 |
| UAT103-08 | **Attachment (F-08):** upload a small synthetic PNG on a request you own; download it from the detail page | Upload succeeds and is listed; download returns the same file; a non-owner/non-assignee cannot fetch it (403) | EV-UAT103-08 |
| UAT103-09 | **Decide + audit (F-04/F-05/BR-06):** on a fresh single-stage pending request, assignee rejects with comment `UAT103 reject-check`; then try to decide it again | `REJECTED` with `REJECTED` history carrying your comment; second decision → `400 INVALID_STATE_TRANSITION`, no new history | EV-UAT103-09 |
| UAT103-10 | **Forbidden decisions (BR-01/BR-03/BR-05):** (a) REQUESTER calls the review action; (b) a REVIEWER tries to decide **their own** request; (c) an unrelated REVIEWER tries to decide 02's request | (a) `403 FORBIDDEN`; (b) `403 SELF_APPROVAL_NOT_ALLOWED`; (c) `403 ACCESS_DENIED`; statuses unchanged | EV-UAT103-10 |
| UAT103-11 | **Filter & reporting (F-09):** on My Requests filter by your `UAT103-…` category/status; read SummaryCard; reload the page | List matches the filter; SummaryCard totals/counts equal the filtered API/DB values; filtered URL + results survive reload | EV-UAT103-11 |
| UAT103-12 | **Admin (F-10):** as ADMIN list users; change a throwaway tester's role and change it back; reassign one pending request to another reviewer (then verify the new assignee sees/decides it); try to reassign a terminal (`APPROVED`/`REJECTED`) request; try to approve a request as ADMIN | Role/assignment changes persist with audit entries; terminal reassignment rejected `400`; ADMIN review attempt → `403` (admin can never decide); non-admin opening `/admin` → forbidden | EV-UAT103-12 |
| UAT103-13 | **Decision validation (BR-07):** as assignee on a fresh pending request submit REJECT with empty comment, then with a 2-char comment | Both → `400 VALIDATION_ERROR`; request still `PENDING` | EV-UAT103-13 |
| UAT103-14 | **Persistence & health (F-11/NFR-03/NFR-06):** note a `requestNo` + history count; reload the page, then run the agreed restart/redeploy check with the Product Team (Cloud Run revision restart/redeploy on cloud, process restart locally); re-open it; `GET /api/health` | Request + full history unchanged after restart; health returns the recorded release commit (revision may change, commit must not silently change version) | EV-UAT103-14 |

## 3. Stop conditions

Stop and log BLOCKED (do not force a verdict) if: the candidate will not start/migrate/seed; you cannot obtain the demo accounts; or a case needs a record only the pack author can create. Partial results already recorded stay in §6.

## 4. What “done” means for #103

Tester, dates/times, version/commit, environment, per-case expected/actual/PASS-FAIL-BLOCKED, and evidence IDs are filled in §6; every FAIL has a §7 defect entry (or an explicit “no defect — tester error, re-ran” note); the execution PR is reviewed by the non-tester member and merged before the release PR (#106). No unresolved critical defect may be left undisclosed.

## 5. Execution record (tester fills in — do not edit expected column)

| Field | Value |
| :--- | :--- |
| Tester (name / student ID) | _to be filled by tester_ |
| Tested commit / version | `${candidate}` → tester records actual |
| Environment (deployed URL + Cloud Run revision; local rehearsal disclosed separately if any) | _to be filled_ |
| Started / finished (ICT) | _to be filled_ |
| Database reset before session? (Y/N + command) | _to be filled_ |

## 6. Results (tester fills Actual / Verdict / Evidence / Time)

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
| UAT103-09 | Reject + state guard + audit | _pending execution_ | — | — | — |
| UAT103-10 | Forbidden decisions (a/b/c) | _pending execution_ | — | — | — |
| UAT103-11 | Filter & reporting persistence | _pending execution_ | — | — | — |
| UAT103-12 | Admin management | _pending execution_ | — | — | — |
| UAT103-13 | Decision validation | _pending execution_ | — | — | — |
| UAT103-14 | Persistence & health | _pending execution_ | — | — | — |

**Tester decision:** ☐ Accepted ☐ Accepted with defects (see §7) ☐ Rejected — _tester signs here after execution_

## 7. Defect log (tester fills; leave empty-row note if none)

| Defect ID | Case | Severity (Critical/High/Medium/Low) | Expected vs actual | Status (open/fixed-in-commit/accepted-risk) |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | _none recorded yet — tester completes this section_ | — |
