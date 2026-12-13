# Final Delivery Program Demonstrations — Playwright E2E & API Transcripts (Issue #102)

> **Issue:** #102 (`[Final Part A/D] Playwright E2E final journeys and UI screenshots`)
> **Owner:** Siriwan Yindeephot (67070501075, `@ssiriwan`) · **Reviewer:** Thanaboon Tikaew (67070501021, `@thhanabun`)
> **Date:** 11 Dec 2026 (00:42 ICT / `2026-12-10T17:42Z`)
> **Tested Version:** `sprint-3-staging` commit `2463a6b` (includes F-01..F-10 + Issue #78 UI conventions) + PostgreSQL 17 (Docker)
> **Command:** `npx playwright test e2e/final-journeys.spec.ts --reporter=list`
> **Observed Result:** **3 passed (25.9s)** — 0 failed, 0 skipped (10 UI screenshots + 15 verbatim backend API transcripts; synthetic accounts only, no real passwords or secrets recorded)

---

## 1. Evidence Index (Screenshots in `docs/final/evidence/`)

| Evidence ID | File | Journey | Feature / AC IDs | Role | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **EV-F-01** | `EV-F-01-returned-stage1.png` | E2E-04 | F-06 (`AC-14.1`) | `REVIEWER` (`manager.hybrid`) | Stage-1 reviewer returns high-value request (`RETURNED`) with mandatory comment |
| **EV-F-02** | `EV-F-02-resubmitted-attachment.png` | E2E-04 | F-06 (`AC-14.2`, `AC-14.4`), F-08 (`AC-16.1`, `AC-16.3`) | `REQUESTER` (`oum.requester`) | Owner edits & resubmits `RETURNED` request (`8600.00` THB) and uploads synthetic PNG receipt |
| **EV-F-03** | `EV-F-03-stage1-pending-stage2.png` | E2E-04 | F-07 (`AC-15.1`, `AC-15.2`) | `REVIEWER` (`manager.hybrid`) | High-value Stage-1 approval transitions status to `PENDING_STAGE2` with `Stage 2 / 2` badge |
| **EV-F-04** | `EV-F-04-admin-reassign-stage2.png` | E2E-04 | F-10 (`AC-18.2`, `AC-18.4`), #78 | `ADMIN` (`admin@cpe334.local`) | Admin opens `/admin`, views users (no `passwordHash`), reassigns Stage-2 request to Finance Reviewer |
| **EV-F-05** | `EV-F-05-stage2-approved-audit.png` | E2E-04 | F-07 (`AC-15.3`), F-05 (`AC-13.1`, `AC-13.2`), F-10 (`AC-18.4`) | `REVIEWER` (`finance.reviewer`) | Finance Reviewer approves Stage 2 (`APPROVED`); timeline shows `ADMIN_REASSIGNED` + full audit chain |
| **EV-F-06** | `EV-F-06-filter-summary-persisted.png` | E2E-04 | F-03, F-09 (`AC-17.1`, `AC-17.2`, `AC-17.5`, `AC-17.6`, `AC-17.7`), NFR-03 | `REQUESTER` (`oum.requester`) | Filtered URL (`?status=APPROVED&category=SOFTWARE`) + server `SummaryCard` persisted after full `page.reload()` |
| **EV-F-07** | `EV-F-07-validation-rejection.png` | E2E-05 | F-02 (`AC-02`), BR-04, NFR-04 | `REQUESTER` (`oum.requester`) | Boundary validation rejects non-positive amount (`0`) near field in UI + `400 VALIDATION_ERROR` at backend |
| **EV-F-08** | `EV-F-08-access-403-forbidden.png` | E2E-06 | F-10 (`AC-18.1`), BR-05, #78 | `REQUESTER` (`oum.requester`) | Requester typing `/admin` receives `403 — Forbidden` UI + backend `403 FORBIDDEN` on `/api/admin/users` |
| **EV-F-09** | `EV-F-09-self-approval-blocked.png` | E2E-06 | F-04 (`AC-07`), BR-01 | `REVIEWER` (`manager.hybrid`, owner) | Reviewer attempting to approve own request is blocked with `403 SELF_APPROVAL_NOT_ALLOWED` |
| **EV-F-10** | `EV-F-10-mobile-360px.png` | E2E-04 | #78 (360 px responsive layout) | `REQUESTER` (`oum.requester`) | 360x740 mobile viewport on `/requests/my` verified with zero horizontal overflow (`scrollWidth <= clientWidth + 2`) |

---

## 2. Journey E2E-04 — Cross-Sprint Normal Workflow & Persistence (F-01..F-10)

- **Feature / AC IDs:** F-01 (`AC-AUTH-01`), F-02 (`AC-01`), F-03 (`AC-03`), F-04 (`AC-05`, `AC-06`), F-05 (`AC-13.1`, `AC-13.2`), F-06 (`AC-14.1`, `AC-14.2`, `AC-14.4`), F-07 (`AC-15.1`..`15.3`), F-08 (`AC-16.1`, `AC-16.3`), F-09 (`AC-17.1`, `AC-17.2`, `AC-17.5`..`17.7`), F-10 (`AC-18.2`, `AC-18.4`).
- **Preconditions:** PostgreSQL migrated (`4 migrations`) and seeded (`5` synthetic accounts); clean login session.
- **Steps & Expected vs Actual:**
  1. `oum.requester@cpe334.local` submits a high-value `SOFTWARE` request (`8500.00` THB, `REQ-20261210-0008`). **Actual:** `201`, status `PENDING`, stage `1`, auto-assigned to `manager.hybrid@cpe334.local` (`API-E2E04-01`).
  2. `manager.hybrid@cpe334.local` returns it for revision with comment. **Actual:** status `RETURNED` (`EV-F-01`).
  3. `oum.requester@cpe334.local` edits amount to `8600.00` THB, resubmits, and uploads synthetic PNG `vendor-receipt-e2e.png` (`67` bytes). **Actual:** status returns to `PENDING`; attachment persisted and listed (`EV-F-02`, `API-E2E04-02`).
  4. `manager.hybrid@cpe334.local` approves Stage 1. **Actual:** status transitions to `PENDING_STAGE2`, badge `Stage 2 / 2` (`EV-F-03`).
  5. `admin@cpe334.local` opens `/admin`, verifies 5 users with no `passwordHash` (`API-E2E04-03`), and reassigns `REQ-20261210-0008` Stage 2 to `Finance Reviewer`. **Actual:** confirmation `Reviewer reassigned.` (`EV-F-04`).
  6. `finance.reviewer@cpe334.local` sees `Stage 2 / 2` in pending queue and grants final approval. **Actual:** status `APPROVED`; timeline displays `ADMIN_REASSIGNED` and full audit trail (`EV-F-05`).
  7. `oum.requester@cpe334.local` filters `/requests/my?status=APPROVED&category=SOFTWARE`, reloads the page, inspects `SummaryCard`, fetches `/api/requests/reports/summary`, `/api/requests/:id/history`, and downloads the attachment bytes (`89504e47` PNG header). **Actual:** all persisted after reload (`EV-F-06`, `API-E2E04-04`, `API-E2E04-05`); 360 px viewport passes overflow assertion (`EV-F-10`).

### Verbatim Backend API Transcripts (E2E-04)

```json
// API-E2E04-01 | GET /api/requests/32154cb9-656e-4f0f-966d-77f9196904aa | REQUESTER | HTTP 200
{
  "requestNo": "REQ-20261210-0008",
  "status": "PENDING",
  "stage": 1,
  "amount": "8500.00",
  "assignedReviewer": "manager.hybrid@cpe334.local"
}

// API-E2E04-02 | GET /api/requests/32154cb9-656e-4f0f-966d-77f9196904aa/attachments | REQUESTER | HTTP 200
{
  "data": {
    "attachments": [
      {
        "id": "56e256ca-903e-4e21-8d58-ec47c555a2e8",
        "filename": "vendor-receipt-e2e.png",
        "mime": "image/png",
        "size": 67,
        "uploader": { "email": "oum.requester@cpe334.local", "role": "REQUESTER" }
      }
    ]
  }
}

// API-E2E04-03 | GET /api/admin/users | ADMIN | HTTP 200
{
  "userCount": 5,
  "hasPasswordHashField": false,
  "roles": [
    "oum.requester@cpe334.local:REQUESTER",
    "t.reviewer@cpe334.local:REVIEWER",
    "manager.hybrid@cpe334.local:REVIEWER",
    "finance.reviewer@cpe334.local:REVIEWER",
    "admin@cpe334.local:ADMIN"
  ]
}

// API-E2E04-04 | GET /api/requests/reports/summary?status=APPROVED&category=SOFTWARE | REQUESTER | HTTP 200
{
  "data": {
    "count": 3,
    "byStatus": { "APPROVED": 3 },
    "byCategory": { "SOFTWARE": 3 },
    "amountTotal": "25700.00"
  }
}

// API-E2E04-05 | GET /api/requests/32154cb9-656e-4f0f-966d-77f9196904aa/history | REQUESTER | HTTP 200
{
  "requestNo": "REQ-20261210-0008",
  "actions": [
    "SUBMITTED",
    "RETURNED",
    "RESUBMITTED",
    "APPROVED",
    "ADMIN_REASSIGNED",
    "APPROVED"
  ]
}
```

---

## 3. Journey E2E-05 — Rule & Boundary Rejections (BR-02, BR-04, BR-07, NFR-04)

- **Feature / AC IDs:** F-02 (`AC-02`), F-04 (`AC-08`, `AC-12`), BR-02, BR-04, BR-07, NFR-04.
- **Steps & Expected vs Actual:**
  1. `oum.requester` submits amount `0` on `/requests/new` UI and `-100` to `POST /api/requests`. **Actual:** UI blocks with near-field message `Amount must be greater than 0...` (`EV-F-07`); backend rejects with `400 VALIDATION_ERROR` (`API-E2E05-01`).
  2. `manager.hybrid` submits a `REJECT` decision with a 2-character comment `"no"` in UI and API. **Actual:** UI blocks (`at least 3 characters`); backend rejects with `400 VALIDATION_ERROR` (`API-E2E05-02`).
  3. `finance.reviewer` attempts a second decision (`REJECT`) on the already-`APPROVED` request `REQ-20261210-0008`. **Actual:** backend rejects with `400 INVALID_STATE_TRANSITION` (`API-E2E05-03`).

### Verbatim Backend API Transcripts (E2E-05)

```json
// API-E2E05-01 | POST /api/requests (amount: -100) | REQUESTER | HTTP 400
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request payload is invalid.",
    "details": [{ "path": "amount", "message": "Amount must have at most 2 decimal places." }]
  }
}

// API-E2E05-02 | POST /api/requests/bf6d6552-2e1b-4c1a-80d6-a5328d85602d/review (REJECT, comment: "no") | REVIEWER | HTTP 400
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request payload is invalid.",
    "details": [{ "path": "comment", "message": "A rejection comment of at least 3 characters is required." }]
  }
}

// API-E2E05-03 | POST /api/requests/32154cb9-656e-4f0f-966d-77f9196904aa/review (second decision) | REVIEWER | HTTP 400
{
  "error": {
    "code": "INVALID_STATE_TRANSITION",
    "message": "Request is already APPROVED."
  }
}
```

---

## 4. Journey E2E-06 — Backend & UI Access Restrictions (BR-01, BR-03, BR-05, F-10)

- **Feature / AC IDs:** F-01 (`AC-AUTH-03`), F-03 (`AC-04`), F-04 (`AC-07`, `AC-09`), F-10 (`AC-18.1`, `AC-18.6`), BR-01, BR-03, BR-05.
- **Steps & Expected vs Actual:**
  1. Unauthenticated `GET /api/requests/my` $\to$ `401 UNAUTHORIZED` (`API-E2E06-01`).
  2. `oum.requester` (`REQUESTER`) opens `/admin` $\to$ `403 — Forbidden` UI (`EV-F-08`), and calls `GET /api/requests/pending` & `GET /api/admin/users` $\to$ `403 FORBIDDEN` (`API-E2E06-02`, `API-E2E06-03`).
  3. Unrelated reviewer (`finance.reviewer`) attempts `GET` and `POST /review` on a request assigned to `manager.hybrid` $\to$ `403 ACCESS_DENIED` (`API-E2E06-04`, `API-E2E06-05`).
  4. `manager.hybrid` creates an own request, navigates to `/reviewer/requests/:id`, and submits `APPROVE` $\to$ UI alert + backend `403 SELF_APPROVAL_NOT_ALLOWED` (`EV-F-09`, `API-E2E06-06`).
  5. `admin@cpe334.local` (`ADMIN`) navigates to `/requests/my` $\to$ `403 — Forbidden` with `Go to Admin` link; `POST /api/requests/:id/review` $\to$ `403 FORBIDDEN` (`API-E2E06-07`).

### Verbatim Backend API Transcripts (E2E-06)

```json
// API-E2E06-01 | GET /api/requests/my | UNAUTHENTICATED | HTTP 401
{ "error": { "code": "UNAUTHORIZED", "message": "Authentication is required." } }

// API-E2E06-02 | GET /api/requests/pending | REQUESTER | HTTP 403
{ "error": { "code": "FORBIDDEN", "message": "You do not have permission to perform this action." } }

// API-E2E06-03 | GET /api/admin/users | REQUESTER | HTTP 403
{ "error": { "code": "FORBIDDEN", "message": "You do not have permission to perform this action." } }

// API-E2E06-04 | GET /api/requests/bf8e4f3b-6326-4cc0-b53d-2ea140472dbb | UNRELATED REVIEWER | HTTP 403
{ "error": { "code": "ACCESS_DENIED", "message": "You do not have permission to view this request." } }

// API-E2E06-05 | POST /api/requests/bf8e4f3b-6326-4cc0-b53d-2ea140472dbb/review | UNRELATED REVIEWER | HTTP 403
{ "error": { "code": "ACCESS_DENIED", "message": "This request is not assigned to you." } }

// API-E2E06-06 | POST /api/requests/17fb67a8-2062-42b8-ab6f-4d9319ac0b6d/review | OWNER REVIEWER | HTTP 403
{ "error": { "code": "SELF_APPROVAL_NOT_ALLOWED", "message": "You cannot approve or reject your own request." } }

// API-E2E06-07 | POST /api/requests/bf8e4f3b-6326-4cc0-b53d-2ea140472dbb/review | ADMIN | HTTP 403
{ "error": { "code": "FORBIDDEN", "message": "You do not have permission to perform this action." } }
```
