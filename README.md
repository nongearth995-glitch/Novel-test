# ชุดติดตั้ง echo (The Rift) สำหรับ LATTHI OUANMEOW

repo นี้คือ **ต้นฉบับของ echo** ใช้เพิ่ม echo ลงโปรเจกต์หลัก (`Novel`)
เว็บมี 2 แบบ สลับด้วยปุ่มมุมขวาล่าง: **echo** (ค่าเริ่มต้น หน้าคริสตัล) และ **ปกติ** (`?view=normal`)

## วิธีใช้ (สำหรับเจ้าของเว็บ)

1. กด **Code → Download ZIP** ใน repo นี้
2. ส่ง zip ให้ Claude พร้อมให้เข้าถึงโปรเจกต์หลัก (zip หรือ repo `Novel`) แล้วพิมพ์ว่า
   `อ่าน README.md ใน zip นี้ แล้วติดตั้ง echo ลงโปรเจกต์หลักตามนั้น`
3. ไฟล์ใน `images/` เป็นรูปและวิดีโอ ถ้า Claude เขียนลง GitHub ได้แต่ข้อความ ให้อัปโหลดเองที่ `Novel` → `images/` → **Add file → Upload files**

---

## คำสั่งติดตั้ง (สำหรับ Claude)

### กฎ
- **ห้ามลบหรือเขียนทับเนื้อหาเดิมของโปรเจกต์หลัก** ทุกเรื่องและทุกตอนใน `NovelDatabase` ต้องอยู่ครบ (จดรายชื่อก่อนแก้ แล้วเทียบอีกครั้งหลังแก้)
- **ห้ามคัดลอก repo นี้ทับโปรเจกต์หลัก** ให้รวมเฉพาะส่วนที่เพิ่ม
- โหมดปกติต้องหน้าตาเหมือนโปรเจกต์หลักเดิม ต่างได้แค่การ์ด echo ที่เพิ่มมา กับปุ่มสลับ
- ห้ามโหลด `mono.css` และ `rift.js` ในโปรเจกต์หลัก (ทำให้เรื่องอื่นกลายเป็นขาวดำ)

### ขั้นที่ 1: คัดลอกไฟล์ (ชื่อเดิม)
`mode.js`, `mode.css`, `echo.js`, `crystals.js`, `crystals.css`, `cracks-video.js`, `cracks-video.css`, `portrait.js`, `portrait.css`, `flash.js`, `banner-video.js`

ถ้าโปรเจกต์หลักมีไฟล์ชื่อซ้ำอยู่แล้ว ให้หยุดและถามเจ้าของก่อน

### ขั้นที่ 2: รูปและวิดีโอ
คัดลอกเข้า `images/` เฉพาะไฟล์เหล่านี้ ไม่แตะไฟล์เดิม:
`echo.jpg`, `echo-banner.mp4`, `cracked-glass.mp4`, `cracked-glass.png`, `cracked-glass-portrait.mp4`, `crystal-1.png`, `crystal-2.png`, `crystal-3.png`, `crystal-4.png`

### ขั้นที่ 3: `index.html` (เทียบกับ `index.html` ใน repo นี้)
- ใส่ `class="crystal-mode"` ที่ `<html>`
- เพิ่ม `media-src 'self'` ใน Content-Security-Policy
- หลัง `hero.css` เพิ่ม `cracks-video.css`, `crystals.css`, `portrait.css` (พร้อม `media="(max-aspect-ratio: 1/1)"`), `mode.css` ตามลำดับ
- ต้น `<body>` คัดลอก `div.crystal-stage` และ `dialog#crystalPicker`
- ท้าย `<body>` เรียงสคริปต์: `mode.js`, `echo.js`, `app.js`, `count.js`, `banner-video.js`, `cracks-video.js`, `crystals.js`, `flash.js`, `portrait.js`

### ขั้นที่ 4: `app.js`
1. เพิ่ม `EchoNovel` เป็นรายการสุดท้ายของ `NovelDatabase` (คงรายการเดิมทั้งหมด)
2. ยกส่วนที่ `app.js` ใน repo นี้มีเพิ่ม: การตั้ง `$('rText').className` จาก `n.layout` และ `renderContent` ที่รองรับ `## `, `>> `, `**ตัวหนา**`

### ขั้นที่ 5: `style.css` / `hero.css`
เทียบสองฝั่ง แล้ว **เพิ่มเฉพาะกฎที่ echo ใช้** (เช่น จัดรูปแบบหน้าอ่าน และวิดีโอแบนเนอร์) ห้ามแก้กฎเดิม

`count.js` ของโปรเจกต์หลักให้คงไว้ตามเดิม

### ขั้นที่ 6: ตรวจก่อนส่งงาน
เปิดผ่านเว็บเซิร์ฟเวอร์ (ไม่ใช่เปิดไฟล์ตรง ๆ) แล้วตรวจว่า
- เข้าเว็บครั้งแรกเจอหน้าคริสตัล กดอ่านได้ทุกตอน
- กด **ปกติ** แล้วเรื่องเดิมครบ อ่านได้ สีและเลย์เอาต์เหมือนเดิม กด **echo** แล้วกลับมาได้
- จอแนวตั้ง (มือถือ) ปุ่มสลับไม่บังคริสตัล
- ไม่มี error ใน console และไม่มีไฟล์ 404 จากรายการข้างบน

---

## เปิดระบบนับคืน
ใน `count.js` เปลี่ยน `COUNT_ENABLED` เป็น `true`
