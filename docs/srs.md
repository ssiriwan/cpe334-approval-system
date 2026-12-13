# Software Requirements Specification (SRS)

> **CPE 334 Deliverable 1 — Part A**  
> **Project:** Corporate Expense & Purchase Request Approval System  
> **Theme:** Theme 5 — Workflow and Approval System  
> **Authors:** Oum (67070501075) & T (67070501021)  
> **Status:** Sprint 1 released (`v0.1.0-sprint1`); Sprint 2 released (`v0.2.0-sprint2`); **Sprint 3 Final Released `v1.0.0-final` (`2cf8869`, 11–13 Dec 2026)**

---

## 1. Stakeholder Problem & Chosen Context

องค์กรประสบปัญหาความล่าช้าและความผิดพลาดในการขออนุมัติค่าใช้จ่ายและสั่งซื้ออุปกรณ์ (Expense & Purchase Request) เนื่องจากเดิมใช้กระดาษและแชตข้อความ ทำให้:
1. ติดตามสถานะของคำขอไม่ได้ (No Request Visibility)
2. ตรวจสอบย้อนหลังไม่ได้ว่าใครเป็นผู้อนุมัติ และอนุมัติเมื่อใด (No Audit Trail)
3. **ไม่มีการป้องกันผลประโยชน์ทับซ้อน (Conflict of Interest):** ผู้บริหารหรือพนักงานที่ยื่นคำขอสามารถกดอนุมัติคำขอของตนเองได้ (Self-Approval)

ผลิตภัณฑ์นี้เป็น **Workflow and Approval System** สำหรับคำขอเบิกงบและจัดซื้อภายในองค์กร โดยมีบทบาทหลักคือ Requester, Reviewer และ Admin (ในอนาคต)

---

## 2. Actors & Responsibilities

| Actor | Responsibility | Sprint 1 Scope |
| :--- | :--- | :---: |
| **Requester** | ล็อกอินเข้าสู่ระบบ, สร้างคำขอเบิกงบ/จัดซื้อ, ตรวจสอบรายการคำขอของตนเอง, ดูสถานะและประวัติการตัดสิน; ห้ามใช้ฟังก์ชันของ Reviewer | Yes |
| **Reviewer** | ดูรายการคำขอรอพิจารณา (`PENDING`) เฉพาะที่ถูก assign ให้ตน, กด `APPROVE` หรือ `REJECT` พร้อมระบุเหตุผล; สามารถสร้างคำขอของตนเองได้ แต่ **ห้ามอนุมัติคำขอของตนเองเด็ดขาด** | Yes |
| **Admin** | จัดการผู้ใช้, กำหนดบทบาท, และจัดการ Reviewer Assignment (มีใน enum เพื่อรองรับ Sprint 3; ไม่มี endpoint ใน Sprint 1) | No (Sprint 3) |
| **System** | ออกรหัส `requestNo`, มอบหมาย reviewer ตามหมวดหมู่, บังคับใช้ Business Rules, บันทึกประวัติ history แบบ append-only, จัดการ validation/errors | Yes |

---

## 3. Product Scope & Explicit Exclusions

### 3.1 In Scope (Whole Product Baseline)
- การสร้างและติดตามคำขอ (Request creation & tracking)
- คิวงานและการตัดสินใจของผู้อนุมัติ (Review queue & decision workflow)
- การมอบหมายผู้อนุมัติ (Reviewer assignment)
- การบันทึกประวัติการอนุมัติแบบ Append-only (Approval history & audit trail)
- การส่งกลับเพื่อแก้ไขและการยื่นใหม่ (Return for revision & resubmission - Sprint 2)
- การอนุมัติหลายระดับขั้น (Multi-stage approval - Sprint 2)
- การแนบไฟล์หลักฐาน (Attachments - Sprint 2)
- การค้นหา คัดกรอง และรายงานสรุป (Search, filter & reporting - Sprint 3)
- การจัดการผู้ใช้และการมอบหมายงานโดย Admin (Admin user & assignment management - Sprint 3)
- การทดสอบและการเตรียมพร้อมสำหรับการ deploy (Hardening, regression & Docker/GCP deployment)

### 3.2 Sprint 1 Slice (Delivered in this Release)
- **F-01:** Authentication & Session (Login/Logout/Current User with HTTP-only cookie)
- **F-02:** Request Creation (Validation, requestNo generation, reviewer assignment)
- **F-03:** My Requests & Data Isolation (ดูรายการเฉพาะของตนเอง)
- **F-04:** Review Queue & Decision (Approve/Reject with comment, Self-Approval Guard, State Guard)
- **F-05:** Approval History write (บันทึก transaction พร้อมสถานะ)

### 3.3 Sprint 2 Increment (Delivered in the Deliverable 2 candidate)
- **F-05 (View):** read-only audit endpoint `GET /api/requests/:id/history` plus a refreshable timeline; no write route.
- **F-06:** `RETURNED` lifecycle — reviewer returns with a 3–500 char reason, owner edits and resubmits; reviewer is re-resolved under the current CR-04 rule.
- **F-07:** bounded two-stage approval for requests over 5,000.00 THB — stage 1 → `PENDING_STAGE2` → `APPROVED`, with a distinct stage-2 reviewer and per-stage history.
- **F-08:** synthetic attachments (PDF/PNG/JPEG, ≤ 5 MB) stored under gitignored `uploads/`, authorized on every list/download.
- Additive migration `20261127183708_sprint2_lifecycle_and_attachments` (CR-05) introduces the new enum values, `stage`, and `Attachment`.

### 3.4 Sprint 3 Progress in this Deliverable
- **F-09 (implemented/tested):** server-side `status`/`category`/`from`/`to` filters on both list endpoints, result count, and URL-synced filter UI.
- **F-10 (admin):** implemented and tested in Sprint 3 (#99/#100, PR #120 merged `8d06bbd`). **F-11 (hardening):** NFR measured (#101).

### 3.5 Explicit Exclusions (สิ่งที่ยังไม่ทำ — status at Deliverable 2)
- ไม่มีระบบตัดเงินหรือ Payment Gateway จริง; ไม่มีการแจ้งเตือนภายนอก (SMS/Email/Slack); ไม่เชื่อมบัญชีธนาคาร; ใช้สกุล THB เดียว
- ไม่มี self-registration / password recovery; ใช้ seed demo accounts เท่านั้น
- Sprint 1 exclusions ที่เลื่อนมาแล้วจาก history: attachments / return-for-revision / multi-stage (ตอนนี้ **ทำแล้วใน Sprint 2**)
- Audit export, rate limiting, CSRF token, real production secrets (F-11 / Sprint 3)
- `RETURN` จาก `PENDING_STAGE2` และมากกว่า 2 stages ยังไม่รองรับ (burned into F-07 contract, disclosed)

> มุ่งหมายของ §3.5 คือเอกสาร ณ Deliverable 2 — รายการ Sprint 1 เดิมในหัวข้อเดิมยังคงเป็นหลักฐานประวัติศาสตร์ของสิ่งที่เคยกันออกไปใน Sprint 1
- ไม่มีระบบตัดเงินหรือ Payment Gateway จริง
- ไม่มีการส่งแจ้งเตือนผ่านภายนอกจริง (No external SMS, Email, or Slack/Teams)
- ไม่มีการเชื่อมต่อบัญชีธนาคารจริง (Bank integration)
- ไม่รองรับหลายสกุลเงิน (รองรับเฉพาะเงินบาท THB)
- ไม่มีการลงทะเบียนผู้ใช้ด้วยตนเอง (Self-registration) หรือการกู้คืนรหัสผ่าน (Password recovery) — ใช้ Seed demo accounts
- ไม่มีการแนบไฟล์ (Attachments) ใน Sprint 1 (เลื่อนไป Sprint 2)
- ไม่มีการส่งกลับเพื่อแก้ไข (Return for revision) ใน Sprint 1 (เลื่อนไป Sprint 2)
- ไม่มีการอนุมัติหลายขั้น (Multi-stage approval) ใน Sprint 1 (เลื่อนไป Sprint 2)
- ไม่มีแดชบอร์ดสรุปสถิติสำหรับผู้บริหาร (Executive dashboard) ใน Sprint 1 (เลื่อนไป Sprint 3)
- ไม่มีการใช้ข้อมูลส่วนบุคคลจริงหรือ Secret จริงบน Production (ใช้ synthetic data)

---

## 4. Functional Requirements (FR)

| ID | Requirement (Observable Behavior) | Sprint | Planned Verification |
| :--- | :--- | :---: | :--- |
| **FR-01** | ผู้ใช้สามารถ login, logout และดูข้อมูล current user ผ่าน cookie session ได้; หากไม่ authenticate จะถูกปฏิเสธเมื่อเข้าถึง protected endpoint | S1 | AC-AUTH-01..05 / TEST-AUTH-01..05 |
| **FR-02** | ผู้ใช้ที่ยืนยันตัวตนแล้วสามารถสร้างคำขอใหม่โดยระบุ title, amount, category, description; ระบบตรวจสอบความถูกต้อง, สร้าง requestNo, ตั้งสถานะ PENDING และ assign reviewer | S1 | AC-01, AC-02 / TEST-01, TEST-02 |
| **FR-03** | Requester สามารถดูรายการคำขอของตนเองและดูรายละเอียดสถานะพร้อมประวัติการพิจารณาได้ | S1 | AC-03, AC-04 / TEST-03, TEST-04 |
| **FR-04** | Assigned Reviewer สามารถดูคิวคำขอรอพิจารณา (PENDING) และทำการ APPROVE หรือ REJECT พร้อมบันทึก comment ได้; ระบบเปลี่ยนสถานะและบันทึกประวัติ | S1 | AC-05..AC-12 / TEST-05..TEST-13 |
| **FR-05** | ระบบบันทึกประวัติการตัดสินใจแบบ Append-only (ผู้ทำรายการ, การกระทำ, comment, วันเวลา) และมี audit view | S1 (write) / S2 (view) | AC-06, AC-11 / TEST-06, TEST-13; audit view AC-13.1..13.4 / TEST-14.1..14.4 |
| **FR-06** | ระบบมอบหมาย reviewer ให้คำขอแต่ละใบ; เฉพาะ reviewer ที่ได้รับมอบหมายเท่านั้นที่ตัดสินได้; Admin สามารถแก้ไข assignment ได้ในอนาคต | S1 (assign) / S2 (CR-04, stage 2) / S3 (admin) | AC-05, AC-09 / TEST-05, TEST-11; CR-04 TEST-01a..01f; stage 2 TEST-16.1..16.6 |
| **FR-07** | Reviewer สามารถส่งคำขอกลับให้แก้ไข (RETURNED); Requester สามารถแก้ไขและ resubmit ได้ | S2 | AC-14.1..14.6 / TEST-15.1..15.6 (RED `b54d01f` → GREEN `1302efb`) |
| **FR-08** | รองรับการอนุมัติหลายระดับขั้น (Multi-stage Approval) พร้อมบันทึกประวัติแยกแต่ละ stage | S2 | AC-15.1..15.6 / TEST-16.1..16.6 (RED `9f76c59` → GREEN `142bbe6`) |
| **FR-09** | รองรับการแนบไฟล์เอกสารประกอบคำขอ พร้อมระบบควบคุมสิทธิ์การเข้าถึงไฟล์ | S2 | AC-16.1..16.6 / TEST-17.1..17.6 (RED `7e9d98b` → GREEN `8ae1271`) |
| **FR-10** | ค้นหา คัดกรองคำขอ และออกรายงานสรุปยอดงบประมาณตามสถานะและหมวดหมู่ | S3 | **Complete:** filters AC-17.1..17.5 / TEST-18.1..18.5 + reporting AC-17.6..17.8 / TEST-18.6..18.8, PASS on candidate |
| **FR-11** | Admin can manage users, roles, and reviewer assignment | S3 | **Complete:** AC-18.1..18.6 / TEST-19.1..19.9 PASS (`server/tests/admin.test.ts`, `AdminPage.test.tsx`, PR #120 merged `8d06bbd`). Honest AC-18.6 note: ADMIN is blocked by `requireRole(REVIEWER)` with `403 FORBIDDEN` before any decision; `SELF_APPROVAL_NOT_ALLOWED` is not claimed for admin because the role guard fires first and BR-01 is never bypassed. |

---

## 5. Business Rules (BR)

| ID | Rule & Domain Constraint | Failure Behavior | Sprint |
| :--- | :--- | :--- | :---: |
| **BR-01** | **No Self-Approval:** ผู้ยื่นคำขอห้ามอนุมัติหรือปฏิเสธคำขอที่ตนเองสร้างขึ้นเด็ดขาด แม้ผู้ใช้นั้นจะมีบทบาทเป็น REVIEWER หรือ ADMIN | 403 `SELF_APPROVAL_NOT_ALLOWED` (ตรวจสอบก่อน assignment check) | S1 |
| **BR-02** | **Valid State Lifecycle:** เริ่มที่ `PENDING`; เปลี่ยนได้ `→ APPROVED` / `→ REJECTED` (terminal); **CR-05** เพิ่ม `PENDING → RETURNED → PENDING` (resubmit) และ `PENDING → PENDING_STAGE2 → APPROVED` (F-07); ห้ามเปลี่ยนซ้ำ | 400 `INVALID_STATE_TRANSITION` | S1 + CR-05 (S2) |
| **BR-03** | **Data Isolation:** Requester สามารถดูได้เฉพาะคำขอของตนเองเท่านั้น; Reviewer ดูได้เฉพาะคำขอที่ได้รับมอบหมาย (หรือคำขอของตนเอง) | 403 `ACCESS_DENIED` | S1 |
| **BR-04** | **Payload Validation:** `title` ต้องมีความยาว 3–150 ตัวอักษร (หลัง trim); `amount` ต้องเป็นจำนวนบวก > 0 และไม่เกิน 9,999,999,999.99 (Decimal(12,2)); `category` ต้องอยู่ใน whitelist; `description` ต้องมีความยาว 1–1,000 ตัวอักษร | 400 `VALIDATION_ERROR` | S1 |
| **BR-05** | **Reviewer Assignment:** คำขอทุกใบต้องมี assigned reviewer; เฉพาะ reviewer ที่ได้รับมอบหมายเท่านั้นที่ตัดสินได้; **CR-04 (Lab 7):** คำขอ > 5,000 THB หรือนอกเวลา 08:00–17:59 ICT → `manager.hybrid`, พร้อม fallback เมื่อ candidate เป็น requester; **F-07:** stage 2 ใช้ reviewer ที่แตกต่างจาก requester และ stage 1; resubmit คำนวณ assignment ใหม่จาก amount/category ปัจจุบัน | 403 `ACCESS_DENIED`; 400 `STAGE_REVIEWER_UNAVAILABLE` เมื่อไม่มี reviewer ที่แตกต่าง | S1 + CR-04 + S2 |
| **BR-06** | **Append-Only History:** ทุกการกระทำ (submit/approve/reject/return/resubmit) ต้องเพิ่ม record ใหม่ลง `ApprovalHistory` เท่านั้น ห้ามแก้ไขหรือลบ; การอัปเดตสถานะและเพิ่ม history ต้องทำใน transaction เดียวกัน; F-07 บันทึก `stage` ต่อ history row | ห้ามมี API แก้ไข/ลบ; Rollback ทั้งหมดหากผิดพลาด | S1 + S2 |
| **BR-07** | **Decision Validation:** การตัดสินต้องเป็น `APPROVE` หรือ `REJECT` เท่านั้น; กรณี `REJECT` บังคับต้องระบุ comment ความยาว 3–500 ตัวอักษร; กรณี `APPROVE` ระบุ comment ได้ไม่เกิน 500 ตัวอักษร | 400 `VALIDATION_ERROR` | S1 |

---

## 6. Non-Functional Requirements (NFR)

| ID | Category | Measurable Target | Verification Method | Sprint Allocation |
| :--- | :--- | :--- | :--- | :---: |
| **NFR-01** | Security | รหัสผ่าน hash ด้วย bcrypt cost 12; JWT เซ็นด้วย HS256 อายุ 8 ชม.; จัดเก็บใน HTTP-only Lax Cookie; ไม่มี plaintext password หรือ secret หลุดใน Git/Response | Code Inspection + TEST-AUTH-01..05 + Secret scan | S1 (Recheck Lab 5) |
| **NFR-02** | Performance | เวลาตอบสนอง p95 < 300 ms สำหรับ API ทั้งหมดใน Sprint 1 ภายใต้ local load 50 concurrent requests (warm DB); การดึงรายการไม่เกิดปัญหา N+1 queries | Supertest execution timer / autocannon script | S1 Baseline; S3 Recheck |
| **NFR-03** | Persistence & Durability | ข้อมูลคำขอและประวัติทั้งหมดต้องคงอยู่หลัง restart เซิร์ฟเวอร์; รัน database migration และ idempotent seed ได้ซ้ำจากฐานข้อมูลเปล่า | Restart verification test + `prisma migrate reset` + seed script | S1; Lab 5 Deployment |
| **NFR-04** | Validation & Error Safety | 100% ของ invalid payload ส่งคืน status 4xx พร้อมรหัส error code มาตรฐาน; ห้ามส่งคืน stack trace หรือ 500 สำหรับข้อผิดพลาดที่คาดหมายได้ | Negative & boundary unit/integration tests | S1 |
| **NFR-05** | Testability & Traceability | 100% ของ AC ใน Sprint 1 **และ Sprint 2** ต้องมี automated test อย่างน้อย 1 ตัว; Critical journeys มี Playwright E2E | Traceability matrix + AC/TEST registry; 19 test files / 98 tests passing on `v1.0.0-final` (`2cf8869`, CI `48754035145`); see `docs/final/nfr-measurements.md` | S1 / S2 |
| **NFR-06** | Deployability & Config | รันผ่าน Docker โดยอ่าน env ทั้งหมด, ไม่มี hardcoded secret, มี `/api/health`; F-08 เพิ่ม `UPLOAD_DIR`, `MAX_ATTACHMENT_MB` (เฉพาะชื่อตัวแปรในเอกสาร) | Docker build/run + env inspection; CI + Deploy on `main`; live `/api/health` = `2cf8869` (pinned rev `sd3cdaba1-00021-f4n`) | Design S1; Verify Lab 5; CI S2 |

---

## 7. Assumptions, Decisions & Open Questions

| ID | Type | Title | Description & Rationale |
| :--- | :---: | :--- | :--- |
| **D-01** | Decision | Theme Selection | เลือก Theme 5: Workflow and Approval System (Oum รหัสลงท้าย 5, T รหัสลงท้าย 1) |
| **D-02** | Decision | Reviewer Can Create Requests | ให้ผู้ใช้ Role `REVIEWER` สามารถยื่นคำขอได้ เพื่อให้สามารถจำลองและทดสอบกฎ BR-01 (No Self-Approval) ได้อย่างสมจริง |
| **D-03** | Decision | Category-Based Reviewer Assignment | Sprint 1 มอบหมายผู้อนุมัติตามหมวดหมู่: `EQUIPMENT/TRAVEL` → T Reviewer, `SOFTWARE/SUPPLIES` → Manager Hybrid เพื่อให้ผลการทดสอบ deterministic |
| **D-04** | Decision | ADMIN Role Deferred | Role `ADMIN` มีใน schema enum แต่ยังไม่มี endpoint หรือ seed ใน Sprint 1 เพื่อคุมขอบเขตงาน |
| **D-05** | Assumption | Currency & Precision | ใช้สกุลเงินบาท (THB) สกุลเดียว; ยอดเงินใช้ประเภท `Decimal(12,2)` เพื่อป้องกัน floating-point precision error |
| **D-06** | Decision | Category Whitelist | กำหนดหมวดหมู่ 4 ประเภท: `EQUIPMENT`, `TRAVEL`, `SOFTWARE`, `SUPPLIES` เพื่อความชัดเจนในการ validate และ route งาน |
| **D-07** | Decision | No File Upload in Sprint 1 | เลื่อนระบบไฟล์แนบไปทำใน Sprint 2 ตามข้อตกลง baseline |
| **D-08** | Assumption | Synthetic Demo Data Only | ไม่เชื่อมต่อ payment, SMS, email จริง ใช้ข้อมูลจำลองทั้งหมดตามเกณฑ์วิชา |
| **D-09** | Decision | Stateless JWT in Cookie | Logout กระทำโดยการสั่งล้าง cookie ฝั่ง client; ยังไม่มี server-side token blacklist ใน Sprint 1 (บันทึกเป็น Known Limitation) |
| **D-10** | Decision | Request Number Format | รหัสคำขอใช้รูปแบบ `REQ-YYYYMMDD-NNNN` พร้อม Unique constraint และ retry loop เพื่อป้องกันเลขซ้ำ |
| **D-11** | Decision | Comment Requirement on Rejection | บังคับต้องมี comment เมื่อ Reject เพื่อรักษามาตรฐาน audit trail; ขณะที่ Approve ให้ comment เป็น optional |
| **D-12** | Decision | Assigned Queue Only | Reviewer จะมองเห็นเฉพาะคิวที่ได้รับมอบหมายเท่านั้น ไม่เห็นคำขอทั้งหมดขององค์กร เพื่อความปลอดภัยของข้อมูล |
| **D-13** | Assumption | Demo Credentials | บัญชีทดสอบทุกบัญชีใช้รหัสผ่าน `Password123!` สำหรับ local development เท่านั้น |
| **D-14** | Decision | Atomic Status & History Update | การเปลี่ยนสถานะคำขอและการบันทึกประวัติต้องทำภายใน `prisma.$transaction` เดียวกันเพื่อป้องกัน partial failure |
| **D-15** | Decision (CR-04 / Lab 7) | Dynamic reviewer assignment | คำขอ > 5,000 THB หรือนอกเวลาทำการ → `manager.hybrid`; หาก candidate คือ requester ให้ fallback ไป reviewer อื่น; ใช้กับ resubmit ด้วย |
| **D-16** | Decision (CR-05) | Lifecycle extension | เพิ่ม `RETURNED`, `PENDING_STAGE2` และ history actions `RETURNED`, `RESUBMITTED` ด้วย migration แบบ additive (`20261127183708_sprint2_lifecycle_and_attachments`) |
| **D-17** | Decision (F-07 v1.1) | Third seeded reviewer | เพิ่ม `finance.reviewer@cpe334.local` เพื่อให้มี stage-2 reviewer ที่แตกต่างจาก requester และ stage 1 เสมอ โดยไม่เปลี่ยน CR-04 mapping (ป้องกัน regression ของ TEST-01f) |
| **D-18** | Decision (F-08) | Attachment storage policy | เก็บไฟล์ใน `uploads/` (gitignored) ผ่าน API ที่ authorize ทุกครั้ง; whitelist PDF/PNG/JPEG, ≤ 5 MB, ชื่อไฟล์บน disk เป็น UUID; ไม่มี delete endpoint ใน Sprint 2 |
| **D-19** | Decision (F-09) | Server-side filters | ใช้ query params บน `/my` และ `/pending` + `AND` กับ ownership predicate; filter ต้องไม่ขยายสิทธิ์; ช่วงวันเป็น Asia/Bangkok แบบ inclusive |
| **D-20** | Decision (S2 evidence) | Honest status labels | F-10/F-11 เดิมมีเพียง contract ใน Sprint 2 → ระบุเป็น *planned* ณ เวลานั้น; อัปเดต 13 ธ.ค. 2026: implemented และ PASS บน `v1.0.0-final` (ดู §9) |
| **Q-01** | Resolved (F-10, Sprint 3) | Global Admin Visibility | Admin เห็น users ทั้งหมดและรายการคำขอที่ assignable ผ่าน `/admin` ได้ แต่ตัดสินคำขอใด ๆ ไม่ได้ (403) — ตาม F-10 contract |
| **Q-02** | Resolved (D-16/F-06) | Return for Revision Rules | ยื่นใหม่แล้ว **assign ใหม่ตาม CR-04** จาก amount/category/time ปัจจุบัน ไม่ใช่ reviewer คนเดิมเสมอไป |
| **Q-03** | Resolved (D-18/F-08) | Attachment Storage Strategy | ≤ 5 MB, PDF/PNG/JPEG, local `uploads/`, authorize ผ่าน API ทุกครั้ง |

---

## 8. Approved Change Register (Deliverable 2)

| ID | Date | Affected baseline | Change | Reason / impact | Approved by |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CR-04** | 25–27 Nov 2026 | BR-05, FR-06 | Dynamic assignment by amount/time (Lab 7 option 1 adapted) | ทำให้ assignment สอดคล้องความเสี่ยง; มี TEST-01a..01f; ไม่มี TA approval form under updated lab — record `NOT AVAILABLE` | Oum & T |
| **CR-05** | 28 Nov 2026 | BR-02, BR-06, schema | `RETURNED`, `PENDING_STAGE2`, `RESUBMITTED`/`RETURNED` history | จำเป็นสำหรับ F-06/F-07; migration แบบ additive; ทดสอบ regression 43/43 ก่อน merge | Oum & T |
| **F-07 v1.1** | 28 Nov 2026 | seed accounts, D-17 | เพิ่ม reviewer คนที่ 3 | กันไม่ให้ F-07 ทำลาย CR-04 fallback (TEST-01f) | Oum & T |

---

## 9. Final Delivery status note (13 Dec 2026)

F-09 reporting, F-10 admin and F-11 hardening are the baseline Sprint 3 scope from `docs/sprints/plan.md` §5 — not new scope. All 11 baseline features (`F-01`..`F-11`) are complete, verified on **`v1.0.0-final`** (`2cf8869`, CI Run `48754035145`: **19 test files / 98 tests PASS**, Playwright E2E **3/3 PASS**, Independent Pangtao UAT **14/14 PASS**), and deployed live on Cloud Run (`sd3cdaba1-00018-nm2` / pinned `sd3cdaba1-00021-f4n`). Requirement statuses, measured NFR results and honest limitations are in `docs/traceability.md` v2.1, `docs/final/nfr-measurements.md`, and `docs/final/part-d-qa-dod-report.md` §4. No requirement was silently deleted or moved.
