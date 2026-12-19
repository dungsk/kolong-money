// A bathtub of salary with holes in it. Plug one and the water (and Korong) goes up. The sums are in core.js.
import { grow, leaks, man } from './core.js';
import { sender } from './share.js';
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const num = n => Math.round(n).toLocaleString('ko-KR'), any = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const INK = '#14342a', FONT = "'Pretendard Variable',Pretendard,sans-serif";
// price in won, times a month. only examples: every one can be changed
const LIST = [
  { n: '커피', won: 4500, n0: 20, step: 500, cry: '커피만은…' }, { n: '배달비', won: 3500, n0: 8, step: 500, cry: '그냥 걸어가서 받아 올게' }, { n: '야식', won: 20000, n0: 4, step: 1000, cry: '치킨아 잘 가' },
  { n: '택시', won: 12000, n0: 4, step: 1000, cry: '10분만 일찍 나가면 돼' }, { n: '편의점', won: 5000, n0: 12, step: 500, cry: '물만 사려고 했는데' }, { n: '안 보는 구독', won: 13000, n0: 2, step: 1000, cry: '이걸 아직도 내고 있었어?' },
].map(l => ({ ...l, times: l.n0, shut: false, pop: 0 }));
const sums = () => leaks(LIST.map(l => ({ won: l.won, n: l.times, shut: l.shut })));
const won = n => { const v = Math.round(n * 10000), m = Math.floor(v / 10000), r = v % 10000; return [m && m.toLocaleString('ko-KR') + '만', r && r.toLocaleString('ko-KR')].filter(Boolean).join(' ') + (v ? '' : '0') + '원'; };

// ---------- the list under the tub: everything the picture can do ----------
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
function stepper(label, text, change) {
  const out = el('span'), b = (s, d, say) => { const x = el('button', { type: 'button', textContent: s }); x.setAttribute('aria-label', `${label} ${say}`); x.addEventListener('click', () => { change(d); show(); }); return x; };
  return { node: el('div', { className: 'step' }, b('-', -1, '줄이기'), out, b('+', 1, '늘리기')), draw: () => { out.textContent = text(); } };
}
const rows = LIST.map(l => {
  const sub = el('small'), plug = el('button', { type: 'button', className: 'plug' }); plug.addEventListener('click', () => toggle(l));
  const a = stepper(l.n + ' 값', () => num(l.won) + '원', d => { l.won = clamp(l.won + d * l.step, l.step, 200000); }), b = stepper(l.n + ' 횟수', () => `한 달 ${l.times}번`, d => { l.times = clamp(l.times + d, 0, 60); });
  $('list').append(el('li', {}, el('div', {}, el('b', { textContent: l.n }), sub), plug, el('div', { className: 'set' }, a.node, b.node)));
  return () => { a.draw(); b.draw(); sub.textContent = `1년이면 ${won(l.won * l.times * 12 / 10000)}`; plug.textContent = l.shut ? '다시 열기' : '막기'; plug.setAttribute('aria-pressed', String(l.shut)); plug.setAttribute('aria-label', `${l.n} ${plug.textContent}`); };
});
let line = '', all = false;
function say(s) { line = s; $('say').textContent = s; }
function toggle(l) {
  l.shut = !l.shut; l.pop = 1; navigator.vibrate?.(20); show(); const left = LIST.filter(x => !x.shut && x.times);
  say(!l.shut ? any([`${l.n}, 어서 와`, '역시 그건 못 막지', '다시 샌다, 줄줄']) : !left.length ? '돈은 차는데 사는 낙이 없다' : left.length === 1 ? `${left[0].n} 하나는 두자` : l.cry);
}
function show() {
  const s = sums(), y = +$('ky').value, r = +$('kr').value, g = grow(s.kept, r, y)[y]; for (const d of rows) d(); all = s.all > 0 && s.open < 1e-9;
  $('now').textContent = won(s.open); $('now').style.fontSize = 'min(64px, 13vw)'; $('nowT').textContent = '매달 새는 돈';
  $('rest').textContent = s.kept ? `막은 돈은 한 달 ${won(s.kept)}, 1년이면 ${won(s.kept * 12)}` : '구멍을 톡 누르면 반창고를 붙여요';
  $('kyP').textContent = y + '년'; $('krP').textContent = r + '%'; $('sumV').textContent = man(g.total); $('sumN').textContent = s.kept ? `넣은 돈 ${man(g.paid)}, 이자 ${man(g.total - g.paid)}` : '아직 막은 구멍이 없어요';
}
for (const i of ['ky', 'kr']) $(i).addEventListener('input', show);

// ---------- the tub, 720 x 760 ----------
const cv = $('tub'), cx = cv.getContext('2d'), W = 720, H = 760, L = 196, R = 524, TOP = 250, FLOOR = 640;
const HOLE = LIST.map((_, i) => ({ side: i % 2 ? 1 : -1, y: 350 + Math.floor(i / 2) * 104 })), wall = (side, y) => side < 0 ? L + (y - TOP) * .07 : R - (y - TOP) * .07;
const dog = Object.fromEntries(['tired', 'sulky', 'curious', 'love', 'surprised'].map(n => { const i = new Image(); i.src = `sprites/${n}.webp`; return [n, i]; }));
let level = .12, z = 0, drops = [], last = 0, seen = false;
const target = () => { const s = sums(); return .14 + .66 * (s.all ? s.kept / s.all : 1); };
const path = g => { g.beginPath(); g.moveTo(L, TOP); g.lineTo(wall(-1, FLOOR - 40), FLOOR - 40); g.quadraticCurveTo(wall(-1, FLOOR), FLOOR, wall(-1, FLOOR) + 44, FLOOR); g.lineTo(wall(1, FLOOR) - 44, FLOOR); g.quadraticCurveTo(wall(1, FLOOR), FLOOR, wall(1, FLOOR - 40), FLOOR - 40); g.lineTo(R, TOP); };
const label = (g, s, x, y, size, color) => { g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };
function coin(g, x, y, r, a) { const w = Math.abs(Math.cos(a)) * .75 + .25; g.beginPath(); g.ellipse(x, y, r * w, r, 0, 0, 7); g.fillStyle = '#ffd93b'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
function paint(g) {
  g.lineJoin = g.lineCap = 'round';
  // the floor and a puddle for everything that got out
  const out = 1 - clamp((target() - .14) / .66, 0, 1); g.fillStyle = '#0003'; g.beginPath(); g.ellipse(360, 722, 330, 30, 0, 0, 7); g.fill(); if (out > .02) { g.fillStyle = '#ffd93b'; g.beginPath(); g.ellipse(360, 716, 180 + 150 * out, 10 + 16 * out, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  // the tap: payday comes in, always the same
  g.lineWidth = 6; g.strokeStyle = INK; g.fillStyle = '#e9eef2'; g.beginPath(); g.roundRect(388, 92, 108, 36, 12); g.fill(); g.stroke(); g.beginPath(); g.roundRect(370, 92, 40, 62, 12); g.fill(); g.stroke(); g.beginPath(); g.roundRect(438, 60, 22, 34, 6); g.fill(); g.stroke(); g.fillStyle = '#ff6b5d'; g.beginPath(); g.roundRect(414, 42, 70, 24, 12); g.fill(); g.stroke(); label(g, '월급', 449, 111, 23, INK);
  const water = FLOOR - 14 - level * (FLOOR - TOP - 30), y0 = 156; g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(390, y0); g.lineTo(390, water); g.stroke(); g.strokeStyle = '#ffd93b'; g.lineWidth = 19; g.stroke();
  path(g); g.closePath(); g.fillStyle = '#ffffff38'; g.fill(); g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(L - 22, TOP); g.lineTo(R + 22, TOP); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 22; g.stroke();
  // Korong sits in it, in front of the stream, behind the near surface
  const share = clamp((level - .14) / .66, 0, 1), who = all ? 'sulky' : share < .08 ? 'tired' : share < .45 ? 'surprised' : share < .75 ? 'curious' : 'love', img = dog[who], w = 214;
  if (img.naturalWidth) { const h = w * img.naturalHeight / img.naturalWidth, cut = /sulky|tired/.test(who) ? .91 : 1, bob = calm ? 0 : Math.sin(z * 2.2) * 5; g.save(); path(g); g.lineTo(R, -200); g.lineTo(L, -200); g.closePath(); g.clip(); g.translate(330, Math.min(water + 38, FLOOR - 22) + bob); g.rotate(calm ? 0 : Math.sin(z * 1.5) * .035); g.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * cut, -w / 2, -h * .97, w, h * cut); g.restore(); }
  g.save(); path(g); g.closePath(); g.clip(); g.beginPath(); g.moveTo(L - 10, H); for (let x = L - 10; x <= R + 10; x += 12) g.lineTo(x, water + (calm ? 0 : Math.sin(x * .035 + z * 3) * 5)); g.lineTo(R + 10, H); g.closePath(); g.fillStyle = '#ffd93bf2'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore();
  for (const [x, y, r] of [[268, .25, 15], [430, .4, 17], [330, .62, 13], [470, .75, 14], [250, .8, 16], [390, .88, 12]]) { const Y = water + 34 + y * (FLOOR - water - 50); if (Y < FLOOR - 18 && FLOOR - water > 90) coin(g, x, Y, r, .4 + x); }
  g.lineWidth = 13; g.strokeStyle = INK; path(g); g.stroke();
  for (const x of [262, 458]) { g.fillStyle = '#fff'; g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.roundRect(x - 19, FLOOR + 5, 38, 48, [4, 4, 18, 18]); g.fill(); g.stroke(); }
  LIST.forEach((l, i) => {
    const { side, y } = HOLE[i], x = wall(side, y), fat = l.times ? clamp(6 + Math.sqrt(l.won * l.times / 10000) * 2.6, 7, 38) : 0, p = 1 + l.pop * .5;
    if (!l.shut && fat) { const x1 = x + side * 92, y1 = 712, d = () => { g.beginPath(); g.moveTo(x + side * 4, y); g.quadraticCurveTo(x1 - side * 4, y + 6, x1, y1); }; g.lineCap = 'butt'; d(); g.strokeStyle = INK; g.lineWidth = fat + 8; g.stroke(); g.strokeStyle = '#ffd93b'; g.lineWidth = fat; g.stroke(); if (!calm) { d(); g.setLineDash([16, 30]); g.lineDashOffset = -z * 190; g.strokeStyle = '#fff3a8'; g.lineWidth = Math.max(2, fat * .3); g.stroke(); g.setLineDash([]); } g.lineCap = 'round'; }
    g.save(); g.translate(x, y); g.scale(p, p);
    if (l.shut) { g.rotate(side * .5); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#ffb48a'; g.beginPath(); g.roundRect(-44, -17, 88, 34, 17); g.fill(); g.stroke(); g.fillStyle = '#ffe0c9'; g.fillRect(-15, -14, 30, 28); g.fillStyle = INK; for (const a of [-7, 7]) for (const b of [-6, 6]) { g.beginPath(); g.arc(a, b, 2.2, 0, 7); g.fill(); } }
    else { g.beginPath(); g.ellipse(0, 0, 12, 18, 0, 0, 7); g.fillStyle = INK; g.fill(); }
    g.restore();
    g.font = `800 27px ${FONT}`; const tw = g.measureText(l.n).width + 30, X = side < 0 ? Math.max(8, x - 26 - tw) : Math.min(W - 8 - tw, x + 26), Y = y - 62; g.fillStyle = l.shut ? '#ffffff' : '#ffe6ea'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.roundRect(X, Y, tw, 44, 12); g.fill(); g.stroke(); label(g, l.n, X + tw / 2, Y + 23, 27, l.shut ? '#1f7a58' : '#c22a3d');
  });
  for (const d of drops) coin(g, d.x, d.y, 13, d.a);
}
function frame(now) {
  requestAnimationFrame(frame); if (!seen || document.hidden) { last = now; return; }
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; z += dt; level += (target() - level) * Math.min(1, dt * 4);
  for (const l of LIST) l.pop = Math.max(0, l.pop - dt * 5);
  if (!calm) { LIST.forEach((l, i) => { if (!l.shut && l.times && Math.random() < dt * 1.6) { const h = HOLE[i]; drops.push({ x: wall(h.side, h.y), y: h.y, vx: h.side * (110 + Math.random() * 60), vy: -90, a: Math.random() * 6 }); } }); for (const d of drops) { d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += dt * 9; } drops = drops.filter(d => d.y < 716); }
  cx.clearRect(0, 0, W, H); paint(cx);
}
// a tap anywhere on a hole, its stream or its name
cv.addEventListener('click', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, side = x < W / 2 ? -1 : 1;
  const i = HOLE.map((h, k) => ({ k, d: h.side === side && Math.abs(x - W / 2) > 100 ? Math.abs(y - h.y + 20) : 1e9 })).sort((a, b) => a.d - b.d)[0]; if (i.d < 66) toggle(LIST[i.k]); else say(any(['간지러워', '물 차갑다…', '구멍을 막아 줘']));
});
new IntersectionObserver(a => { seen = a[0].isIntersecting; }).observe(cv);
sender($('send'), 'korong-leak.png', {
  text: () => { const s = sums(); return s.kept ? `구멍 ${LIST.filter(l => l.shut).length}개 막았더니 1년에 ${won(s.kept * 12)}. ${line}` : `내 월급은 1년에 ${won(s.all * 12)}씩 샌다. 줄줄`; },
  paint: async (g, write) => {
    const s = sums(); g.fillStyle = '#157a58'; g.fillRect(0, 0, 1080, 1350); g.save(); g.translate(150, 130); g.scale(1.083, 1.083); paint(g); g.restore(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    write(line || '줄줄 샌다', 120, 78, '#fff'); write(s.kept ? `막은 돈 1년에 ${won(s.kept * 12)}` : `1년에 ${won(s.all * 12)}`, 1090, 84, '#ffd93b'); write(`아직 새는 돈 한 달 ${won(s.open)}`, 1180, 52, '#fff'); write('줄줄 계산기, dungsk.github.io/kolong-money', 1285, 34, '#ffffffcc');
  },
});
show(); say('월급이 줄줄 샌다!'); requestAnimationFrame(frame);
