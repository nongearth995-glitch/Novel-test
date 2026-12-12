// เอฟเฟกต์ flash ตอนเข้าหน้าอ่านเนื้อเรื่อง (โหมด crystal)
//   - กดคริสตัลที่เปิดอ่านตรง (ก้อน 1, 3)      -> flash ก่อน แล้วค่อยเข้าเนื้อเรื่อง
//   - คริสตัลที่มีป็อปอัปเลือกตอน (ก้อน 2, 4)   -> เลือกตอนก่อน แล้วค่อย flash เข้าเนื้อเรื่อง
//   - ปุ่ม "ตอนต่อไป" ที่เป็นรูปคริสตัล          -> flash แล้วไปตอนถัดไป
// ดักคลิกตอนที่ยังไม่ถึง app.js (capture) แล้วเรียก openReader / goChapter เองตอนจอขาวสุด
// ไม่ต้องแก้ app.js / crystals.js (ต้องโหลดหลัง crystals.js)
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  /* ===== ตั้งค่า flash (มิลลิวินาที) ===== */
  const FLASH_IN = 160;       // จอค่อย ๆ ขาวขึ้นจนสุด
  const FLASH_HOLD = 70;      // ค้างขาวสุด (ช่วงนี้แหละที่สลับเข้าหน้าอ่าน)
  const FLASH_OUT = 700;      // ขาวจางลงเผยหน้าอ่าน
  const FLASH_COLOR = '#ffffff';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const picker = document.getElementById('crystalPicker');
  const chapterSelect = document.getElementById('chapterSelect');

  // ใช้ <dialog> เป็นฉาก flash เพราะอยู่ชั้นบนสุด (top layer) บังได้ทั้งป็อปอัปเลือกตอนและหน้าอ่าน
  const overlay = document.createElement('dialog');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.tabIndex = -1;
  Object.entries({
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    maxWidth: 'none', maxHeight: 'none', margin: '0', padding: '0',
    border: '0', outline: 'none', overflow: 'hidden',
    background: FLASH_COLOR, opacity: '0', 'pointer-events': 'none'
  }).forEach(([k, v]) => overlay.style.setProperty(k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), v));
  overlay.addEventListener('cancel', e => e.preventDefault());   // กัน Esc ปิดกลางทาง

  let busy = false;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // flash: จอขาว -> (ตอนขาวสุด) ทำ action -> จางหาย
  const flashThen = action => {
    if (busy) return;
    if (reduceMotion || typeof overlay.animate !== 'function') { action(); return; }
    busy = true;
    if (!overlay.isConnected) document.body.append(overlay);
    overlay.style.setProperty('opacity', '0');
    overlay.showModal();

    overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FLASH_IN, easing: 'ease-in', fill: 'forwards' })
      .finished
      .then(() => wait(FLASH_HOLD))
      .then(() => {
        try { action(); } catch (err) { console.error(err); }
        // action เปิดหน้าต่างใหม่ซึ่งจะทับ flash: ยกฉาก flash กลับขึ้นบนสุด (ทำต่อเนื่อง ไม่มีเฟรมกะพริบ)
        overlay.close();
        overlay.showModal();
        return overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FLASH_OUT, easing: 'ease-out', fill: 'forwards' }).finished;
      })
      .catch(() => {})
      .finally(() => {
        overlay.getAnimations().forEach(a => a.cancel());
        overlay.style.setProperty('opacity', '0');
        if (overlay.open) overlay.close();
        busy = false;
      });
  };

  document.addEventListener('click', e => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    // 1) เลือกตอนจากป็อปอัปของคริสตัลก้อน 2 / 4 แล้ว -> flash
    const pick = picker && t.closest('#crystalPicker [data-read]');
    if (pick) {
      e.stopPropagation();
      e.preventDefault();
      const { read, index } = pick.dataset;
      flashThen(() => { picker.close(); window.openReader(read, Number(index)); });
      return;
    }

    // 2) กดคริสตัลที่เปิดอ่านตรง (ก้อน 1 / 3) -> flash
    const crystal = t.closest('.crystal[data-read]');
    if (crystal) {
      e.stopPropagation();
      e.preventDefault();
      const { read, index } = crystal.dataset;
      flashThen(() => window.openReader(read, Number(index)));
      return;
    }

    // 3) ปุ่ม "ตอนต่อไป" ที่เป็นรูปคริสตัลในหน้าอ่าน -> flash
    const next = t.closest('#nextBtn.crystal-next');
    if (next && !next.disabled && chapterSelect) {
      e.stopPropagation();
      e.preventDefault();
      flashThen(() => window.goChapter(Number(chapterSelect.value) + 1));
    }
  }, true);
})();
