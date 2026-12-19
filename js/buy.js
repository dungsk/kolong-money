// 살까 말까: three games on real firms. The books (book), four charts (rocket), drawing the next year (line).
// Dealing, scoring and wording keys are in core.js, reports and prices in firms.js. Nothing here may show a firm's name before the answer is given.
import { riseOf, dealBooks, dealRocket, dealDraw, drawScore, fillDraw, bookStory, bigMoney, man } from './core.js';
import { FIRMS } from './firms.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), any = a => a[Math.random() * a.length | 0], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const INK = '#14231c', UP = '#d11f35', DOWN = '#1f51cc', PAST = '#5c6f65', MINE = '#f0a400';
const pct = r => `${r >= 0 ? '+' : '-'}${Math.round(Math.abs(r) * 100).toLocaleString('ko-KR')}%`, won = x => man(Math.round(x)), tone = r => r >= 0 ? 'up' : 'down';
const month = m => `${Math.floor(m / 12)}년 ${m % 12 + 1}월`, has = (s, a, b) => s + ((s.charCodeAt(s.length - 1) - 0xac00) % 28 > 0 ? a : b);
const KEY = 'kolong-buy-v1', best = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const keep = (k, v) => { const top = !(best[k] >= v); if (top) { best[k] = v; try { localStorage.setItem(KEY, JSON.stringify(best)); } catch { /* private mode: the record is only lost */ } } return top; };

// ---- chart. past and next are shares of today's price (today = 1). shown: how many months of next are out, may be 3.4
function pen(c, h) { const w = c.clientWidth || c.width, d = Math.min(3, devicePixelRatio || 1); c.width = w * d; c.height = h * d; c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round'; return [g, w]; }
const upto = (next, shown) => { const k = Math.floor(shown), all = [1, ...next], out = all.slice(0, k + 1); if (k < next.length && shown > k) out.push(all[k] + (all[k + 1] - all[k]) * (shown - k)); return out; };
function plot(c, h, { past, next = [], shown = 0, range, log, split = .5, mine, cursor, small }) {
  const [g, w] = pen(c, h), seen = upto(next, shown), f = log ? Math.log : x => x, pad = small ? 10 : 16, right = small ? 8 : 12;
  const vals = [...past, ...seen, ...(mine || []).filter(x => x != null)]; let [lo, hi] = range || [Math.min(...vals), Math.max(...vals)]; lo = f(lo); hi = f(hi); if (hi - lo < .1) { hi += .05; lo -= .05; }
  const X = i => i <= 0 ? right + (w * split - right) * (1 + i / (past.length - 1)) : w * split + (w - right - w * split) * i / 12, Y = v => h - pad - (f(v) - lo) / (hi - lo) * (h - pad * 2);
  g.fillStyle = '#eef4e6'; g.fillRect(w * split, 0, w, h); g.strokeStyle = '#8fb596'; g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(0, Y(1)); g.lineTo(w, Y(1)); g.stroke();
  const tags = []; if (log) { for (const [v, t] of [[.5, '반토막'], [1, '그대로'], [2, '두 배'], [4, '네 배'], [8, '여덟 배'], [.25, '반의반']]) if (f(v) > lo && f(v) < hi) { g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(w, Y(v)); g.stroke(); tags.push([t, Y(v) - 4]); } }
  g.setLineDash([]);
  const run = (pts, color, lw) => { g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); g.strokeStyle = color; g.lineWidth = lw; g.stroke(); };
  run(past.map((v, i) => [X(i - past.length + 1), Y(v)]), PAST, small ? 2.5 : 3.5);
  if (mine) { const p = [[X(0), Y(1)]]; mine.forEach((v, i) => v != null && p.push([X(i + 1), Y(v)])); run(p, MINE, 6); }
  g.font = '700 13px "Pretendard Variable",Pretendard,sans-serif'; for (const [t, y] of tags) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeText(t, 6, y); g.fillStyle = '#4b6156'; g.fillText(t, 6, y); }
  const end = seen.at(-1), at = [X(Math.min(shown, next.length)), Y(end)];
  if (shown > 0) { run([...seen.slice(0, -1).map((v, i) => [X(i), Y(v)]), at], end >= 1 ? UP : DOWN, small ? 3.5 : 5); }
  if (cursor) { g.fillStyle = INK; g.fillRect(X(cursor) - 1, 0, 2, h); }
  g.beginPath(); g.arc(...(shown > 0 ? at : [X(0), Y(1)]), small ? 4.5 : 7, 0, 7); g.fillStyle = shown > 0 ? (end >= 1 ? UP : DOWN) : '#f5c542'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  return { X, Y, month: x => Math.max(1, Math.min(12, Math.round((x - w * split) / (w - right - w * split) * 12))), value: y => { const v = lo + (h - pad - y) / (h - pad * 2) * (hi - lo); return log ? Math.exp(Math.max(lo, Math.min(hi, v))) : v; } };
}
const back = (f, m, n) => { const i = m - f.a; return f.p.slice(Math.max(0, i - n), i + 1).map(v => v / f.p[i]); }, after = (f, m) => { const i = m - f.a; return f.p.slice(i + 1, i + 13).map(v => v / f.p[i]); };
// run the year; a tap anywhere finishes it
let skip = null;
function roll(ms, step, done) {
  const from = performance.now(); let fast = still; skip = () => { fast = true; }; const me = run;
  const tick = now => { if (me !== run) return; const t = fast ? 1 : Math.min(1, (now - from) / ms); step(t); if (t < 1) requestAnimationFrame(tick); else { skip = null; done(); } };
  requestAnimationFrame(tick);
}
addEventListener('pointerdown', () => skip?.());

// ---- words
const SAY = {
  moreUp: ['장부도 좋고 주가도 좋았어요', '공부한 대로 됐어요. 이런 날도 있어야죠'], moreDown: ['이익은 늘었는데 주가는 내렸어요', '돈은 잘 벌었대요. 주가만 빼고요'],
  lessUp: ['이익은 줄었는데 주가는 올랐어요', '장부는 울고 주가는 웃었어요'], lessDown: ['이익도 줄고 주가도 내렸어요', '장부가 미리 말해 줬네요'],
  redUp: ['적자인데 올랐어요. 주식이 이래요', '돈은 못 벌었는데 주가는 벌었어요'], redDown: ['적자에 주가까지 내렸어요', '빨간 장부에 파란 주가예요'],
  redRocket: ['적자인데 두 배가 넘었어요. 말이 돼요?', '빨간 장부에서 로켓이 나갔어요'], rocket: ['두 배가 넘었어요. 껄껄껄', '이런 걸 1년 전에 알았어야 했는데요'], crash: ['반토막이 났어요', '지하실 밑에 또 지하실이 있었어요'],
};
const FACE = { moreUp: 'love', moreDown: 'sulky', lessUp: 'surprised', lessDown: 'tired', redUp: 'surprised', redDown: 'sulky', redRocket: 'surprised', rocket: 'love', crash: 'lying' };
const speak = (face, head, text) => $('word').replaceChildren(el('img', { src: `sprites/${face}.webp`, alt: '' }), el('p', {}, el('b', { textContent: head }), el('span', { textContent: text })));
const hint = text => $('word').replaceChildren(el('p', { className: 'hint', textContent: text }));
const press = (text, cls, fn) => el('button', { type: 'button', textContent: text, className: cls, onclick: fn });
const acts = (...b) => $('acts').replaceChildren(...b);
const tape = () => el('span', { className: 'tape', ariaLabel: '가려진 이름' }), bare = (t, name) => { t.textContent = name; t.removeAttribute('aria-label'); t.classList.add('off'); };

// ---- one game
let run = 0, kind = '', deal = [], at = 0, cash = 1000, log = [], mark = 0, used = [], result = null;
const ROUNDS = { book: 5, rocket: 5, line: 3 }, chartH = () => Math.max(104, Math.min(230, innerHeight * .19));
function show(id) { for (const s of ['front', 'play', 'end']) $(s).hidden = s !== id; scrollTo(0, 0); }
function begin(k) {
  run++; kind = k; at = 0; cash = 1000; log = []; mark = 0; used = []; deal = k === 'book' ? dealBooks(FIRMS, Math.random) : k === 'line' ? dealDraw(FIRMS, Math.random) : [];
  show('play'); round(); try { count('buy-' + k); } catch { /* counter not loaded */ }
}
const purse = x => { $('cash').textContent = kind === 'line' ? (log.length ? `${Math.round(log.reduce((s, r) => s + r.score, 0) / log.length)}점` : '') : won(x); };
function round() { skip = null; $('round').textContent = `${ROUNDS[kind]}번 중 ${at + 1}번째`; purse(cash); scrollTo(0, 0); ({ book, rocket, line })[kind](); }
const next = () => acts(press(at + 1 < ROUNDS[kind] ? '다음' : '정산하기', 'all', () => { at++; at < ROUNDS[kind] ? round() : settle(); }));

function book() {
  const { f, q } = deal[at], [m, , sales, op, net, per, debt] = q, n = sales.length, next12 = after(f, m), past = back(f, m, 12), rise = riseOf(f, m), name = tape(), c = el('canvas', { className: 'plot' });
  const row = (label, l) => { const top = Math.max(...l.map(Math.abs)) || 1; return el('tr', {}, el('th', { scope: 'row', textContent: label }), ...l.map(v => { const bar = el('i'); bar.style.width = `${Math.max(3, Math.abs(v) / top * 100)}%`; return el('td', { className: v < 0 ? 'red' : '' }, bigMoney(v, f.kr), bar); })); };
  const more = el('p', { className: 'more' }), line = (a, b, z) => more.append(el('span', {}, a, el('b', { textContent: b }), z));
  if (per) line('주가가 1년 순이익의 ', `${per >= 10 ? Math.round(per) : per}배`, ' (PER)'); else if (net.at(-1) < 0) line('올해 ', '적자', '라서 PER은 못 구해요');
  debt < 0 ? line('빚이 가진 돈보다 많아서 ', '내 돈이 0보다 적어요', '') : line('내 돈 100원에 빚이 ', `${debt.toLocaleString('ko-KR')}원`, ' (부채비율)');
  $('ask').textContent = '1년 뒤에 올라 있을까?';
  $('board').replaceChildren(el('p', { className: 'who' }, name, el('span', { textContent: `${f.kr ? '국내' : '미국'}, ${f.what}` })),
    el('table', { className: 'ledger' }, el('thead', {}, el('tr', {}, el('th', { textContent: f.kr ? '단위 원' : '단위 달러' }), ...['재작년', '작년', '올해'].slice(-n).map(t => el('th', { scope: 'col', textContent: t })))), el('tbody', {}, row('매출', sales), ...(op ? [row('영업이익', op)] : []), row('순이익', net))), more, c);
  c.setAttribute('role', 'img'); c.ariaLabel = '장부가 나오기 전 주가'; const draw = t => plot(c, chartH(), { past, next: next12, shown: t * 12 }); draw(0); hint('오른쪽 빈칸에서 무슨 일이 생길까요?');
  const bet = (stake, word) => {
    const from = cash, stamp = el('span', { id: 'stamp', textContent: word }); more.remove(); $('board').append(stamp); acts(); hint('1년이 지나는 중...');
    roll(1700, t => { draw(t); const v = upto(next12, t * 12).at(-1); $('cash').textContent = won(from * (1 + stake * (v - 1))); }, () => {
      cash = from * (1 + stake * rise); purse(cash); stamp.remove(); bare(name, f.name); const key = bookStory(q, rise), cut = Math.abs(cash - from);
      log.push({ f, m, rise, did: word, stake }); c.ariaLabel = `1년 뒤 ${pct(rise)}`;
      speak(FACE[key], pct(rise), `${any(SAY[key])}. ${stake ? `${won(cut)} ${rise >= 0 ? '벌었어요' : '잃었어요'}` : rise > .03 ? `샀으면 ${won(from * rise)} 벌었을 텐데요` : rise < -.03 ? `안 사서 ${won(-from * rise)} 지켰어요` : '안 사나 사나 비슷했어요'}.`);
      $('word').querySelector('b').className = tone(rise); $('round').textContent = `${month(m)} 매수`; next();
    });
  };
  acts(press('몰빵', 'all', () => bet(1, '몰빵')), press('반만', '', () => bet(.5, '반만')), press('안 사', 'no', () => bet(0, '패스')));
}

function rocket() {
  const d = dealRocket(FIRMS, Math.random, used); used.push(d.four[d.hit].id); const H = Math.max(96, Math.min(170, innerHeight * .17));
  const cells = d.four.map((f, i) => { const name = tape(), c = el('canvas'), b = el('button', { type: 'button', onclick: () => pick(i) }, c, el('p', {}, name, el('span', { textContent: f.what }))); return { f, b, c, name, past: back(f, d.m, 24), next: after(f, d.m), rise: riseOf(f, d.m) }; });
  const own = k => { const v = [...k.past]; return [Math.min(...v), Math.max(...v)]; }, top = Math.max(...cells.flatMap(k => [...k.next, ...k.past])), low = Math.min(...cells.flatMap(k => [...k.next, ...k.past]));
  const draw = t => cells.forEach(k => { const [a, b] = own(k), e = Math.min(1, t * 1.2), seen = upto(k.next, t * 12), lo = a + (low - a) * e, hi = b + (top - b) * e; plot(k.c, H, { past: k.past, next: k.next, shown: t * 12, range: [Math.min(lo, ...seen), Math.max(hi, ...seen)], small: true, split: .62 }); });
  $('ask').textContent = '1년 뒤 두 배가 된 건 하나뿐'; $('board').replaceChildren(el('div', { className: 'four' }, ...cells.map(k => k.b))); draw(0); acts(); hint('같은 달 차트예요. 하나를 누르면 전 재산을 걸어요.');
  function pick(i) {
    const from = cash, me = cells[i]; for (const k of cells) k.b.disabled = true; me.b.classList.add('mine'); hint('넷 다 같이 달리는 중...');
    roll(1900, t => { draw(t); $('cash').textContent = won(from * upto(me.next, t * 12).at(-1)); }, () => {
      cash = from * (1 + me.rise); purse(cash); const ok = i === d.hit, star = cells[d.hit]; if (ok) mark++;
      for (const k of cells) { bare(k.name, k.f.name); k.b.append(el('strong', { className: tone(k.rise), textContent: pct(k.rise) })); k.b.classList.toggle('lose', k !== star && k !== me); }
      log.push({ f: me.f, m: d.m, rise: me.rise, ok, star: star.f, starRise: star.rise, mean: cells.reduce((s, k) => s + k.rise, 0) / 4 });
      ok ? speak('love', '찾았다!', `${has(star.f.name, '이', '가')} ${pct(star.rise)} 올랐어요. ${won(from * me.rise)} 벌었어요.`) : speak(me.rise < -.3 ? 'lying' : 'sulky', '그거 아니에요', `${has(star.f.name, '이었', '였')}어요. ${pct(star.rise)} 올랐어요. 나는 ${pct(me.rise)}.`);
      $('round').textContent = `${month(d.m)} 매수`; next();
    });
  }
}

function line() {
  const { f, m } = deal[at], past = back(f, m, 24), next12 = after(f, m), rise = riseOf(f, m), name = tape(), c = el('canvas', { className: 'plot', id: 'pen', tabIndex: 0 }); let mine = Array(12).fill(null), last = null, cur = 0, done = false, map;
  const base = [Math.min(.4, ...past) * .95, Math.max(2.5, ...past) * 1.05], all = [Math.min(base[0], ...next12), Math.max(base[1], ...next12)], h = () => Math.max(260, Math.min(400, innerHeight * .46));
  const draw = t => { const e = Math.min(1, t * 1.5); map = plot(c, h(), { past, next: next12, shown: t * 12, mine, log: true, split: .4, cursor: document.activeElement === c && cur && !done ? cur : 0, range: base.map((v, i) => Math.exp(Math.log(v) + (Math.log(all[i]) - Math.log(v)) * e)) }); };
  $('ask').textContent = '앞으로 1년을 그어 봐요'; $('board').replaceChildren(el('p', { className: 'who' }, name, el('span', { textContent: `${f.kr ? '국내' : '미국'}, ${f.what}` })), c);
  c.setAttribute('role', 'application'); c.ariaLabel = '주가 그리기. 왼쪽 오른쪽 화살표로 달을 고르고 위아래 화살표로 값을 바꿔요';
  const go = press('이대로 확정', 'all', check), wipe = press('지우기', 'no', () => { mine.fill(null); cur = 0; go.disabled = true; draw(0); }); go.disabled = true; acts(wipe, go); hint('노란 점에서 시작해 오른쪽 끝까지 쭉 그어요. 덜 그어도 괜찮아요.'); draw(0);
  const touch = e => { const r = c.getBoundingClientRect(), k = map.month(e.clientX - r.left - 2), v = map.value(e.clientY - r.top - 2); if (last && k !== last.k) { const n = Math.abs(k - last.k), s = Math.sign(k - last.k); for (let i = 1; i < n; i++) mine[last.k + s * i - 1] = last.v + (v - last.v) * i / n; } mine[k - 1] = v; last = { k, v }; go.disabled = false; draw(0); };
  c.addEventListener('pointerdown', e => { if (done) return; c.setPointerCapture(e.pointerId); last = null; cur = 0; touch(e); }); c.addEventListener('pointermove', e => { if (!done && last && c.hasPointerCapture(e.pointerId)) touch(e); });
  for (const x of ['focus', 'blur']) c.addEventListener(x, () => { if (!done) draw(0); });
  c.addEventListener('keydown', e => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1.06], ArrowDown: [0, 1 / 1.06] }[e.key]; if (!d || done) return; e.preventDefault(); cur = Math.max(1, Math.min(12, (cur || 1) + (cur ? d[0] : 0))); if (d[1]) { const a = fillDraw(mine), v = Math.max(base[0], Math.min(base[1], a[cur - 1] * d[1])); mine = a.map((x, i) => i >= cur - 1 ? v : x); go.disabled = false; } draw(0); });
  function check() {
    done = true; mine = fillDraw(mine); acts(); hint('진짜 주가가 지나가는 중...');
    roll(1800, draw, () => {
      const score = drawScore(mine, next12), flat = drawScore(Array(12).fill(1), next12); bare(name, f.name); log.push({ f, m, rise, score, flat }); purse(); c.ariaLabel = `1년 뒤 ${pct(rise)}`;
      speak(score >= 80 ? 'love' : score >= 55 ? 'curious' : 'tired', `${score}점`, `${score >= 85 ? '혹시 미래에서 왔어요?' : score > flat + 3 ? '가만히 있는 것보다 잘 그렸어요.' : score < flat - 3 ? '그냥 옆으로 쭉 그은 게 나았어요.' : '옆으로 쭉 그은 것과 비슷해요.'} 1년 뒤 ${pct(rise)}. 옆으로 쭉은 ${flat}점이에요.`);
      $('round').textContent = `${month(m)}부터 1년`; next();
    });
  }
}

// ---- the sum at the end
function settle() {
  const rows = log.map(r => el('li', {}, el('b', { textContent: r.f.name }), el('b', { className: kind === 'line' ? '' : tone(r.rise), textContent: kind === 'line' ? `${r.score}점` : pct(r.rise) }),
    el('small', { textContent: kind === 'book' ? `${month(r.m)}, ${r.did}` : kind === 'line' ? `${month(r.m)}부터 ${pct(r.rise)}` : r.ok ? `${month(r.m)}, 찾았다` : `${month(r.m)}, 진짜는 ${r.star.name} ${pct(r.starRise)}` }))); let face, say, big, vs, score, pitch;
  if (kind === 'line') {
    score = Math.round(log.reduce((s, r) => s + r.score, 0) / log.length); const flat = Math.round(log.reduce((s, r) => s + r.flat, 0) / log.length); big = `${score}점`; vs = `옆으로 쭉 그었으면 ${flat}점이었어요.`;
    [face, say] = score > flat + 3 ? ['love', '선 긋기에 소질이 있네요'] : score < flat - 3 ? ['sulky', '자를 대고 그을 걸 그랬어요'] : ['curious', '자랑 비겼어요']; pitch = `진짜 주가 1년을 손으로 그려서 ${big} 받았어. 옆으로 쭉 그으면 ${flat}점이래`;
  } else {
    score = Math.round(cash); big = won(cash); const base = log.reduce((s, r) => s * (1 + (kind === 'book' ? r.rise : r.mean)), 1000), v = cash / 1000;
    vs = kind === 'book' ? `장부 안 보고 다섯 번 다 몰빵했으면 ${won(base)}이에요.` : `${mark}번 찾았어요. 눈 감고 찍으면 다섯 번에 한 번쯤 맞고, 매번 넷에 똑같이 나눠 샀으면 ${won(base)}이에요.`;
    [face, say] = v >= 3 ? ['love', '퇴사 각이에요. 게임에서만요'] : v >= 1.3 ? ['main-hearts', '오늘 저녁은 한우예요'] : v > 1.005 ? ['main', '치킨값은 벌었어요'] : v > .995 ? ['mung', '한 푼도 안 움직였어요'] : v > .6 ? ['sulky', '치킨값이 나갔어요'] : ['lying', '계좌 앱을 지웠어요']; pitch = `진짜 회사로 하는 살까 말까. 1,000만 원이 ${big}이 됐어`;
  }
  if (keep(kind, score) && log.length) vs += ' 내 최고 기록이에요.'; result = { big, pitch, face, say, vs, rows: log.map(r => [r.f.name, kind === 'line' ? `${r.score}점` : pct(r.rise), r.rise]) };
  $('endDog').src = `sprites/${face}.webp`; $('endSay').textContent = say; $('endBig').textContent = big; $('endVs').textContent = vs; $('endList').replaceChildren(...rows); show('end');
}
sender($('send'), 'korong-buy.png', {
  text: () => result.pitch,
  paint: async (g, write) => {
    g.fillStyle = '#123d31'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#a3202c'; for (const [x, y, s] of [[1080, 0, 1], [1080, 1350, -1]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 170, y); g.lineTo(x, y + 170 * s); g.fill(); }
    g.fillStyle = '#f2f7ea'; g.fillRect(70, 90, 940, 1130); const dog = await picture(`sprites/${result.face}.webp`), w = 260, h = w * dog.naturalHeight / dog.naturalWidth; g.drawImage(dog, 540 - w / 2, 450 - h, w, h);
    write(result.say, 530, 50, INK); write(result.big, 665, 124, INK); g.strokeStyle = '#a3202c'; g.lineWidth = 5; g.strokeRect(120, 715, 840, 2);
    result.rows.forEach(([a, b, r], i) => { const y = 785 + i * 78; g.font = "800 46px 'Pretendard Variable',Pretendard,sans-serif"; g.fillStyle = INK; g.textAlign = 'left'; g.fillText(a, 130, y); g.textAlign = 'right'; g.fillStyle = r >= 0 ? UP : DOWN; g.fillText(b, 950, y); g.textAlign = 'center'; });
    write('살까 말까, dungsk.github.io/kolong-money', 1290, 36, '#ffffffd0');
  },
});

// ---- cover
function front() {
  run++; show('front'); const says = { book: v => `최고 ${won(v)}`, rocket: v => `최고 ${won(v)}`, line: v => `최고 ${v}점` };
  for (const b of $('tabs').children) {
    const k = b.dataset.game, [g, w] = pen(b.querySelector('canvas'), 66), path = (p, color, lw) => { g.beginPath(); for (const [x, y] of p) g.lineTo(x * w, y * 66); g.strokeStyle = color; g.lineWidth = lw; g.stroke(); }; b.querySelector('em').textContent = best[k] == null ? '' : says[k](best[k]);
    if (k === 'book') [[.12, .3], [.38, .5], [.64, .74]].forEach(([x, h], i) => { g.fillStyle = i === 1 ? UP : '#123d31'; g.fillRect(x * w, 60 - h * 60, w * .18, h * 60); });
    if (k === 'rocket') { for (const y of [.5, .62, .74]) path([[.06, y], [.3, y - .08], [.5, y + .05], [.94, y + .1]], '#93a79a', 2.5); path([[.06, .82], [.4, .8], [.6, .62], [.92, .1]], UP, 5); }
    if (k === 'line') { path([[.06, .7], [.2, .5], [.34, .62], [.48, .48]], PAST, 3); path([[.48, .48], [.62, .36], [.78, .44], [.94, .14]], MINE, 6); }
  }
}
for (const b of $('tabs').children) b.addEventListener('click', () => begin(b.dataset.game));
$('quit').addEventListener('click', front); $('other').addEventListener('click', front); $('again').addEventListener('click', () => begin(kind));
front();
if (ROUNDS[location.hash.slice(1)]) begin(location.hash.slice(1)); // buy.html#rocket starts that game
