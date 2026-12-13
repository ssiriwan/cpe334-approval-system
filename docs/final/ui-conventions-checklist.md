# UI Conventions & Role-Aware State Checklist (Issue #78)

> **Issue:** #78 (`[D2 cross-cutting] UI conventions and role-aware states for new screens`)
> **Owner:** Siriwan Yindeephot (67070501075, `@ssiriwan`) · **Reviewer:** Thanaboon Tikaew (67070501021, `@thhanabun`)
> **Date:** 10 Dec 2026
> **Baseline:** `sprint-3-staging` (integrated F-01..F-10)

---

## 1. Non-Negotiable Principles Verified

1. **No client-only authorization:** Route guards (`ProtectedRoute`) and role-aware navigation (`Layout.tsx`) are UX convenience only. Every protected API route independently enforces `requireAuth`, `requireRole(...)`, ownership/assignment (`BR-03`/`BR-05`), and self-approval (`BR-01`) on the backend (verified by `server/tests/*.test.ts`).
2. **No optimistic state before API success:** All mutations (create, approve, reject, return, resubmit, attachment upload, admin role change, admin reassignment) disable controls while pending and update UI state only after the API returns 2xx.
3. **360 px responsive usability:** Header navigation wraps cleanly (`min-h-16`, `flex-wrap`), all data tables are wrapped in `overflow-x-auto`, and form inputs/buttons adapt (`w-full sm:w-*`) without horizontal overflow at 360 px.
4. **Readable labels & non-color-only cues:** Status badges, stage badges, filter controls, and action buttons always include explicit text labels and `aria-label` / `role="alert"` / `role="status"` semantics.

---

## 2. Per-Screen State Checklist & Component Test Coverage

| Screen / Component | Feature | Loading State | Empty State | Error Banner (with Code) | Success / Pending Disabled | Role-Aware / 360 px | Automated Component Test |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `LoginPage.tsx` | F-01 | Button disabled (`Signing in...`) | N/A | `role="alert"` with `ApiError.code` | Redirects by role (`ADMIN -> /admin`, `REVIEWER -> /reviewer/pending`, `REQUESTER -> /requests/my`) | Centered single-column form (`max-w-md`) | `client/src/App.test.tsx` |
| `Layout.tsx` + `AppRoutes` + `ErrorPages.tsx` | F-01 / F-10 | `Checking session...` | N/A | `403 — Forbidden` / `404 — Page Not Found` with role-aware home button | Logout clears session and navigates to `/login` | Role-scoped nav links (`REQUESTER`, `REVIEWER`, `ADMIN`); header wraps cleanly at 360 px | `client/src/components/RoleNavigation.test.tsx` |
| `NewRequestPage.tsx` | F-02 | Submit disabled while pending | N/A | Field-level validation near inputs + API `role="alert"` banner | Navigates only after `201` API response | Responsive grid (`grid-cols-1 sm:grid-cols-2`) | `client/src/pages/Requests.test.tsx` (`NewRequestPage`, `F-PB-01`) |
| `MyRequestsPage.tsx` + `RequestFilters.tsx` | F-03 / F-09 | `Loading your requests...` | `You have not submitted any requests yet.` + CTA | `role="alert"` with code + `Retry` button | URL-synced filters re-fetch from server; count in `role="status"` | `overflow-x-auto` table; `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` filters | `client/src/pages/Requests.test.tsx`, `client/src/pages/Filters.test.tsx` |
| `SummaryCard.tsx` | F-09 (final) | `Loading summary...` | `No requests in this range.` | `role="alert"` with `ApiError.code` | Server-computed totals; defensive guards on partial payloads | `flex-wrap` totals; `grid-cols-2 sm:grid-cols-4` breakdowns | `client/src/components/SummaryCard.test.tsx` (4 tests) |
| `RequestDetailPage.tsx` (Audit timeline + RETURNED resubmit) | F-05 / F-06 / F-07 | `Loading request details...` / `Refreshing...` | Empty timeline message | `role="alert"` with code on load, refresh, and resubmit | Disabled submit (`Resubmitting...`); no optimistic update; near-field validation | `StatusBadge` + stage indicator; responsive form layout | `client/src/pages/Requests.test.tsx` (`RETURNED` edit/resubmit) |
| `PendingReviewsPage.tsx` | F-04 / F-07 / F-09 | `Loading your review queue...` | `No assigned pending requests.` | `role="alert"` with code + `Retry` button | Refresh button + URL-synced filters | `overflow-x-auto` table; explicit `Stage 1` / `Stage 2 / 2` badge text | `client/src/pages/Reviews.test.tsx` |
| `ReviewDetailPage.tsx` | F-04 / F-06 / F-07 | `Loading request details...` | N/A | Near-field comment validation + `role="alert"` with `SELF_APPROVAL_NOT_ALLOWED` / error code | Disabled submit while pending; updates only on 2xx response | Explicit Approve / Reject / Return buttons with text labels; stage badge | `client/src/pages/Reviews.test.tsx` (REJECT, BR-01, RETURN, F-07 stage 2) |
| `AttachmentSection.tsx` | F-08 | `Loading attachments...` | `No attachments uploaded yet.` | Near-input MIME/size validation + upload/fetch `role="alert"` banner | Disabled upload while pending; explicit upload/download text buttons | Responsive list row layout; file size & MIME metadata visible | `client/src/components/AttachmentSection.test.tsx` (2 tests) |
| `AdminPage.tsx` | F-10 | `Loading admin data...` | `No users found.` / `No assignable pending requests.` | `role="alert"` with code + `Retry` button | `busy` disables role selects & Reassign (`Saving...`); no optimistic update on error | `overflow-x-auto` table; `w-full sm:w-*` selects/buttons; stage + status shown in dropdown | `client/src/pages/AdminPage.test.tsx` (4 tests) |

---

## 3. Fixes Applied in Issue #78

1. **`client/src/pages/AdminPage.tsx`:** Added explicit initial loading state (`Loading admin data...`), empty states (`No users found.` / `No assignable pending requests.`), error banner `Retry` button, `Refresh` action, `overflow-x-auto` table wrapper and `w-full sm:w-*` responsive controls for 360 px viewports, stage/status context in the reassignment selector, and pending button text (`Saving...`).
2. **`client/src/components/Layout.tsx`:** Changed fixed single-line header (`h-16`) to responsive wrapping layout (`min-h-16 py-2 flex-wrap`) with `aria-label="Main navigation"` and compact mobile padding so 360 px viewports do not overflow horizontally.
3. **`client/src/App.tsx` & `client/src/pages/ErrorPages.tsx`:** Restricted `/requests/my` and `/requests/:id` to `['REQUESTER', 'REVIEWER']` so `ADMIN` users typing requester URLs see `403 — Forbidden` (with a role-aware `Go to Admin` recovery button instead of a broken loop to `/requests/my`).
4. **Component tests:** Expanded `AdminPage.test.tsx` (loading, empty, error/retry, no-optimistic-update) and added `RoleNavigation.test.tsx` verifying role-aware nav and URL-typed `403 — Forbidden` pages across all three roles.
