// รองรับวิดีโอแทนรูปในแบนเนอร์ของนิยาย (เช่น images/echo-banner.mp4)
// ใช้กับทุกเรื่องที่มีไฟล์ชื่อ <id>-banner.mp4 หรือ <id>-banner.webm
// ถ้าไม่มีไฟล์วิดีโอ จะใช้รูปเหมือนเดิม (ทำงานต่อจาก setBackground ใน app.js)
(() => {
  'use strict';

  const original = window.setBackground;
  if (typeof original !== 'function') return;

  const VIDEO_EXTS = ['mp4', 'webm'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cache = new Map();

  // ลองโหลดวิดีโอทีละนามสกุล (CSP ไม่อนุญาต fetch จึงใช้ element video ตรวจแทน)
  const probe = src => new Promise(resolve => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.onloadedmetadata = () => resolve(true);
    v.onerror = () => resolve(false);
    v.src = src;
  });

  function findVideo(name) {
    if (!cache.has(name)) {
      cache.set(name, (async () => {
        for (const ext of VIDEO_EXTS) {
          const url = `images/${name}.${ext}`;
          if (await probe(url)) return url;
        }
        return null;
      })());
    }
    return cache.get(name);
  }

  const clearVideo = el => el.querySelector(':scope > .banner-video')?.remove();

  function attachVideo(el, url) {
    clearVideo(el);
    const v = document.createElement('video');
    v.className = 'banner-video';
    v.muted = true;
    v.loop = true;
    v.autoplay = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true');
    v.tabIndex = -1;
    v.src = url;
    el.prepend(v);
    v.play().catch(() => {});
  }

  // รูปยังแสดงตามเดิมก่อน แล้วค่อยวางวิดีโอทับเมื่อโหลดสำเร็จ
  window.setBackground = function (el, names) {
    clearVideo(el);
    const result = original(el, names);

    const first = names[0];
    if (!/-banner$/.test(first) || reduceMotion.matches) return result;

    const key = names.join();
    findVideo(first).then(url => {
      // ถ้าระหว่างรอมีการเปลี่ยนไปเรื่องอื่นแล้ว ไม่ต้องใส่วิดีโอ
      if (url && el.dataset.bg === key) attachVideo(el, url);
    });
    return result;
  };

  // แบนเนอร์หน้าแรก: เล่นเฉพาะตอนกำลังแสดงตัวอย่าง นอกนั้นหยุดไว้เพื่อประหยัดแรงเครื่อง
  const hero = document.getElementById('hero');
  if (hero) {
    new MutationObserver(() => {
      const v = hero.querySelector('.banner-video');
      if (!v) return;
      if (hero.classList.contains('previewing')) v.play().catch(() => {});
      else v.pause();
    }).observe(hero, { attributes: true, attributeFilter: ['class'] });
  }

  // หน้าต่างรายละเอียด: หยุดวิดีโอเมื่อปิด
  const dialog = document.getElementById('novelDialog');
  if (dialog) {
    dialog.addEventListener('close', () => {
      dialog.querySelectorAll('.banner-video').forEach(v => v.pause());
    });
  }
})();
