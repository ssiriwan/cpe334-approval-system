**Title:** [UAT103-08] Attachment upload returns 500 INTERNAL_ERROR on v1.0.0-final

---

**Defect ID:** D-UAT103-01
**Case:** UAT103-08 step 1 (F-08 attachments)
**Reporter:** Pangtao team, independent UAT (Chawin, Supichaya)
**Tested version:** `v1.0.0-final` = `a20677822c2efa341a97e5fca2db2c81d6a89a0d` (`GET /api/health`), https://sd3cdaba1-4d7hbszvwq-as.a.run.app
**When:** 2026-12-11 14:42:57 and 14:43:14 ICT
**Severity:** High. F-08 is unusable on the release: no requester can attach a receipt, and steps 2–3 of UAT103-08 (download, cross-user 403 on the file) can't be run.

### Preconditions
- Logged in as Requester (`oum.requester@cpe334.local`).
- Own request `REQ-20261211-0001` (`15b3cf73-c3a4-47ab-b145-30eb6860c376`), status `PENDING`, no attachments.
- File: synthetic 1×1 PNG, 70 bytes, `image/png` (attached: `EV-UAT103-08-synthetic.png`, sha256 `4ff6ab67…f880b5`).

### Steps
1. `POST /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments`, multipart field `file` = the PNG, content type `image/png`.
2. `GET /api/requests/15b3cf73-c3a4-47ab-b145-30eb6860c376/attachments`.

### Expected
Step 1 → `201` with the attachment; step 2 lists it, and it can be downloaded through `GET /api/attachments/:id`.

### Actual
Step 1 → `500` `{"error":{"code":"INTERNAL_ERROR","message":"An unexpected error occurred."}}` (same result on a retry at 14:43:14).
Step 2 → `200` `{"data":{"attachments":[]}}`.

### Notes
- Control: uploading a `text/plain` file to the same request returns the expected `400 VALIDATION_ERROR` / `INVALID_ATTACHMENT_TYPE`. So authentication, ownership, file-present, MIME and size checks all run; the failure seems to happen after validation, while the file is stored.
- Possible cause, unconfirmed (your Cloud Run logs for those timestamps will show the real error): the runtime image runs as `USER node`, and `UPLOAD_DIR` defaults to `uploads` under the root-owned `/app`, so creating or writing that folder may fail with a permission error. Even where writing works, files on the Cloud Run container disk don't survive a restart or redeploy, which matters for UAT103-14.
- Evidence: `EV-UAT103-08-api` (full request/response transcript).
- Retest: after a fix is deployed, please tell us the new commit/revision and we will re-run UAT103-08 (and UAT103-14 if the deployment changes).
