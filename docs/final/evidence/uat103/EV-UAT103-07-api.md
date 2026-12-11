# EV-UAT103-07-api — Multi-stage + admin stage-2 reassignment

| Field | Value |
| :--- | :--- |
| Case | UAT103-07 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:42:35–14:42:44 |
| Result | PASS (API) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# step 1
[14:42:35 ICT] req POST /api/requests body={"title":"UAT103 stage2 equipment","amount":"8600.00","category":"SOFTWARE","description":"UAT103 case 07 synthetic"} -> 201   (fields)
{"id":"1c8129a6-b1fa-4aea-af9b-536592c8a559","requestNo":"REQ-20261211-0003","status":"PENDING","stage":1,"assignee":"manager.hybrid@cpe334.local"}

# step 2 — stage-1 assignee approves
[14:42:35 ICT] revB POST /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559/review body={"decision":"APPROVE","comment":"UAT103 stage1 ok"} -> 200   (fields)
{"status":"PENDING_STAGE2","stage":2}
[14:42:35 ICT] req GET /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559 -> 200   (fields)
{"status":"PENDING_STAGE2","stage":2,"assignee":"t.reviewer@cpe334.local"}

# step 3 — admin reassigns stage 2 to finance.reviewer (id eadf53b0-…)
[14:42:43 ICT] admin GET /api/admin/requests -> 200   (fields: this request only)
[{"requestNo":"REQ-20261211-0003","status":"PENDING_STAGE2","stage":2}]
# tester mistake: wrong path, no effect
[14:42:43 ICT] admin PATCH /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559/assignment body={"reviewerId":"eadf53b0-e1d2-4545-baa1-b9de225a17f2","stage":2} -> 404
{"error":{"code":"NOT_FOUND","message":"Route PATCH /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559/assignment was not found."}}
# clean re-run on the admin route
[14:42:43 ICT] admin PATCH /api/admin/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559/assignment body={"reviewerId":"eadf53b0-e1d2-4545-baa1-b9de225a17f2","stage":2} -> 200   (fields)
{"status":"PENDING_STAGE2","stage":2,"assignee":"finance.reviewer@cpe334.local"}
[14:42:44 ICT] req GET /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559 -> 200   (fields)
{"r":{"status":"PENDING_STAGE2","stage":2,"assignee":"finance.reviewer@cpe334.local"},"last":{"action":"ADMIN_REASSIGNED","by":"admin@cpe334.local","comment":"Admin reassigned to stage 2"}}

# step 4 — stage-2 reviewer approves
[14:42:44 ICT] revC POST /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559/review body={"decision":"APPROVE","comment":"UAT103 stage2 ok"} -> 200   (fields)
{"status":"APPROVED","stage":2}
[14:42:44 ICT] req GET /api/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559 -> 200   (fields)
{"r":{"requestNo":"REQ-20261211-0003","status":"APPROVED","stage":2},"history":[{"action":"SUBMITTED","stage":1,"by":"oum.requester@cpe334.local","comment":null},{"action":"APPROVED","stage":1,"by":"manager.hybrid@cpe334.local","comment":"UAT103 stage1 ok"},{"action":"ADMIN_REASSIGNED","stage":2,"by":"admin@cpe334.local","comment":"Admin reassigned to stage 2"},{"action":"APPROVED","stage":2,"by":"finance.reviewer@cpe334.local","comment":"UAT103 stage2 ok"}]}
```

Baseline for UAT103-14: REQ-20261211-0003, APPROVED, stage 2, 4 history entries as above.
