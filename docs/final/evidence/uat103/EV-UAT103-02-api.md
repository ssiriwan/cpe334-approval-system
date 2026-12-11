# EV-UAT103-02-api — Create valid request

| Field | Value |
| :--- | :--- |
| Case | UAT103-02 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:41:52–14:42:02 |
| Result | PASS |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# My Requests count before create: not captured (tester-side query error); count after create: 20 (below)
[14:41:52 ICT] req POST /api/requests body={"title":"UAT103 laptop for finance team","amount":"1500.00","category":"EQUIPMENT","description":"UAT103 case 02 synthetic"} -> 201
{"data":{"request":{"id":"15b3cf73-c3a4-47ab-b145-30eb6860c376","requestNo":"REQ-20261211-0001","title":"UAT103 laptop for finance team","amount":"1500.00","category":"EQUIPMENT","description":"UAT103 case 02 synthetic","status":"PENDING","stage":1,"requesterId":"f967243b-5527-4378-b45a-99532f5152f5","assignedReviewerId":"7e47dab2-eaef-43d7-ba89-885251be0234","createdAt":"2026-12-11T07:41:52.643Z","updatedAt":"2026-12-11T07:41:52.643Z","requester":{"id":"f967243b-5527-4378-b45a-99532f5152f5","email":"oum.requester@cpe334.local","name":"Oum Requester","role":"REQUESTER"},"assignedReviewer":{"id":"7e47dab2-eaef-43d7-ba89-885251be0234","email":"t.reviewer@cpe334.local","name":"T Reviewer","role":"REVIEWER"}}}}

[14:41:52 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376 -> 200   (fields)
{"requestNo":"REQ-20261211-0001","status":"PENDING","assignee":{"id":"7e47dab2-eaef-43d7-ba89-885251be0234","email":"t.reviewer@cpe334.local","name":"T Reviewer","role":"REVIEWER"}}

[14:41:52 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/history -> 200
{"requestId":"15b3cf73-c3a4-47ab-b145-30eb6860c376","histories":[{"id":"8fccc481-92db-4f48-8729-1e0f9ba2a99b","requestId":"15b3cf73-c3a4-47ab-b145-30eb6860c376","actorId":"f967243b-5527-4378-b45a-99532f5152f5","action":"SUBMITTED","stage":1,"comment":null,"createdAt":"2026-12-11T07:41:52.643Z","actor":{"id":"f967243b-5527-4378-b45a-99532f5152f5","email":"oum.requester@cpe334.local","name":"Oum Requester","role":"REQUESTER"}}]}

[14:42:02 ICT] req GET /api/requests/my -> 200   (fields)
{"count":20,"top":{"requestNo":"REQ-20261211-0001","title":"UAT103 laptop for finance team","status":"PENDING","amount":"1500.00"}}
```
