# EV-UAT103-10-api — Forbidden decisions (a/b/c)

| Field | Value |
| :--- | :--- |
| Case | UAT103-10 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:43:45–14:43:46 |
| Result | PASS (API) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# (a) Requester attempts review
[14:43:45 ICT] req POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/review body={"decision":"APPROVE","comment":"UAT103 requester attempt"} -> 403
{"error":{"code":"FORBIDDEN","message":"You do not have permission to perform this action."}}

# (b) Reviewer-B creates own request, then tries to approve it (assigned to t.reviewer)
[14:43:45 ICT] revB POST /api/requests body={"title":"UAT103 self check","amount":"900.00","category":"EQUIPMENT","description":"UAT103 case 10b synthetic"} -> 201   (fields)
{"id":"f924f9e9-42fb-4543-b7b0-a0cfb0c5cff7","requestNo":"REQ-20261211-0006","status":"PENDING","assignee":"t.reviewer@cpe334.local"}
[14:43:46 ICT] revB POST /api/requests/f924f9e9-42fb-4543-b7b0-a0cfb0c5cff7/review body={"decision":"APPROVE","comment":"UAT103 self approve attempt"} -> 403
{"error":{"code":"SELF_APPROVAL_NOT_ALLOWED","message":"You cannot approve or reject your own request."}}

# (c) Reviewer-C (unrelated) attempts case-02 decision
[14:43:46 ICT] revC POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/review body={"decision":"APPROVE","comment":"UAT103 unrelated attempt"} -> 403
{"error":{"code":"ACCESS_DENIED","message":"This request is not assigned to you."}}

# statuses afterwards
[14:43:46 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376 -> 200   (fields)
{"case02":"PENDING","n":3}
[14:43:46 ICT] revB GET /api/requests/f924f9e9-42fb-4543-b7b0-a0cfb0c5cff7 -> 200   (fields)
{"case10b":"PENDING","n":1}
```
