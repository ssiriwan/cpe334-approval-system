<!--
  DRAFT copy/paste message to the Pangtao UAT team (docs/final/pangtao-uat-request.md is the long-form request).
  BEFORE SENDING: (1) release gate green — deployed /api/health commit == v1.0.0-final and demo seeding done;
  (2) replace both ‹...› password placeholders with the real values fetched from Secret Manager
  (sd3cdaba1-demo-password / sd3cdaba1-admin-password) — never commit the filled values to Git.
  Send via the private/agreed channel only.
-->

สวัสดีครับ/ค่ะ ทีม UAT

ส่งเอกสาร UAT ของทีมปลวกแดงครับ/ค่ะ

📄 UAT Plan: https://github.com/ssiriwan/cpe334-approval-system/blob/main/docs/final/uat-103-tester-pack.md

🌐 ระบบที่ทดสอบ: https://sd3cdaba1-4d7hbszvwq-as.a.run.app/
🏷️ เวอร์ชัน: v1.0.0-final (commit a20677822c2efa341a97e5fca2db2c81d6a89a0d)

วิธีเริ่ม: อ่าน §1.3 "Data setup, sequencing, cleanup and freeze" และ §2A (numbered actions) ก่อน แล้วทำตามลำดับ UAT103-01 → 02 → … → 14 (เริ่มหลังได้รับสัญญาณ ready จากทีมเราครับ/ค่ะ)

UAT: UAT103-01 ถึง UAT103-14 (final ครบ Sprints 1–3 อยู่ใน pack เดียวครับ/ค่ะ)

บัญชีทดสอบ:

| Label | Email | Role |
| :--- | :--- | :--- |
| REQUESTER | oum.requester@cpe334.local | Requester |
| REVIEWER-A | t.reviewer@cpe334.local | Reviewer |
| REVIEWER-B | manager.hybrid@cpe334.local | Reviewer |
| REVIEWER-C | finance.reviewer@cpe334.local | Reviewer (Stage 2) |
| ADMIN | admin@cpe334.local | Administrator |

password (บัญชี demo ทั้ง 4 บัญชีแรก): ‹เติมจาก Secret Manager: sd3cdaba1-demo-password›
password (บัญชี ADMIN — คนละค่ากันครับ/ค่ะ): ‹เติมจาก Secret Manager: sd3cdaba1-admin-password›

ข้อควรระวัง:
กรุณาอย่าใส่รหัสผ่านใน Issue, เอกสาร หรือชื่อไฟล์ screenshot
กรุณาเริ่มทดสอบหลังได้รับสัญญาณ ready จากทีมเราครับ/ค่ะ (ทีมเราจะยืนยันว่า commit บน cloud ตรงกับเวอร์ชันด้านบน) — ระหว่าง session ทีมเราจะไม่ redeploy หรือ reset ข้อมูล ยกเว้นจุด restart ที่นัดกันตอนเคส UAT103-14 ครับ/ค่ะ
UAT103-12: อย่าลืมเปลี่ยน role ของ REVIEWER-C กลับเป็น REVIEWER ทันทีหลังทดสอบ และ revert การ reassign ที่ทำไว้ครับ/ค่ะ
ข้อมูลทั้งหมดเป็น synthetic ครับ/ค่ะ — รบกวนส่งรายการ requestNo ที่สร้างทั้งหมดกลับมาด้วยครับ/ค่ะ (ระบบไม่มีปุ่มลบ)
ถ้าพบปัญหา เปิด Issue ใน repo ของเราหรือแจ้งในช่องนี้ พร้อมเลขเคส (เช่น UAT103-11 step 2), ผลที่คาดหวัง vs ผลจริง, severity และ screenshot ครับ/ค่ะ — ถ้าขั้นตอนไม่ชัด ถามทีมเราก่อนเริ่มเคสนั้นได้เลยครับ/ค่ะ
รบกวนส่งผลกลับภายในค่ำวันที่ 12 ธ.ค. (ICT) ครับ/ค่ะ เพราะเราต้องส่งงานฉบับสุดท้ายวันที่ 13 ธ.ค. เวลา 23:59 ครับ/ค่ะ

ขอบคุณครับ/ค่ะ 🙏
Oum & T (67070501075 / 67070501021) — ทีมปลวกแดง, CPE 334 Sec. 1
