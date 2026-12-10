# F-10 Admin Completion Record (#99/#100)

> **Contract:** `f-10-admin-management.md` v1.1 (#97) · **Owner:** T (acting) · **Reviewer:** Oum
> **Status:** implemented and tested locally; awaiting teammate PR review

## AC → Test → Result
| AC | Test | Result |
| :--- | :--- | :--- |
| AC-18.1 | TEST-19.1 non-admin 403 FORBIDDEN | PASS |
| AC-18.2 | TEST-19.2 user list has no passwordHash | PASS |
| AC-18.3 | TEST-19.3 role change persisted + `ADMIN_ROLE_CHANGED` audit | PASS |
| AC-18.4 | TEST-19.4 reassignment visible in reviewer queue + `ADMIN_REASSIGNED` audit | PASS |
| AC-18.5 | TEST-19.5 requester/non-reviewer target → 400 VALIDATION_ERROR | PASS |
| AC-18.6 | TEST-19.6 admin has no review power → 403 FORBIDDEN | PASS |
| AC-18.4 (stage rule) | TEST-19.7 stage mismatch → 400 INVALID_STATE_TRANSITION | PASS |
| AC-18.4 (stage 2) | TEST-19.8 stage-2 reassignment succeeds; terminal → 400 | PASS |
| AC-18.4 (list) | TEST-19.9 `GET /api/admin/requests` ADMIN-only assignable list | PASS |
| UI | `AdminPage.test.tsx` loads `/api/admin/users` + `/api/admin/requests`, never `/api/requests/pending` | PASS |

**Honest note on AC-18.6:** ADMIN is a distinct single-valued role, so the review role guard (not BR-01) blocks the admin first. An admin cannot decide any request; `SELF_APPROVAL_NOT_ALLOWED` was not claimed.

## Evidence
- New migration adds `ADMIN_ROLE_CHANGED`, `ADMIN_REASSIGNED`; `ApprovalHistory.requestId` became nullable so system-level audit rows can exist (request-scoped actions still set it).
- Seed adds one synthetic `admin@cpe334.local` (credentials private, never in PDF/Git).
- API: `GET /api/admin/users`, `GET /api/admin/requests` (assignable statuses only), `PATCH /api/admin/users/:id/role`, `PATCH /api/admin/requests/:id/assignment` behind `requireRole(ADMIN)`; reassignment validates requested `stage` against the request's current stage (`400 INVALID_STATE_TRANSITION` on mismatch/terminal).
- Navigation: Layout shows only the Admin link for `ADMIN`; login and root redirects send ADMIN to `/admin`.
- UI: `/admin` with user role selects and reassignment form, loading/empty/error states.
- Full suite **16 files / 85 tests passed**, `npm run build` clean.

## DoD
- [x] Contract before code · [x] TEST-19.1..19.6 pass · [x] regression · [x] reviewed migration
- [ ] Teammate review and merge into `sprint-3-staging`
