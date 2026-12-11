// โหมด crystal: คริสตัล 4 ก้อนของ echo
//   ก้อนที่ 1 = ตอนที่ 1 (เปิดอ่านทันที)
//   ก้อนที่ 2 = ตอนที่ 2 และ 3 (ป็อปอัปเลือกตอน)
//   ก้อนที่ 3 = ตอนที่ 4 (เปิดอ่านทันที)
//   ก้อนที่ 4 = ตอนที่ 5 ถึงตอนสุดท้าย (ป็อปอัปเลือกตอน)
// ปุ่มเปิดตรงใช้ data-read/data-index ของ app.js ส่วนปุ่มกลุ่มใช้ data-crystal="group" data-first="เลขตอนแรก" [data-last="เลขตอนสุดท้าย"]
// ถ้าไม่ใส่ data-last จะนับถึงตอนสุดท้ายของเรื่อง (เพิ่มตอนใหม่ใน echo.js แล้วจะมาอยู่ในนี้เอง)
// ทำงานเฉพาะเมื่อ <html> มีคลาส crystal-mode
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  const video = document.querySelector('.cracks-video');
  const frame = document.querySelector('.crystal-frame');
  const picker = document.getElementById('crystalPicker');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ปรับเฟรมให้ตรงสัดส่วนของวิดีโอจริง คริสตัล (เป็น %) จะอยู่ที่เดิมทุกขนาดหน้าจอ
  if (video && frame) {
    const fit = () => {
      if (video.videoWidth && video.videoHeight) {
        frame.style.setProperty('--vr', (video.videoWidth / video.videoHeight).toFixed(4));
      }
    };
    video.addEventListener('loadedmetadata', fit);
    fit();

    // ถ้าเบราว์เซอร์บล็อกการเล่นอัตโนมัติ แตะครั้งแรกที่ไหนก็ได้เพื่อให้เล่น
    if (!reduceMotion) {
      document.addEventListener('pointerdown', () => {
        if (video.paused) video.play()?.catch?.(() => {});
      }, true);
    }
  }

  // ถ้าอัพภาพคริสตัลจริงไว้ที่ images/crystal-1.png ... crystal-4.png ใช้ภาพนั้นแทนคริสตัลที่วาดด้วย CSS
  document.querySelectorAll('.crystal-frame > .crystal').forEach((el, i) => {
    const url = `images/crystal-${i + 1}.png`;
    const img = new Image();
    img.onload = () => {
      el.style.setProperty('--gem-img', `url("${url}")`);
      el.classList.add('has-img');
    };
    img.src = url;
  });

  // ป็อปอัปเลือกตอนของคริสตัลแบบกลุ่ม (ก้อนที่ 2 และ 4)
  const novel = typeof EchoNovel !== 'undefined' ? EchoNovel : null;
  const groups = document.querySelectorAll('[data-crystal="group"]');
  if (!picker || !groups.length || !novel) return;

  const title = picker.querySelector('h2');
  const list = picker.querySelector('.picker-list');

  const openGroup = group => {
    const total = novel.chapters.length;
    const first = Math.max(1, Number(group.dataset.first) || 1);
    const last = Math.min(total, Number(group.dataset.last) || total);
    if (first > last) return;

    // เลขตอนเริ่มนับ 1 แต่ index ใน echo.js นับจาก 0
    list.replaceChildren();
    novel.chapters.slice(first - 1, last).forEach((chapter, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.read = novel.id;
      button.dataset.index = String(first - 1 + i);
      button.textContent = chapter.title;
      list.append(button);
    });

    const end = last === total && !group.dataset.last ? 'ตอนสุดท้าย' : last;
    const range = first === last ? `ตอนที่ ${first}` : `ตอนที่ ${first} – ${end}`;
    if (title) title.textContent = `${novel.title} · ${range}`;
    if (!picker.open) picker.showModal();
  };

  groups.forEach(group => group.addEventListener('click', () => openGroup(group)));

  // เลือกตอนแล้วปิดป็อปอัป (app.js จะเปิดหน้าอ่านให้เองจาก data-read) หรือคลิกพื้นหลังเพื่อปิด
  picker.addEventListener('click', e => {
    if (e.target === picker || e.target.closest('[data-read], [data-close]')) picker.close();
  });
})();
