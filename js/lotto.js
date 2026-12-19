// Years of lottery in one long press. Every week is really drawn; only the jump to rank 1 is worked out at once.
import { LOTTO, lottoNet, lottoRank, lottoPick, lottoWait } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), any = a => a[Math.random() * a.length | 0], num = n => Math.round(n).toLocaleString('ko-KR');
const won = n => { n = Math.round(n / 1000) * 1000; const e = Math.floor(n / 1e8), m = Math.floor(n % 1e8 / 1e4), r = n % 1e4; return [e && `${num(e)}억`, m && `${num(m)}만`, r && !e && num(r)].filter(Boolean).join(' ') + (n ? '원' : '0원'); };
const PAY = LOTTO.PRIZE.map(lottoNet), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MOOD = [ // up to this many years, which Korong, what it says
  [0, 'main', ['이번 주는 느낌이 온다', '돼지 꿈 꿨어', '1등 되면 회사에 말 안 할 거야']],
  [3, 'curious', ['다음 주는 진짜야', '번호 하나 차이였어!', '자동이 나을까 수동이 나을까']],
  [10, 'sulky', ['이쯤이면 나올 때 됐잖아', '저 가게가 명당이라던데', '5등도 당첨은 당첨이야']],
  [30, 'mung', ['이 돈이면 차를 샀겠다', '꽝으로 이불 만들 수 있겠다']],
  [70, 'lying', ['칠순 잔치에도 로또를 샀다', '손주가 그만하래']],
  [Infinity, 'lying', ['이제 추첨 기계가 나보다 젊다', '유언장에 번호를 적어 두자']],
];
const FACE = Object.fromEntries(['main', 'curious', 'sulky', 'mung', 'lying', 'love', 'main-hearts', 'surprised'].map(n => { const i = new Image(); i.src = `sprites/${n}.webp`; return [n, i]; }));
let s, level = -1, line = '', held = 0, on = false, hush = 0;
// losing slips: they fall anywhere, and the heap reaches over Korong's head after a lifetime
const slips = Array.from({ length: 90 }, (_, i) => { const b = document.createElement('i'), q = i / 90, spread = 46 * (1 - q * .55); b.style.left = 50 + (Math.random() * 2 - 1) * spread - 9 + '%'; b.style.bottom = q * 46 + Math.random() * 5 - 3 + '%'; b.style.transform = `rotate(${Math.random() * 70 - 35}deg)`; b.textContent = '꽝'; return b; });
$('slips').append(...slips);
const ball = n => { const b = document.createElement('b'); b.textContent = n; b.className = 'n' + Math.floor((n - 1) / 10); return b; };
const years = () => s.weeks / 52;
function say(t, face) { line = t; $('say').textContent = t; if (face) $('rider').src = FACE[face].src; }
function fresh() { s = { weeks: 0, spent: 0, won: 0, n: [0, 0, 0, 0, 0, 0], last: [3, 11, 17, 26, 34, 45, 8], first: false }; level = -1; hush = 0; show(); }
// a week: the draw, then every slip I bought
function week() {
  const d = lottoPick(Math.random, 7), win = d.slice(0, 6).sort((a, b) => a - b), g = +$('lg').value; let top = 0;
  for (let i = 0; i < g; i++) { const r = lottoRank(lottoPick(Math.random), win, d[6]); s.n[r]++; s.won += r ? PAY[r] : 0; if (r && (!top || r < top)) top = r; }
  s.weeks++; s.spent += g * 1000; s.last = [...win, d[6]]; return top;
}
function react(top) {
  if (top === 1) { s.first = true; stop(); say('1등이다!!! 회사에는 말하지 마', 'main-hearts'); hush = 1e9; navigator.vibrate?.([60, 40, 60, 40, 120]); }
  else if (top === 2) { say(`2등! 하나만 더 맞았으면 1등인데`, 'surprised'); hush = 150; }
  else if (top === 3) { say(`3등이다! ${won(PAY[3])}`, 'love'); hush = 100; }
  else if (top === 4 && hush <= 0 && years() < 12) { say('4등! 5만 원으로 로또 사자', 'love'); hush = 45; }
}
function show(chatty) {
  const y = years(), lv = MOOD.findIndex(m => y <= m[0]), g = +$('lg').value, w = s.weeks, date = new Date(2026, 11, 20 + (w > 4e6 ? 0 : w * 7));
  $('cal').textContent = w > 52 * 900 ? `${num(y)}년 뒤` : `${date.getFullYear()}년 ${date.getMonth() + 1}월`;
  $('lgP').textContent = `${num(g * 1000)}원`; $('now').textContent = won(s.spent); $('now').style.fontSize = 'min(64px, 11vw)';
  $('gain').textContent = w ? `${y < 1 ? `${w}주` : `${num(Math.floor(y))}년`} 동안 ${won(s.won)} 돌려받았어요` : '아직 한 장도 안 샀어요';
  const left = s.won - s.spent; $('rest').textContent = !w ? `1년이면 ${won(g * 52000)}이에요` : left < 0 ? `안 샀으면 통장에 ${won(-left)}이 더 있었어요` : `${won(left)} 벌었어요. 여기서 그만!`; $('rest').className = w && left >= 0 ? 'up' : '';
  for (let i = 0; i < 6; i++) $('w' + i).textContent = num(s.n[i]);
  $('balls').replaceChildren(...s.last.slice(0, 6).map(ball), document.createTextNode('+'), ball(s.last[6]));
  const k = w ? Math.min(90, Math.round(4 + 24 * Math.log2(1 + y * g / 12))) : 0; slips.forEach((b, i) => { b.className = i < k ? 'on' : ''; });
  if (hush <= 0 && (chatty || lv !== level)) { level = lv; say(any(MOOD[lv][2].filter(x => x !== line)), MOOD[lv][1]); }
}
// hold: slow at first so that single weeks can be seen, then faster and faster
function frame() {
  if (!on) return; held++; hush--; const n = held < 40 ? (held % 4 ? 0 : 1) : Math.min(26, 1 + Math.floor((held - 40) / 22));
  let top = 0; for (let i = 0; i < n && !s.first; i++) { const r = week(); if (r && (!top || r < top)) top = r; } if (top) react(top); if (n) show(); if (held % 150 === 0) show(true); requestAnimationFrame(frame);
}
function start() { if (on) return; if (s.first) fresh(); on = true; held = 0; $('go').classList.add('on'); requestAnimationFrame(frame); }
function stop() { on = false; $('go').classList.remove('on'); }
function year() { if (s.first) fresh(); let top = 0; for (let i = 0; i < 52 && !s.first; i++) { const r = week(); if (r && (!top || r < top)) top = r; } hush = 0; if (top && top < 5) react(top); show(); }
const go = $('go'); let t0 = 0, w0 = 0;
go.addEventListener('pointerdown', e => { if (e.button) return; try { go.setPointerCapture(e.pointerId); } catch { /* old browsers */ } t0 = performance.now(); w0 = s.weeks; start(); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) go.addEventListener(k, () => { if (on) stop(); });
go.addEventListener('contextmenu', e => e.preventDefault());
// a short tap (or the keyboard) is one whole year
go.addEventListener('click', e => { if (e.detail === 0 || performance.now() - t0 < 260 && s.weeks - w0 < 8) year(); });
$('jump').addEventListener('click', () => {
  fresh(); const g = +$('lg').value, w = lottoWait(g, Math.random()), games = w * g, z = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
  const n = LOTTO.WAYS.map((c, r) => { const m = games * c / LOTTO.ALL; return r > 1 ? Math.max(0, Math.round(m + Math.sqrt(m) * z())) : r; }); n[0] = games - n.slice(1).reduce((a, b) => a + b, 0);
  const end = { weeks: w, spent: games * 1000, won: n.reduce((a, c, r) => a + (r ? c * PAY[r] : 0), 0), n, last: s.last, first: true };
  const done = () => { s = end; hush = 1e9; show(); const y = Math.floor(years()); say(y > 100 ? `${num(y)}년 만에 1등! 근데 나 몇 살이지` : `${y ? num(y) + '년' : w + '주'} 만에 1등!! 이건 진짜 운이다`, 'main-hearts'); $('jump').disabled = false; };
  if (calm) return done(); $('jump').disabled = true; hush = 1e9; say('눈 감았다 뜨면 1등이야', 'lying'); const a = performance.now();
  const run = now => { const q = Math.min(1, (now - a) / 1600); if (q === 1) return done(); const e = q ** 3; s = { ...end, weeks: Math.round(w * e), spent: end.spent * e, won: 0, n: n.map((c, r) => r === 1 ? 0 : Math.round(c * e)), last: [...lottoPick(Math.random, 6).sort((x, y2) => x - y2), 1 + Math.floor(Math.random() * 45)], first: false }; show(); requestAnimationFrame(run); }; requestAnimationFrame(run);
});
$('redo').addEventListener('click', () => { stop(); fresh(); });
$('lg').addEventListener('input', () => show());
$('stage').addEventListener('click', () => { if (hush < 1e8) { hush = 0; show(true); } const b = $('stage'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
sender($('send'), 'korong-lotto.png', {
  text: () => s.weeks ? `로또 ${years() < 1 ? s.weeks + '주' : num(Math.floor(years())) + '년'}에 ${won(s.spent)} 쓰고 ${won(s.won)} 돌려받았어${s.first ? '. 1등 나왔는데 이게 맞아?' : '. 1등은 아직이야'}` : '매주 로또를 사면 1등까지 몇 년 걸릴까?',
  paint: async (g, write) => {
    const dog = await picture($('rider').src); g.fillStyle = '#0a7a52'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(540, 540, 360, 0, 7); g.fill();
    const w = 400, h = w * dog.naturalHeight / dog.naturalWidth; g.drawImage(dog, 540 - w / 2, 720 - h, w, h);
    const k = slips.filter(b => b.className === 'on').length; for (let i = 0; i < k; i++) { const b = slips[i]; g.save(); g.translate(540 + (parseFloat(b.style.left) - 41) * 8.4, 830 - parseFloat(b.style.bottom) * 6); g.rotate(parseFloat(b.style.transform.slice(7)) * Math.PI / 180); g.fillStyle = '#fff'; g.strokeStyle = '#1c1b22'; g.lineWidth = 5; g.beginPath(); g.roundRect(-62, -36, 124, 72, 8); g.fill(); g.stroke(); g.fillStyle = '#d7263d'; g.font = "900 40px 'Pretendard Variable',Pretendard,sans-serif"; g.fillText('꽝', 0, 15); g.restore(); }
    write(line, 130, 70, '#fff'); write(s.weeks ? `로또 ${years() < 1 ? s.weeks + '주' : num(Math.floor(years())) + '년'}, 쓴 돈` : '로또에 쓴 돈', 975, 50, '#fff'); write(won(s.spent), 1085, 108, '#ffd93b'); write(`돌려받은 돈 ${won(s.won)}`, 1170, 52, '#fff'); write(`1등 ${num(s.n[1])}번, 꽝 ${num(s.n[0])}장`, 1235, 44, '#fff'); write('로또 계산기, dungsk.github.io/kolong-money', 1305, 34, '#ffffffd0');
  },
});
fresh();
