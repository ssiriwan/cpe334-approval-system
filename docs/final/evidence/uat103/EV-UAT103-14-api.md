# EV-UAT103-14-api — Persistence & health across the #128 redeploy

| Field | Value |
| :--- | :--- |
| Case | UAT103-14 |
| Tested release | `v1.0.0-final` (moved) = `2cf88693fbdcefdd12f490175f42873d41af4d70` (PR #128 merge; `/api/health`), revision `sd3cdaba1-00018-nm2` (Product Team) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 19:59:39–20:00:04 |
| Result | PASS |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# Agreed with Product Team: the #128 fix deploy is the restart; expected /api/health = new commit announced on #103.
# step 1 — pre-restart record (from EV-UAT103-07-api, 14:42:44): REQ-20261211-0003 APPROVED, stage 2, 4 history entries
[19:59:39 ICT] anon GET /api/health -> 200
{"status":"ok","commit":"2cf88693fbdcefdd12f490175f42873d41af4d70","timestamp":"2026-12-11T12:59:39.930Z"}
# tag v1.0.0-final -> 2cf88693fbdcefdd12f490175f42873d41af4d70; PR #128 MERGED, merge commit 2cf88693fbdcefdd12f490175f42873d41af4d70 (gh api, read-only)

# step 3 — re-open the case-07 request after the redeploy
[20:00:04 ICT] req GET /api/auth/me -> 200   (fields)
"oum.requester@cpe334.local"
[20:00:04 ICT] req GET /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559 -> 200   (fields)
{"r":{"requestNo":"REQ-20261211-0003","status":"APPROVED","stage":2,"amount":"8600.00","category":"SOFTWARE","title":"UAT103 stage2 equipment"},"n":4,"history":[{"action":"SUBMITTED","stage":1,"by":"oum.requester@cpe334.local","comment":null},{"action":"APPROVED","stage":1,"by":"manager.hybrid@cpe334.local","comment":"UAT103 stage1 ok"},{"action":"ADMIN_REASSIGNED","stage":2,"by":"admin@cpe334.local","comment":"Admin reassigned to stage 2"},{"action":"APPROVED","stage":2,"by":"finance.reviewer@cpe334.local","comment":"UAT103 stage2 ok"}]}
# diff of history (action, stage, actor, comment) before vs after: identical

# step 4
[20:00:04 ICT] anon GET /api/health -> 200
{"status":"ok","commit":"2cf88693fbdcefdd12f490175f42873d41af4d70","timestamp":"2026-12-11T13:00:04.830Z"}
```
