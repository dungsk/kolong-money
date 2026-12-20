// 투자 분신술: teach a clone by choosing (teach), mock exam with a habit sheet to rewrite (exam), the sealed exam (seal), report card (report).
// The market, the learning and the thousand rivals are one module in core.js (openMarket). This file only asks it and draws.
import { openMarket, CUES, EXAMS, examStory, bigMoney, man, ymd } from './core.js';
import { sender, picture } from './share.js';
/* global count */
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const INK = '#16181d', PINK = '#d81e60', LINE = '#f3a3bf', SOFT = '#5c4450', OLD = '#8a7f85', FONT = '"Pretendard Variable",Pretendard,sans-serif';
const won = v => man(Math.round(v * 1000)), pct = r => `${r >= 0 ? '+' : '-'}${Math.round(Math.abs(r) * 100).toLocaleString('ko-KR')}%`;

const FACES = ['main', 'curious', 'love', 'surprised', 'mung'].map(n => `sprites/${n}.webp`);

// ---- saved: answers so far, the hand still being dealt, every clone that sat the real exam
// cards are saved by name (ticker and year), because their places move when the data is made again. draft: habits being rewritten. opened: survives a fresh start, the sealed paper does not close again
const KEY = 'kolong-clone-v1', blank = () => ({ answers: [], hand: [], from: 0, log: [], draft: null, opened: 0 });
let S = (() => {
  const b = blank(), num = v => Number.isFinite(v); let s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* broken: start over */ } if (!s || typeof s !== 'object') return b; const list = v => Array.isArray(v) ? v : [];
  b.answers = list(s.answers).filter(a => Array.isArray(a) && typeof a[0] === 'string').map(a => [a[0], !!a[1]]); b.hand = list(s.hand).filter(x => typeof x === 'string'); b.from = num(s.from) ? Math.min(s.from, b.answers.length) : 0;
  b.log = list(s.log).filter(e => e && typeof e.nick === 'string' && FACES.includes(e.face) && e.best && e.worst && [e.n, e.mock, e.real, e.v, e.all, e.fall].every(num)); b.opened = num(s.opened) ? s.opened : b.log.length; b.draft = s.draft && Array.isArray(s.draft.h) && s.draft.h.length === CUES.length && s.draft.h.every(num) ? s.draft : null; return b;
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: this visit only */ } };
let M = null;
const market = fetch(new URL('./market.json', import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => { M = openMarket(d); const known = n => M.find(n) !== undefined, before = S.answers.slice(0, S.from).filter(a => known(a[0])).length; S.answers = S.answers.filter(a => known(a[0])); S.hand = S.hand.filter(known); S.from = before; if (!$('home').hidden) home(); });
market.catch(() => { $('note').textContent = '시험지를 못 받았어요. 인터넷을 확인하고 새로고침해 주세요'; $('start').disabled = $('sit').disabled = true; });
const show = id => { for (const s of ['home', 'teach', 'exam', 'seal', 'report']) $(s).hidden = s !== id; $(id).focus({ preventScroll: true }); scrollTo(0, 0); };

// ---- habits: one step from -2 (hates) to 2 (loves) per cue
const ROWS = { up: ['내린 주식', '오른 주식'], grow: ['매출 제자리', '매출 쑥쑥'], gain: ['이익 줄었다', '이익 늘었다'], cheap: ['비싼 주식', '싼 주식'], margin: ['조금 남긴다', '많이 남긴다'], debt: ['빚 적다', '빚 많다'], div: ['배당 없다', '배당 준다'], size: ['작은 회사', '큰 회사'] };
const NICK = { up: ['떨어지는 칼날 잡는 코롱', '달리는 말에 올라타는 코롱'], grow: ['느긋한 회사만 찾는 코롱', '쑥쑥 크는 것만 사는 코롱'], gain: ['남이 울 때 줍는 코롱', '이익 늘면 따라 사는 코롱'], cheap: ['비싼 게 좋은 코롱', '떨이만 찾는 코롱'], margin: ['박리다매 응원하는 코롱', '남는 장사만 하는 코롱'], debt: ['빚이 제일 무서운 코롱', '빚도 능력이라는 코롱'], div: ['배당은 됐다는 코롱', '배당 타 먹는 코롱'], size: ['작은 가게 단골 코롱', '큰형님만 믿는 코롱'] };
const DID = { up: ['지난 1년 주가가 내린', '지난 1년 주가가 오른'], grow: ['매출이 제자리인', '매출이 많이 늘어난'], gain: ['이익이 줄어든', '이익이 늘어난'], cheap: ['이익에 비해 비싼', '이익에 비해 싼'], margin: ['조금 남기는', '많이 남기는'], debt: ['빚이 적은', '빚이 많은'], div: ['배당이 없는', '배당을 주는'], size: ['작은 편인', '큰'] };
const strongest = (h, w) => h.map((v, j) => j).filter(j => h[j]).sort((a, b) => Math.abs(h[b]) - Math.abs(h[a]) || Math.abs(w[b]) - Math.abs(w[a]));
const nick = (h, w) => { const j = strongest(h, w)[0]; return j === undefined ? '아무거나 사는 코롱' : NICK[CUES[j]][h[j] > 0 ? 1 : 0]; };
function canvas(c, w, h) { const d = Math.min(3, devicePixelRatio || 1); c.width = w * d; c.height = h * d; c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.lineJoin = g.lineCap = 'round'; return g; }

// ---- teaching
let goal = 20;
const done = () => S.answers.length - S.from;
async function teach() {
  $('start').disabled = true; try { await market; } catch { return; } $('start').disabled = false;
  if (!S.hand.length) { S.from = S.answers.length; S.hand = M.deal(Math.random, S.from ? 10 : 20, S.answers.map(a => M.find(a[0]))).map(M.name); save(); if (!S.from) try { count('clone'); } catch { /* counter not loaded */ } }
  goal = S.hand.length + done(); show('teach');
  $('omr').style.setProperty('--n', goal); $('omr').replaceChildren(...['산다', '안 사'].flatMap((t, r) => [el('span', { textContent: t }), ...Array.from({ length: goal }, (_, i) => { const b = el('i'); b.dataset.k = r + '-' + i; return b; })]));
  $('deck').replaceChildren(); deal();
}
function marks() {
  for (const b of $('omr').querySelectorAll('i')) { const [r, i] = b.dataset.k.split('-').map(Number), a = S.answers[S.from + i]; b.className = a ? ((a[1] ? 0 : 1) === r ? 'on' : '') : i === done() ? 'now' : ''; }
  $('count').textContent = `${goal}문제 중 ${Math.min(goal, done() + 1)}번`; $('undo').disabled = !done();
}
function paper(card) {
  const c = M.card(M.find(card)), ran = 1 / c.past[0] - 1, chart = el('canvas'), box = el('div', { className: 'card under' });
  const row = (name, l) => el('tr', {}, el('th', { scope: 'row', textContent: name }), ...l.map(v => el('td', { className: v < 0 ? 'red' : '', textContent: bigMoney(v, 0) }))), fact = (a, b) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }));
  box.append(el('h2', { textContent: c.what }), el('p', { textContent: `미국 회사 ${c.sales.length}년 치, 단위 달러` }), el('table', {}, el('tbody', {}, row('매출', c.sales), row('순이익', c.net))),
    el('dl', {}, fact('PER', c.per > 0 ? `${c.per}배` : c.per === 0 ? '적자' : '모름'), fact('배당', c.div ? '준다' : '없다'), fact('부채비율', c.debt >= 0 ? `${c.debt.toLocaleString('ko-KR')}%` : c.debt === -1 ? '자본 잠식' : '모름'), fact('지난 1년', pct(ran))), chart);
  box.paint = () => {
    const w = chart.clientWidth, h = chart.clientHeight; if (!w) return; const g = canvas(chart, w, h); chart.style.height = ''; const lo = Math.min(...c.past), hi = Math.max(...c.past), X = k => 6 + k / 12 * (w - 16), Y = v => h - 8 - (v - lo) / (hi - lo || 1) * (h - 18);
    g.beginPath(); c.past.forEach((v, k) => g.lineTo(X(k), Y(v))); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(X(12), Y(c.past[12]), 5, 0, 7); g.fillStyle = PINK; g.fill();
  };
  box.setAttribute('role', 'group'); box.ariaLabel = `${c.what} 회사`; return box;
}
const onTop = () => [...$('deck').children].filter(c => !c.classList.contains('go')).at(-1);
function deal() { // the top card and the next one waiting under it
  marks(); const deck = $('deck'); let top = onTop(); if (!top) { top = paper(S.hand[0]); deck.prepend(top); }
  top.classList.remove('under'); top.inert = false; if (S.hand[1] !== undefined) { const next = paper(S.hand[1]); next.inert = true; deck.prepend(next); next.paint(); } top.paint(); drag(top);
}
function drag(card) {
  let x0 = null, x = 0; card.classList.add('back');
  card.addEventListener('pointerdown', e => { x0 = e.clientX; x = 0; card.setPointerCapture(e.pointerId); card.classList.remove('back'); });
  card.addEventListener('pointermove', e => { if (x0 === null) return; x = e.clientX - x0; card.style.transform = `translateX(${x}px) rotate(${x / 22}deg)`; card.dataset.say = x > 0 ? '산다' : '안 산다'; card.style.setProperty('--o', Math.min(1, Math.abs(x) / 80)); });
  const end = far => { if (x0 === null) return; x0 = null; card.classList.add('back'); if (far > 90) vote(x > 0); else { card.style.transform = ''; card.style.setProperty('--o', 0); } };
  card.addEventListener('pointerup', () => end(Math.abs(x))); card.addEventListener('pointercancel', () => end(0));
}
function vote(yes) {
  const card = onTop(); if (!card || !S.hand.length) return;
  S.answers.push([S.hand.shift(), yes]); save(); card.dataset.say = yes ? '산다' : '안 산다'; card.style.setProperty('--o', 1); card.classList.add('go'); card.style.transform = `translateX(${yes ? 130 : -130}%) rotate(${yes ? 14 : -14}deg)`; setTimeout(() => card.remove(), still ? 0 : 280);
  if (S.hand.length) deal(); else { marks(); setTimeout(() => { if (!$('teach').hidden) born(); }, still ? 0 : 420); }
}
$('yes').addEventListener('click', () => vote(true)); $('no').addEventListener('click', () => vote(false));
$('undo').addEventListener('click', () => { if (!done() || !S.hand.length) return; S.hand.unshift(S.answers.pop()[0]); save(); $('deck').replaceChildren(); deal(); });
addEventListener('keydown', e => { if ($('teach').hidden || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') vote(true); if (e.key === 'ArrowLeft') vote(false); });

// ---- exams
let me = null, h = [], first = [], tries = 0, face = '', mock = null, run = 0, shown = null, hurry = false;
const acts = (text, fn) => $('acts').replaceChildren(...(text ? [el('button', { type: 'button', textContent: text, onclick: fn })] : []));
const board = on => { $('score').hidden = $('race').hidden = $('read').hidden = !on; };
async function born() { // what the answers say about the person
  await market; run++; me = M.learn(S.answers.map(([n, yes]) => [M.find(n), yes])); first = [...me.habits]; const kept = S.draft?.n === S.answers.length ? S.draft : null; h = kept ? [...kept.h] : [...first]; tries = kept ? kept.tries : 0; mock = null; face = FACES[S.log.length % FACES.length];
  show('exam'); board(false); $('sheet').hidden = false; $('examT').textContent = '버릇표'; $('tries').textContent = tries ? `${tries}번 고침` : ''; $('face').src = face; $('nick').textContent = nick(h, me.w);
  const say = strongest(first, me.w).map(j => { const t = me.tally[j], s = first[j] > 0 ? 1 : 0, [a, n] = s ? t.more : t.less, [b, m] = s ? t.less : t.more; return n > 1 && m > 1 && a / n > b / m ? `${DID[CUES[j]][s]} 회사는 ${n}곳 중 ${a}곳, ${DID[CUES[j]][1 - s]} 회사는 ${m}곳 중 ${b}곳을 샀어요.` : ''; }).filter(Boolean).slice(0, 2);
  $('why').textContent = say.join(' ') || '산 회사와 안 산 회사가 비슷해서 뚜렷한 버릇이 안 보여요.'; sheet(false);
  $('tip').textContent = `답을 하나씩 가리고 맞혀 보게 했더니 ${me.n}문제 중 ${me.hit}문제를 나랑 똑같이 골랐어요. ${me.hit > me.same + 1 ? '꽤 닮았어요.' : `한쪽만 찍어도 ${me.same}문제는 맞으니까 아직 덜 닮았어요. 더 가르치면 나아져요.`}`;
  acts('모의고사 보기', sitMock);
}
function sheet(live) {
  $('sheet').className = live ? '' : 'still';
  $('sheet').replaceChildren(...CUES.map((cue, j) => {
    const [a, b] = ROWS[cue], left = el('span', { textContent: a }), right = el('span', { textContent: b }), dots = el('div'); dots.setAttribute('role', 'radiogroup'); dots.ariaLabel = `${a}, ${b}`;
    const paint = () => { [...dots.children].forEach((d, k) => { d.setAttribute('aria-checked', String(h[j] === k - 2)); d.tabIndex = live && h[j] === k - 2 ? 0 : -1; d.setAttribute('aria-disabled', String(!live)); }); left.className = h[j] < 0 ? 'hot' : ''; right.className = h[j] > 0 ? 'hot' : ''; };
    const set = v => { if (!live || h[j] === v) return; h[j] = v; tries++; S.draft = { n: S.answers.length, h: [...h], tries }; save(); paint(); $('nick').textContent = nick(h, me.w); grade(); };
    dots.append(...[`${a} 아주 좋아`, `${a} 좋아`, '상관없음', `${b} 좋아`, `${b} 아주 좋아`].map((t, k) => { const d = el('button', { type: 'button', ariaLabel: t, onclick: () => set(k - 2) }); d.setAttribute('role', 'radio'); return d; }));
    dots.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || !live) return; e.preventDefault(); set(Math.max(-2, Math.min(2, h[j] + d))); dots.children[h[j] + 2].focus(); });
    paint(); return el('div', { className: 'row' }, left, dots, right);
  }));
}
const take = (w, [a, b]) => { const r = M.exam(w, a, b), v = r.line.at(-1), c = M.crowd(a, b); return { ...r, v, rank: c.rank(v), all: M.all(a, b).line, c, from: 2011 + a }; };
function draw(c, r, m, hgt, before) { // pink wash: the middle 800 clones; pink line: buying everything; black: this clone
  const w = c.clientWidth, g = canvas(c, w, hgt), n = r.line.length, right = 78, every = [r.line, r.all, r.c.low, r.c.high, before || [1]], hi = Math.max(...every.flat()) * 1.04, lo = Math.min(...every.flat()) * .92, X = i => 8 + i / (n - 1) * (w - 8 - right), Y = v => 8 + (hi - v) / (hi - lo) * (hgt - 30);
  g.fillStyle = '#fbdbe6'; g.beginPath(); for (let i = 0; i <= m; i++) g.lineTo(X(i), Y(r.c.high[i])); for (let i = Math.floor(m); i >= 0; i--) g.lineTo(X(i), Y(r.c.low[i])); g.fill();
  g.font = `600 12px ${FONT}`; g.fillStyle = SOFT; for (let y = 0; y < (n - 1) / 12; y += 2) g.fillText(`${r.from + y}`, X(y * 12), hgt - 6); g.strokeStyle = LINE; g.lineWidth = 1; g.beginPath(); g.moveTo(8, Y(1)); g.lineTo(X(n - 1), Y(1)); g.stroke();
  const trace = (l, color, lw, dash = []) => { g.setLineDash(dash); g.beginPath(); for (let i = 0; i <= m; i++) g.lineTo(X(i), Y(l[i])); g.strokeStyle = color; g.lineWidth = lw; g.stroke(); g.setLineDash([]); };
  if (before) trace(before, OLD, 2, [4, 5]); trace(r.all, PINK, 2); trace(r.line, INK, 3.5);
  const k = Math.floor(m), ends = [['나', r.line[k], INK, 900], ['다 샀으면', r.all[k], PINK, 700]]; if (before) ends.push(['고치기 전', before[k], OLD, 700]);
  const at = ends.sort((a, b) => b[1] - a[1]).map(e => Y(e[1])); for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + 16); const over = at.at(-1) - (hgt - 26); if (over > 0) for (let i = at.length - 1, floor = hgt - 26; i >= 0; i--) { at[i] = Math.min(at[i], floor); floor = at[i] - 16; }
  ends.forEach(([t, v, color, bold], i) => { g.beginPath(); g.arc(X(k), Y(v), 4.5, 0, 7); g.fillStyle = color; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.font = `${bold} 13px ${FONT}`; g.fillStyle = INK; g.fillText(t, X(k) + 10, at[i] + 4); });
  return x => Math.max(0, Math.min(n - 1, Math.round((x - 8) / (w - 8 - right) * (n - 1))));
}
const tall = () => Math.max(140, Math.min(230, innerHeight * .24)), month = (r, i) => `${r.from + Math.floor((5 + i) / 12)}년 ${(5 + i) % 12 + 1}월`;
const points = (rank, v) => { $('rank').textContent = `${rank}등`; $('of').textContent = '/ 1,000마리'; $('money').textContent = won(v); };
const legend = r => { $('read').textContent = '분홍 띠는 1,000마리 중 가운데 800마리'; $('race').ariaLabel = `1,000만 원이 ${won(r.v)}. 다 샀으면 ${won(r.all.at(-1))}. 1,000마리 중 ${r.rank}등`; };
$('race').addEventListener('pointermove', e => { if (!shown) return; const { r } = shown, i = shown.at(e.clientX - $('race').getBoundingClientRect().left); $('read').textContent = `${month(r, i)}: 나 ${won(r.line[i])}, 다 샀으면 ${won(r.all[i])}`; });
$('race').addEventListener('pointerleave', () => shown && legend(shown.r));
addEventListener('pointerdown', () => { hurry = true; }); // a tap finishes a running race
function race(r, before, ms, end) {
  const mine = ++run, t0 = performance.now(), n = r.line.length - 1; hurry = still; shown = null; board(true);
  const tick = now => {
    if (mine !== run) return; const t = hurry ? 1 : Math.max(0, Math.min(1, (now - t0) / ms)), m = t * n, k = Math.floor(m), y = Math.floor(k / 12), at = draw($('race'), r, m, tall(), before);
    points(t === 1 ? r.rank : y ? r.c.soFar(y - 1, r.line[y * 12]) : '?', r.line[k]); $('read').textContent = month(r, k); if (t < 1) return requestAnimationFrame(tick); shown = { at, r, before }; legend(r); end();
  }; requestAnimationFrame(tick);
}
const compare = () => `${mock.rank}등이에요. 그냥 다 샀으면 ${won(mock.all.at(-1))}. 나는 제일 많이 떨어졌을 때 ${pct(mock.fall)}였어요.`;
function sitMock() { // the mock exam, then the sheet opens for rewriting
  $('examT').textContent = '모의고사'; $('why').textContent = h.some(v => v) ? '해마다 버릇표에 맞는 회사 20개를 사요.' : '버릇이 없어서 해마다 명단에 있는 회사를 다 사요.'; $('tip').textContent = ''; acts(); $('sheet').hidden = true; scrollTo(0, 0); mock = take(h, EXAMS.mock);
  race(mock, null, 3200, () => { $('sheet').hidden = false; sheet(true); $('why').textContent = `${mock.rank <= 100 ? '우등생이에요.' : mock.rank <= 500 ? '나쁘지 않아요.' : '나머지 공부 대상이에요.'} 동그라미를 옮기면 바로 다시 채점해요.`; $('tip').textContent = compare(); acts('진짜 시험 보기', sealed); });
}
function grade() { run++; mock = take(h, EXAMS.mock); shown = { at: draw($('race'), mock, mock.line.length - 1, tall()), r: mock }; points(mock.rank, mock.v); legend(mock); $('tries').textContent = tries ? `${tries}번 고침` : ''; $('tip').textContent = mock.rank === 1 ? '1등이에요! 1,000마리를 다 이겼어요.' : compare(); }
function sealed() { $('envelope').className = ''; $('envelope').disabled = false; const seen = S.opened; $('sealOnce').hidden = seen > 0; $('sealNote').textContent = seen ? `벌써 ${seen}번 뜯어 본 시험지예요. 이번 점수는 참고만 해요.` : `지금 모의고사 ${mock.rank}등. 진짜 시험은 몇 등일까요?`; show('seal'); }
$('wait').addEventListener('click', () => { show('exam'); grade(); });
$('envelope').addEventListener('click', () => {
  $('envelope').classList.add('open'); $('envelope').disabled = true; $('wait').disabled = true;
  setTimeout(() => {
    $('wait').disabled = false; const old = h.some((v, j) => v !== first[j]) ? take(first, EXAMS.real) : null, real = take(h, EXAMS.real), by = [...real.picks].sort((a, b) => b.rise - a.rise);
    const entry = { day: ymd(new Date()), nick: nick(h, me.w), face, n: S.answers.length, h: [...h], mock: mock.rank, real: real.rank, v: real.v, all: real.all.at(-1), fall: real.fall, tries, old: old ? old.rank : null, best: by[0], worst: by.at(-1), sat: ++S.opened }; S.log.push(entry); S.draft = null; save(); // before the race: leaving half-way does not unsee it
    show('exam'); $('examT').textContent = '진짜 시험'; $('tries').textContent = ''; $('why').textContent = S.opened > 1 ? '본 적 있는 8년이에요.' : '처음 보는 8년이에요.'; $('sheet').hidden = true; $('tip').textContent = ''; acts();
    race(real, old?.line, 4200, () => { $('why').textContent = '시험이 끝났어요.'; acts('성적표 받기', () => report(entry)); });
  }, still ? 0 : 650);
});

// ---- report card
function slope(c, hgt, mine) { // left: place in the mock, right: in the real one. Pink: the ten best of the mock
  const w = c.clientWidth, g = canvas(c, w, hgt), pad = mine ? 6 : 48, Y = r => 12 + (r - 1) / 999 * (hgt - 24), ten = M.pairs().slice(0, 10); g.lineWidth = 2; g.strokeStyle = LINE;
  ten.forEach((r, i) => { g.beginPath(); g.moveTo(pad, Y(i + 1)); g.lineTo(w - pad, Y(r)); g.stroke(); }); g.font = `700 13px ${FONT}`; g.fillStyle = INK;
  if (!mine) { g.fillText('1~10', 8, 17); let last = -99; for (const r of [...ten].sort((a, b) => a - b)) { last = Math.max(Y(r) + 4, last + 14); g.fillText(`${r}등`, w - pad + 6, last); } return; }
  const ends = [[pad + 4, Y(mine[0])], [w - pad - 4, Y(mine[1])]]; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); for (const p of ends) g.lineTo(...p); g.stroke(); for (const p of ends) { g.beginPath(); g.arc(...p, 7, 0, 7); g.fill(); }
}
const STORY = {
  both: () => `두 시험 다 200등 안이에요! 그런데 버릇을 아무렇게나 정한 1,000마리 중에도 이런 분신이 ${M.pairs().slice(0, 200).filter(r => r <= 200).length}마리 있었어요. 실력이라고 하기는 일러요.`,
  crammed: () => '모의고사만 잘 봤네요. 지난 문제에 맞춰 버릇을 고치면 이렇게 되기 쉬워요.', faded: () => '모의고사만 잘 봤네요. 앞에서 통한 버릇이 뒤에서는 안 통했어요.',
  late: () => '모의고사는 망쳤는데 진짜 시험을 잘 봤어요. 한 번 못했다고 버릴 버릇은 아니었네요.', hard: () => '진짜 시험이 어려웠네요. 진짜 돈이 아니라서 다행이에요.',
  under: () => '그냥 다 샀을 때보다 못했어요. 버릇 없이 통째로 사는 것도 꽤 센 상대예요.', over: () => '그냥 다 샀을 때보다 잘했어요. 다음 8년에도 그럴지는 아무도 몰라요.',
};
let card = null;
function report(e) {
  card = e; show('report'); const k = S.log.indexOf(e) + 1; $('repHead').textContent = `${k}대 분신 성적표, ${e.n}문제 배움`; $('repNick').textContent = e.nick; $('repFace').src = e.face; $('r1').textContent = `${e.mock}등`; $('r2').textContent = `${e.real}등`;
  slope($('move'), 170, [e.mock, e.real]); $('move').ariaLabel = `모의고사 ${e.mock}등에서 진짜 시험 ${e.real}등으로. 옅은 선은 모의고사 1등부터 10등`; $('verdict').textContent = STORY[examStory(e)]();
  const row = (a, b) => el('li', {}, el('span', { textContent: a }), el('b', { textContent: b })), rows = [row('8년 뒤 1,000만 원은', won(e.v)), row('그냥 다 샀으면', won(e.all)), row('제일 많이 떨어졌을 때', pct(e.fall))];
  if (e.old) rows.push(row(`${e.tries}번 고치기 전 버릇이었으면`, `${e.old}등`)); rows.push(row('제일 잘 산 것', `${e.best.name} ${e.best.year}년 ${pct(e.best.rise)}`), row('제일 아픈 것', `${e.worst.name} ${e.worst.year}년 ${pct(e.worst.rise)}`)); if (e.sat > 1) rows.push(row('이 시험지', `${e.sat}번째라 참고만`)); $('lines').replaceChildren(...rows);
}
$('more').addEventListener('click', teach); $('back').addEventListener('click', home); for (const b of document.querySelectorAll('.quit')) b.addEventListener('click', home);
sender($('send'), 'korong-clone.png', {
  text: () => `내 투자 버릇을 배운 분신은 "${card.nick}". 모의고사 ${card.mock}등, 진짜 시험 ${card.real}등이래 (1,000마리 중${card.sat > 1 ? `, 시험지 ${card.sat}번째` : ''})`,
  paint: async (g, write) => {
    g.fillStyle = '#fbd3e0'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#fff'; g.fillRect(60, 60, 960, 1180); g.strokeStyle = PINK; g.lineWidth = 6; g.strokeRect(60, 60, 960, 1180); g.lineWidth = 3; g.strokeRect(78, 78, 924, 1144);
    const dog = await picture(card.face), w = 250, hh = w * dog.naturalHeight / dog.naturalWidth; g.drawImage(dog, 540 - w / 2, 410 - hh, w, hh); write(card.sat > 1 ? `투자 분신술 성적표 (같은 시험지 ${card.sat}번째)` : '투자 분신술 성적표', 500, 44, PINK); write(card.nick, 590, 76, INK);
    for (const [x, t, r] of [[300, '모의고사', card.mock], [780, '진짜 시험', card.real]]) { g.font = `700 42px ${FONT}`; g.fillStyle = SOFT; g.fillText(t, x, 700); g.font = `900 128px ${FONT}`; g.fillStyle = INK; g.fillText(`${r}등`, x, 825); }
    const Y = r => 880 + (r - 1) / 999 * 230, go = (a, b) => { g.beginPath(); g.moveTo(140, Y(a)); g.lineTo(940, Y(b)); g.stroke(); }; g.lineWidth = 4; g.strokeStyle = LINE; M.pairs().slice(0, 10).forEach((r, i) => go(i + 1, r)); g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round'; go(card.mock, card.real);
    write(`8년 뒤 1,000만 원은 ${won(card.v)}`, 1185, 44, INK); write('나는 몇 등? dungsk.github.io/kolong-money', 1302, 38, INK);
  },
});

// ---- home
function home() {
  run++; show('home'); const n = S.answers.length, half = S.hand.length && done() > 0; $('start').textContent = half ? `이어서 가르치기 (${S.hand.length}문제 남음)` : n ? '10문제 더 가르치기' : '분신 가르치기'; $('sit').hidden = n < 20;
  $('note').textContent = n ? `지금까지 ${n}문제를 가르쳤어요. 많이 가르칠수록 나를 닮아요.` : '2분쯤 걸려요'; $('album').hidden = !n;
  $('gens').replaceChildren(...S.log.map((e, i) => el('li', {}, el('img', { src: e.face, alt: '' }), el('b', { textContent: e.nick }), el('span', { textContent: `${i + 1}대, ${e.n}문제 배움. 모의 ${e.mock}등, 진짜 ${e.real}등` }))).reverse()); $('reset').textContent = '처음부터 새로 키우기'; $('reset').dataset.sure = '';
}
$('reset').addEventListener('click', () => { if (!$('reset').dataset.sure) { $('reset').dataset.sure = '1'; $('reset').textContent = '정말요? 한 번 더 누르면 분신이 다 사라져요'; return; } const { opened } = S; S = { ...blank(), opened }; save(); home(); });
$('start').addEventListener('click', teach); $('sit').addEventListener('click', born);
$('slope').closest('details').addEventListener('toggle', async e => { if (e.target.open) { await market; slope($('slope'), 250); } });
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; if (shown && !$('exam').hidden) shown.at = draw($('race'), shown.r, shown.r.line.length - 1, tall(), shown.before); if (!$('teach').hidden) for (const c of $('deck').children) c.paint(); if (!$('report').hidden) slope($('move'), 170, [card.mock, card.real]); });
home();
