// วิดีโอกระจกแตกเป็นพื้นหลัง: เล่นอัตโนมัติ และซ่อนภาพนิ่งสำรองเมื่อวิดีโอเล่นจริง
// ถ้าเบราว์เซอร์บล็อกการเล่นอัตโนมัติ (เช่นโหมดประหยัดแบต) หรือผู้ใช้ปิดแอนิเมชัน จะใช้ภาพนิ่ง images/cracked-glass.png แทน
(() => {
  'use strict';

  const video = document.querySelector('.cracks-video');
  if (!video) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.remove();
    return;
  }

  video.muted = true;                       // บางเบราว์เซอร์ต้องตั้งผ่าน property จึงจะยอมให้เล่นเอง
  video.addEventListener('playing', () => {
    document.documentElement.classList.add('cracks-video-on');
  }, { once: true });

  const start = video.play();
  if (start && typeof start.catch === 'function') start.catch(() => {});   // ถูกบล็อก: ใช้ภาพนิ่งต่อ
})();
