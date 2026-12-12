# ชุดติดตั้ง echo (The Rift) สำหรับ LATTHI OUANMEOW

repo นี้คือ **ต้นฉบับของ echo** ใช้เพิ่ม echo ลงโปรเจกต์หลัก (`Novel`)

## วิธีใช้ (สำหรับเจ้าของเว็บ)

1. กด **Code → Download ZIP** ใน repo นี้
2. ส่ง zip ให้ Claude พร้อมให้เข้าถึงโปรเจกต์หลัก (zip หรือ repo `Novel`) แล้วพิมพ์ว่า
   `อ่าน README.md ใน zip นี้ แล้วติดตั้ง echo ลงโปรเจกต์หลักตามนั้น`
3. ไฟล์ใน `images/` เป็นรูปและวิดีโอ ถ้า Claude เขียนลง GitHub ได้แต่ข้อความ ให้อัปโหลดเองที่ `Novel` → `images/` → **Add file → Upload files**

---

## คำสั่งติดตั้ง (สำหรับ Claude)

### กฎ
- **ห้ามลบหรือเขียนทับเนื้อหาเดิมของโปรเจกต์หลัก** ทุกเรื่องและทุกตอนใน `NovelDatabase` ต้องอยู่ครบ (ให้นับและจดรายชื่อก่อนแก้ แล้วเทียบอีกครั้งหลังแก้)
- **ห้ามคัดลอก repo นี้ทับโปรเจกต์หลัก** `index.html`, `app.js`, `style.css`, `hero.css`, `count.js` ของสองฝั่งต่างกัน
- หน้าแรกของโปรเจกต์หลักต้องหน้าตาเดิม สิ่งที่เพิ่มได้มีแค่การ์ด echo หนึ่งใบ
- ห้ามแก้ CSS ของหน้าหลัก และห้ามโหลด `mono.css` หรือ `rift.js` ในหน้าหลัก (จะทำให้เรื่องอื่นกลายเป็นขาวดำ)

### ขั้นที่ 1: ไฟล์ที่คัดลอกไปได้เลย (ชื่อเดิม)
`echo.js`, `crystals.js`, `crystals.css`, `cracks-video.js`, `cracks-video.css`, `portrait.js`, `portrait.css`, `flash.js`, `banner-video.js`, `rift.js`, `mono.css`

ถ้าโปรเจกต์หลักมีไฟล์ชื่อซ้ำอยู่แล้ว ให้หยุดและถามเจ้าของก่อน

### ขั้นที่ 2: ไฟล์ที่ต้องคัดลอกแบบเปลี่ยนชื่อ (ใช้เฉพาะหน้า echo)

| ใน repo นี้ | ในโปรเจกต์หลัก |
|---|---|
| `index.html` | `echo.html` |
| `app.js` | `echo-app.js` |
| `style.css` | `echo-style.css` |
| `hero.css` | `echo-hero.css` |
| `count.js` | `echo-count.js` (ปิดการนับอยู่ ให้คงไว้) |

- ใน `echo.html` แก้ชื่อไฟล์ที่อ้างถึงให้ตรงตารางนี้ ส่วน `theme.js` ใช้ของโปรเจกต์หลัก
- ใน `echo-app.js` ให้ `NovelDatabase` เหลือแค่ `[ EchoNovel ]` (ลบเรื่องอื่นที่ติดมาออก)

### ขั้นที่ 3: รูปและวิดีโอ
คัดลอกเข้า `images/` เฉพาะไฟล์เหล่านี้ ไม่แตะไฟล์เดิม:
`echo.jpg`, `echo-banner.mp4`, `cracked-glass.mp4`, `cracked-glass.png`, `cracked-glass-portrait.mp4`, `crystal-1.png`, `crystal-2.png`, `crystal-3.png`, `crystal-4.png`

### ขั้นที่ 4: เพิ่มการ์ด echo ในหน้าหลัก (แก้แค่นี้)

`index.html` เพิ่มก่อนบรรทัดที่โหลด `app.js`:
```html
<script src="echo.js"></script>
```

`app.js`:
1. เพิ่มเป็นรายการสุดท้ายของ `NovelDatabase` (คงรายการเดิมทั้งหมด):
```js
  { ...EchoNovel, page: 'echo.html' }
```
2. เพิ่มเป็นบรรทัดแรกใน `openNovel(id)` และใน `openReader(id, index)`:
```js
  if (findNovel(id)?.page) return void (location.href = findNovel(id).page);
```

### ขั้นที่ 5: ตรวจก่อนส่งงาน
เปิดผ่านเว็บเซิร์ฟเวอร์ (ไม่ใช่เปิดไฟล์ตรง ๆ) แล้วตรวจว่า
- หน้าหลัก: เรื่องเดิมครบ อ่านได้ สีและเลย์เอาต์เหมือนเดิม มีการ์ด echo เพิ่มหนึ่งใบ
- กดการ์ด echo แล้วไป `echo.html` เจอคริสตัล 4 ก้อน กดอ่านได้ทุกตอน
- จอแนวตั้ง (มือถือ) แสดงเลย์เอาต์แนวตั้ง
- ไม่มี error ใน console และไม่มีไฟล์ 404 ที่มาจากรายการข้างบน

หน้า echo ยังไม่มีปุ่มกลับหน้าหลัก (ใช้ปุ่มย้อนกลับของเบราว์เซอร์)

---

## เปิดระบบนับคืน
ใน `count.js` เปลี่ยน `COUNT_ENABLED` เป็น `true`
