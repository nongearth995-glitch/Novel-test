// พื้นหลังกระจกแตก: สร้างรอยแตกด้วย SVG แล้วให้รอยร้าวค่อย ๆ ลามออกมาจากจุดกระแทกตอนโหลดหน้า
// รูปทรงสุ่มด้วย seed คงที่ จึงได้หน้าตาเดิมทุกครั้ง (อยากได้ลายใหม่ให้เปลี่ยน seed)
// วาดไว้หลังเนื้อหาทั้งหมด จึงเห็นเฉพาะส่วนพื้นหลัง (สไตล์อยู่ใน mono.css หัวข้อ 4)
(() => {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const C = { x: 640, y: 380 };                           // จุดกระแทก บนผืนผ้าใบ 1000x1000
  const RINGS = [60, 140, 240, 370, 530, 730, 980];       // รัศมีของรอยร้าววงรอบ ๆ
  const RAY_COUNT = 15;                                   // จำนวนรอยร้าวที่แผ่ออกจากจุดกระแทก

  let seed = 20261212;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const between = (a, b) => a + rnd() * (b - a);
  const fmt = n => n.toFixed(1);
  const at = (angle, r, from = C) => [from.x + Math.cos(angle) * r, from.y + Math.sin(angle) * r];
  const line = pts => 'M' + pts.map(p => `${fmt(p[0])} ${fmt(p[1])}`).join(' L');

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'cracks');
  svg.setAttribute('viewBox', '0 0 1000 1000');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const facets = document.createElementNS(NS, 'g');       // ช่องกระจกที่เงาต่างกัน อยู่ใต้เส้นรอยร้าว
  svg.append(facets);

  // delay = เวลาที่เริ่มร้าว (วินาที) ส่งให้ CSS ผ่านตัวแปร --d (ตั้งผ่าน CSSOM ซึ่ง CSP อนุญาต)
  const add = (tag, attrs, delay, parent = svg) => {
    const el = document.createElementNS(NS, tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    el.style.setProperty('--d', `${delay.toFixed(2)}s`);
    parent.append(el);
    return el;
  };

  // รอยร้าวหลักที่แผ่ออกจากจุดกระแทก (บางเส้นหยุดกลางทาง)
  const rays = [];
  for (let i = 0; i < RAY_COUNT; i++) {
    const a = (i / RAY_COUNT) * Math.PI * 2 + between(-0.17, 0.17);
    const n = i % 3 === 0 ? RINGS.length : Math.floor(between(4, RINGS.length + 1));
    const pts = RINGS.slice(0, n).map(r => at(a + between(-0.035, 0.035), r * between(0.94, 1.06)));
    rays.push({ a, pts });
    add('path', { d: line([[C.x, C.y], ...pts]), pathLength: 1 }, i * 0.025);
  }

  // รอยร้าวเป็นวงเชื่อมระหว่างเส้นหลัก + ช่องกระจกที่สุ่มให้เงาต่างกัน
  for (let k = 0; k < RINGS.length; k++) {
    for (let i = 0; i < RAY_COUNT; i++) {
      const A = rays[i];
      const B = rays[(i + 1) % RAY_COUNT];
      const p = A.pts[k];
      const q = B.pts[k];
      if (!p || !q) continue;

      const delay = 0.35 + k * 0.13 + rnd() * 0.08;
      if (rnd() < 0.82) {
        const mid = [(p[0] + q[0]) / 2 + between(-9, 9), (p[1] + q[1]) / 2 + between(-9, 9)];
        add('path', { d: line([p, mid, q]), pathLength: 1 }, delay);
      }
      if (k > 0 && rnd() < 0.2) {
        const p0 = A.pts[k - 1];
        const q0 = B.pts[k - 1];
        if (p0 && q0) {
          const points = [p0, p, q, q0].map(v => `${fmt(v[0])},${fmt(v[1])}`).join(' ');
          add('polygon', { points }, delay + 0.2, facets);
        }
      }
    }
  }

  // รอยแตกแขนงสั้น ๆ แยกออกจากเส้นหลัก
  rays.forEach(ray => {
    const count = Math.floor(between(0, 3));
    for (let b = 0; b < count; b++) {
      const k = Math.floor(between(1, ray.pts.length));
      const start = { x: ray.pts[k][0], y: ray.pts[k][1] };
      const a1 = ray.a + (rnd() < 0.5 ? -1 : 1) * between(0.35, 0.9);
      const p1 = at(a1, between(40, 90), start);
      const p2 = at(a1 + between(-0.3, 0.3), between(40, 100), { x: p1[0], y: p1[1] });
      add('path', { d: line([[start.x, start.y], p1, p2]), pathLength: 1 }, 0.5 + k * 0.13);
    }
  });

  add('circle', { cx: C.x, cy: C.y, r: 5, class: 'hit' }, 0);   // จุดกระแทก

  document.body.prepend(svg);
})();
