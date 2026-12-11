# EV-UAT103-12-api — Admin management

| Field | Value |
| :--- | :--- |
| Case | UAT103-12 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:44:20–14:44:35 |
| Result | PASS (API); browser sub-step pending; audit visibility needs clarification |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# (1) users list
[14:44:20 ICT] admin GET /api/admin/users -> 200   (fields)
[{"email":"oum.requester@cpe334.local","role":"REQUESTER"},{"email":"t.reviewer@cpe334.local","role":"REVIEWER"},{"email":"manager.hybrid@cpe334.local","role":"REVIEWER"},{"email":"finance.reviewer@cpe334.local","role":"REVIEWER"},{"email":"admin@cpe334.local","role":"ADMIN"}]

# (2) role change and immediate revert (Reviewer-C id eadf53b0-…)
[14:44:21 ICT] admin PATCH /api/admin/users/eadf53b0-e1d2-4545-baa1-b9de225a17f2/role body={"role":"REQUESTER"} -> 200   (fields)
{"email":"finance.reviewer@cpe334.local","role":"REQUESTER"}
[14:44:21 ICT] admin GET /api/admin/users -> 200   (fields: Reviewer-C)
[{"email":"finance.reviewer@cpe334.local","role":"REQUESTER"}]
[14:44:21 ICT] revC GET /api/requests/pending -> 403
{"error":{"code":"FORBIDDEN","message":"You do not have permission to perform this action."}}
[14:44:21 ICT] admin PATCH /api/admin/users/eadf53b0-e1d2-4545-baa1-b9de225a17f2/role body={"role":"REVIEWER"} -> 200   (fields)
{"email":"finance.reviewer@cpe334.local","role":"REVIEWER"}
[14:44:21 ICT] admin GET /api/admin/users -> 200   (fields: Reviewer-C)
[{"email":"finance.reviewer@cpe334.local","role":"REVIEWER"}]
[14:44:22 ICT] revC GET /api/requests/pending -> 200   (fields)
{"count":0}

# (3) reassign pending REQ-20261211-0004 manager.hybrid -> t.reviewer, then revert
[14:44:33 ICT] req GET /api/requests/024fd642-c09a-48d9-b270-7274441f3c49 -> 200   (fields)
{"requestNo":"REQ-20261211-0004","status":"PENDING","assignee":"manager.hybrid@cpe334.local"}
[14:44:33 ICT] admin PATCH /api/admin/requests/024fd642-c09a-48d9-b270-7274441f3c49/assignment body={"reviewerId":"7e47dab2-eaef-43d7-ba89-885251be0234"} -> 200   (fields)
{"status":"PENDING","assignee":"t.reviewer@cpe334.local"}
[14:44:33 ICT] revA GET /api/requests/pending -> 200   (fields)
{"inRevAQueue":1}
[14:44:34 ICT] revB GET /api/requests/pending -> 200   (fields)
{"inRevBQueue":0}
[14:44:34 ICT] admin PATCH /api/admin/requests/024fd642-c09a-48d9-b270-7274441f3c49/assignment body={"reviewerId":"1b4cd52d-a70f-4f23-82f7-bdb0cc27d643"} -> 200   (fields)
{"status":"PENDING","assignee":"manager.hybrid@cpe334.local"}
[14:44:34 ICT] req GET /api/requests/024fd642-c09a-48d9-b270-7274441f3c49 -> 200   (fields)
{"r":{"status":"PENDING","assignee":"manager.hybrid@cpe334.local"},"history":[{"action":"SUBMITTED","by":"oum.requester@cpe334.local"},{"action":"ADMIN_REASSIGNED","by":"admin@cpe334.local"},{"action":"ADMIN_REASSIGNED","by":"admin@cpe334.local"}]}

# (4) reassign terminal (APPROVED) REQ-20261211-0003
[14:44:34 ICT] admin PATCH /api/admin/requests/1c8129a6-b1fa-4aea-af9b-536592c8a559/assignment body={"reviewerId":"7e47dab2-eaef-43d7-ba89-885251be0234"} -> 400
{"error":{"code":"INVALID_STATE_TRANSITION","message":"Request is already APPROVED."}}

# (5) admin attempts a decision
[14:44:34 ICT] admin POST /api/requests/024fd642-c09a-48d9-b270-7274441f3c49/review body={"decision":"APPROVE","comment":"UAT103 admin attempt"} -> 403
{"error":{"code":"FORBIDDEN","message":"You do not have permission to perform this action."}}
[14:44:35 ICT] req GET /api/requests/024fd642-c09a-48d9-b270-7274441f3c49 -> 200   (fields)
{"status":"PENDING","n":3}

# (6) non-admins on the admin API
[14:44:35 ICT] req GET /api/admin/users -> 403
{"error":{"code":"FORBIDDEN","message":"You do not have permission to perform this action."}}
[14:44:35 ICT] revA GET /api/admin/users -> 403
{"error":{"code":"FORBIDDEN","message":"You do not have permission to perform this action."}}
```

All changes reverted: Reviewer-C is `REVIEWER`; REQ-20261211-0004 is assigned to `manager.hybrid`.
Step 2 "audit entries appear": no page or endpoint shows role-change audit entries. Product Team clarification 4 (https://github.com/ssiriwan/cpe334-approval-system/issues/103#issuecomment-7614135645): the final release has no audit view for role changes; verify via the users list (done above) and record this as the actual, not a failure.
Pending in a browser: non-admin opening `/admin` sees the forbidden page.
