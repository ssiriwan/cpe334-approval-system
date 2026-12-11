# EV-UAT103-13-api — Decision validation

| Field | Value |
| :--- | :--- |
| Case | UAT103-13 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:43:34–14:43:35 |
| Result | PASS (API) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
[14:43:34 ICT] req POST /api/requests body={"title":"UAT103 decision check","amount":"800.00","category":"SUPPLIES","description":"UAT103 case 13 synthetic"} -> 201   (fields)
{"id":"024fd642-c09a-48d9-b270-7274441f3c49","requestNo":"REQ-20261211-0004","status":"PENDING","assignee":"manager.hybrid@cpe334.local"}
[14:43:35 ICT] revB POST /api/requests/024fd642-c09a-48d9-b270-7274441f3c49/review body={"decision":"REJECT","comment":""} -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Request payload is invalid.","details":[{"path":"comment","message":"A rejection comment of at least 3 characters is required."}]}}
[14:43:35 ICT] revB POST /api/requests/024fd642-c09a-48d9-b270-7274441f3c49/review body={"decision":"REJECT"} -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Request payload is invalid.","details":[{"path":"comment","message":"A rejection comment of at least 3 characters is required."}]}}
[14:43:35 ICT] revB POST /api/requests/024fd642-c09a-48d9-b270-7274441f3c49/review body={"decision":"REJECT","comment":"no"} -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Request payload is invalid.","details":[{"path":"comment","message":"A rejection comment of at least 3 characters is required."}]}}
[14:43:35 ICT] req GET /api/requests/024fd642-c09a-48d9-b270-7274441f3c49 -> 200   (fields)
{"status":"PENDING","history":["SUBMITTED"]}
```
