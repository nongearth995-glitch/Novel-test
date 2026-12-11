// โหมด crystal: ปุ่มคริสตัล 1-3 เปิดตอนที่ 1-3 ของ echo โดยตรง (ใช้ data-read ของ app.js)
// คริสตัลอันสุดท้ายรวมตอนที่ 4 ถึงตอนสุดท้ายไว้ในป็อปอัปรายชื่อตอน (สร้างจาก EchoNovel อัตโนมัติ เพิ่มตอนใหม่ใน echo.js ก็จะมาอยู่ในนี้เอง)
// ทำงานเฉพาะเมื่อ <html> มีคลาส crystal-mode
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  const video = document.querySelector('.cracks-video');
  const frame = document.querySelector('.crystal-frame');
  const picker = document.getElementById('crystalPicker');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ปรับเฟรมให้ตรงสัดส่วนของวิดีโอจริง ปุ่ม (เป็น %) จะได้อยู่ที่เดิมทุกขนาดหน้าจอ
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

  // ป็อปอัปคริสตัลอันที่ 4: ตอนที่ 4 ถึงตอนสุดท้าย
  const novel = typeof EchoNovel !== 'undefined' ? EchoNovel : null;
  const group = document.querySelector('[data-crystal="group"]');
  if (!picker || !group || !novel) return;

  const FIRST = 3;                                   // ตำแหน่งตอนแรกในกลุ่ม (นับจาก 0) = ตอนที่ 4
  const list = picker.querySelector('.picker-list');
  novel.chapters.slice(FIRST).forEach((chapter, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.read = novel.id;
    button.dataset.index = String(FIRST + i);
    button.textContent = chapter.title;
    list.append(button);
  });

  group.addEventListener('click', () => { if (!picker.open) picker.showModal(); });

  // เลือกตอนแล้วปิดป็อปอัป (app.js จะเปิดหน้าอ่านให้เองจาก data-read) หรือคลิกพื้นหลังเพื่อปิด
  picker.addEventListener('click', e => {
    if (e.target === picker || e.target.closest('[data-read], [data-close]')) picker.close();
  });
})();
