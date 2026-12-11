# EV-UAT103-08-retest-api — Attachment re-test after D-UAT103-01 fix (#127 / PR #128)

| Field | Value |
| :--- | :--- |
| Case | UAT103-08 (re-test) |
| Tested release | `v1.0.0-final` (moved) = `2cf88693fbdcefdd12f490175f42873d41af4d70` (PR #128 merge; `/api/health`), revision `sd3cdaba1-00018-nm2` (Product Team) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 20:00:16–20:00:18 |
| Result | PASS — D-UAT103-01 verified fixed |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# file: EV-UAT103-08-synthetic.png, 1x1 PNG, 70 bytes, sha256 4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5 (same file as the failed run)

# precondition
[20:00:16 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376 -> 200   (fields)
{"requestNo":"REQ-20261211-0001","status":"PENDING","assignee":"t.reviewer@cpe334.local"}
[20:00:17 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments -> 200
{"data":{"attachments":[]}}

# step 1 — owner uploads
[20:00:17 ICT] req POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments  multipart file=EV-UAT103-08-synthetic.png;type=image/png -> 201
{"data":{"attachment":{"id":"38179ad6-3ef8-4870-ba5e-cc430da0f0cd","requestId":"15b3cf73-c3a4-47ab-b145-30eb6860c376","uploaderId":"f967243b-5527-4378-b45a-99532f5152f5","filename":"EV-UAT103-08-synthetic.png","mime":"image/png","size":70,"createdAt":"2026-12-11T13:00:17.326Z","uploader":{"id":"f967243b-5527-4378-b45a-99532f5152f5","email":"oum.requester@cpe334.local","name":"Oum Requester","role":"REQUESTER"}}}}

# step 2 — listed; download returns the same file
[20:00:17 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments -> 200
{"data":{"attachments":[{"id":"38179ad6-3ef8-4870-ba5e-cc430da0f0cd","requestId":"15b3cf73-c3a4-47ab-b145-30eb6860c376","uploaderId":"f967243b-5527-4378-b45a-99532f5152f5","filename":"EV-UAT103-08-synthetic.png","mime":"image/png","size":70,"createdAt":"2026-12-11T13:00:17.326Z","uploader":{"id":"f967243b-5527-4378-b45a-99532f5152f5","email":"oum.requester@cpe334.local","name":"Oum Requester","role":"REQUESTER"}}]}}
[20:00:17 ICT] req GET /api/attachments/38179ad6-3ef8-4870-ba5e-cc430da0f0cd -> 200  image/png, 70 bytes
uploaded sha256   4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5
downloaded sha256 4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5
cmp: byte-identical
[20:00:17 ICT] revA GET /api/attachments/38179ad6-3ef8-4870-ba5e-cc430da0f0cd -> 200   (assignee; body = file)

# step 3 — unrelated users / anonymous
[20:00:18 ICT] revB GET /api/attachments/38179ad6-3ef8-4870-ba5e-cc430da0f0cd -> 403
{"error":{"code":"ACCESS_DENIED","message":"You do not have permission to download this attachment."}}
[20:00:18 ICT] revC GET /api/attachments/38179ad6-3ef8-4870-ba5e-cc430da0f0cd -> 403
{"error":{"code":"ACCESS_DENIED","message":"You do not have permission to download this attachment."}}
[20:00:18 ICT] anon GET /api/attachments/38179ad6-3ef8-4870-ba5e-cc430da0f0cd -> 401
{"error":{"code":"UNAUTHORIZED","message":"Authentication is required."}}
```

Known limitation disclosed by the Product Team (#103): attachments are stored on the container disk and are lost on each new Cloud Run revision; this attachment exists only on `sd3cdaba1-00018-nm2`.
