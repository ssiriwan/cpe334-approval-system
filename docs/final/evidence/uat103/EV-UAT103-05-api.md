# EV-UAT103-05-api — Assigned-only queue

| Field | Value |
| :--- | :--- |
| Case | UAT103-05 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:42:12–14:42:13 |
| Result | PASS (API) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# Case-02 request id 15b3cf73-… (REQ-20261211-0001), assignee t.reviewer
[14:42:12 ICT] revB GET /api/requests/pending -> 200   (fields)
{"count":1,"hasCase02":0,"case02":[]}
[14:42:13 ICT] revC GET /api/requests/pending -> 200   (fields)
{"count":0,"hasCase02":0,"case02":[]}
[14:42:13 ICT] revA GET /api/requests/pending -> 200   (fields)
{"count":17,"hasCase02":1,"case02":[{"requestNo":"REQ-20261211-0001","status":"PENDING","stage":1}]}
```
