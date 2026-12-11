// โหลดก่อนแสดงหน้าเว็บ เพื่อไม่ให้สีกะพริบตอนเปิดในโหมดมืด
(() => {
  let theme = 'light';
  try {
    if (JSON.parse(localStorage.getItem('site_theme')) === 'dark') theme = 'dark';
  } catch {}
  document.documentElement.dataset.theme = theme;
})();
