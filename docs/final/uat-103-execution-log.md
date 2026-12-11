# UAT103 execution log (Pangtao team as UAT Team for ปลวกแดง)

Working log for filling §5–§7 of their pack: <https://github.com/ssiriwan/cpe334-approval-system/blob/main/docs/final/uat-103-tester-pack.md> (Issue #103).
**No passwords, cookies or tokens in this file, in evidence filenames, or in screenshots.**

## §5 Execution record

| Field | Value |
| :--- | :--- |
| Tester(s) / team | Chawin, Supichaya — Pangtao team |
| Method | Scripted API calls (curl, one cookie session per account) against the deployed URL; UI-only sub-steps checked in a browser by the testers (see "Browser checks") |
| Tested commit / release tag | Round 1 (cases 01–13): `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`v1.0.0-final` at the time; `/api/health` 14:11 and 14:38 ICT). Round 2 (case 14, case 08 re-test): `2cf88693fbdcefdd12f490175f42873d41af4d70` (PR #128 merge; `v1.0.0-final` moved here by the Product Team; `/api/health` 19:59 ICT) |
| Deployed URL / revision | <https://sd3cdaba1-4d7hbszvwq-as.a.run.app> / round 1 `sd3cdaba1-00017-6v9`, round 2 `sd3cdaba1-00018-nm2` (Product Team, [#103 clarifications](https://github.com/ssiriwan/cpe334-approval-system/issues/103#issuecomment-7614135645)) |
| Session started / finished (ICT) | 2026-12-11 round 1 14:41:28 / 14:44:35; round 2 19:59:39 / 20:00:18 |
| Data reset before session? | No data deleted. Deploy run `48626281660` ran migrations and an upsert seed of the 5 accounts only; earlier synthetic data remains (Product Team, #103 clarifications) |

Ran inside 08:00–17:59 ICT (assignment window).

## §6 Results

| Case | Actual (observed) | Verdict | Evidence ID | Time (ICT) |
| :--- | :--- | :--- | :--- | :--- |
| UAT103-01 | Logged out: `GET /api/requests/my` and `/api/auth/me` → `401 UNAUTHORIZED`. Login Requester → `200`, user `{id,email,name,role}`. Repeat `/api/auth/me` with same session → `200`, same user; response has no `passwordHash` field. Logout → `200 "Logged out."`; session cookie removed; `/api/auth/me` and `/api/requests/my` → `401`. | PASS | EV-UAT103-01-api, EV-UAT103-01-ui | 14:41:28–14:41:39 |
| UAT103-02 | `POST /api/requests` (title `UAT103 laptop for finance team`, `1500.00`, `EQUIPMENT`, `UAT103 case 02 synthetic`) → `201`, `REQ-20261211-0001`, `PENDING`, stage 1, assignee T Reviewer (`t.reviewer`). Top row of My Requests; count after create 20 (count before not captured). History: `SUBMITTED` by Oum Requester. | PASS | EV-UAT103-02-api | 14:41:52 |
| UAT103-03 | Amount `0` → `400 VALIDATION_ERROR` (`amount`); title `AB` → `400` (`title`); description `""` → `400` (`description`); category `FOOD` → `400` (`category`). My Requests count stayed 20. | PASS | EV-UAT103-03-api, EV-UAT103-03-ui | 14:42:03 |
| UAT103-04 | Reviewer-B created `UAT103 owner only check` (`500.00`, `TRAVEL`) → `REQ-20261211-0002`, assignee `t.reviewer`. Requester `GET` detail / history / attachments → all `403 ACCESS_DENIED`, no request fields in body. Reviewer-B detail afterwards: `PENDING`, unchanged. | PASS (API) | EV-UAT103-04-api | 14:42:11–14:42:18 |
| UAT103-05 | Pending queue: Reviewer-B (count 1) and Reviewer-C (count 0) do not list REQ-0001; Reviewer-A (assignee) lists it `PENDING`, stage 1. | PASS (API) | EV-UAT103-05-api | 14:42:12 |
| UAT103-06 | Reviewer-A `return` with `UAT103 please revise description` → `RETURNED`; history `RETURNED` by `t.reviewer` with the comment. Requester `resubmit` (description `UAT103 revised`, amount `1600.00`) → `PENDING`, stage 1; detail shows `1600.00` / `UAT103 revised`; history `SUBMITTED, RETURNED, RESUBMITTED`; back in Reviewer-A queue with `1600.00`. | PASS (API) | EV-UAT103-06-api | 14:42:26–14:42:27 |
| UAT103-07 | Requester created `UAT103 stage2 equipment` (`8600.00`, `SOFTWARE`) → `REQ-20261211-0003`, stage-1 assignee `manager.hybrid`. Stage-1 APPROVE `UAT103 stage1 ok` → `PENDING_STAGE2` (stage 2, auto-assigned `t.reviewer`), not APPROVED. Admin reassigned stage 2 to `finance.reviewer` → `200`, history `ADMIN_REASSIGNED` (stage 2). Reviewer-C APPROVE `UAT103 stage2 ok` → `APPROVED`. History (4): `SUBMITTED`(oum) · `APPROVED` st1 (manager.hybrid) · `ADMIN_REASSIGNED` st2 (admin) · `APPROVED` st2 (finance.reviewer). Tester mistake: first reassignment call used a wrong path (`/api/requests/:id/assignment` → `404` route not found); clean re-run on `/api/admin/requests/:id/assignment`. | PASS (API) | EV-UAT103-07-api | 14:42:35–14:42:44 |
| UAT103-08 | Requester (owner) upload of a valid 70-byte synthetic PNG (`image/png`, field `file`) to REQ-0001 → **`500 INTERNAL_ERROR`** "An unexpected error occurred."; retry at 14:43:14 → `500` again. Attachment list stays `[]`. Control: a `text/plain` upload is correctly rejected `400 INVALID_ATTACHMENT_TYPE`, so auth/ownership/file/MIME/size checks pass and the failure is in the store step. Step 2 (list/download) and step 3 (unrelated user → 403 on the file) could not run: no attachment exists. Unrelated Reviewer-B listing REQ-0001's attachments → `403 ACCESS_DENIED`. | **FAIL** (D-UAT103-01) | EV-UAT103-08-api | 14:42:57–14:43:15 |
| UAT103-13 | Requester created `UAT103 decision check` (`800.00`, `SUPPLIES`) → `REQ-20261211-0004`, assignee `manager.hybrid`. REJECT with `""` → `400 VALIDATION_ERROR` (`comment`); REJECT with no comment → `400`; REJECT with `no` → `400`. Still `PENDING`, history only `SUBMITTED`. | PASS (API) | EV-UAT103-13-api | 14:43:34–14:43:35 |
| UAT103-09 | Requester created `UAT103 reject me` (`1200.00`, `SUPPLIES`) → `REQ-20261211-0005`, assignee `manager.hybrid`. REJECT `UAT103 reject-check` → `REJECTED`; history `REJECTED` carries the comment (2 entries). Second APPROVE → `400 INVALID_STATE_TRANSITION`; return → `400 INVALID_STATE_TRANSITION`; history still 2. | PASS (API) | EV-UAT103-09-api | 14:43:35–14:43:36 |
| UAT103-10 | (a) Requester `POST /review` on REQ-0001 → `403 FORBIDDEN`. (b) Reviewer-B created `UAT103 self check` (`900.00`, `EQUIPMENT`) → `REQ-20261211-0006`, assignee `t.reviewer`; Reviewer-B APPROVE → `403 SELF_APPROVAL_NOT_ALLOWED`. (c) Reviewer-C APPROVE REQ-0001 → `403 ACCESS_DENIED`. After: REQ-0001 `PENDING` (history 3), REQ-0006 `PENDING` (history 1). | PASS (API) | EV-UAT103-10-api | 14:43:45–14:43:46 |
| UAT103-11 | Requester filter `category=EQUIPMENT&status=PENDING` → 14 rows, all EQUIPMENT/PENDING; summed amounts 17,046,630.69 THB. Summary endpoint with same filter: count 14, amountTotal `17046630.69` (match). Cleared filters: list 23 = summary 23. Browser: SummaryCard, reload persistence and clear filters checked (see Browser checks). | PASS | EV-UAT103-11-api, EV-UAT103-11-ui | 14:43:53–14:43:54 |
| UAT103-12 | (1) 5 seeded users listed with roles. (2) Reviewer-C → `REQUESTER` (`200`, persisted in users list; Reviewer-C's queue now `403`) → back to `REVIEWER` within 1 s (persisted; queue `200`). Audit entries: no page or endpoint shows role-change audit; per Product Team clarification 4 this is recorded as observed, verified via the users list instead, and not a failure (they log it as a known limitation). (3) REQ-0004 reassigned `manager.hybrid` → `t.reviewer` (moved between queues), then **reverted** to `manager.hybrid`; two `ADMIN_REASSIGNED` history entries. (4) Reassign APPROVED REQ-0003 → `400 INVALID_STATE_TRANSITION`. (5) Admin APPROVE REQ-0004 → `403 FORBIDDEN`; still `PENDING`. (6) Requester and Reviewer-A `GET /api/admin/users` → `403 FORBIDDEN`. All changes reverted. | PASS | EV-UAT103-12-api, EV-UAT103-12-ui | 14:44:20–14:44:35 |
| UAT103-14 | Restart = Product Team's #128 redeploy (agreed). Before: REQ-0003 `APPROVED`, stage 2, 4 history entries. After (revision `sd3cdaba1-00018-nm2`): `APPROVED`, stage 2, same amount/category/title, 4 history entries identical (action, stage, actor, comment). `/api/health` = `2cf88693…` = announced commit (agreed expected). Existing session still valid after redeploy. | PASS | EV-UAT103-14-api | 19:59:39–20:00:04 |
| UAT103-08 re-test | On `2cf8869` / `sd3cdaba1-00018-nm2`: owner upload of the same 70-byte PNG to REQ-0001 → `201`, attachment `38179ad6-…`, size 70; listed; download → `200 image/png`, sha256 identical to the upload; assignee Reviewer-A download → `200`; unrelated Reviewer-B and Reviewer-C → `403 ACCESS_DENIED`; anonymous → `401`. | PASS (D-UAT103-01 fixed) | EV-UAT103-08-retest-api | 20:00:16–20:00:18 |

### Browser checks (UI-only sub-steps)

Checked by the testers in a browser on `2cf8869` / `sd3cdaba1-00018-nm2`, 2026-12-11 (by 20:03 ICT).

| Case | Check | Result | Evidence |
| :--- | :--- | :--- | :--- |
| 01 | Logged-out `/requests/my` shows login; login lands on My Requests; page reload keeps the session | PASS | EV-UAT103-01-ui.png |
| 03 | Empty description is blocked in the New Request form | PASS | EV-UAT103-03-ui.png |
| 11 | SummaryCard count/total match the filtered rows; filtered URL + results survive a reload; clearing filters restores the list | PASS | EV-UAT103-11-ui.png |
| 12 | Non-admin opening `/admin` sees the forbidden page | PASS | EV-UAT103-12-ui.png |

## Clarifications (pack §3): asked and answered

Product Team answers recorded in [#103](https://github.com/ssiriwan/cpe334-approval-system/issues/103#issuecomment-7614135645) (2026-12-11 15:05 ICT); pack fixes in their PR #126 (`0c62188`, open at time of writing).

| # | Question | Product Team answer |
| :--- | :--- | :--- |
| 1 | Revision and reset/seed before the session | Revision `sd3cdaba1-00017-6v9` (health `a206778`, = tag). No reset: deploy run `48626281660` did migrations + upsert seed of the 5 accounts; earlier synthetic data kept. |
| 2 | UAT103-07 title "equipment" vs category `SOFTWARE` | Use inputs as written; the title is only a label (their erratum). Routing depends on `SOFTWARE` + `8600.00`. |
| 3 | Decision wording | Use pack §6 wording: Accepted / Accepted with defects / Rejected. Course "Accepted with documented minor limitations" = Accepted with defects; "Not Accepted" = Rejected. |
| 4 | UAT103-12 "audit entries appear" | The final release has no page or API for role-change audit (`ADMIN_ROLE_CHANGED` rows have no request, so they never appear in per-request history). Verify via the users list and record the clarification as the actual; not a failure. They list it as a known limitation. |

UAT103-14 timing (their #103 comment, 15:16 ICT): the redeploy of the #127 fix serves as the restart; they announce it on #103 when done.

UAT103-14 step 4 (agreed with Product Team in the UAT channel after 15:16 ICT): because the #128 fix deploy is the restart, the expected `/api/health` commit is the **new commit announced on #103**, not `a206778`.

## requestNo register (all created this session; no delete)

| requestNo | Case | Created by | Title | Amount / category | Assignee shown | Status at 14:44 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| REQ-20261211-0001 | 02 (+06, 08, 10) | Requester | UAT103 laptop for finance team | 1500.00 → 1600.00 EQUIPMENT | t.reviewer | PENDING |
| REQ-20261211-0002 | 04 | Reviewer-B | UAT103 owner only check | 500.00 TRAVEL | t.reviewer | PENDING |
| REQ-20261211-0003 | 07 | Requester | UAT103 stage2 equipment | 8600.00 SOFTWARE | manager.hybrid → (st2) finance.reviewer | APPROVED |
| REQ-20261211-0004 | 13 (+12) | Requester | UAT103 decision check | 800.00 SUPPLIES | manager.hybrid (reassigned and reverted) | PENDING |
| REQ-20261211-0005 | 09 | Requester | UAT103 reject me | 1200.00 SUPPLIES | manager.hybrid | REJECTED |
| REQ-20261211-0006 | 10b | Reviewer-B | UAT103 self check | 900.00 EQUIPMENT | t.reviewer | PENDING |

No request was created by the rejected case-03 attempts or the failed case-08 uploads. Attachment created in the re-test: `38179ad6-3ef8-4870-ba5e-cc430da0f0cd` (`EV-UAT103-08-synthetic.png`) on REQ-20261211-0001.

## UAT103-12 revert checklist

- [x] Reviewer-C `REVIEWER` → `REQUESTER` → `REVIEWER`, verified in users list and by Reviewer-C's queue returning `200` (14:44:22)
- [x] REQ-0004 `manager.hybrid` → `t.reviewer` → back to `manager.hybrid`, verified on detail (14:44:34)
- [x] Case-14 baseline: REQ-0003 history count = 4

## §7 Defects

| Defect ID | Case / step | Tested version | Steps | Expected vs actual | Severity (user impact) | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D-UAT103-01 ([#127](https://github.com/ssiriwan/cpe334-approval-system/issues/127)) | UAT103-08 step 1 | `a206778` (`v1.0.0-final`) | 1. Log in as Requester. 2. On own `PENDING` request REQ-20261211-0001, upload a valid 70-byte PNG (`image/png`) as `file` to `POST /api/requests/:id/attachments`. 3. List attachments. | Expected: `201`, attachment listed, downloadable. Actual: `500 INTERNAL_ERROR` on both attempts (14:42:57, 14:43:14); list stays empty. A `text/plain` upload gets the expected `400 INVALID_ATTACHMENT_TYPE`, so validation passes and the failure is at the store step. Root cause confirmed by Product Team from Cloud Run logs (500s at 14:42:56 and 14:43:14 on `sd3cdaba1-00017-6v9`): image runs as `node`, `/app` is root-owned, no writable `/app/uploads` → permission denied. Fix: their PR #128 (merged as `2cf8869`, deployed as `sd3cdaba1-00018-nm2`). Disclosed limitation: attachments live on the container disk and are lost on each new revision. | **High**: F-08 is unusable on the release; no requester can attach a receipt. Steps 2–3 of the case are blocked by it. **Status: fixed in `2cf8869` (PR #128), re-tested PASS 20:00 ICT ([re-test comment](https://github.com/ssiriwan/cpe334-approval-system/issues/127#issuecomment-7621332716)).** | EV-UAT103-08-api, EV-UAT103-08-retest-api |

## Decision

**UAT decision: ☑ Accepted with defects** ☐ Accepted ☐ Rejected
(Course wording, per Product Team clarification 3: *Accepted with documented minor limitations*.)

| Field | Value |
| :--- | :--- |
| Accepted release | `v1.0.0-final` = `2cf88693fbdcefdd12f490175f42873d41af4d70`, revision `sd3cdaba1-00018-nm2`, <https://sd3cdaba1-4d7hbszvwq-as.a.run.app> |
| Scope | Final product, Sprints 1–3, as listed in pack §1 (UAT103-01 to UAT103-14) |
| Testers / team | Chawin, Supichaya (Pangtao team, independent UAT) |
| Date | 2026-12-11 |
| Case results | 14 / 14 PASS. UAT103-01 to 13 on `a206778`; UAT103-14 and the UAT103-08 re-test on `2cf8869`; browser sub-steps of 01, 03, 11, 12 on `2cf8869` |
| Defects | D-UAT103-01 (#127, High): attachment upload 500. Fixed in `2cf8869` (PR #128) and re-tested PASS. No open critical or high defects |

**Reasons:** every case passed on the accepted release, either directly or after the D-UAT103-01 fix and re-test, and no release-blocking defect remains open. Cases 01–07 and 09–13 were executed on `a206778`. Those cases were not re-run on `2cf8869`: the GitHub compare `a206778...2cf8869` shows 2 commits (PR #128) changing only `Dockerfile`, and the Product Team confirmed no migration and no data reset.

**Accepted minor limitations** (disclosed by the Product Team and accepted by the UAT Team):
1. Attachments are stored on the container disk and are lost whenever a new Cloud Run revision is deployed. Request and history data in PostgreSQL are not affected. The Product Team plans to move attachments to object storage.
2. Role changes write an `ADMIN_ROLE_CHANGED` audit record, but no page or API shows it. Role changes can be verified only through the admin users list (UAT103-12 clarification 4).

Signed: Chawin ____________ · Supichaya ____________ · 2026-12-11
