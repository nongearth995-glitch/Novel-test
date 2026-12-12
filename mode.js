// ปุ่มสลับหน้าเว็บ: echo (ค่าเริ่มต้น) / ปกติ (?view=normal)
// ต้องโหลดท้าย <body> ก่อนสคริปต์อื่นทั้งหมด
(() => {
  'use strict';

  const root = document.documentElement;
  const normal = new URLSearchParams(location.search).get('view') === 'normal';

  if (normal) {
    // ปิดของที่เป็นของ echo ให้เหลือหน้าเว็บแบบปกติ (ไม่ได้ลบไฟล์ใด ๆ)
    root.classList.remove('crystal-mode');
    document.querySelectorAll('link[href="mono.css"], link[href="cracks-video.css"]')
      .forEach(link => { link.media = 'not all'; });
    document.querySelectorAll('.crystal-stage, .cracks').forEach(el => el.remove());
  }

  const nav = document.createElement('nav');
  nav.className = 'view-switch';
  nav.setAttribute('aria-label', 'เลือกรูปแบบหน้าเว็บ');

  const add = (text, href, active) => {
    const a = document.createElement('a');
    a.textContent = text;
    a.href = href;
    if (active) a.setAttribute('aria-current', 'page');
    nav.append(a);
  };
  add('echo', location.pathname, !normal);
  add('ปกติ', '?view=normal', normal);

  document.body.append(nav);
})();
