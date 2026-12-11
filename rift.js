// เอฟเฟกต์มิติกระจก: กดการ์ด echo แล้วหน้าเว็บบิดเบี้ยว/พลิกกลับด้าน ก่อนเปิดหน้ารายละเอียด
// และบอก CSS ว่าตอนนี้กำลังชี้/เปิดเรื่องไหน (เพื่อให้ echo เป็นเรื่องเดียวที่มีสี)
// ต่อยอดจาก app.js โดยไม่ต้องแก้ไฟล์นั้น (โหลดหลัง app.js)
(() => {
  'use strict';

  const ID = 'echo';      // นิยายที่คงสีและมีเอฟเฟกต์ (ต้องตรงกับ mono.css)
  const WARP_MS = 1500;   // ความยาวเอฟเฟกต์ (ต้องตรงกับ 1.5s ใน mono.css)
  const OPEN_AT = 850;    // เปิดหน้ารายละเอียดตอนไหน (ช่วงที่หน้าบิดมากสุด)
  const $ = id => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;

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

  // แสงวาบกับวงคลื่นกระจายจากจุดที่กด (ตั้งตำแหน่งผ่าน CSSOM ซึ่ง CSP อนุญาต)
  function spawnFx(x, y) {
    const fx = document.createElement('div');
    fx.className = 'rift-fx';
    fx.style.setProperty('--rx', `${x}px`);
    fx.style.setProperty('--ry', `${y}px`);
    for (let i = 0; i < 3; i++) {
      const ring = document.createElement('span');
      ring.className = 'rift-ring';
      fx.append(ring);
    }
    document.body.append(fx);
    return fx;
  }

  // ค่อย ๆ เพิ่มแรงบิดของ displacement map ขึ้นถึงจุดสูงสุดกลางทาง แล้วลดลงเป็นศูนย์
  function warp(ms) {
    const map = $('riftMap');
    if (!map) return;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / ms);
      map.setAttribute('scale', (Math.sin(Math.PI * p) * 110).toFixed(1));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ดักคลิกก่อน app.js (capture) เฉพาะการ์ด echo: เล่นเอฟเฟกต์ก่อน แล้วค่อยเปิดรายละเอียด
  document.addEventListener('click', e => {
    const hit = e.target.closest(`[data-open="${ID}"]`);
    if (!hit || reduceMotion.matches) return;   // ผู้ใช้ปิดแอนิเมชัน: ปล่อยให้ app.js เปิดทันที

    e.stopImmediatePropagation();
    e.preventDefault();
    if (busy) return;
    busy = true;

    // กดด้วยคีย์บอร์ด (detail = 0) ไม่มีพิกัดเมาส์ ใช้กลางการ์ดแทน
    const box = hit.getBoundingClientRect();
    const x = e.detail ? e.clientX : box.left + box.width / 2;
    const y = e.detail ? e.clientY : box.top + box.height / 2;

    document.documentElement.classList.add('rift-warp');
    const fx = spawnFx(x, y);
    warp(WARP_MS);

    setTimeout(() => window.openNovel?.(ID), OPEN_AT);
    setTimeout(() => {
      document.documentElement.classList.remove('rift-warp');
      fx.remove();
      $('riftMap')?.setAttribute('scale', '0');
      busy = false;
    }, WARP_MS);
  }, true);
})();
