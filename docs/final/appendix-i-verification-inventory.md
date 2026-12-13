Generated from the released code (`2cf8869`) for this appendix. Endpoint paths combine each router file with its mount point in `server/src/app.ts`; guard notes are scanned from the same files. Test titles are listed exactly as written in the test files.

## I.1 API Endpoint Inventory

| Method | Full path | Source file | Guards found in file |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/login` | `server/src/routes/auth.ts` | requireAuth |
| POST | `/api/auth/logout` | `server/src/routes/auth.ts` | requireAuth |
| GET | `/api/auth/me` | `server/src/routes/auth.ts` | requireAuth |
| POST | `/api/requests` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/requests/my` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/requests/pending` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/requests/reports/summary` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/requests/reports/review-summary` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/requests/:id/history` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/requests/:id` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| POST | `/api/requests/:id/review` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| POST | `/api/requests/:id/return` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| POST | `/api/requests/:id/resubmit` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| POST | `/api/requests/:id/attachments` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/requests/:id/attachments` | `server/src/routes/requests.ts` | requireAuth; requireRole(Role.REQUESTER, Role.REVIEWER); requireRole(Role.REVIEWER) |
| GET | `/api/admin/users` | `server/src/routes/admin.ts` | requireAuth; requireRole(Role.ADMIN) |
| GET | `/api/admin/requests` | `server/src/routes/admin.ts` | requireAuth; requireRole(Role.ADMIN) |
| PATCH | `/api/admin/users/:id/role` | `server/src/routes/admin.ts` | requireAuth; requireRole(Role.ADMIN) |
| PATCH | `/api/admin/requests/:id/assignment` | `server/src/routes/admin.ts` | requireAuth; requireRole(Role.ADMIN) |
| GET | `/api/attachments/:id` | `server/src/routes/attachments.ts` | requireAuth |

Total endpoints listed: **20** (plus `GET /api/health` and static client serving in `server/src/app.ts`).

## I.2 Automated Test Inventory (98 tests)

### `server/tests/admin.test.ts` (9 tests)

- TEST-19.1: non-admin is forbidden
- TEST-19.2: user list has no passwordHash
- TEST-19.3: role change is persisted and audited
- TEST-19.4: reassignment takes effect in the queue and is audited
- TEST-19.5: requester/non-reviewer target is rejected
- TEST-19.6: admin has no review power (BR-01 cannot be bypassed via admin)
- TEST-19.7: stage mismatch is rejected with INVALID_STATE_TRANSITION
- TEST-19.8: stage-2 reassignment works and terminal requests are rejected
- TEST-19.9: GET /api/admin/requests lists only assignable requests for ADMIN

### `server/tests/attachments.test.ts` (6 tests)

- TEST-17.1: owner uploads valid synthetic PNG (2 KB) -> 201; retrievable via GET /api/attachments/:id
- TEST-17.2: wrong MIME, oversize file (>5MB), or missing file -> 400 VALIDATION_ERROR; no row/file
- TEST-17.3: owner lists attachments -> 200 metadata only, path strictly omitted
- TEST-17.4: assigned reviewer downloads -> 200; after reassignment previous reviewer receives 403
- TEST-17.5: other user -> 403; unauthenticated -> 401; unknown id -> 404; empty error bodies
- TEST-17.6: attachments are append-only; PUT/PATCH/DELETE endpoints return 404

### `server/tests/auth.test.ts` (8 tests)

- TEST-AUTH-01: logs in with valid credentials and sets an httpOnly cookie
- TEST-AUTH-02: rejects wrong passwords and unknown users without setting a cookie
- rejects malformed login payloads with VALIDATION_ERROR
- TEST-AUTH-03: rejects unauthenticated /me, returns current user, and clears the session on logout
- rejects tampered tokens
- rejects logout without a session
- TEST-AUTH-04: allows REVIEWER and rejects REQUESTER on a reviewer-only route
- TEST-AUTH-05: stores bcrypt cost 12 and issues an 8-hour JWT without leaking secrets

### `server/tests/health.test.ts` (2 tests)

- returns status ok, commit string, and 200 code
- returns 404 NOT_FOUND for unknown API paths instead of SPA fallback

### `server/tests/history.test.ts` (4 tests)

- TEST-14.1: owner sees full ordered history with actor, action, comment and timestamp
- TEST-14.2: assigned reviewer sees the same ordered history
- TEST-14.3: other user, anonymous caller and unknown id are denied without data leak
- TEST-14.4: history is append-only and persists; no write route exists

### `server/tests/multistage.test.ts` (6 tests)

- TEST-16.1: high-value request is stage 1 with a distinct stage-2 reviewer; ordinary stays single-stage
- TEST-16.2: stage-1 approve moves to PENDING_STAGE2 and switches assignment
- TEST-16.3: stage-2 approve finalises to APPROVED and clears both queues
- TEST-16.4: reject at either stage produces REJECTED with the current stage recorded
- TEST-16.5: self-approval blocked at both stages; unrelated reviewer and requester denied
- TEST-16.6: decided request and RETURN from stage 2 are rejected; history stays append-only

### `server/tests/reporting.test.ts` (3 tests)

- TEST-18.6: requester summary is scoped to own requests only
- TEST-18.7: filters narrow the summary and invalid dates are rejected
- TEST-18.8: reviewer summary is assignment-scoped; requester is forbidden

### `server/tests/requests.test.ts` (14 tests)

- TEST-01: creates a PENDING request with requestNo, assigned reviewer, and SUBMITTED history
- assigns alternate reviewer when a REVIEWER submits in their primary category (BR-05)
- TEST-02: rejects invalid payloads and boundary violations without persisting records
- rejects unauthenticated creation with 401 UNAUTHORIZED
- TEST-03: returns only the authenticated user requests ordered newest first
- TEST-04: enforces data isolation on GET /api/requests/:id (401 unauth, 403 cross-user/unrelated reviewer, 200 owner/assigned)
- F-PB-01 (AC-01, BR-04): a valid 2-decimal amount 1234567.89 is accepted
- F-PB-02 (AC-02, NFR-04): an oversized body returns a 4xx error, never 500
- TEST-01a: amount = 5000.00 at 10:00 ICT (EQUIPMENT) stays category-mapped to t.reviewer
- TEST-01b: amount = 5000.01 at 10:00 ICT (EQUIPMENT) escalates to manager.hybrid
- TEST-01c: morning time boundary (07:59 ICT out-of-hours -> manager.hybrid; 08:00 ICT in-hours -> t.reviewer)
- TEST-01d: evening time boundary (17:59 ICT in-hours -> t.reviewer; 18:00 ICT out-of-hours -> manager.hybrid)
- TEST-01e: rejects client-supplied assignedReviewerId with 400 VALIDATION_ERROR
- TEST-01f: manager.hybrid submits large request (> 5000) -> falls back to t.reviewer, never self-assigns (BR-01)

### `server/tests/return-resubmit.test.ts` (6 tests)

- TEST-15.1: assigned reviewer returns PENDING request with valid comment -> 200 RETURNED
- TEST-15.2: comment boundary validation (<3, >500, whitespace) -> 400 VALIDATION_ERROR
- TEST-15.3: role, self-approval and assignment permissions for return
- TEST-15.4: owner resubmits RETURNED request with new fields -> 200 PENDING and re-assigns
- TEST-15.5: invalid payload on resubmit -> 400; non-owner resubmit -> 403
- TEST-15.6: invalid state transitions (return/resubmit on terminal or wrong states) -> 400

### `server/tests/review.test.ts` (11 tests)

- TEST-05: returns only PENDING requests assigned to the current reviewer
- rejects unauthenticated and non-reviewer access
- TEST-06: approves an assigned request and appends APPROVED history in the same transaction
- TEST-07: rejects an assigned request with a trimmed comment and appends REJECTED history
- TEST-08: blocks self-approval before the assignment check (BR-01)
- TEST-09: rejects a second decision with INVALID_STATE_TRANSITION and appends no history
- TEST-10: rejects a REQUESTER calling the review endpoint with FORBIDDEN
- TEST-11: rejects an unrelated reviewer with ACCESS_DENIED
- TEST-12: validates the decision payload without changing the request
- TEST-13: keeps history append-only and exposes no update/delete route
- returns 401 without a session and 404 for an unknown request

### `server/tests/search-filter.test.ts` (4 tests)

- TEST-18.1: status filter returns only own requests with that status and a count
- TEST-18.2: category and status filters are ANDed
- TEST-18.3: date bounds are inclusive in Asia/Bangkok; invalid input is rejected
- TEST-18.4: reviewer queue filters cannot reveal other reviewers or decided requests

### `client/src/App.test.tsx` (1 tests)

- renders login page when session is unauthenticated

### `client/src/components/AttachmentSection.test.tsx` (2 tests)

- renders empty state and loads attachment list
- enforces client validation for file type and uploads valid file

### `client/src/components/RoleNavigation.test.tsx` (3 tests)

- REQUESTER sees only requester nav links and gets 403 Forbidden on reviewer/admin routes
- REVIEWER sees requester + pending review links, hides Admin, and gets 403 on /admin
- ADMIN sees Admin-only nav, lands on /admin from /, and gets 403 on requester/reviewer URLs

### `client/src/components/SummaryCard.test.tsx` (4 tests)

- renders populated summary from the server payload
- renders the empty state for a zero summary
- tolerates a payload without breakdowns instead of crashing
- shows the API error code and message

### `client/src/pages/AdminPage.test.tsx` (4 tests)

- loads users and assignable requests from admin endpoints, never the reviewer queue
- renders empty states when there are no assignable pending requests
- displays API error banner with error code and allows retry
- does not optimistically update role on API failure and surfaces error code

### `client/src/pages/Filters.test.tsx` (1 tests)

- applies filters to the API query, shows the server count and clears them

### `client/src/pages/Requests.test.tsx` (5 tests)

- NewRequestPage shows client validation errors when fields are invalid
- NewRequestPage submits valid payload and displays API error banner on rejection
- MyRequestsPage renders empty state and populated rows cleanly
- RequestDetailPage renders returned notice and enables owner to edit and resubmit
- F-PB-01: accepts 1234567.89 and sends it as a decimal string

### `client/src/pages/Reviews.test.tsx` (5 tests)

- PendingReviewsPage renders the assigned queue and an empty state
- ReviewDetailPage validates the REJECT comment before calling the API
- ReviewDetailPage surfaces SELF_APPROVAL_NOT_ALLOWED for an owner (E2E-03 contract)
- ReviewDetailPage validates return comment and calls return API
- F-07: PENDING_STAGE2 request shows a stage badge and still allows a decision

Total test cases listed: **98** (CI run `48754035145` on `2cf8869`: 19 test files / 98 tests PASS, 0 failed, 0 skipped).

## I.3 Prisma Schema (verbatim, `prisma/schema.prisma`)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  REQUESTER
  REVIEWER
  ADMIN
}

enum RequestStatus {
  PENDING
  PENDING_STAGE2
  RETURNED
  APPROVED
  REJECTED
}

enum HistoryAction {
  SUBMITTED
  APPROVED
  REJECTED
  RETURNED
  RESUBMITTED
  ADMIN_ROLE_CHANGED
  ADMIN_REASSIGNED
}

model User {
  id              String            @id @default(uuid())
  email           String            @unique
  passwordHash    String
  name            String
  role            Role              @default(REQUESTER)
  createdAt       DateTime          @default(now())
  requests        ApprovalRequest[] @relation("UserRequests")
  assignedReviews ApprovalRequest[] @relation("AssignedReviews")
  historyActions  ApprovalHistory[] @relation("UserActions")
  attachments     Attachment[]
}

model ApprovalRequest {
  id                 String            @id @default(uuid())
  requestNo          String            @unique
  title              String
  amount             Decimal           @db.Decimal(12, 2)
  category           String
  description        String
  status             RequestStatus     @default(PENDING)
  stage              Int               @default(1)
  requesterId        String
  requester          User              @relation("UserRequests", fields: [requesterId], references: [id])
  assignedReviewerId String?
  assignedReviewer   User?             @relation("AssignedReviews", fields: [assignedReviewerId], references: [id])
  createdAt          DateTime          @default(now())
  updatedAt          DateTime          @updatedAt
  histories          ApprovalHistory[]
  attachments        Attachment[]

  @@index([requesterId, createdAt])
  @@index([assignedReviewerId, status])
  @@index([status, createdAt])
}

model ApprovalHistory {
  id        String           @id @default(uuid())
  // Nullable for system-level audit rows (admin role changes) that are not tied
  // to a specific request. Request-scoped actions always set it (service-enforced).
  requestId String?
  request   ApprovalRequest? @relation(fields: [requestId], references: [id], onDelete: Cascade)
  actorId   String
  actor     User            @relation("UserActions", fields: [actorId], references: [id])
  action    HistoryAction
  stage     Int             @default(1)
  comment   String?
  createdAt DateTime        @default(now())

  @@index([requestId, createdAt])
}

/// Files attached to an approval request. Stored on local disk under UPLOAD_DIR;
/// `path` is internal only and must never be serialized to API responses.
model Attachment {
  id         String          @id @default(uuid())
  requestId  String
  request    ApprovalRequest @relation(fields: [requestId], references: [id], onDelete: Cascade)
  uploaderId String
  uploader   User            @relation(fields: [uploaderId], references: [id])
  filename   String
  mime       String
  size       Int
  path       String
  createdAt  DateTime        @default(now())

  @@index([requestId, createdAt])
}
```
