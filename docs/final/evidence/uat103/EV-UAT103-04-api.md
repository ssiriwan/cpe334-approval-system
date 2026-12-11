# EV-UAT103-04-api — Data isolation

| Field | Value |
| :--- | :--- |
| Case | UAT103-04 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:42:11–14:42:18 |
| Result | PASS (API) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
[14:42:11 ICT] revB POST /api/requests body={"title":"UAT103 owner only check","amount":"500.00","category":"TRAVEL","description":"UAT103 case 04 synthetic"} -> 201   (fields)
{"id":"239d0e7d-f53d-4cc9-be27-60fbaa8c5f96","requestNo":"REQ-20261211-0002","status":"PENDING","assignee":"t.reviewer@cpe334.local"}

# Requester (not owner, not assignee)
[14:42:12 ICT] req GET /api/requests/239d0e7d-f53d-4cc9-be27-60fbaa8c5f96 -> 403
{"error":{"code":"ACCESS_DENIED","message":"You do not have permission to view this request."}}
[14:42:12 ICT] req GET /api/requests/239d0e7d-f53d-4cc9-be27-60fbaa8c5f96/history -> 403
{"error":{"code":"ACCESS_DENIED","message":"You do not have permission to view this request."}}
[14:42:12 ICT] req GET /api/requests/239d0e7d-f53d-4cc9-be27-60fbaa8c5f96/attachments -> 403
{"error":{"code":"ACCESS_DENIED","message":"You do not have permission to view attachments for this request."}}

# Owner afterwards
[14:42:18 ICT] revB GET /api/requests/239d0e7d-f53d-4cc9-be27-60fbaa8c5f96 -> 200   (fields)
{"requestNo":"REQ-20261211-0002","status":"PENDING","title":"UAT103 owner only check","amount":"500.00","assignee":"t.reviewer@cpe334.local"}
```
