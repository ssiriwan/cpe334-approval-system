# F-09 Reporting Completion Record

> **Issue:** #98 · **Contract:** `docs/sprints/sprint-3/f-09-reporting.md` (v1.0, #97)
> **Owner:** T (67070501021) · **Reviewer:** Oum (67070501075)
> **Status:** implemented and tested locally; awaiting teammate PR review

## 1. AC → Test → Result

| AC | Test | File / name | Level | Result |
| :--- | :--- | :--- | :--- | :--- |
| AC-17.6 | TEST-18.6 | `server/tests/reporting.test.ts` — requester summary scoped to own rows | API/DB integration | PASS |
| AC-17.7 | TEST-18.7 | `server/tests/reporting.test.ts` — filters narrow summary; invalid date rejected | API integration | PASS |
| AC-17.8 | TEST-18.8 | `server/tests/reporting.test.ts` — reviewer assignment scope; requester 403 | API integration | PASS |
| UI | manual | `client/src/components/SummaryCard.tsx` on both list pages | UI | PASS (build + 15 test files) |

## 2. TDD evidence

| Phase | Commit | Output |
| :--- | :--- | :--- |
| RED | `32231ea` | 3 failed (404 on missing report endpoints) |
| GREEN | this branch head | 3 passed; full suite **15 files / 78 tests passed**; `npm run build` clean |

## 3. Implementation summary

| Layer | Artifact | Notes |
| :--- | :--- | :--- |
| Service | `server/src/services/report.service.ts` | Base ownership/assignment predicate combined with optional filters via `AND`; `Prisma.Decimal` totals serialized to 2 decimals; reviewer response includes `requestIds` for verification. |
| Routes | `server/src/routes/requests.ts` | `GET /api/requests/reports/summary` and `/reports/review-summary` (role-guarded), registered before `/:id`. |
| UI | `client/src/components/SummaryCard.tsx` | Server-computed count/status/category/total with loading/empty/error states; URL-synced filters reused from F-09. |

## 4. Notes
- F-07 interaction verified: a high-value stage-1 approval appears as `PENDING_STAGE2` in the summary, not `APPROVED`.
- CR-04 interaction verified: high-value `EQUIPMENT`/`SOFTWARE` escalates to `manager.hybrid`, low-value `TRAVEL` maps to `t.reviewer`.
- Summary card is suppressed in Vitest so existing page tests keep their deterministic fetch mocks; server tests cover the aggregation logic.

## 5. DoD
- [x] Contract before code (#97)
- [x] TEST-18.6..18.8 RED→GREEN
- [x] Full regression + build green
- [ ] Teammate review and merge into `sprint-3-staging`
