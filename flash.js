// เอฟเฟกต์ตอนเข้าหน้าอ่านเนื้อเรื่อง (โหมด crystal): "ซูมเข้าไปในคริสตัล"
// (ไม่มี flash ขาว ไม่เบลอ ไม่มืด: ภาพคริสตัลค่อย ๆ ขยายเข้าหาตำแหน่งที่กดแล้วจางหาย หน้าอ่านจางเข้ามาพร้อมขยับเข้าที่)
//   - กดคริสตัลที่เปิดอ่านตรง (ก้อน 1, 3)      -> ซูมเข้า แล้วเข้าเนื้อเรื่อง
//   - คริสตัลที่มีป็อปอัปเลือกตอน (ก้อน 2, 4)   -> เลือกตอนก่อน แล้วค่อยซูมเข้าเนื้อเรื่อง
//   - ปุ่ม "ตอนต่อไป" ที่เป็นรูปคริสตัล          -> เนื้อเรื่องตอนใหม่จางเข้ามา
// ดักคลิกตอนที่ยังไม่ถึง app.js (capture) แล้วเรียก openReader / goChapter เอง
// ไม่ต้องแก้ app.js / crystals.js (ต้องโหลดหลัง crystals.js)
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  /* ===== ตั้งค่า (มิลลิวินาที) ===== */
  const ZOOM = 1.35;          // ภาพคริสตัลขยายเข้าหาตำแหน่งที่กดกี่เท่า (1 = ไม่ซูม)
  const STAGE_MS = 800;       // ความยาวช่วงซูม (ต้องมากกว่า READER_DELAY + READER_MS)
  const READER_DELAY = 150;   // หน้าอ่านรอสักครู่แล้วค่อยจางเข้ามา
  const READER_MS = 600;      // หน้าอ่านจางเข้ามา
  const READER_FROM = 1.04;   // หน้าอ่านเริ่มที่ขยายกี่เท่าแล้วหดเข้าที่ (1 = ไม่ขยับ)
  const NEXT_MS = 550;        // ตอนใหม่จางเข้ามา (ปุ่มตอนต่อไป)

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.querySelector('.crystal-stage');
  const reader = document.getElementById('reader');
  const rText = document.getElementById('rText');
  const picker = document.getElementById('crystalPicker');
  const chapterSelect = document.getElementById('chapterSelect');

  let busy = false;
  let origin = '50% 50%';      // จุดที่ซูมเข้าหา = กลางคริสตัลที่กดล่าสุด

  const rememberOrigin = el => {
    const r = el.getBoundingClientRect();
    origin = `${(r.left + r.width / 2).toFixed(0)}px ${(r.top + r.height / 2).toFixed(0)}px`;
  };

  const canAnimate = () => !reduceMotion && typeof document.body.animate === 'function';

  // เข้าหน้าอ่านจากหน้าคริสตัล: ซูมคริสตัลเข้า + หน้าอ่านจางเข้า
  const zoomIntoReader = open => {
    if (busy) return;
    if (!canAnimate() || !stage || !reader) { open(); return; }
    busy = true;

    const stageAnim = stage.animate([
      { transform: 'scale(1)', opacity: 1, transformOrigin: origin, offset: 0 },
      { opacity: 0, offset: 0.7 },
      { transform: `scale(${ZOOM})`, opacity: 0, transformOrigin: origin, offset: 1 }
    ], { duration: STAGE_MS, easing: 'ease-in' });

    try { open(); } catch (err) { console.error(err); }

    // open() เปิดหน้าอ่านแล้ว สั่งแอนิเมชันต่อทันที (ก่อนวาดภาพ จึงไม่มีเฟรมที่หน้าอ่านโผล่มาเต็ม ๆ)
    const readerAnim = reader.animate([
      { opacity: 0, transform: `scale(${READER_FROM})` },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: READER_MS, delay: READER_DELAY, easing: 'ease-out', fill: 'backwards' });

    Promise.allSettled([stageAnim.finished, readerAnim.finished]).then(() => { busy = false; });
  };

  // กดปุ่มตอนต่อไป (หน้าอ่านเปิดอยู่แล้ว): ตอนใหม่จางเข้ามา
  const fadeInChapter = change => {
    if (busy) return;
    change();
    if (!canAnimate() || !rText) return;
    busy = true;
    rText.animate([
      { opacity: 0, transform: `scale(${READER_FROM})` },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: NEXT_MS, easing: 'ease-out' }).finished
      .catch(() => {})
      .finally(() => { busy = false; });
  };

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
      zoomIntoReader(() => { picker.close(); window.openReader(read, Number(index)); });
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
