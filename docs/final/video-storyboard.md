# Demonstration Video Storyboard & Readiness Checklist (Part E Buffer) — v2

> **CPE 334 Final Delivery — Part E (10 pts | Maximum 4 minutes)** · **Issues:** #113 (storyboard/rehearsal), #108 (recording & YouTube upload)
> **Team:** Pluak Daeng (ปลวกแดง) — Siriwan Yindeephot (`67070501075`, Oum) & Thanaboon Tikaew (`67070501021`, T)
> **Target Live System:** `https://sd3cdaba1-4d7hbszvwq-as.a.run.app` · Tag **`v1.0.0-final`** · Commit **`2cf8869`** · Revision **`sd3cdaba1-00021-f4n`** (image digest of `2cf8869`)
> **v2 change (12 Dec 2026):** Segment 1 is now a 1-minute slide intro (team, problem, system flow, architecture, features) using `docs/final/intro-slides.html`; the demo is one continuous live journey narrating the important FR/BR along the way. Supersedes the v1 storyboard in PR #129.

---

## 1. Mandatory Spec Constraints

- **Hard Length Cap:** **Maximum 4:00** (target runtime **3:50**, leave a 10 s safety margin). *(TA adjustment 13 Dec 2026: ceiling raised to 10 minutes; the recorded video is 5:04 — see `part-e-video.md`.)*
- **Co-Presentation:** Both students appear **together in the same recording** (side-by-side camera or PiP over the screen) — not split calls.
- **Segment 1 uses slides** (`intro-slides.html`, open fullscreen in the browser and screen-record it); **all other segments are the live deployed app** — no mockups.
- **Hosts:** YouTube **Unlisted** ("Anyone with the link can view"), verified in a logged-out Incognito window; link submitted separately on LEB2 and indexed in Final PDF Part E (`docs/final/part-e-video.md`, to be created after recording).

## 2. Setup (before recording)

- Browser: separate Chrome profiles per role (Requester / Reviewer / Admin), pre-logged-in, zoom 110–125%.
- Desktop: `sample-receipt.png` ready for upload. Use titles prefixed `Video demo:` (DB has older demo/UAT rows).
- Segment 3 only: DevTools (F12 → Network → Preserve log ✓; Console tab also used for Step 1) opened in the Reviewer profile.
- Never show `.env`, Secret Manager, or typed passwords (password fields are masked; paste off-screen if needed).
- Amounts > 5,000 THB are used for the demo request so CR-04 escalation to `manager.hybrid` triggers at any time of day (amount-based, clock-independent).

## 3. Storyboard v2 (target 3:50)

### Segment 1 — Slide Intro (0:00–1:00) · both presenters
Open `docs/final/intro-slides.html` fullscreen (F11), advance with `→` / Space / click. 5 slides (transition slide removed; proof stats live on Slide 1):

| Slide | Time | Speaker | Say (key points) |
| :--- | :--- | :--- | :--- |
| 1 Title + team | 0:00–0:08 | Oum, then T (name each) | Team name, both names + student IDs, Theme 5, live URL + release `v1.0.0-final` |
| 2 Roles & Permissions | 0:08–0:20 | Oum | Three roles: Requester creates/tracks **only their own**; Reviewer decides **only the assigned queue** (and may submit own requests — BR-01 blocks self-decision); Admin manages users/assignments but can **never decide** a request. Then walk the **status-flow strip**: PENDING → RETURNED → PENDING → PENDING_STAGE2 → APPROVED / REJECTED at any decision (BR-02/CR-05 — Requester submits/resubmits, Reviewer moves it, Admin only reassigns). Boundaries enforced server-side (BR-01/BR-03/BR-05) |
| 3 System Flow | 0:20–0:36 | Oum | Requester submits (FR-02/BR-04) → system assigns reviewer (BR-05/CR-04) → approve/reject/return (FR-04/07/08, CR-05 lifecycle) → append-only history (FR-05/BR-06); BR-01 no self-approval |
| 4 Architecture | 0:36–0:52 | T | Skill-built interactive diagram (`architecture.html`, screenshot embedded): name the GCP services — **Cloud Run** `sd3cdaba1` (Express API + React static, Prisma ORM) ↔ **Cloud SQL** PostgreSQL 17, **Secret Manager**, **Artifact Registry**, **Cloud Run migrate job**, **GitHub Actions via WIF** (keyless), Cloud Logging; all BRs enforced server-side, httpOnly JWT 8h + bcrypt |
| 5 Features F-01..F-11 | 0:52–1:00 | T → Both | One line per sprint (S1 core, S2 lifecycle/attachments, S3 reporting/admin/hardening) + BR-01..07 and CR-04/CR-05 chips; close: "จากนี้เชิญชมระบบจริงครับ/ค่ะ" + proof line (98 tests, E2E 3/3, Pangtao UAT 14/14 — also on Slide 1) |

### Segment 2 — Continuous Live Flow (1:00–3:05) · Oum leads, T interjects
One unbroken journey on the live app. Narrate the FR/BR at each click (cues in italics):

1. **Login** as `oum.requester` → **New Request**: Title `Video demo: notebook purchase`, Amount `8500.00`, Category **Software**, Description `Video demonstration synthetic request` → **Submit Request**. *(FR-02, BR-04: title 3–150, amount > 0, category whitelist.)*
2. Open the detail: point at `requestNo`, `PENDING`, assignee `manager.hybrid`. *(BR-05 + CR-04: > 5,000 THB escalates to manager.hybrid automatically.)*
3. Switch profile `manager.hybrid` → **Pending Reviews** → **Review** → radio **Return for Revision**, Comment `Please attach vendor quotation` → **Return Request** → `RETURNED` + history row. *(FR-07/F-06; CR-05 added the RETURNED lifecycle; comment mandatory — BR-07.)*
4. Back as requester → **Edit & Resubmit Request**: Amount `8600.00`, Description += `Revised after reviewer comment` → **Resubmit Request**; then **Attachments**: upload `sample-receipt.png` → **Upload Attachment**. *(F-06 cycle + F-08; amount/category change re-resolves assignment under CR-04.)*
5. `manager.hybrid` → **Approve** (Comment `Approved stage 1`) → **Submit Decision** → `PENDING_STAGE2`, Stage 2/2 badge. *(F-07 two-stage (CR-05 added PENDING_STAGE2): high-value never finalizes at stage 1 — BR-02 lifecycle.)*
6. `admin@cpe334.local` → `/admin` → **Request to reassign** = this request, **New reviewer** = `finance.reviewer@cpe334.local` → **Reassign**. *(FR-11/F-10; writes ADMIN_REASSIGNED audit — BR-05/BR-06.)*
7. `finance.reviewer` → **Approve** (Comment `Approved stage 2`) → `APPROVED`; scroll the full timeline: SUBMITTED → RETURNED → RESUBMITTED → APPROVED st1 → ADMIN_REASSIGNED st2 → APPROVED st2. *(FR-05/BR-06 append-only audit.)*
8. Requester → **My Requests** → Filter **Status = Approved**, **Category = Software** → point at **SummaryCard** count/total → **Ctrl+R** reload: filters + results persist. *(FR-03/F-09; BR-03 you only see your own — NFR-03 durable in PostgreSQL.)*

### Segment 3 — Backend Rule Proof (3:05–3:35) · Oum (UI) + T (DevTools Network)
DevTools Network open, Preserve log on, clear (⊘) before each shot:

1. **400 state guard (DevTools Console — the UI form is intentionally hidden on APPROVED requests, `canAttemptDecision` in ReviewDetailPage):** as `finance.reviewer` open the APPROVED request's review page (`/reviewer/requests/<id>`) and point out there is no decision form. Then DevTools → **Console** tab, paste this prepared line (replace `<REQUEST_ID>` with the id from the URL, keep it in clipboard before recording): `await fetch('/api/requests/<REQUEST_ID>/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({decision:'APPROVE'})})` → Enter → switch to **Network**: `POST …/review` **400** → click it → **Response** shows `INVALID_STATE_TRANSITION`. *(BR-02: decided requests never change again.)* Zero-console alternative: upload a synthetic `.txt` under Attachments on an active request → Network `POST …/attachments` **400** `INVALID_ATTACHMENT_TYPE`.
2. **403 self-approval:** as `manager.hybrid` quickly create own request (Title `Video demo self check`, `900.00`, **Equipment** — jump cut allowed) → open its review URL → Approve → **Submit Decision** → Network **403**, Response `SELF_APPROVAL_NOT_ALLOWED`. *(BR-01 — UI warns, server blocks; checked before assignment.)*
3. **403 role:** as requester open `/admin` → Forbidden page; open new tab `/api/admin/users` (still requester session) → JSON **403 FORBIDDEN** full-screen readable. *(FR-01/F-10: ADMIN also blocked from review — TEST-19.6.)*

### Segment 4 — Closing (3:35–3:50) · both together
My Requests summary view. *"ครบ 11 ฟีเจอร์, เทสต์อัตโนมัติ 19 ไฟล์/98 ตัว + E2E 3/3 + UAT อิสระโดยทีม Pangtao 14/14 ผ่าน (เจอ defect ไฟล์แนบ 1 ตัว แก้และ re-test ผ่านแล้ว) ครับ/ค่ะ"* + honest limitations in one breath: container-local attachments lost on new revision, no UI for role-change audit, 2-stage cap, stateless JWT. Thank the grader.

## 4. Rehearsal & Upload Checklist (#113 → #108)

- [ ] Dry-run 20 s: both voices clear, Network JSON readable at 1080p, slide text readable, total ≤ 3:55
- [ ] One clean take of Segment 2 (retake only that segment if needed; keep cuts invisible)
- [x] Upload to YouTube → **Unlisted** → verify playback in logged-out Incognito from 0:00 to end (recorded 5:04, verified 13 Dec 2026 — see `part-e-video.md`)
- [x] Record exact title, URL, duration, and per-segment timestamps in `docs/final/part-e-video.md` + Final PDF Part E; submit link on LEB2
- [x] No further deploys/merges to `main` after recording (deployed image must stay `2cf8869`); docs PRs after this point merge with `[skip ci]`
