# Contract F-09 (final) — Reporting and Aggregation

> **Feature ID:** F-09 (final portion) · **Issue:** #98 · **Linked requirements:** FR-10, BR-03, BR-05, NFR-02, NFR-04
> **Owner:** T (67070501021) · **Reviewer:** Oum (67070501075)
> **Status:** v1.0 pre-implementation — awaiting teammate review; completes the F-09 scope defined in `docs/sprints/plan.md` §5 (filter part already shipped in Deliverable 2).
> **Artifact:** `docs/sprints/sprint-3/f-09-reporting.md`
> **Dependencies:** F-03, F-04, F-05, F-09 filters (#72), F-07 stage states

---

## 1. Feature SDS

Deliverable 2 shipped the filter half of F-09 (`status`/`category`/`from`/`to` on `/my` and `/pending`). This contract completes FR-10 by adding a **read-only summary** of the caller's authorized requests. It is an aggregation over the same records — no new business state, no schema change.

### Workflow
1. Authenticated caller opens the report view (requester or reviewer; admin after F-10).
2. Client sends optional filters (`from`, `to`, `category`, `status`) to the report endpoint.
3. Server applies the **base authorization predicate first** and combines filters with it via `AND` — a filter can never widen visibility.
4. Server groups the authorized rows and returns counts, totals by status/category and an amount total.
5. UI renders the summary with loading/empty/error states; no client-side recomputation replaces the server result.

### Check order
`authentication (401) → role (if reviewer-only route) → query validation (400) → base scope predicate → filters via AND → 200`.

### Rules
- **Requester scope:** `requesterId = currentUser.id` only.
- **Reviewer scope:** `assignedReviewerId = currentUser.id` (current stage for two-stage requests) — only requests they are entitled to see; **no global queue**.
- **Admin scope (after F-10):** all requests; admin may not decide own requests (BR-01).
- Invalid date or `from > to` → `400 VALIDATION_ERROR` with field details; invalid category/status → `400 VALIDATION_ERROR`.
- Amounts serialized as 2-decimal strings; `count` equals total matched rows; subgroup counts sum to `count`.
- No new column, no migration; existing indexes `(requesterId, createdAt)`, `(assignedReviewerId, status)`, `(status, createdAt)` are used.

---

## 2. UI Specification

| Route / component | Access | States |
| :--- | :--- | :--- |
| `/requests/my` summary card | authenticated requester | loading, empty ("no requests in range"), populated, error banner with code |
| `/reviewer/pending` summary card | `REVIEWER` | same states; figures reflect only assigned requests |
| `/admin/reports` (after F-10) | `ADMIN` | same states; global figures |

- Reuses the shared `RequestFilters` component; filter state stays URL-synced and reproducible in evidence.
- Display: total count, status breakdown, category breakdown, total approved amount (THB, 2 decimals).
- Text labels, not colour alone; no optimistic update; no client-only authorization.

---

## 3. API Specification

| Endpoint | Method | Query | Success | Errors |
| :--- | :---: | :--- | :--- | :--- |
| `GET /api/requests/reports/summary` | GET | `from?=&to?=&category?=&status?` | `200 { data: { count, byStatus: {...}, byCategory: {...}, amountTotal: "1234.56" } }` | `401 UNAUTHORIZED`; `400 VALIDATION_ERROR` |
| `GET /api/requests/reports/review-summary` | GET | same | `200 { data: {...} }` | `401`; `403 FORBIDDEN`; `400 VALIDATION_ERROR` |

Standard envelope applies: success `{ data }`, failure `{ error: { code, message, details? } }`.

---

## 4. Data Specification

Read-only aggregation over `ApprovalRequest`. No schema change, no migration. `Decimal(12,2)` amounts are summed with `Prisma.Decimal` (not floating point) and serialized with `toFixed(2)`.

---

## 5. Acceptance Criteria

| ID | Acceptance Criterion |
| :--- | :--- |
| **AC-17.6** | Requester calls the summary endpoint and receives counts/totals computed **only** from their own requests; another requester's rows never affect the result. |
| **AC-17.7** | `status`/`category`/date filters narrow the summary; subgroup counts sum to `count`; `amountTotal` matches the underlying 2-decimal amounts; invalid input → `400 VALIDATION_ERROR`. |
| **AC-17.8** | Reviewer summary is restricted to their assigned requests; a requester calling the reviewer route receives `403 FORBIDDEN`; the UI shows count/empty/error states without client-side authorization. |

---

## 6. Software Test Specification

| Test ID | AC | Level | Preconditions / Input | Action | Expected result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TEST-18.6** | AC-17.6 | API/DB integration | Two requesters with different statuses/amounts | `GET /reports/summary` as A | only A's rows counted; `count` matches |
| **TEST-18.7** | AC-17.7 | API integration | Mixed statuses/categories; invalid dates and reversed range | call with filters; then invalid input | correct subgroups/sum; `400 VALIDATION_ERROR` for invalid |
| **TEST-18.8** | AC-17.8 | API + UI | requests assigned to R1/R2; requester cookie | reviewer summary as R1; requester calls reviewer route; UI render | R1-only figures; `403 FORBIDDEN`; count/empty/error visible |

Additional regression: TEST-01..18 and CR-04 boundary tests remain green.

---

## 7. Definition of Done

- [ ] Contract reviewed and merged before implementation (Issue #98).
- [ ] Summary endpoints implemented with base-predicate-first `AND` composition.
- [ ] UI summary card with loading/empty/error and URL-synced filters.
- [ ] TEST-18.6..18.8 RED→GREEN with real commits; full regression green.
- [ ] Completion record `docs/sprints/sprint-3/f-09-reporting-completion.md` with AC→test→result.

## 8. Version history

| Version | Date | Change | Reason |
| :--- | :--- | :--- | :--- |
| v1.0 | 10 Dec 2026 | Final F-09 reporting/aggregation contract for FR-10 completion. | Baseline F-09 scope required "summarize by status, category and amount"; Deliverable 2 delivered filters only. |
