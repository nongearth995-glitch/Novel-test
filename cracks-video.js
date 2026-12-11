// วิดีโอกระจกแตกเป็นพื้นหลัง: เล่นอัตโนมัติ และซ่อนภาพนิ่งสำรองเมื่อวิดีโอเล่นจริง
// ถ้าเบราว์เซอร์บล็อกการเล่นอัตโนมัติ หรือผู้ใช้ปิดแอนิเมชัน:
//   - โหมดปกติ: ใช้ภาพนิ่ง images/cracked-glass.png แทน
//   - โหมด crystal: วิดีโอเป็นหลักของหน้า จึงไม่ลบ แค่หยุดที่เฟรมแรก
(() => {
  'use strict';

  const root = document.documentElement;
  const video = document.querySelector('.cracks-video');
  if (!video) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (!root.classList.contains('crystal-mode')) {
      video.remove();
      return;
    }
    video.removeAttribute('autoplay');
    video.pause();
    root.classList.add('cracks-video-on');
    return;
  }

  video.muted = true;                       // บางเบราว์เซอร์ต้องตั้งผ่าน property จึงจะยอมให้เล่นเอง
  video.addEventListener('playing', () => {
    root.classList.add('cracks-video-on');
  }, { once: true });

  const start = video.play();
  if (start && typeof start.catch === 'function') start.catch(() => {});   // ถูกบล็อก: ใช้ภาพนิ่งต่อ
})();
