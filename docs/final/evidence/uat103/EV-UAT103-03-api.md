# EV-UAT103-03-api — Boundary rejection

| Field | Value |
| :--- | :--- |
| Case | UAT103-03 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:42:03 |
| Result | PASS (API); browser sub-step pending |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# My Requests count before: 20
[14:42:03 ICT] req POST /api/requests body={"title":"UAT103 zero amount","amount":"0","category":"EQUIPMENT","description":"UAT103 case 03"} -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Request payload is invalid.","details":[{"path":"amount","message":"Amount must be greater than 0 and at most 9,999,999,999.99."}]}}
[14:42:03 ICT] req POST /api/requests body={"title":"AB","amount":"100.00","category":"EQUIPMENT","description":"UAT103 case 03"} -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Request payload is invalid.","details":[{"path":"title","message":"Title must contain at least 3 characters."}]}}
[14:42:03 ICT] req POST /api/requests body={"title":"UAT103 empty desc","amount":"100.00","category":"EQUIPMENT","description":""} -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Request payload is invalid.","details":[{"path":"description","message":"Description is required."}]}}
[14:42:03 ICT] req POST /api/requests body={"title":"UAT103 bad category","amount":"100.00","category":"FOOD","description":"UAT103 case 03"} -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Request payload is invalid.","details":[{"path":"category","message":"Invalid enum value. Expected 'EQUIPMENT' | 'TRAVEL' | 'SOFTWARE' | 'SUPPLIES', received 'FOOD'"}]}}
[14:42:03 ICT] req GET /api/requests/my -> 200   (fields)
{"count":20}
```

Pending in a browser: the New Request form blocks an empty description.
