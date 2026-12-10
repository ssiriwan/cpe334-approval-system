# NFR Verification Results (Sprint 3 / F-11)

> **Issue:** #101 · **Contract:** `docs/sprints/sprint-3/f-11-hardening-deployment.md` v1.1
> Measured on `sprint-3-staging` source at `ed8fb1b` + local PostgreSQL 17, 10 Dec 2026.
> No invented numbers: every value below came from an executed command.

## NFR-01 Security — PASS
Command: `python scripts/secret_scan.py` (regex scan over all `git ls-files` tracked files; known synthetic demo password and documented placeholders classified separately).
Output:
```text
TRACKED FILES SCANNED: 236
REAL-SECRET FINDINGS: 0
EXPECTED SYNTHETIC/PLACEHOLDER OCCURRENCES: 24
```
Cookie flags (`httpOnly`, `sameSite=lax`, `secure` in production), bcrypt cost 12, JWT HS256/8h are enforced in code and covered by TEST-AUTH-01..05. CSRF token / rate limiting / audit export: **documented decision — deferred**, requires an approved change record; not implemented.

## NFR-02 Performance — PASS
Script: 5 warm-up requests then 50 sequential requests per endpoint; p95 from sorted samples.
```json
[
  {"path":"/api/health","n":50,"p50_ms":0.68,"p95_ms":1.01,"max_ms":1.41,"target_ms":300,"pass":true},
  {"path":"/api/requests/my","n":50,"p50_ms":5.75,"p95_ms":6.89,"max_ms":7.75,"target_ms":300,"pass":true},
  {"path":"/api/requests/pending","n":50,"p50_ms":6.33,"p95_ms":10.66,"max_ms":15.31,"target_ms":300,"pass":true}
]
```
All three p95 values are far below the 300 ms target. No N+1 pattern in the list services (single `findMany` per request).

## NFR-03 Persistence — PASS
- Created request `REQ-20261210-0001` via `POST /api/requests` → 201.
- Stopped the application process, restarted it, logged in again with a fresh session.
- `GET /api/requests/my` → 200 with the persisted request; `GET /api/requests/:id/history` → 200.
Output: `readback 200 found 1 history 200`.
Clean-clone `migrate deploy` + idempotent seed were already verified in `docs/sprints/sprint-2/migration-note.md`.

## NFR-04 Validation/error safety — PASS
Negative/boundary suites assert 4xx with explicit codes and no stack trace: TEST-02, TEST-12, TEST-15.2/15.5, TEST-16.6, TEST-17.2/17.5, TEST-18.3, TEST-18.7, TEST-AUTH-02. Central error middleware maps `AppError`, `ZodError`, Multer errors and oversized bodies; unexpected errors return a generic 500.

## NFR-05 Testability — PASS (current scope)
15 test files / 78 tests pass on the candidate; every executed AC in the AC→TEST registry has at least one automated test. Remaining Sprint 3 AC (F-10, F-11 video/UAT) will be added to the registry in #104/#105 — not marked passed before execution.

## NFR-06 Deployability — PASS (pending final release)
`ci-docker.yml` runs on `sprint-3-staging` (#110) and builds/tests the Docker image with a `/api/health` smoke check. `deploy.yml` deploys from `main` and verifies `/api/health` reports the release commit — proved for `v0.2.0-sprint2` / `125a6cb` in `docs/deliverable-2/part-e-release-readiness.md`. The final `v1.0.0-final` health match is recorded in #106.

## DoD / disclosure
- Measured: NFR-01/02/03; evidence-based: NFR-04/05/06.
- No failed or skipped tests; no real secret in repo or PDF.
- Deferred by documented decision: CSRF token, rate limiting, audit export, server-side JWT revocation.
