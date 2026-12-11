// โหมด crystal: คริสตัล 4 ก้อนของ echo
//   ก้อนที่ 1 = ตอนที่ 1 (เปิดอ่านทันที)
//   ก้อนที่ 2 = ตอนที่ 2 และ 3 (ป็อปอัปเลือกตอน)
//   ก้อนที่ 3 = ตอนที่ 4 (เปิดอ่านทันที)
//   ก้อนที่ 4 = ตอนที่ 5 ถึงตอนสุดท้าย (ป็อปอัปเลือกตอน)
// ปุ่มเปิดตรงใช้ data-read/data-index ของ app.js ส่วนปุ่มกลุ่มใช้ data-crystal="group" data-first="เลขตอนแรก" [data-last="เลขตอนสุดท้าย"]
// ถ้าไม่ใส่ data-last จะนับถึงตอนสุดท้ายของเรื่อง (เพิ่มตอนใหม่ใน echo.js แล้วจะมาอยู่ในนี้เอง)
// ปุ่ม "ตอนต่อไป" ในหน้าอ่าน: ถ้าตอนถัดไปเป็นตอนแรกของคริสตัลก้อนไหน ปุ่มจะเป็นรูปคริสตัลก้อนนั้น
//   (ตอนที่สองของก้อนเดียวกันยังเป็นคำว่า "ตอนต่อไป" เหมือนเดิม) ดูส่วน "ปุ่มตอนต่อไป" ด้านล่าง
// ทำงานเฉพาะเมื่อ <html> มีคลาส crystal-mode
(() => {
  'use strict';

  const root = document.documentElement;
  if (!root.classList.contains('crystal-mode')) return;

  /* ===== ตั้งเวลากระพริบของคริสตัลก้อนที่ 3 =====
     คริสตัลก้อนที่ 3 จะกระพริบเป็นขาวดำ + ดับแสงเรืองแสง แล้วค่อย ๆ กลับมาเรืองแสงเหมือนเดิม
     ผูกกับเวลาของวิดีโอโดยตรง วิดีโอวนซ้ำเมื่อไหร่ เอฟเฟกต์ก็วนซ้ำตามเมื่อนั้น
     FLASH_START  = วินาทีของวิดีโอที่เข็มนาฬิกาเริ่มหมุนแปลก ๆ (ประมาณ 9 กว่าวินาที)
     FLASH_LENGTH = ความยาวช่วงที่เข็มหมุนแปลก ๆ (วินาที) */
  const FLASH_START = 9.2;
  const FLASH_LENGTH = 2.4;

  const video = document.querySelector('.cracks-video');
  const frame = document.querySelector('.crystal-frame');
  const picker = document.getElementById('crystalPicker');
  const dialogs = [...document.querySelectorAll('dialog')];
  const novel = typeof EchoNovel !== 'undefined' ? EchoNovel : null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anyDialogOpen = () => dialogs.some(d => d.open);

  if (video && frame) {
    // ปรับเฟรมให้ตรงสัดส่วนของวิดีโอจริง คริสตัล (เป็น %) จะอยู่ที่เดิมทุกขนาดหน้าจอ
    const fit = () => {
      if (video.videoWidth && video.videoHeight) {
        frame.style.setProperty('--vr', (video.videoWidth / video.videoHeight).toFixed(4));
      }
    };
    video.addEventListener('loadedmetadata', fit);
    fit();

    if (!reduceMotion) {
      // ถ้าเบราว์เซอร์บล็อกการเล่นอัตโนมัติ แตะครั้งแรกที่ไหนก็ได้เพื่อให้เล่น
      document.addEventListener('pointerdown', () => {
        if (video.paused && !anyDialogOpen()) video.play()?.catch?.(() => {});
      }, true);

      // เปิดหน้าต่างใด ๆ (เลือกตอน / หน้าอ่าน) แล้วพักวิดีโอ ปิดแล้วเล่นต่อ (เศษแก้วลอยก็หยุดด้วย)
      // วิดีโอที่ถูกบังอยู่ไม่ต้องถอดรหัสภาพ ทำให้หน้าต่างเปิดลื่นขึ้น
      const syncPlayback = () => {
        const open = anyDialogOpen();
        root.classList.toggle('dialog-open', open);
        if (open) video.pause();
        else video.play()?.catch?.(() => {});
      };
      const watcher = new MutationObserver(syncPlayback);
      dialogs.forEach(d => watcher.observe(d, { attributes: true, attributeFilter: ['open'] }));
    }
  }

  // ถ้าอัพภาพคริสตัลจริงไว้ที่ images/crystal-1.png ... crystal-4.png ใช้ภาพนั้นแทนคริสตัลที่วาดด้วย CSS
  const crystals = [...document.querySelectorAll('.crystal-frame > .crystal')];
  crystals.forEach((el, i) => {
    const url = `images/crystal-${i + 1}.png`;
    const img = new Image();
    img.onload = () => {
      el.style.setProperty('--gem-img', `url("${url}")`);
      el.classList.add('has-img');
    };
    img.src = url;
  });

  /* ===== ชื่อเรื่อง + ข้อความนำ + เศษแก้ว/ฝุ่นลอย (สไตล์อยู่ใน crystals.css) =====
     สร้างด้วย JS และใส่ต่อท้ายเฟรม จึงอยู่เหนือวิดีโอ แต่อยู่ใต้คริสตัล */
  if (frame) {
    const make = (tag, cls) => { const el = document.createElement(tag); el.className = cls; return el; };

    const box = make('div', 'crystal-title');
    const name = make('span', 'ct-name');
    name.textContent = novel?.title || 'The Rift';
    const sub = make('span', 'ct-sub');
    sub.textContent = 'แตะคริสตัลเพื่อเริ่มอ่าน';
    box.append(name, sub);
    frame.append(box);

    if (!reduceMotion) {
      const rnd = (a, b) => a + Math.random() * (b - a);
      for (let i = 0; i < 30; i++) {
        const shard = i % 4 === 0;
        const d = make('i', shard ? 'dust shard' : 'dust');
        d.style.setProperty('--x', `${rnd(14, 82).toFixed(1)}%`);
        d.style.setProperty('--y', `${rnd(14, 88).toFixed(1)}%`);
        d.style.setProperty('--s', `${(shard ? rnd(0.7, 1.4) : rnd(0.25, 0.55)).toFixed(2)}cqw`);
        d.style.setProperty('--r', `${Math.round(rnd(0, 360))}deg`);
        d.style.setProperty('--dx', `${rnd(-4, 4).toFixed(1)}cqw`);
        d.style.setProperty('--d', `${rnd(9, 20).toFixed(1)}s`);
        d.style.setProperty('--dl', `-${rnd(0, 20).toFixed(1)}s`);
        frame.append(d);
      }
    }
  }

  /* ===== คริสตัลก้อนที่ 3: กระพริบขาวดำตามจังหวะเข็มนาฬิกา ===== */
  const flashEl = crystals[2];
  if (video && flashEl && !reduceMotion) {
    // ช่วง (สัดส่วน 0-1 ของ FLASH_LENGTH) ที่ดับแสงเป็นขาวดำ แล้วหลังจุดสุดท้ายค่อย ๆ กลับมาเรืองแสง
    const OFF = [[0.08, 0.14], [0.20, 0.25], [0.31, 0.35], [0.42, 0.62]];
    const RETURN_FROM = 0.62;

    const stateAt = p => {
      if (p >= RETURN_FROM) {
        const k = ((p - RETURN_FROM) / (1 - RETURN_FROM)) ** 2;   // ค่อย ๆ กลับมาสี + เรืองแสง
        return { bw: 1 - k, glow: k };
      }
      return OFF.some(([a, b]) => p >= a && p < b) ? { bw: 1, glow: 0 } : { bw: 0, glow: 1 };
    };

    let last = '';
    const apply = time => {
      const p = (time - FLASH_START) / FLASH_LENGTH;
      let css = '';
      if (p >= 0 && p < 1) {
        const { bw, glow } = stateAt(p);
        css = `grayscale(${bw.toFixed(2)}) brightness(${(0.65 + 0.35 * glow).toFixed(2)}) ` +
              `drop-shadow(0 0 1px rgba(220, 250, 255, ${(0.95 * glow).toFixed(2)})) ` +
              `drop-shadow(0 0 14px rgba(120, 210, 235, ${(0.38 * glow).toFixed(2)}))`;
      }
      if (css === last) return;
      last = css;
      flashEl.classList.toggle('flashing', !!css);
      if (css) flashEl.style.setProperty('filter', css);
      else flashEl.style.removeProperty('filter');           // กลับไปใช้สไตล์ปกติ (รวมถึงตอน hover)
    };

    if (typeof video.requestVideoFrameCallback === 'function') {
      const tick = (_now, meta) => { apply(meta.mediaTime); video.requestVideoFrameCallback(tick); };
      video.requestVideoFrameCallback(tick);
    } else {
      const tick = () => { apply(video.currentTime); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  }

  /* ===== ปุ่มตอนต่อไป (หน้าอ่าน) =====
     ถ้าตอนถัดไปเป็น "ตอนแรกของคริสตัลก้อนใดก้อนหนึ่ง" ปุ่มจะเป็นรูปคริสตัลก้อนนั้นแทนคำว่า ตอนต่อไป
       เช่น อ่านตอน 1 -> ปุ่มเป็นคริสตัลก้อน 2 (ตอน 2-3), อ่านตอน 3 -> คริสตัลก้อน 3 (ตอน 4), อ่านตอน 4 -> คริสตัลก้อน 4 (ตอน 5 ขึ้นไป)
     ถ้าตอนถัดไปเป็นตอนที่สองของก้อนเดียวกัน (เช่น อ่านตอน 2 -> ตอน 3, อ่านตอน 5 -> ตอน 6) ปุ่มกลับเป็นคำว่า ตอนต่อไป เหมือนเดิม
     ช่วงตอนของแต่ละก้อนอ่านจาก data-* ของคริสตัลใน index.html เอง จึงตามไปเองถ้าแก้ช่วงตอนหรือเพิ่มตอนใหม่
     app.js สร้างรายการใน #chapterSelect ใหม่ทุกครั้งที่เปลี่ยนตอน จึงใช้เป็นตัวบอกว่าเปลี่ยนตอนแล้ว (ไม่ต้องแก้ app.js) */
  const nextBtn = document.getElementById('nextBtn');
  const chapterSelect = document.getElementById('chapterSelect');
  const readerNovel = document.getElementById('rNovel');
  if (nextBtn && chapterSelect && readerNovel && novel && crystals.length) {
    const originalNext = nextBtn.innerHTML;     // เก็บหน้าตาเดิมของปุ่มไว้คืนค่า

    const firstChapterOf = el => {
      if (el.dataset.crystal === 'group') return Math.max(1, Number(el.dataset.first) || 1) - 1;
      return Number(el.dataset.index);
    };

    const showTextNext = () => {
      nextBtn.classList.remove('crystal-next');
      nextBtn.innerHTML = originalNext;
      nextBtn.removeAttribute('aria-label');
      nextBtn.removeAttribute('title');
    };

    const showCrystalNext = (el, chapter) => {
      const gem = document.createElement('span');
      gem.className = 'nc-gem';
      gem.setAttribute('aria-hidden', 'true');
      const shape = getComputedStyle(el).getPropertyValue('--shape').trim();
      if (shape) gem.style.setProperty('--shape', shape);
      const gemImg = el.style.getPropertyValue('--gem-img');
      if (el.classList.contains('has-img') && gemImg) {
        gem.style.setProperty('--gem-img', gemImg);
        gem.classList.add('has-img');
      }
      nextBtn.replaceChildren(gem);
      nextBtn.classList.add('crystal-next');
      nextBtn.setAttribute('aria-label', `ตอนต่อไป: ${chapter.title}`);
      nextBtn.title = chapter.title;
    };

    const updateNext = () => {
      const next = Number(chapterSelect.value) + 1;
      const chapter = novel.chapters[next];
      const target = readerNovel.textContent === novel.title && chapter
        ? crystals.find(el => firstChapterOf(el) === next)
        : null;
      if (target) showCrystalNext(target, chapter);
      else showTextNext();
    };

    new MutationObserver(updateNext).observe(chapterSelect, { childList: true });
  }

  // ป็อปอัปเลือกตอนของคริสตัลแบบกลุ่ม (ก้อนที่ 2 และ 4)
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
