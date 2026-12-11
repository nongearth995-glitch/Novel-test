// บอก CSS ว่าตอนนี้กำลังชี้/เปิดเรื่องไหน (เพื่อให้ echo เป็นเรื่องเดียวที่มีสี)
// และใส่คลาส rift-hold ที่ <html> ตอนกดเมาส์ค้างที่การ์ด echo (ใช้เปลี่ยนรอยร้าวเป็นสีทอง)
// ต่อยอดจาก app.js โดยไม่ต้องแก้ไฟล์นั้น (โหลดหลัง app.js)
(() => {
  'use strict';

  const ID = 'echo';       // นิยายที่คงสีและเป็นตัวกระตุ้นเอฟเฟกต์ (ต้องตรงกับ mono.css)
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  // ครอบฟังก์ชันของ app.js (เป็น function declaration จึงแทนที่ผ่าน window ได้)
  const wrap = (name, make) => {
    const orig = window[name];
    if (typeof orig === 'function') window[name] = make(orig);
  };

  // ชี้การ์ดไหนอยู่: ถ้าเป็น echo ให้แบนเนอร์ใหญ่กลับมามีสี
  wrap('previewNovel', orig => function (n) {
    const result = orig.apply(this, arguments);
    $('hero')?.classList.toggle('echo-live', !!n && n.id === ID);
    return result;
  });

  // เปิดเรื่องไหนอยู่: บอก CSS ผ่าน data-novel ว่าหน้าต่างนี้ต้องขาวดำหรือไม่
  wrap('openNovel', orig => function (id) {
    const dialog = $('novelDialog');
    if (dialog) dialog.dataset.novel = id;
    return orig.apply(this, arguments);
  });
  wrap('openReader', orig => function (id) {
    const reader = $('reader');
    if (reader) reader.dataset.novel = id;
    return orig.apply(this, arguments);
  });

  // ---------- กดค้างที่การ์ด echo ----------
  const release = () => root.classList.remove('rift-hold');

  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;       // เฉพาะคลิกซ้าย
    if (e.target.closest?.(`[data-open="${ID}"]`)) root.classList.add('rift-hold');
  }, true);

  // ปล่อยที่ไหนก็ได้ หรือเกิดเหตุที่ทำให้การกดสิ้นสุด
  ['pointerup', 'pointercancel', 'dragstart', 'contextmenu'].forEach(type =>
    document.addEventListener(type, release, true));
  window.addEventListener('blur', release);
})();
