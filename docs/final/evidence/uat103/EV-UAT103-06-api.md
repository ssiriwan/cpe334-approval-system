# EV-UAT103-06-api — Return & resubmit

| Field | Value |
| :--- | :--- |
| Case | UAT103-06 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:42:26–14:42:27 |
| Result | PASS (API) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# step 1 — assignee returns
[14:42:26 ICT] revA POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/return body={"comment":"UAT103 please revise description"} -> 200   (fields)
{"status":"RETURNED","stage":1}
[14:42:26 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376 -> 200   (fields)
{"status":"RETURNED","history":[{"action":"SUBMITTED","by":"oum.requester@cpe334.local","comment":null},{"action":"RETURNED","by":"t.reviewer@cpe334.local","comment":"UAT103 please revise description"}]}

# step 2 — requester edits and resubmits
[14:42:26 ICT] req POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/resubmit body={"title":"UAT103 laptop for finance team","amount":"1600.00","category":"EQUIPMENT","description":"UAT103 revised"} -> 200   (fields)
{"status":"PENDING","stage":1,"amount":"1600.00","description":"UAT103 revised"}
[14:42:27 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376 -> 200   (fields)
{"r":{"requestNo":"REQ-20261211-0001","status":"PENDING","amount":"1600.00","description":"UAT103 revised","assignee":"t.reviewer@cpe334.local"},"history":[{"action":"SUBMITTED","by":"oum.requester@cpe334.local","comment":null},{"action":"RETURNED","by":"t.reviewer@cpe334.local","comment":"UAT103 please revise description"},{"action":"RESUBMITTED","by":"oum.requester@cpe334.local","comment":null}]}
[14:42:27 ICT] revA GET /api/requests/pending -> 200   (fields: this request only)
[{"requestNo":"REQ-20261211-0001","status":"PENDING","amount":"1600.00"}]
```
