// เอฟเฟกต์ตอนเข้าหน้าอ่านเนื้อเรื่อง (โหมด crystal): "ซูมเข้าไปในคริสตัล"
// (ไม่มี flash ขาว ไม่เบลอ ไม่มืด: ภาพคริสตัลค่อย ๆ ขยายเข้าหาตำแหน่งที่กด หน้าอ่านจางเข้ามาทับพร้อมขยับเข้าที่)
//   - กดคริสตัลที่เปิดอ่านตรง (ก้อน 1, 3)      -> ซูมเข้า แล้วเข้าเนื้อเรื่อง
//   - คริสตัลที่มีป็อปอัปเลือกตอน (ก้อน 2, 4)   -> เลือกตอนก่อน แล้วค่อยซูมเข้าเนื้อเรื่อง
//   - ปุ่ม "ตอนต่อไป" ที่เป็นรูปคริสตัล          -> เนื้อเรื่องตอนใหม่จางเข้ามา
// ดักคลิกตอนที่ยังไม่ถึง app.js (capture) แล้วเรียก openReader / goChapter เอง
// ไม่ต้องแก้ app.js / crystals.js (ต้องโหลดหลัง crystals.js)
//
// ทำไมลื่น: ใช้เฉพาะ transform + opacity (วิ่งบน GPU) / เริ่มซูมก่อนแล้วค่อยเปิดหน้าอ่านหลังซูมวิ่งไปแล้ว 2 เฟรม
// (การสร้างเนื้อเรื่องทั้งตอนกินเวลา จะได้ไม่ทำให้ซูมสะดุด) / ภาพคริสตัลไม่จางหาย จึงไม่มีช่วงจอหม่น /
// ปิดฉากหลังสีดำของหน้าอ่านระหว่างเล่น (กฎใน crystals.css ทำให้มันโผล่ทับทันทีแล้วดูวูบ)
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  /* ===== ตั้งค่า (มิลลิวินาที) ===== */
  const ZOOM = 1.25;          // ภาพคริสตัลขยายเข้าหาตำแหน่งที่กดกี่เท่า (1 = ไม่ซูม)
  const STAGE_MS = 1000;      // ความยาวช่วงซูม
  const READER_MS = 700;      // หน้าอ่านจางเข้ามา
  const READER_FROM = 1.03;   // หน้าอ่านเริ่มที่ขยายกี่เท่าแล้วหดเข้าที่ (1 = ไม่ขยับ)
  const PICKER_FADE_MS = 160; // ป็อปอัปเลือกตอนจางหายก่อนเข้าหน้าอ่าน
  const NEXT_MS = 450;        // ตอนใหม่จางเข้ามา (ปุ่มตอนต่อไป)
  const EASE_ZOOM = 'cubic-bezier(.3, 0, .2, 1)';
  const EASE_FADE = 'cubic-bezier(.25, .1, .25, 1)';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.querySelector('.crystal-stage');
  const reader = document.getElementById('reader');
  const rText = document.getElementById('rText');
  const picker = document.getElementById('crystalPicker');
  const chapterSelect = document.getElementById('chapterSelect');

  // ระหว่างเล่น ปิดฉากหลังสีดำของหน้าอ่าน (ใช้ constructable stylesheet ที่ CSP อนุญาต)
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('html.crystal-mode.zooming #reader::backdrop { background: transparent !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  } catch (err) { console.warn('crystal zoom: ปิดฉากหลังไม่ได้', err); }

  let busy = false;
  let origin = '50% 50%';      // จุดที่ซูมเข้าหา = กลางคริสตัลที่กดล่าสุด

  const rememberOrigin = el => {
    const r = el.getBoundingClientRect();
    origin = `${(r.left + r.width / 2).toFixed(0)}px ${(r.top + r.height / 2).toFixed(0)}px`;
  };

  const canAnimate = () => !reduceMotion && typeof document.body.animate === 'function';
  const frames = n => new Promise(resolve => {
    const step = k => (k <= 0 ? resolve() : requestAnimationFrame(() => step(k - 1)));
    step(n);
  });

  // เข้าหน้าอ่านจากหน้าคริสตัล: ซูมคริสตัลเข้า -> เปิดหน้าอ่าน -> หน้าอ่านจางเข้าทับ
  const zoomIntoReader = (open, beforeOpen) => {
    if (busy) return;
    if (!canAnimate() || !stage || !reader) { open(); return; }
    busy = true;

    root.classList.add('zooming');
    stage.style.setProperty('will-change', 'transform');
    reader.style.setProperty('will-change', 'transform, opacity');

    // ภาพคริสตัลแค่ขยาย ไม่จางหาย (หน้าอ่านทึบแสงทับอยู่ จึงไม่มีช่วงจอหม่น)
    const stageAnim = stage.animate([
      { transform: 'scale(1)', transformOrigin: origin },
      { transform: `scale(${ZOOM})`, transformOrigin: origin }
    ], { duration: STAGE_MS, easing: EASE_ZOOM, fill: 'forwards' });

    let guard = 0;
    const cleanup = () => {
      clearTimeout(guard);
      stageAnim.cancel();
      stage.style.removeProperty('will-change');
      reader.style.removeProperty('will-change');
      root.classList.remove('zooming');
      busy = false;
    };

    // ให้ซูมวิ่งไปก่อนแล้วค่อยเปิดหน้าอ่าน (ถ้าเป็นป็อปอัป ให้ป็อปอัปจางหายในช่วงนี้)
    (beforeOpen ? beforeOpen() : frames(2))
      .then(() => {
        open();
        return reader.animate([
          { opacity: 0, transform: `scale(${READER_FROM})` },
          { opacity: 1, transform: 'scale(1)' }
        ], { duration: READER_MS, easing: EASE_FADE, fill: 'backwards' }).finished;
      })
      .catch(err => console.error(err))
      .finally(cleanup);

    guard = setTimeout(cleanup, STAGE_MS + 2500);   // กันค้างกรณีมีอะไรผิดพลาด
  };

  // กดปุ่มตอนต่อไป (หน้าอ่านเปิดอยู่แล้ว): ตอนใหม่จางเข้ามา
  const fadeInChapter = change => {
    if (busy) return;
    change();
    if (!canAnimate() || !rText) return;
    busy = true;
    rText.animate([{ opacity: 0 }, { opacity: 1 }], { duration: NEXT_MS, easing: EASE_FADE }).finished
      .catch(() => {})
      .finally(() => { busy = false; });
  };

  const fadePicker = () => picker.animate([{ opacity: 1 }, { opacity: 0 }], { duration: PICKER_FADE_MS, easing: 'ease-out', fill: 'forwards' }).finished;

  document.addEventListener('click', e => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    // จำตำแหน่งคริสตัลที่กด (รวมก้อนที่เปิดป็อปอัป) ไว้เป็นจุดซูม
    const gem = t.closest('.crystal');
    if (gem) rememberOrigin(gem);

    // 1) เลือกตอนจากป็อปอัปของคริสตัลก้อน 2 / 4 แล้ว
    const pick = picker && t.closest('#crystalPicker [data-read]');
    if (pick) {
      e.stopPropagation();
      e.preventDefault();
      const { read, index } = pick.dataset;
      const open = () => {
        picker.close();
        picker.getAnimations().forEach(a => a.cancel());   // คืนค่า opacity ของป็อปอัปไว้เปิดครั้งหน้า
        window.openReader(read, Number(index));
      };
      zoomIntoReader(open, canAnimate() ? fadePicker : null);
      return;
    }

    // 2) กดคริสตัลที่เปิดอ่านตรง (ก้อน 1 / 3)
    const crystal = t.closest('.crystal[data-read]');
    if (crystal) {
      e.stopPropagation();
      e.preventDefault();
      const { read, index } = crystal.dataset;
      zoomIntoReader(() => window.openReader(read, Number(index)));
      return;
    }

    // 3) ปุ่ม "ตอนต่อไป" ที่เป็นรูปคริสตัลในหน้าอ่าน
    const next = t.closest('#nextBtn.crystal-next');
    if (next && !next.disabled && chapterSelect) {
      e.stopPropagation();
      e.preventDefault();
      fadeInChapter(() => window.goChapter(Number(chapterSelect.value) + 1));
    }
  }, true);
})();
