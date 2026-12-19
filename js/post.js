// One article page: its toys, its one question, and one anonymous count.
// KOSPI and INVEST come from the arcade (same site), so a number is never kept in two places.
import { swing, riseNeeded, shieldFrom, noticeWindow, quizCard, addDays, korDate, ymd, grow, yearsToDouble, feeLeft, worth, monthlyCost, man } from './core.js';
/* global KOSPI, INVEST, count */
const $ = id => document.getElementById(id);
const page = document.body.dataset.id, num = n => Math.round(n).toLocaleString('ko-KR');
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const onSlide = (id, fn) => { const i = $(id); i.addEventListener('input', () => fn(+i.value)); fn(+i.value); };
const dayName = d => { const s = String(d); return `${s.slice(0, 4)}년 ${+s.slice(4, 6)}월 ${+s.slice(6)}일`; };

function bars(box, rows) { // rows: [name, value]
  const top = Math.max(...rows.map(r => r[1])), max = box.dataset.fit ? top || 1 : Math.max(150, top);
  if (box.children.length !== rows.length) box.replaceChildren(...rows.map(([n]) => el('div', {}, el('span', { textContent: n }), el('i', {}, el('em')), el('b'))));
  rows.forEach(([, v], i) => { const r = box.children[i]; r.className = v === top ? 'hot' : ''; r.querySelector('em').style.width = v / max * 100 + '%'; r.querySelector('b').textContent = num(v); });
}

const PLAY = {
  swing: () => onSlide('sw', p => {
    const r = swing(p, 100);
    $('swP').textContent = p + '%';
    for (const [k, v] of [['A', r.one], ['B', r.two]]) { $('sw' + k).style.width = v + '%'; $(`sw${k}v`).textContent = num(v); }
  }),
  fall: () => onSlide('fa', p => { $('faP').textContent = p + '%'; $('faV').textContent = `+${num(riseNeeded(p))}%`; }),
  days: box => box.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    for (const x of box.querySelectorAll('[data-v]')) x.setAttribute('aria-pressed', String(x === b));
    $('dyV').textContent = num(+b.dataset.v) + '만 원';
  }),
  movein: () => onSlide('mv', n => {
    const day = '2027-03-02', gap = Math.round((new Date(shieldFrom(day, addDays(day, n))) - new Date(day)) / 864e5);
    $('mvP').textContent = n ? n + '일 뒤에' : '바로'; $('mvV').textContent = gap + '일';
    $('mvD').replaceChildren(...Array.from({ length: 32 }, (_, i) => el('i', { className: i < gap ? 'no' : '' })));
  }),
  notice: () => {
    const show = () => { if (!$('en').value) return; const w = noticeWindow($('en').value); $('enV').textContent = `${korDate(w.from)}부터 ${korDate(w.last)}까지`; };
    $('en').addEventListener('input', show); show();
  },
  race: box => {
    const c = KOSPI.map(b => b[4]), DAYS = 750, FIRST = 119, s = $('rs'), only = box.dataset.only?.split(',');
    const who = INVEST.RUNNERS.filter(r => !only || only.includes(r.id));
    Object.assign(s, { min: FIRST, max: c.length - DAYS - 1, step: 1 }); s.value = FIRST + 900;
    onSlide('rs', f => { $('rsD').textContent = dayName(KOSPI[f][0]); const r = INVEST.race(c, f, DAYS); bars($('rsB'), who.map(w => [w.name, r[w.id].at(-1)])); });
  },
  grow: () => {
    const show = () => {
      const m = +$('gm').value, p = +$('gp').value, y = +$('gy').value, r = grow(m, p, y), end = r[y];
      $('gmP').textContent = man(m); $('gpP').textContent = p + '%'; $('gyP').textContent = y + '년';
      $('gV').textContent = man(end.total); $('gN').textContent = `넣은 돈 ${man(end.paid)}, 불어난 돈 ${man(end.total - end.paid)}`;
      $('gB').replaceChildren(...r.slice(1).map(v => { const c = el('i', {}, el('em')); c.style.height = v.total / end.total * 100 + '%'; c.firstChild.style.height = v.paid / v.total * 100 + '%'; return c; }));
    };
    for (const i of ['gm', 'gp', 'gy']) $(i).addEventListener('input', show); show();
  },
  double: () => onSlide('db', p => { $('dbP').textContent = p + '%'; $('dbV').textContent = (72 / p).toFixed(1) + '년'; $('dbT').textContent = `정확히 계산하면 ${yearsToDouble(p).toFixed(1)}년`; }),
  fee: () => {
    const show = () => { const f = +$('fe').value, y = +$('fy').value, left = feeLeft(f, y); $('feP').textContent = f + '%'; $('fyP').textContent = y + '년'; $('feV').textContent = `-${num(100 - left)}%`; $('feL').style.width = left + '%'; };
    for (const i of ['fe', 'fy']) $(i).addEventListener('input', show); show();
  },
  cash: () => {
    const show = () => { const p = +$('ca').value, y = +$('cy').value; $('caP').textContent = p + '%'; $('cyP').textContent = y + '년'; $('caV').textContent = man(worth(100, p, y)); };
    for (const i of ['ca', 'cy']) $(i).addEventListener('input', show); show();
  },
  rent: box => {
    const v = id => Math.max(0, +$(id).value || 0);
    const show = () => {
      const rates = { loanRate: v('rl'), saveRate: v('rs2') };
      const a = monthlyCost({ deposit: v('ja'), loan: v('jl'), rent: 0, ...rates }), b = monthlyCost({ deposit: v('wa'), loan: 0, rent: v('wr'), ...rates }), gap = Math.abs(a - b);
      $('rtB').replaceChildren(); bars($('rtB'), [['전세', a], ['월세', b]]);
      $('rtV').textContent = gap < .5 ? '거의 똑같다' : `${a < b ? '전세' : '월세'}가 한 달 ${man(gap)} 싸다`;
      for (const i of box.querySelectorAll('[data-read]')) i.textContent = man(v(i.dataset.read));
    };
    box.addEventListener('input', show); show();
  },
  chart: () => {
    const a = KOSPI.findIndex(b => b[0] === 20260130), z = KOSPI.findIndex(b => b[0] === 20261207), c = KOSPI.map(b => b[4]), r = INVEST.race(c, a, z - a);
    const svg = $('chart'), NS = 'http://www.w3.org/2000/svg';
    const put = (tag, at, text) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); if (text) n.textContent = text; svg.append(n); };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, R = 76, max = Math.max(...r.lev), x = i => i / (z - a) * (W - R), y = v => H - 22 - v / max * (H - 34);
      svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      put('line', { x1: 0, x2: W - R, y1: y(100), y2: y(100), stroke: '#bdb9c8', 'stroke-dasharray': '4 5' });
      for (const [k, color, name] of [['hold', '#1c1b22', '코스피'], ['lev', '#d7263d', '2배 상품']]) {
        put('path', { d: 'M' + r[k].map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('L'), fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linejoin': 'round' });
        const ey = y(r[k].at(-1)) + (k === 'hold' ? -8 : 14);
        put('text', { x: W - R + 8, y: ey, fill: color, 'font-size': 14, 'font-weight': 700 }, name); put('text', { x: W - R + 8, y: ey + 19, fill: color, 'font-size': 20, 'font-weight': 900 }, num(r[k].at(-1)));
      }
      put('text', { x: 0, y: H - 2, fill: '#5d5a68', 'font-size': 13 }, '1월 30일'); put('text', { x: W - R, y: H - 2, fill: '#5d5a68', 'font-size': 13, 'text-anchor': 'end' }, '12월 7일');
    };
    new ResizeObserver(draw).observe(svg);
  },
};
for (const box of document.querySelectorAll('[data-play]')) PLAY[box.dataset.play](box);

/* ---------- the one question ---------- */
const KEY = 'kolong-quiz', quiz = $('quiz');
const kept = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
quiz.addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b || !$('ansBox').hidden) return;
  const right = quiz.dataset.right, ok = b.dataset.k === right;
  if (!ok) b.className = 'no';
  quiz.querySelector(`[data-k="${right}"]`).className = 'ok';
  $('ansHead').textContent = ok ? '맞았다!' : '아깝다!'; $('ansBox').hidden = false;
  if (typeof count === 'function') count('quiz-' + page);
});
$('keep').addEventListener('click', () => {
  const card = quizCard({ id: page, title: document.querySelector('h1').textContent, q: quiz.querySelector('h2').textContent, a: $('ansText').textContent, url: location.origin + location.pathname }, ymd(new Date()));
  const note = $('keepNote'); note.hidden = false;
  try { localStorage.setItem(KEY, JSON.stringify([...kept().filter(c => c.key !== card.key), card])); } catch (e) { note.textContent = '이 브라우저가 저장을 막아서 담지 못했어요'; return; }
  $('keep').disabled = true; $('keep').textContent = '알았어, 3일 뒤에 봐!';
  note.replaceChildren('코롱이 책상에서 다시 물어볼게요. ', el('a', { href: '../kolong-desk/', textContent: '책상 열기' }));
});
if (typeof count === 'function') count('read-' + page);
