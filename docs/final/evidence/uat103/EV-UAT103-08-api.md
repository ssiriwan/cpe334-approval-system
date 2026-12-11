# EV-UAT103-08-api — Attachment upload/download/access

| Field | Value |
| :--- | :--- |
| Case | UAT103-08 |
| Tested release | `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`/api/health`) |
| URL | https://sd3cdaba1-4d7hbszvwq-as.a.run.app |
| Testers | Chawin, Supichaya (Pangtao team) |
| Method | Scripted API calls (curl), one cookie session per account; cookies and passwords not recorded |
| Date / time (ICT) | 2026-12-11 14:42:57–14:43:15 |
| Result | **FAIL** — D-UAT103-01 (upload returns 500) |

Each call: `[time ICT] account METHOD path [body] -> HTTP status`, then the response body. Bodies marked *(fields)* show only the listed fields of the response.

```text
# synthetic file (attached as EV-UAT103-08-synthetic.png)
EV-UAT103-08-synthetic.png: PNG image data, 1 x 1, 8-bit/color RGBA, non-interlaced, 70 bytes
sha256 4ff6ab670a58c14270e034e2090d9a432caa263a14e0a25785386b0c12f880b5

# step 1 — owner (Requester) uploads to own PENDING request REQ-20261211-0001
[14:42:57 ICT] req POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments  multipart file=EV-UAT103-08-synthetic.png;type=image/png -> 500
{"error":{"code":"INTERNAL_ERROR","message":"An unexpected error occurred."}}

# step 2 — list (empty) / download not possible (no attachment id)
[14:42:57 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments -> 200
{"data":{"attachments":[]}}

# step 3 — unrelated user: file fetch not possible; request-level checks
[14:42:57 ICT] revB GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments -> 403
{"error":{"code":"ACCESS_DENIED","message":"You do not have permission to view attachments for this request."}}
[14:42:57 ICT] revB GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376 -> 403
{"error":{"code":"ACCESS_DENIED","message":"You do not have permission to view this request."}}

# retry once with the same PNG under another name
[14:43:14 ICT] req POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments  multipart file=uat103-receipt.png;type=image/png -> 500
{"error":{"code":"INTERNAL_ERROR","message":"An unexpected error occurred."}}

# control — wrong type is rejected by validation (so auth, ownership, file, MIME and size checks run normally)
[14:43:15 ICT] req POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments  multipart file=uat103.txt;type=text/plain -> 400
{"error":{"code":"VALIDATION_ERROR","message":"Invalid file type. Allowed formats: PDF, PNG, JPEG.","details":[{"field":"file","code":"INVALID_ATTACHMENT_TYPE"}]}}
[14:43:15 ICT] req GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments -> 200
{"data":{"attachments":[]}}
```

Steps 2 (download returns same file) and 3 (unrelated user fetching the file → 403) could not be executed because no attachment could be created.
