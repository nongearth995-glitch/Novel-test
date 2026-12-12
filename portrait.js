// พื้นหลังแนวตั้งของโหมด crystal (จอสูงกว่ากว้าง) ... ทำงานคู่กับ portrait.css
//   - จอแนวตั้ง: ลองใช้ images/cracked-glass-portrait.mp4 (วิดีโอ 9:16 เช่น 1080x1920)
//                ถ้าไม่มี -> ใช้ภาพ images/background-portrait.jpg / .jpeg / .png / .webp
//                ถ้าไม่มีทั้งคู่ -> ใช้พื้นหลังไล่เฉดที่วาดด้วย CSS (portrait.css)
//   - จอแนวนอน: กลับไปใช้วิดีโอเดิม (images/cracked-glass.mp4) ตามปกติ
// ไฟล์ที่ไม่มีจะถูกข้ามเองเงียบ ๆ ไม่ต้องตั้งค่าอะไร แค่วางไฟล์ในโฟลเดอร์ images ตามชื่อข้างบน
// ต้องโหลดหลัง crystals.js
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  const frame = document.querySelector('.crystal-frame');
  const video = document.querySelector('.cracks-video');
  if (!frame || !video) return;

  /* ===== ชื่อไฟล์ (แก้ได้) ===== */
  const PORTRAIT_VIDEO = 'images/cracked-glass-portrait.mp4';
  const PORTRAIT_IMAGE = 'images/background-portrait';        // ต่อท้ายด้วยนามสกุลด้านล่างให้เอง
  const EXTS = ['jpg', 'jpeg', 'png', 'webp'];

  const LANDSCAPE_VIDEO = video.getAttribute('src');
  const mq = window.matchMedia('(max-aspect-ratio: 1/1)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let portraitMissing = false;      // ลองโหลดวิดีโอแนวตั้งแล้วไม่มีไฟล์

  // ชั้นพื้นหลังแนวตั้ง (อยู่ใต้วิดีโอ) สไตล์อยู่ใน portrait.css
  const backdrop = document.createElement('div');
  backdrop.className = 'portrait-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.hidden = true;
  frame.prepend(backdrop);

  const play = () => {
    if (!reduceMotion && !document.querySelector('dialog[open]')) video.play()?.catch?.(() => {});
  };
  const swapVideo = src => {
    if (src) video.setAttribute('src', src);
    else video.removeAttribute('src');
    video.load();
    if (src) play();
  };
  const isPortraitSrc = () => video.getAttribute('src') === PORTRAIT_VIDEO;

  // วิดีโอแนวตั้งโหลดได้ -> แสดง / ไม่มีไฟล์ -> เลิกใช้ (ใช้ภาพนิ่งหรือพื้นหลัง CSS แทน)
  video.addEventListener('loadedmetadata', () => {
    if (isPortraitSrc()) root.classList.add('portrait-video-ready');
  });
  video.addEventListener('error', () => {
    if (!isPortraitSrc()) return;
    portraitMissing = true;
    root.classList.remove('portrait-video-ready');
    swapVideo(null);
  });

  // ภาพนิ่งพื้นหลังแนวตั้ง: ลองทีละนามสกุล (ไม่ใช้ fetch เพราะ CSP บล็อก)
  let imageTried = false;
  const loadImage = () => {
    if (imageTried) return;
    imageTried = true;
    const next = i => {
      if (i >= EXTS.length) return;
      const img = new Image();
      img.onload = () => backdrop.style.setProperty('background-image', `url("${img.src}")`);
      img.onerror = () => next(i + 1);
      img.src = `${PORTRAIT_IMAGE}.${EXTS[i]}`;
    };
    next(0);
  };

  const apply = () => {
    if (mq.matches) {
      backdrop.hidden = false;
      loadImage();
      if (portraitMissing) {
        if (video.hasAttribute('src')) swapVideo(null);
      } else if (!isPortraitSrc()) {
        swapVideo(PORTRAIT_VIDEO);
      }
    } else {
      backdrop.hidden = true;
      root.classList.remove('portrait-video-ready');
      if (video.getAttribute('src') !== LANDSCAPE_VIDEO) swapVideo(LANDSCAPE_VIDEO);
    }
  };

  mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply);
  apply();
})();
