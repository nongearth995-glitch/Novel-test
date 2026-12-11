// มิติกระจก: กดเมาส์ค้างที่การ์ด echo แล้วทุกส่วนของหน้ายกเว้น echo จะบิดเบี้ยว ปล่อยแล้วกลับปกติ
// และบอก CSS ว่าตอนนี้กำลังชี้/เปิดเรื่องไหน (เพื่อให้ echo เป็นเรื่องเดียวที่มีสี)
// ต่อยอดจาก app.js โดยไม่ต้องแก้ไฟล์นั้น (โหลดหลัง app.js)
(() => {
  'use strict';

  const ID = 'echo';       // นิยายที่คงสีและเป็นตัวกระตุ้นเอฟเฟกต์ (ต้องตรงกับ mono.css)
  const MAX_SCALE = 48;    // แรงบิดสูงสุด (หน่วยพิกเซล) เพิ่มค่านี้ถ้าอยากให้บิดแรงขึ้น
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ครอบฟังก์ชันของ app.js (เป็น function declaration จึงแทนที่ผ่าน window ได้)
  const wrap = (name, make) => {
    const orig = window[name];
    if (typeof orig === 'function') window[name] = make(orig);
  };

  // ชี้การ์ดไหนอยู่: ถ้าเป็น echo ให้แบนเนอร์ใหญ่กลับมามีสี (และไม่ถูกบิดตอนกดค้าง)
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

  // ---------- บิดตอนกดค้าง ----------
  // level 0..1 ค่อย ๆ ไล่ตามเป้า (กดอยู่ = 1, ปล่อย = 0) เพื่อให้บิดเข้า/คลายออกอย่างนุ่ม
  // ระหว่างกดค้างคลื่นจะไหลเบา ๆ ด้วยการขยับความถี่ของ noise
  let holding = false;
  let level = 0;
  let last = 0;
  let raf = 0;

  function paint(now) {
    $('riftMap')?.setAttribute('scale', (level * MAX_SCALE).toFixed(1));
    const f = 0.011 + Math.sin(now / 420) * 0.004;
    $('riftNoise')?.setAttribute('baseFrequency', `${f.toFixed(4)} ${(f * 2.2).toFixed(4)}`);
  }

  function frame(now) {
    const dt = Math.min(64, now - last);
    last = now;
    level += ((holding ? 1 : 0) - level) * (1 - Math.exp(-dt / 110));

    if (!holding && level < 0.01) {      // คลายหมดแล้ว: ถอด filter ออกทั้งหมด
      level = 0;
      paint(now);
      root.classList.remove('rift-hold');
      raf = 0;
      return;
    }
    paint(now);
    raf = requestAnimationFrame(frame);
  }

  function press() {
    holding = true;
    root.classList.add('rift-hold');
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  const release = () => { holding = false; };

  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;       // เฉพาะคลิกซ้าย
    if (reduceMotion.matches) return;                              // ผู้ใช้ปิดแอนิเมชัน
    if (e.target.closest?.(`[data-open="${ID}"]`)) press();
  }, true);

  // ปล่อยที่ไหนก็ได้ (รวมถึงลากออกนอกการ์ดแล้วปล่อย) หรือเกิดเหตุที่ทำให้การกดสิ้นสุด
  ['pointerup', 'pointercancel', 'dragstart', 'contextmenu'].forEach(type =>
    document.addEventListener(type, release, true));
  window.addEventListener('blur', release);
})();
