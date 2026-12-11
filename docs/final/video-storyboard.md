# Demonstration Video Storyboard & Readiness Checklist (Part E Buffer)

> **CPE 334 Final Delivery — Part E (10 pts | Maximum 4 minutes)** · **Issues:** #113 (storyboard/rehearsal), #108 (recording & YouTube upload)  
> **Team:** Pluak Daeng (ปลวกแดง) — Siriwan Yindeepot (`67070501075`, Oum) & Thanaboon Tikaew (`67070501021`, T)  
> **Target Live System:** `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` · Tag **`v1.0.0-final`** · Commit **`2cf8869`** · Revision **`sd3cdaba1-00018-nm2`**

---

## 1. Mandatory Spec Constraints (§3.5 & §4.1)

- **Hard Length Cap:** **Maximum 4:00** (target runtime: **3:40–3:50** to leave a 10–20 s safety margin).
- **Co-Presentation Requirement:** **Both students (Oum & T) must appear presenting the work together in the same recording** — **NOT** two separate video-conference call windows. Sit side-by-side at one screen/camera (or record one shared screen with a picture-in-picture webcam showing both students together) and hand off narration cleanly.
- **Live Running Product:** Demonstrate the actual deployed Cloud Run app (`v1.0.0-final`, `2cf8869`), not slides or mockups.
- **Required Demonstrations:**
  1. Identify team, theme, and deployed version (`/api/health` showing `2cf8869...`).
  2. Major cross-sprint workflows + persisted result (reload / durable Cloud SQL retrieval).
  3. An important domain business rule (e.g., high-value > 5,000 THB two-stage routing + `BR-01` self-approval block).
  4. A rejected / failure case showing **real backend/API enforcement** (not only a disabled button — show DevTools Network tab or terminal `curl` response with HTTP `400` / `403` JSON error code).
  5. Closing: completion summary (`F-01`..`F-11`, 98 tests + 14/14 UAT) and honest known limitations.
- **Hosting & Access:** Upload to **YouTube** with visibility set to **Unlisted ("Anyone with the link can view")**, verify in a logged-out Incognito window, and submit the YouTube link separately on LEB2 + index it in Final PDF Part E.

---

## 2. Timed Storyboard & Narration Plan (Target: 3 min 45 sec)

| Segment | Time Range | Duration | Lead Presenter | On-Screen Action (Live Cloud Run App) | Key Points to Speak |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **1. Intro & Version Proof** | `0:00 – 0:25` | 25 s | **Oum & T together** | Open browser to `https://sd3cdaba1-4d7hbszvwq-as.a.run.app/api/health` showing `"status":"ok","commit":"2cf88693..."`, then switch to `/login` tab. | Introduce Team Pluak Daeng (Oum `67070501075`, T `67070501021`), Theme 5 Corporate Expense & Purchase Request Approval System, and point directly to live deployed release `v1.0.0-final` (`2cf8869`, Cloud Run revision `sd3cdaba1-00018-nm2`). |
| **2. Major Workflow: Create -> Return -> Resubmit -> Attachment** | `0:25 – 1:25` | 60 s | **Oum** | 1. Log in as `oum.requester`, create a high-value `SOFTWARE` request (`8,500 THB`) — note automatic Stage-1 assignment (`manager.hybrid` per CR-04).<br>2. Switch to `manager.hybrid` (second browser profile or quick re-login), click **Return** with comment (`"Please attach vendor quote"` -> `RETURNED`).<br>3. Back as `oum.requester`, **Edit & Resubmit** (`8,600 THB`) and upload a synthetic PNG receipt (F-08 -> appears in attachments list). | Explain how Sprints 1–2 features connect: dynamic CR-04 escalation for > 5,000 THB, F-06 Return/Resubmit cycle preserving `ApprovalHistory`, and F-08 receipt attachment (fixed in hotfix `#128` after independent UAT). |
| **3. Two-Stage Approval, Admin Reassign & Persistence** | `1:25 – 2:25` | 60 s | **T** | 1. As `manager.hybrid`, **Approve Stage 1** -> status becomes `PENDING_STAGE2` (`Stage 2 / 2` badge), NOT yet `APPROVED`.<br>2. Log in as `admin@cpe334.local`, open `/admin`, reassign Stage 2 to `finance.reviewer` (`ADMIN_REASSIGNED`).<br>3. As `finance.reviewer`, **Approve Stage 2** -> status `APPROVED`; show full chronological audit timeline.<br>4. As `oum.requester`, filter `/requests/my` (`APPROVED` + `SOFTWARE`), show `SummaryCard` total (F-09), then **hard-reload (`Ctrl+R`)** to prove persisted DB state & URL filters. | Highlight F-07 two-stage governance, F-10 Admin reassignment audited in history, F-09 server-aggregated `SummaryCard`, and durable PostgreSQL persistence across reload (and verified across Cloud Run redeploy in `UAT103-14`). |
| **4. Business Rule & Backend/API Rejections** | `2:25 – 3:15` | 50 s | **Oum** (UI) + **T** (Network/API) | Keep **Chrome DevTools -> Network** panel open (font zoomed to 125%):<br>1. **Validation rejection (`400`):** Submit amount `0` or empty comment -> show near-field validation + backend `400 VALIDATION_ERROR`.<br>2. **BR-01 Self-approval (`403`):** As `manager.hybrid`, attempt to approve own request -> show UI alert AND DevTools Network response `403 SELF_APPROVAL_NOT_ALLOWED`.<br>3. **Role/Access boundary (`403`):** As `oum.requester`, open `/admin` (`403 — Forbidden`) and show Network `GET /api/admin/users` -> `403 FORBIDDEN` (and note `ADMIN` is also blocked `403 FORBIDDEN` from `/review`). | Emphasize that every rule is enforced by Express middleware & Prisma transactions on the backend — never just hidden UI buttons. Point directly to the live HTTP status codes and JSON error codes in Network tab. |
| **5. Closing & Known Limitations** | `3:15 – 3:45` | 30 s | **Oum & T together** | Show clean summary view of `/requests/my` (or single closing slide card if helpful, keeping focus on live app). | Summarize completion: all 11 baseline features `F-01`..`F-11` complete, 19 test files / 98 automated tests + 3/3 E2E + 14/14 independent UAT by Pangtao Team (0 open blockers). Honestly state minor limitations (container-local attachments on redeploy, no UI screen for `ADMIN_ROLE_CHANGED` rows, 2-stage cap, stateless JWT expiry). Thank grader. |

---

## 3. Pre-Recording Setup & Rehearsal Checklist (`#113`)

- [ ] **No secrets on screen:** Do NOT show `.env`, GCP Secret Manager, or typed plaintext passwords in chat/notes. Use browser autofill or paste passwords off-screen / keep masked `type="password"` inputs only.
- [ ] **Clean browser profiles:** Prepare 2–3 pre-zoomed (`110–125%`) browser windows/profiles (or crisp account-switch flow) so login transitions do not waste 45+ seconds.
- [ ] **Test synthetic file ready:** Keep a small synthetic PNG (e.g., `sample-receipt.png`) on Desktop for one-click upload in Segment 2.
- [ ] **Co-presenter check:** Confirm both Oum and T are visible/audible together in the same physical room / single recording frame (not a split Zoom/Discord call).
- [ ] **Audio & readability check:** Record a 20-second dry run; confirm both voices are clear, DevTools Network JSON is readable at 1080p, and total runtime stays **<= 3:55**.
- [ ] **YouTube visibility verification (`#108`):**
  1. Upload final MP4 to YouTube -> set Visibility to **Unlisted** ("Anyone with the link can view").
  2. Open the YouTube URL in a **logged-out Incognito browser window** and confirm playback works from `0:00` to the end.
  3. Record exact final video title, YouTube URL, duration, and actual timestamps in `docs/final/part-e-video.md` and Final PDF Part E.
