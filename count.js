// นับจำนวนคนเข้าเว็บด้วย GoatCounter (ไม่ใช้คุกกี้ ไม่โหลดสคริปต์จากภายนอก)
// ดูสถิติได้ที่ https://latthi.goatcounter.com
// ถ้าเปลี่ยนชื่อบัญชี GoatCounter ให้แก้ GOATCOUNTER_CODE และแก้ img-src / connect-src ใน index.html ให้ตรงกัน
// ตอนนี้ปิดการนับไว้ ถ้าจะเปิดคืนให้เปลี่ยน COUNT_ENABLED เป็น true
(function () {
  var COUNT_ENABLED = false;
  if (!COUNT_ENABLED) return;

  var GOATCOUNTER_CODE = 'latthi';
  var BASE = 'https://' + GOATCOUNTER_CODE + '.goatcounter.com';
  var COOLDOWN_MS = 30 * 60 * 1000; // เปิดรายการเดิมซ้ำภายใน 30 นาทีไม่นับเพิ่ม

  var host = location.hostname;
  if (!host || host === 'localhost' || host === '127.0.0.1' || location.protocol === 'file:') return;

  function hit(path, title) {
    var params = [
      'p=' + encodeURIComponent(path),
      't=' + encodeURIComponent(title || ''),
      'r=' + encodeURIComponent(document.referrer || ''),
      's=' + encodeURIComponent(screen.width + ',' + screen.height + ',' + (window.devicePixelRatio || 1)),
      'rnd=' + Math.random().toString(36).slice(2)
    ];
    var img = new Image();
    img.referrerPolicy = 'no-referrer-when-downgrade';
    img.src = BASE + '/count?' + params.join('&');
  }

  function hitOnce(path, title) {
    var key = 'track_' + path;
    var last = 0;
    try { last = Number(localStorage.getItem(key)) || 0; } catch (e) {}
    if (Date.now() - last < COOLDOWN_MS) return;
    try { localStorage.setItem(key, String(Date.now())); } catch (e) {}
    hit(path, title);
  }

  // ยอดเข้าเว็บ
  hit(location.pathname || '/', document.title);

  // เรียกจาก app.js: นับเฉพาะตอนกดเข้าอ่าน (มี chapterId)
  // The Rift (echo): /story/echo = ยอดรวมอันเดียว ไม่แยกตอน
  // เรื่องอื่น: /story/<เรื่อง>/<ตอน> = ยอดรายตอน
  window.trackView = function (v) {
    try {
      if (!v || !v.storyId || v.chapterId == null) return;
      if (v.storyId === 'echo') {
        hitOnce('/story/echo', v.storyTitle);
        return;
      }
      hitOnce('/story/' + v.storyId + '/' + v.chapterId, v.storyTitle + ' - ' + v.chapterTitle);
    } catch (e) {}
  };
})();
