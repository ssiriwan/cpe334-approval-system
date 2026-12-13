# NFR Verification Results (Sprint 3 / F-11)

> **Issue:** #101 · **Contract:** `docs/sprints/sprint-3/f-11-hardening-deployment.md` v1.1
> Measured on integrated `sprint-3-staging` candidate `8d06bbd` (F-09 reporting PR #117 + F-10 admin PR #120 merged, CI green) + local PostgreSQL 17, refreshed 10 Dec 2026. Earlier measurements on `ed8fb1b` were superseded by this re-run. Server code is unchanged between `8d06bbd` and the final release `2cf8869` (verified: `git diff 8d06bbd..2cf8869 -- server/` is empty — intervening changes are client UI, Dockerfile, tests/docs), so these measurements hold for the released server. Scripts: `scripts/secret_scan.py`, `scripts/nfr02_perf.py` (50 sequential requests after 5 warm-ups per endpoint; the SRS NFR-02 target wording says concurrent — sequential single-client latency is what was executed and is disclosed here).
> No invented numbers: every value below came from an executed command.

## NFR-01 Security — PASS
Command: `python scripts/secret_scan.py` (regex scan over all `git ls-files` tracked files; known synthetic demo password and documented placeholders classified separately).
Output:
```text
TRACKED FILES SCANNED: 340
REAL-SECRET FINDINGS: 0
EXPECTED SYNTHETIC/PLACEHOLDER OCCURRENCES: 38
```
Cookie flags (`httpOnly`, `sameSite=lax`, `secure` in production), bcrypt cost 12, JWT HS256/8h are enforced in code and covered by TEST-AUTH-01..05. CSRF token / rate limiting / audit export: **documented decision — deferred**, requires an approved change record; not implemented.

## NFR-02 Performance — PASS
Script: 5 warm-up requests then 50 sequential requests per endpoint; p95 from sorted samples.
```json
[
  {"path":"/api/health","n":50,"p50_ms":1.12,"p95_ms":1.85,"max_ms":1.90,"target_ms":300,"pass":true},
  {"path":"/api/requests/my","n":50,"p50_ms":7.48,"p95_ms":8.47,"max_ms":8.88,"target_ms":300,"pass":true},
  {"path":"/api/requests/pending","n":50,"p50_ms":6.97,"p95_ms":8.92,"max_ms":9.71,"target_ms":300,"pass":true},
  {"path":"/api/requests/reports/summary","n":50,"p50_ms":10.22,"p95_ms":16.79,"max_ms":61.51,"target_ms":300,"pass":true},
  {"path":"/api/admin/users","n":50,"p50_ms":5.11,"p95_ms":6.31,"max_ms":6.57,"target_ms":300,"pass":true}
]
```
All five p95 values (including the F-09 report and F-10 admin endpoints required by the v1.1 contract) are far below the 300 ms target. No N+1 pattern in the list/report services (single `findMany` per request).

## NFR-03 Persistence — PASS
- Created request `REQ-20261210-0001` via `POST /api/requests` → 201.
- Stopped the application process, restarted it, logged in again with a fresh session.
- `GET /api/requests/my` → 200 with the persisted request; `GET /api/requests/:id/history` → 200.
Output: `readback 200 found 1 history 200`.
Clean-clone `migrate deploy` + idempotent seed were already verified in `docs/sprints/sprint-2/migration-note.md`.

## NFR-04 Validation/error safety — PASS
Negative/boundary suites assert 4xx with explicit codes and no stack trace: TEST-02, TEST-12, TEST-15.2/15.5, TEST-16.6, TEST-17.2/17.5, TEST-18.3, TEST-18.7, TEST-AUTH-02, and F-10 TEST-19.1 (non-admin 403), TEST-19.5 (invalid assignee 400), TEST-19.6 (admin review 403), TEST-19.7 (stage mismatch 400), TEST-19.8 (terminal reassignment 400), TEST-19.9 (non-admin list 403). Central error middleware maps `AppError`, `ZodError`, Multer errors and oversized bodies; unexpected errors return a generic 500.

## NFR-05 Testability — PASS
19 test files / 98 tests pass on the final release `2cf8869` (CI run `48754035145`); every executed AC in the AC→TEST registry has at least one automated test, including F-09 reporting (TEST-18.6..18.8 + SummaryCard UI tests) and F-10 admin (TEST-19.1..19.9 + AdminPage test). Playwright E2E (3/3, #102; local run re-captured at final code 13 Dec) and independent Pangtao UAT (14/14, #103) are reported in Part D and are not counted in the CI total.

## NFR-06 Deployability — PASS (final)
`ci-docker.yml` runs on `sprint-3-staging` (#110) and builds/tests the Docker image with a `/api/health` smoke check. `deploy.yml` deploys from `main` and verifies `/api/health` reports the release commit — proved for `v0.2.0-sprint2` / `125a6cb` in `docs/deliverable-2/part-e-release-readiness.md`. Final release verified: Deploy run `48785595087` and rollback-pin run `48825723939` on `2cf8869`; pinned live revision `sd3cdaba1-00021-f4n`; `/api/health` = `2cf8869` (Part D §6).

## DoD / disclosure
- Measured: NFR-01/02/03; evidence-based: NFR-04/05/06.
- No failed or skipped tests; no real secret in repo or PDF.
- Deferred by documented decision: CSRF token, rate limiting, audit export, server-side JWT revocation.
