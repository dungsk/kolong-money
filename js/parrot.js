// The "should have" parrot: what if I had bought KOSPI back then. The sums are in core.js, the closes in the arcade's kospi.js.
import { whatIf, man } from './core.js';
/* global KOSPI, count */
const $ = id => document.getElementById(id), C = KOSPI.map(b => b[4]), D = KOSPI.map(b => b[0]);
const num = n => Math.round(n).toLocaleString('ko-KR');
const day = d => { const s = String(d); return `${s.slice(0, 4)}년 ${+s.slice(4, 6)}월 ${+s.slice(6)}일`; };
const MONTHS = D.flatMap((d, i) => !i || String(d).slice(0, 6) !== String(D[i - 1]).slice(0, 6) ? [i] : []).slice(0, -1);
const top = C.indexOf(Math.max(...C)), low = C.indexOf(Math.min(...C));
let at = MONTHS.find(i => D[i] > 20250100), amount = 100, every = false, r = null;

const sold = () => r.peakWon > r.paid * .001; // there was a day worth selling on

// ---------- what the parrot says ----------
const any = a => a[Math.random() * a.length | 0];
function lines() {
  const x = r.now / r.paid, gone = r.peakWon > r.now - r.paid + r.paid * .15;
  if (x >= 2) return ['살껄~ 살껄~ 살껄~', '그때 치킨 한 마리 덜 먹고 살껄~', '나는 알았는데 말을 안 했껄~'];
  if (x >= 1.15) return gone ? ['살껄~ 그리고 팔껄~', '살껄~ 살껄~'] : ['살껄~ 살껄~', '조금이라도 살껄~'];
  if (x >= 1) return ['살껄…? 아니 뭐 그냥 그렇껄', '은행에 넣을껄~'];
  return ['안 사길 잘했껄~', '샀으면 울었을껄~', '휴, 구경만 하길 잘했껄~'];
}
let ac = null, last = '';
function squawk() { // a parrot is a saw wave that cannot make up its mind
  try {
    ac = ac || new AudioContext(); ac.resume();
    for (const [t0, f] of [[0, 900], [.2, 1150]]) {
      const o = ac.createOscillator(), w = ac.createOscillator(), d = ac.createGain(), g = ac.createGain(), t = ac.currentTime + t0;
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .16);
      w.frequency.value = 68; d.gain.value = 240; w.connect(d); d.connect(o.frequency);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .17);
      o.connect(g); g.connect(ac.destination); o.start(t); w.start(t); o.stop(t + .18); w.stop(t + .18);
    }
  } catch (e) { /* no sound, still a parrot */ }
}
function talk(s) {
  $('say').textContent = last = s;
  const b = $('bird'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop');
}

// ---------- the line since that day ----------
function draw() {
  const c = $('line'), W = c.clientWidth, H = c.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!W) return;
  c.width = W * k; c.height = H * k; const g = c.getContext('2d'); g.scale(k, k);
  const n = r.value.length, max = Math.max(...r.value, ...r.put) * 1.04, x = i => 6 + i / Math.max(1, n - 1) * (W - 12), y = v => H - 8 - v / max * (H - 40), step = Math.max(1, Math.floor(n / W));
  const path = a => { g.beginPath(); for (let i = 0; i < n; i += step) g.lineTo(x(i), y(a[i])); g.lineTo(x(n - 1), y(a[n - 1])); };
  path(r.value); g.lineTo(x(n - 1), H); g.lineTo(x(0), H); g.fillStyle = '#d7263d1f'; g.fill();
  path(r.value); g.strokeStyle = '#d7263d'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
  path(r.put); g.strokeStyle = '#1c1b22'; g.lineWidth = 2; g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]);
  const dot = (i, color) => { g.beginPath(); g.arc(x(i), y(r.value[i]), 6, 0, 7); g.fillStyle = color; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); };
  dot(n - 1, '#d7263d');
  if (sold()) { dot(r.peak, '#1f4fd1'); g.font = "800 15px 'Pretendard Variable',Pretendard,sans-serif"; g.fillStyle = '#1f4fd1'; const t = '팔껄', px = x(r.peak); g.textAlign = px > W - 40 ? 'right' : px < 40 ? 'left' : 'center'; g.fillText(t, px, y(r.value[r.peak]) - 14); }
}
function show(chatty = true) {
  r = whatIf(C, D, at, amount, every);
  const won = r.now - r.paid, pct = won / r.paid * 100;
  $('when').textContent = day(D[at]) + (every ? '부터' : '에'); $('how').textContent = every ? '코스피를 매달 샀으면' : '코스피를 샀으면'; $('month').value = MONTHS.findLastIndex(i => i <= at); $('month').setAttribute('aria-valuetext', day(D[at]));
  $('now').textContent = man(r.now); $('now').style.fontSize = `min(84px, ${Math.min(14, 118 / man(r.now).length)}vw)`; $('now').classList.toggle('down', won < 0);
  $('gain').textContent = [`넣은 돈 ${man(r.paid)},`, `${won >= 0 ? '번' : '잃은'} 돈 ${man(Math.abs(won))} (${won >= 0 ? '+' : '-'}${num(Math.abs(pct))}%)`].map(t => t.replaceAll(' ', '\u00a0')).join(' ');
  $('sell').textContent = sold() ? r.peak === r.value.length - 1 ? '지금이 제일 많이 번 날이에요' : `${day(D[at + r.peak])}에 팔았으면 ${man(r.value[r.peak])}` : '산 뒤로 본전이었던 날이 하루도 없어요';
  for (const b of document.querySelectorAll('[data-won]')) b.setAttribute('aria-pressed', String(+b.dataset.won === amount));
  for (const b of document.querySelectorAll('[data-how]')) b.setAttribute('aria-pressed', String((b.dataset.how === 'every') === every));
  if (chatty) talk(any(lines()));
  draw();
}
Object.assign($('month'), { min: 0, max: MONTHS.length - 1, step: 1 });
$('month').addEventListener('input', e => { at = MONTHS[+e.target.value]; show(); });
$('picks').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.won) amount = +b.dataset.won; if (b.dataset.how) every = b.dataset.how === 'every';
  show();
});
$('days').addEventListener('click', e => {
  const k = e.target.closest('[data-day]')?.dataset.day; if (!k) return;
  at = k === 'low' ? low : k === 'top' ? top : k === 'first' ? 0 : Math.random() * (C.length - 30) | 0; show(); squawk();
});
$('bird').addEventListener('click', () => { const l = lines().filter(s => s !== last); talk(any(l)); squawk(); });
new ResizeObserver(draw).observe($('line'));

// ---------- a picture to send ----------
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function card() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1350;
  const t = (s, y, size, color, max = 980) => { g.font = `900 ${size}px 'Pretendard Variable',Pretendard,sans-serif`; const w = g.measureText(s).width; if (w > max) g.font = `900 ${size * max / w}px 'Pretendard Variable',Pretendard,sans-serif`; g.fillStyle = color; g.textAlign = 'center'; g.fillText(s, 540, y); };
  g.fillStyle = '#d7263d'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(540, 560, 400, 0, 7); g.fill();
  const [back, dog, front] = await Promise.all(['img/parrot-back.svg', 'sprites/main.webp', 'img/parrot-front.svg'].map(load)), X = 220, Y = 210;
  g.drawImage(back, X, Y, 640, 700); g.drawImage(dog, X + 95, Y + 110, 451, 512); g.drawImage(front, X, Y, 640, 700);
  t(last, 140, 92, '#fff'); t(`${day(D[at])}${every ? `부터 매달 ${man(amount)}` : `에 ${man(amount)}`}`, 1020, 52, '#fff'); t(`지금 ${man(r.now)}`, 1150, 120, '#ffd93b'); t('껄무새 계산기, dungsk.github.io/kolong-money', 1270, 34, '#ffffffcc');
  return new Promise(ok => c.toBlob(b => ok(new File([b], 'korong-parrot.png', { type: 'image/png' })), 'image/png'));
}
$('send').addEventListener('click', async () => {
  const b = $('send'), text = `${day(D[at])}${every ? `부터 코스피를 매달 ${man(amount)}씩 샀으면` : `에 코스피를 ${man(amount)} 샀으면`} 지금 ${man(r.now)}. ${last}`, url = location.origin + location.pathname, back = () => setTimeout(() => { b.textContent = '껄무새 보내기'; }, 1800);
  try {
    const file = await card(), data = { text, url };
    if (navigator.share) { if (navigator.canShare?.({ files: [file] })) data.files = [file]; await navigator.share(data); return; }
    await navigator.clipboard.writeText(`${text}\n${url}`); b.textContent = '글을 복사했어요'; back();
  } catch (e) { if (e.name !== 'AbortError') { b.textContent = '화면을 캡처해서 보내 주세요'; back(); } }
});
show();
