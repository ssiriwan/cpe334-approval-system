# Selected Issue/PR Chains (Deliverable 2 supplement)

> Two chains from **different sprints**, with real IDs, dates, authors, reviewers and substantive review text.


## Chain 1 — Sprint 1: Issue #5 → PR #16 (reviewer slice)

- **Issue:** #5 — Reviewer slice: assigned queue, decision, BR-01/BR-05 guard.

- **Branch:** `feature/5-reviewer-slice` → `sprint-1-staging`

- **Author:** thhanabun · **Reviewer:** ssiriwan (Oum)

- **Merged:** 2026-11-12T09:42:39Z · merge commit `2bcbf4a`

- **Contract first:** `docs/sprints/sprint-1/feature-02.md` v1.0 (`4d3731a`) → RED `2c74f2c` → GREEN implementation.

- **Substantive review (verbatim excerpt):**

```text
Implementation is complete and CI is green on `59d33fb` (run [43173750247](https://github.com/ssiriwan/cpe334-approval-system/actions/runs/43173750247): migrate, seed, tests, build, Docker build, container smoke test).

Local evidence on this head:
- `npm test` -> 34/34 passed (server 27, client 7)
- `npm run build` -> client + server pass
- `npx playwright test` -> 3/3 passed (E2E-01, E2E-02 approve, E2E-03 self-approval blocked)
- Restart check: approved request kept `status=APPROVED` with histories `SUBMITTED,APPROVED` after killing/restarting the API

Suggested review focus for @ssiriwan:
1. Check order in `server/src/services/review.service.ts` (self-approval before assignment, then state, then payload).
2. `updateMany({ where: { id, status: PENDING } })` + history insert inside `\`.
3. BR-01/BR-05 UI warnings on `ReviewDetailPage` do not bypass the backend (form stays submit-capable on purpose so E2E-03 proves server enforcement).
4. `vitest.config.ts` now sets `fileParallelism: false` at root because the projects share one PostgreSQL DB and the requester suite's global row-count assertion raced.

Per course rule I will not approve or merge this PR - it is ready for your review.

## Review: Issue #5 F-04/F-05 Reviewer Slice (Contract E2)

I pulled `feature/5-reviewer-slice` (`59d33fb`), reviewed the contract, backend, UI, and tests against Issue #5 and Contract E2 (`docs/sprints/sprint-1/feature-02.md`), and ran the full test suite locally against PostgreSQL.

### Verified
- **TDD / Contract-first history:** `4d3731a` (Contract E2) -> `2c74f2c` (TEST-05..13 red) -> `4f5b2a9` (implementation) -> `59d33fb` (docs & traceability).
- **Backend enforcement & transaction safety (`server/src/services/review.service.ts`, `server/src/routes/requests.ts`):**
  - `GET /api/re ...
```


## Chain 2 — Sprint 2: Issue #71 → PR #89 (attachments)

- **Issue:** #71 — F-08 request attachments, local storage and authorization.

- **Branch:** `feature/71-attachments` → `sprint-2-staging`

- **Author:** ssiriwan · **Reviewer:** thhanabun (T)

- **Merged:** 2026-11-28T10:27:45Z · merge commit `12ffc9e`

- **Contract first:** `docs/sprints/sprint-2/f-08-attachments.md` v1.0 (#83) → RED `7e9d98b` → GREEN `8ae1271`.

- **Substantive review (verbatim excerpt):**

```text
Substantive review completed (reviewer: T / @thhanabun). I read the full diff against contract `docs/sprints/sprint-2/f-08-attachments.md`, ran the suite locally, and checked CI.

Verified:
- Check order: router `requireAuth` -> request existence (404) -> ownership/current assignment (403) -> file presence -> MIME allowlist -> size limit -> UUID disk write -> DB insert. Download re-checks authorization and uses the *current* `assignedReviewerId`, so a reassigned reviewer loses access immediately (TEST-17.4).
- Internal `path` is stripped from every serialized attachment; disk names are UUIDs with a sanitized extension. `uploads/` is gitignored and no synthetic file is committed.
- Compensating `unlink` runs if the DB insert fails. No PUT/PATCH/DELETE route exists (TEST-17.6).
- Multer `LIMIT_FILE_SIZE` maps to `400 VALIDATION_ERROR` with `ATTACHMENT_TOO_LARGE` details; service separately enforces the 5 MB contract limit (the 10 MB multer cap is only a hard safety ceiling).
- UI uses raw `fetch` with `FormData` for upload (correct multipart boundary), while list/download go through the API; `canUpload` is derived from owner/current-assignee but the backend remains the authority.
- Local verification after `npm install`: **12 files / 70 tests passed**, `npm run build` clean. CI quality gate passes. RED `7e9d98b` (6 failed) and GREEN `8ae1271` (6 passed) are genuine.
- Non-blocking notes for disclosure: the MIME check trusts the declared content type (no magic-byte sniffing), and a third-party reviewer-only role would need the F-10 admin work. Neither contradicts the Sprint 2 contract.
- Cosmetic: PR body had literal backslashes from shell escaping; fixed with `gh pr edit`.

No blocking findings. Approving and merging into `sprint-2-staging`; author did not self-approve.
```


## Release history (selected)

| Sprint | Issue | Branch | PR | Reviewer | Merge commit | Release |

| :---: | :---: | :--- | :---: | :--- | :--- | :--- |

| S1 | #5 | `feature/5-reviewer-slice` | #16 | Oum | `2bcbf4a` | `v0.1.0-sprint1` |

| S2 | #71 | `feature/71-attachments` | #89 | T | `12ffc9e` | `v0.2.0-sprint2` |


Both PRs were reviewed and merged by the **non-author**; no self-approval. CI quality gate was green on both.
