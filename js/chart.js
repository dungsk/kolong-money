// Korong the fortune teller: pick a chart signal, see every day it appeared and what came after. Counting is in core.js, closes in the arcade's kospi.js.
import { signDays, signOdds, luck } from './core.js';
import { sender, picture } from './share.js';
/* global KOSPI */
const $ = id => document.getElementById(id), C = KOSPI.map(b => b[4]), D = KOSPI.map(b => b[0]), any = a => a[Math.random() * a.length | 0];
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const SIGNS = [
  ['gold', '골든크로스', '5일 평균선이 20일 평균선을 뚫고 올라간 날'], ['gold60', '큰 골든크로스', '20일 평균선이 60일 평균선을 뚫고 올라간 날'], ['dead', '데드크로스', '5일 평균선이 20일 평균선 밑으로 떨어진 날'],
  ['cold', 'RSI 30 밑', '너무 많이 떨어졌다고들 하는 자리에 처음 들어간 날'], ['hot', 'RSI 70 위', '너무 많이 올랐다고들 하는 자리에 처음 들어간 날'], ['red5', '닷새 내리 하락', '닷새 연속 떨어진 날. 떨어지는 칼날'],
  ['high', '반년 신고가', '앞선 120일보다 높은 값으로 처음 끝난 날'], ['crash', '3% 폭락', '하루에 3% 넘게 떨어진 날'], ['friday', '금요일', '차트랑 아무 상관 없는 금요일'],
];
const SAY = {
  up: ['보인다... 조금 보인다', '오른다에 뼈다귀 하나', '구슬이 반짝했어. 김 서린 건가'], same: ['안 보인다. 그냥 찍자', '구슬이 묵비권을 쓴다', '이건 나도 모르겠는데?'], down: ['불길하다... 근데 반반이야', '구슬이 고개를 저었어'],
  friday: ['금요일은 원래 기분이 좋아', '불금이라서 샀어?'],
};
let id = 'gold', h = 20, line = '', o = null, base = null, at = -1;
const day = d => `${Math.floor(d / 10000)}년 ${Math.floor(d / 100) % 100}월 ${d % 100}일`, per = x => `${Math.round(x * 100)}%`, sgn = x => `${x >= 0 ? '+' : '-'}${Math.abs(x * 100).toFixed(1)}%`;
const DAYS = Object.fromEntries([...SIGNS.map(x => x[0]), 'any'].map(k => [k, signDays(C, D, k)]));
function talk() { const d = o.share - base.share, k = id === 'friday' ? 'friday' : d > .03 ? 'up' : d < -.03 ? 'down' : 'same'; line = any(SAY[k].filter(x => x !== line)); $('say').textContent = line; }
function show() {
  o = signOdds(C, DAYS[id], h); base = signOdds(C, DAYS.any, h); at = -1; const gap = Math.abs(o.share - base.share), chance = gap <= luck(o.n, base.share), s = SIGNS.find(x => x[0] === id);
  for (const b of $('signs').children) b.setAttribute('aria-pressed', String(b.dataset.v === id)); for (const b of $('hz').children) b.setAttribute('aria-pressed', String(+b.dataset.v === h));
  $('what').textContent = s[2]; $('nowT').textContent = `${h}일 뒤에 올라 있던 비율`; $('now').textContent = $('orbV').textContent = per(o.share); $('now').style.fontSize = 'min(72px, 17vw)';
  $('dA').style.width = per(o.share); $('dB').style.width = per(base.share); $('dAv').textContent = per(o.share); $('dBv').textContent = per(base.share);
  $('rest').textContent = `${o.n}번 중 ${o.up}번 올랐고 평균 ${sgn(o.mean)}. ${gap < .02 ? '찍는 거랑 똑같아요' : chance ? '이 정도 차이는 운으로도 나와요' : '운이라기엔 차이가 커요'}`;
  $('dots').replaceChildren(...(o.n > 130 ? [] : o.rows.map((r, i) => el('button', { type: 'button', className: r.rise > 0 ? 'up' : 'dn', ariaLabel: `${day(D[r.i])}, ${sgn(r.rise)}`, onclick: () => pick(i) })))); $('dots').hidden = o.n > 130; document.querySelector('.marks2').hidden = o.n > 130;
  $('one').hidden = true; talk();
}
// one day: forty days before it, then what came
function pick(i) {
  at = at === i ? -1 : i; [...$('dots').children].forEach((b, k) => b.classList.toggle('on', k === at)); $('one').hidden = at < 0; if (at < 0) return;
  const r = o.rows[i], a = r.i - 40, v = C.slice(a, r.i + h + 1), lo = Math.min(...v), hi = Math.max(...v), c = $('line'), g = c.getContext('2d'), W = c.width, H = c.height, X = k => 14 + k / (v.length - 1) * (W - 28), Y = x => H - 26 - (x - lo) / (hi - lo || 1) * (H - 60);
  $('oneT').textContent = `${day(D[r.i])}, ${h}일 뒤 ${sgn(r.rise)}`; $('oneT').className = r.rise > 0 ? 'up' : 'dn'; g.clearRect(0, 0, W, H); g.fillStyle = r.rise > 0 ? '#ffe3e7' : '#e0e9ff'; g.fillRect(X(40), 0, W - X(40), H);
  g.lineWidth = 6; g.lineJoin = g.lineCap = 'round'; for (const [from, to, color] of [[0, 40, '#8a8798'], [40, v.length - 1, r.rise > 0 ? '#d7263d' : '#2456d6']]) { g.beginPath(); for (let k = from; k <= to; k++) g.lineTo(X(k), Y(v[k])); g.strokeStyle = color; g.stroke(); }
  g.beginPath(); g.arc(X(40), Y(v[40]), 12, 0, 7); g.fillStyle = '#ffd93b'; g.fill(); g.strokeStyle = '#1c1b22'; g.lineWidth = 5; g.stroke();
}
$('signs').replaceChildren(...SIGNS.map(([k, name]) => { const b = el('button', { type: 'button', textContent: name, onclick: () => { id = k; show(); gaze(); } }); b.dataset.v = k; return b; }));
$('hz').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; h = +b.dataset.v; show(); gaze(); });
const gaze = () => { const b = $('orb'); b.classList.remove('gaze'); void b.offsetWidth; b.classList.add('gaze'); };
$('stage').addEventListener('click', () => { talk(); gaze(); });
sender($('send'), 'korong-chart.png', {
  text: () => `코스피에서 ${SIGNS.find(x => x[0] === id)[1]} 뒤 ${h}일, ${o.n}번 중 ${o.up}번 올랐대(${per(o.share)}). 아무 날이나 찍으면 ${per(base.share)}`,
  paint: async (g, write) => {
    const svg = new XMLSerializer().serializeToString($('hat')).replace('<svg ', '<svg width="400" height="240" '), [dog, hat] = await Promise.all([picture('sprites/front.webp'), picture('data:image/svg+xml,' + encodeURIComponent(svg))]);
    g.fillStyle = '#33186e'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#4c2a99'; g.beginPath(); g.arc(540, 520, 400, 0, 7); g.fill();
    const w = 350, t = w * dog.naturalHeight / dog.naturalWidth; g.drawImage(dog, 540 - w / 2, 640 - t, w, t); g.drawImage(hat, 540 - 165, 640 - t - 88, 314, 188);
    g.fillStyle = '#d7263d'; g.fillRect(0, 760, 1080, 120); const r = g.createRadialGradient(490, 610, 20, 540, 660, 190); r.addColorStop(0, '#fff'); r.addColorStop(.5, '#b9a2ff'); r.addColorStop(1, '#6b3fd1'); g.fillStyle = r; g.beginPath(); g.arc(540, 660, 170, 0, 7); g.fill(); g.strokeStyle = '#1c1b22'; g.lineWidth = 8; g.stroke();
    write(line, 100, 60, '#fff'); write(per(o.share), 695, 108, '#1c1b22'); write(`${SIGNS.find(x => x[0] === id)[1]} 뜨고 ${h}일 뒤`, 985, 62, '#ffd93b'); write(`${o.n}번 중 ${o.up}번 올랐다`, 1075, 72, '#fff'); write(`아무 날이나 찍으면 ${per(base.share)}`, 1165, 56, '#cfc0ff'); write('차트 점쟁이, dungsk.github.io/kolong-money', 1290, 34, '#ffffffd0');
  },
});
show();
