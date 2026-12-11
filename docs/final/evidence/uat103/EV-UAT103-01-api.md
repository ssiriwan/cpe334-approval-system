# EV-UAT103-01-api — Session lifecycle

| Field | Value |
| :--- | :--- |
| Case | UAT103-01 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:38:30–14:41:39 |
| Result | PASS (API); browser sub-steps pending |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
[14:38:30 ICT] anon GET /api/health -> 200
{"status":"ok","commit":"a20677822c2efa341a97e5fca2db2c81d6a89a0d","timestamp":"2026-12-11T07:38:30.455Z"}

# step 1 — logged out
[14:41:28 ICT] anon GET /api/requests/my -> 401
{"error":{"code":"UNAUTHORIZED","message":"Authentication is required."}}
[14:41:28 ICT] anon GET /api/auth/me -> 401
{"error":{"code":"UNAUTHORIZED","message":"Authentication is required."}}

# step 2 — login Requester
[14:41:30 ICT] req POST /api/auth/login email=oum.requester@cpe334.local -> 200
{"data":{"user":{"id":"f967243b-5527-4378-b45a-99532f5152f5","email":"oum.requester@cpe334.local","name":"Oum Requester","role":"REQUESTER"}}}

# step 3/4 — same session, /me has no passwordHash (grep count = 0)
[14:41:30 ICT] req GET /api/auth/me -> 200
{"data":{"user":{"id":"f967243b-5527-4378-b45a-99532f5152f5","email":"oum.requester@cpe334.local","name":"Oum Requester","role":"REQUESTER"}}}
passwordHash occurrences: 0
[14:41:31 ICT] req GET /api/requests/my -> 200   (list returned; body omitted)

# step 5 — logout
[14:41:39 ICT] req POST /api/auth/logout -> 200
{"data":{"message":"Logged out."}}
session cookie present in jar after logout: 0
[14:41:39 ICT] req GET /api/auth/me -> 401
{"error":{"code":"UNAUTHORIZED","message":"Authentication is required."}}
[14:41:39 ICT] req GET /api/requests/my -> 401
{"error":{"code":"UNAUTHORIZED","message":"Authentication is required."}}
```

Pending in a browser: logged-out `/requests/my` shows login; login lands on My Requests; reload keeps the session.
