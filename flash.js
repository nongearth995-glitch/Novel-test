// เอฟเฟกต์ตอนเข้าหน้าอ่านเนื้อเรื่อง (โหมด crystal): "เบลอผ่านแสงคริสตัล" (นุ่ม ไม่วาบขาว ไม่มืด)
//   - กดคริสตัลที่เปิดอ่านตรง (ก้อน 1, 3)      -> จอเบลอ+โทนฟ้าอ่อน แล้วเข้าเนื้อเรื่อง
//   - คริสตัลที่มีป็อปอัปเลือกตอน (ก้อน 2, 4)   -> เลือกตอนก่อน แล้วค่อยทำเอฟเฟกต์เข้าเนื้อเรื่อง
//   - ปุ่ม "ตอนต่อไป" ที่เป็นรูปคริสตัล          -> ทำเอฟเฟกต์แล้วไปตอนถัดไป
// ดักคลิกตอนที่ยังไม่ถึง app.js (capture) แล้วเรียก openReader / goChapter เองตอนจอเบลอสุด
// ไม่ต้องแก้ app.js / crystals.js (ต้องโหลดหลัง crystals.js)
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  /* ===== ตั้งค่า (มิลลิวินาที) ===== */
  const IN_MS = 380;          // จอเบลอลงช้า ๆ
  const HOLD_MS = 60;         // ค้างเบลอสุด (ช่วงนี้แหละที่สลับเข้าหน้าอ่าน)
  const TINT_OUT_MS = 900;    // โทนฟ้าจางหาย
  const BLUR_OUT_MS = 1000;   // หน้าอ่านค่อย ๆ ชัดขึ้น
  const BLUR_PX = 18;         // ความเบลอสูงสุด
  const TINT = 'rgba(150, 225, 245, 0.26)';   // โทนฟ้าอ่อนของคริสตัล (อยากอ่อนลง ลดเลขท้าย 0.26)
  const CLEAR = 'rgba(150, 225, 245, 0)';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const picker = document.getElementById('crystalPicker');
  const chapterSelect = document.getElementById('chapterSelect');

  // ใช้ <dialog> เป็นฉากเอฟเฟกต์ เพราะอยู่ชั้นบนสุด (top layer) บังได้ทั้งป็อปอัปเลือกตอนและหน้าอ่าน
  const overlay = document.createElement('dialog');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.tabIndex = -1;
  Object.entries({
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    'max-width': 'none', 'max-height': 'none', margin: '0', padding: '0',
    border: '0', outline: 'none', overflow: 'hidden',
    background: 'transparent', 'pointer-events': 'none'
  }).forEach(([k, v]) => overlay.style.setProperty(k, v));
  overlay.classList.add('flash-overlay');
  overlay.addEventListener('cancel', e => e.preventDefault());   // กัน Esc ปิดกลางทาง

  // crystals.css ทำฉากหลังของ <dialog> ทุกตัวให้มืด (rgba(0,0,0,.72)) ฉากนี้ต้องไม่มีความมืดนั้น
  // ใช้ constructable stylesheet (CSP อนุญาต เพราะไม่ใช่ inline style)
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('html.crystal-mode dialog.flash-overlay::backdrop { background: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } catch (err) { console.warn('flash: ปิดความมืดของฉากหลังไม่ได้', err); }

  let busy = false;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const blurOf = px => `blur(${px}px)`;

  // เบลอ+โทนฟ้า -> (ตอนเบลอสุด) ทำ action -> ค่อย ๆ ชัด
  const flashThen = action => {
    if (busy) return;
    if (reduceMotion || typeof overlay.animate !== 'function') { action(); return; }
    busy = true;
    if (!overlay.isConnected) document.body.append(overlay);
    overlay.showModal();

    const tintIn = overlay.animate(
      [{ backgroundColor: CLEAR }, { backgroundColor: TINT }],
      { duration: IN_MS, easing: 'ease-in-out', fill: 'forwards' });
    const blurIn = overlay.animate(
      [{ backdropFilter: blurOf(0), webkitBackdropFilter: blurOf(0) }, { backdropFilter: blurOf(BLUR_PX), webkitBackdropFilter: blurOf(BLUR_PX) }],
      { duration: IN_MS, easing: 'ease-in-out', fill: 'forwards' });

    Promise.all([tintIn.finished, blurIn.finished])
      .then(() => wait(HOLD_MS))
      .then(() => {
        try { action(); } catch (err) { console.error(err); }
        // action เปิดหน้าต่างใหม่ซึ่งจะทับฉากนี้: ยกฉากกลับขึ้นบนสุด (ทำต่อเนื่อง ไม่มีเฟรมกะพริบ)
        overlay.close();
        overlay.showModal();
        const tintOut = overlay.animate(
          [{ backgroundColor: TINT }, { backgroundColor: CLEAR }],
          { duration: TINT_OUT_MS, easing: 'ease-out', fill: 'forwards' });
        const blurOut = overlay.animate(
          [{ backdropFilter: blurOf(BLUR_PX), webkitBackdropFilter: blurOf(BLUR_PX) }, { backdropFilter: blurOf(0), webkitBackdropFilter: blurOf(0) }],
          { duration: BLUR_OUT_MS, easing: 'ease-out', fill: 'forwards' });
        return Promise.all([tintOut.finished, blurOut.finished]);
      })
      .catch(() => {})
      .finally(() => {
        overlay.getAnimations().forEach(a => a.cancel());
        if (overlay.open) overlay.close();
        busy = false;
      });
  };

  document.addEventListener('click', e => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    // 1) เลือกตอนจากป็อปอัปของคริสตัลก้อน 2 / 4 แล้ว
    const pick = picker && t.closest('#crystalPicker [data-read]');
    if (pick) {
      e.stopPropagation();
      e.preventDefault();
      const { read, index } = pick.dataset;
      flashThen(() => { picker.close(); window.openReader(read, Number(index)); });
      return;
    }

    // 2) กดคริสตัลที่เปิดอ่านตรง (ก้อน 1 / 3)
    const crystal = t.closest('.crystal[data-read]');
    if (crystal) {
      e.stopPropagation();
      e.preventDefault();
      const { read, index } = crystal.dataset;
      flashThen(() => window.openReader(read, Number(index)));
      return;
    }

    // 3) ปุ่ม "ตอนต่อไป" ที่เป็นรูปคริสตัลในหน้าอ่าน
    const next = t.closest('#nextBtn.crystal-next');
    if (next && !next.disabled && chapterSelect) {
      e.stopPropagation();
      e.preventDefault();
      flashThen(() => window.goChapter(Number(chapterSelect.value) + 1));
    }
  }, true);
})();
