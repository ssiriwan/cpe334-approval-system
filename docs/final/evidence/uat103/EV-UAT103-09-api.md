# EV-UAT103-09-api — Reject + state guard + audit

| Field | Value |
| :--- | :--- |
| Case | UAT103-09 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:43:35–14:43:36 |
| Result | PASS (API) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
[14:43:35 ICT] req POST /api/requests body={"title":"UAT103 reject me","amount":"1200.00","category":"SUPPLIES","description":"UAT103 case 09 synthetic"} -> 201   (fields)
{"id":"acaa540e-8152-4bbf-8f3f-fe4b910f1a6b","requestNo":"REQ-20261211-0005","status":"PENDING","assignee":"manager.hybrid@cpe334.local"}
[14:43:36 ICT] revB POST /api/requests/acaa540e-8152-4bbf-8f3f-fe4b910f1a6b/review body={"decision":"REJECT","comment":"UAT103 reject-check"} -> 200   (fields)
{"status":"REJECTED"}
[14:43:36 ICT] req GET /api/requests/acaa540e-8152-4bbf-8f3f-fe4b910f1a6b -> 200   (fields)
{"status":"REJECTED","n":2,"history":[{"action":"SUBMITTED","comment":null},{"action":"REJECTED","comment":"UAT103 reject-check"}]}
# second decision attempts
[14:43:36 ICT] revB POST /api/requests/acaa540e-8152-4bbf-8f3f-fe4b910f1a6b/review body={"decision":"APPROVE","comment":"UAT103 second decision"} -> 400
{"error":{"code":"INVALID_STATE_TRANSITION","message":"Request is already REJECTED."}}
[14:43:36 ICT] revB POST /api/requests/acaa540e-8152-4bbf-8f3f-fe4b910f1a6b/return body={"comment":"UAT103 second decision"} -> 400
{"error":{"code":"INVALID_STATE_TRANSITION","message":"Request is already REJECTED."}}
[14:43:36 ICT] req GET /api/requests/acaa540e-8152-4bbf-8f3f-fe4b910f1a6b -> 200   (fields)
{"status":"REJECTED","n":2}
```
