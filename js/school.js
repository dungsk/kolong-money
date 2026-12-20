// 코롱 돈 학습지, the screen: the exam without help, the lesson for one skill, and what is due today. Problems and the schedule come from drill.js.
import { man } from './core.js';
import { SKILLS, skillOf, problem, right, stamp, plan, exam, WAIT, NEED } from './drill.js';
import { pic } from '../../kolong/js/friends.js';
import { picture, sender } from './share.js';

const $ = id => document.getElementById(id), KEY = 'kolong-school-v1', el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, gap = day => Math.round((Date.parse(day) - Date.parse(ymd())) / 864e5);
const TRACK = {
  home: { name: '집 계약', boss: 'neo', exam: '너 사장한테 털려 보기', grade: ['너 사장 단골손님', '반은 알고 반은 털림', '너 사장이 슬슬 피함', '너 사장 폐업'] },
  stock: { name: '회사 장부', boss: 'kko', exam: '꼬대표 말에 넘어가 보기', grade: ['꼬대표 열혈 투자자', '반은 알고 반은 넘어감', '꼬대표가 슬슬 피함', '꼬대표 상장 포기'] },
};
const gradeOf = n => (n < 3 ? 0 : n < 6 ? 1 : n < 8 ? 2 : 3), FACE = ['happy', 'smug', 'mad', 'cry'];
// { skills: { id: { lv, due, weak, did } }, exams: { home: { first, last } } }
let store = { skills: {}, exams: {} }; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.skills && s.exams) store = s; } catch { /* a fresh book */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private window */ } }, mine = id => store.skills[id] ||= {};
const show = id => { for (const m of document.querySelectorAll('main')) m.hidden = m.id !== id; $(id).focus({ preventScroll: true }); scrollTo(0, 0); };
const log = k => { try { count(k); } catch { /* counter blocked */ } };

/* ---------- cover ---------- */
function cover() {
  history.replaceState(null, '', location.pathname); const p = plan(store.skills, ymd()), began = Object.keys(store.exams).length > 0 || SKILLS.some(s => mine(s.id).lv), first = p.list[0];
  $('lead').textContent = p.due.length ? `잊을 때가 된 게 ${p.due.length}개 있어. 지금 풀면 오래 가` : began ? '틀린 것부터 손으로 풀어 보자' : '먼저 털려 보고, 틀린 것만 배우고, 잊을 때쯤 다시 풀어';
  $('today').textContent = !began ? '집 계약 여덟 문제 털려 보기' : p.due.length ? `오늘 복습 ${p.due.length}장` : first ? `오늘은 이거: ${skillOf(first).can}` : '오늘 할 건 끝. 한 장 더 풀기';
  $('today').onclick = () => !began ? startExam('home') : p.due.length ? lessons(p.due) : lessons([first || SKILLS[Math.floor(Math.random() * SKILLS.length)].id]);
  for (const t of ['home', 'stock']) {
    const box = $(t), l = SKILLS.filter(s => s.track === t), e = store.exams[t], b = box.querySelector('.exam'); box.querySelector('.head b').textContent = `할 수 있는 것 ${l.filter(s => mine(s.id).lv).length}/${l.length}`;
    b.replaceChildren(e ? '다시 털려 보기' : TRACK[t].exam, el('small', {}, e ? (e.last ? `처음 ${e.first}/8, 마지막 ${e.last.n}/8` : `처음에 ${e.first}/8 맞혔어`) : '도움 없이 여덟 문제')); b.onclick = () => startExam(t);
    box.querySelector('ol').replaceChildren(...l.map(s => {
      const m = mine(s.id), n = m.lv ? gap(m.due) : 1, note = m.lv ? (n <= 0 ? '오늘 복습' : `${n}일 뒤에 다시`) + (m.did ? ', 진짜로도 해 봤음' : '') : m.weak ? '털린 곳' : '';
      return el('li', {}, el('button', { type: 'button', onclick: () => lessons([s.id]) }, el('span', {}, s.can), el('i', { role: 'img', ariaLabel: `도장 ${m.lv || 0}개` }, ...WAIT.slice(1).map((_, i) => el('em', { className: i < (m.lv || 0) ? 'on' : '' }))), ...(note ? [el('small', { className: n <= 0 || (m.weak && !m.lv) ? 'hot' : '' }, note)] : [])));
    }));
  }
  show('cover');
}
$('c1').src = pic('neo', 'smug'); $('c2').src = pic('korong', 'wow'); $('c3').src = pic('kko', 'happy');

/* ---------- a sheet ---------- */
let mode, p, queue = [], marks = [], need = NEED, misses = 0, track, answered, asked = [], order = [];
const fmt = (q, v) => q.unit === '만' ? man(Math.round(v)) : q.unit === '%' ? `${v > 0 ? '+' : ''}${Math.round(v)}%` : `${Math.round(v)}${q.unit}`;
const said = q => '정답은 ' + ({ dial: () => fmt(q, q.answer), pick: () => q.options[q.answer], day: () => `3월 ${q.answer}일`, order: () => q.answer.map(i => q.rows[i][0]).join(', '), tap: () => q.rows[q.answer][0] })[q.type]();

function startExam(t) { mode = 'exam'; track = t; queue = exam(t); asked = [...queue]; marks = []; log('school'); sheet(queue.shift()); }
function lessons(ids) { mode = 'lesson'; queue = [...ids]; log('school'); round(); }
function round() { const id = queue[0], lv = mine(id).lv; marks = []; misses = 0; need = lv ? 2 : NEED; if (lv) sheet(problem(id)); else example(id); }

const rowAt = i => $('rows').children[i].firstElementChild, plain = () => { for (const r of $('rows').children) r.firstElementChild.classList.remove('hi'); };
function lay(q, live) {
  p = q; answered = !live; order = []; $('what').textContent = mode === 'exam' ? TRACK[track].name : skillOf(q.skill).can; $('ask').textContent = q.ask; $('paper').textContent = q.paper;
  $('rows').replaceChildren(...q.rows.map(([a, b, gone], i) => {
    const touch = live && (q.type === 'tap' || q.type === 'order'), n = el(touch ? 'button' : 'div', { className: gone ? 'gone' : '' }, el('span', {}, a), el('b', {}, b)); if (touch) { n.type = 'button'; n.onclick = () => q.type === 'tap' ? answer(i) : line(i); } return el('li', {}, n);
  }));
  $('input').replaceChildren(); $('steps').replaceChildren(); $('steps').className = ''; $('mark').hidden = $('next').hidden = true; $('dunno').hidden = !live; dots(); show('sheet');
}
const streak = () => marks.length - 1 - marks.lastIndexOf(false);
function dots() {
  const sat = mode === 'exam', l = sat ? marks : marks.slice(marks.length - streak()), d = $('dots'); d.className = sat ? 'many' : ''; d.ariaLabel = sat ? `여덟 문제 중 ${l.length}개 풀었음` : `${need}번 연속 중 ${l.length}번`;
  d.replaceChildren(...Array.from({ length: sat ? 8 : need }, (_, i) => el('i', { className: l[i] === undefined ? '' : l[i] ? 'o' : 'x' })));
}
function step(i) { const [text, hi] = p.steps[i]; plain(); for (const k of hi) rowAt(k).classList.add('hi'); $('steps').append(el('li', {}, text)); }

/** The first time, Korong does one. One line at a time, so there is something to guess before the next. */
function example(id) {
  lay(problem(id), false); $('what').textContent = '하나는 내가 풀어 볼게'; let i = 0; const b = $('next'); b.hidden = false; b.textContent = '어떻게 풀어?';
  b.onclick = () => {
    if (i === p.steps.length) return sheet(problem(id));
    step(i++); b.textContent = '그다음은?'; if (i === p.steps.length) { $('mark').hidden = false; $('mark').textContent = said(p); ring(); b.textContent = '이제 내가 풀래'; } b.scrollIntoView({ block: 'nearest' });
  };
}
function sheet(q) {
  lay(q, true); const box = $('input'), button = (text, onclick, more) => el('button', { type: 'button', onclick, ...more }, text);
  if (q.type === 'pick') box.append(el('div', { className: 'opts' }, ...q.options.map((o, i) => button(o, () => answer(i)))));
  if (q.type === 'day') box.append(el('div', { className: 'cal' }, ...'일월화수목금토'.split('').map(x => el('span', {}, x)), ...Array.from({ length: 31 }, (_, i) => button(String(i + 1), () => answer(i + 1), { ariaLabel: `3월 ${i + 1}일` })))); // March 2026 starts on a Sunday
  if (q.type === 'dial') {
    // the dial must not start on the answer
    const mid = q.min + Math.round((q.max - q.min) / 2 / q.step) * q.step, at = [mid, q.max, q.min].find(v => !right(q, v)), r = el('input', { type: 'range', min: q.min, max: q.max, step: q.step, ariaLabel: q.ask }), out = el('output'); r.value = at;
    const say = () => { out.textContent = fmt(q, +r.value); r.setAttribute('aria-valuetext', out.textContent); }, move = k => { r.value = +r.value + k * q.step; say(); }; r.oninput = say; say();
    box.append(el('div', { className: 'dial' }, out, el('div', {}, button('-', () => move(-1), { ariaLabel: '조금 줄이기' }), r, button('+', () => move(1), { ariaLabel: '조금 늘리기' })), button('이걸로 할래', () => answer(+r.value), { className: 'go' })));
  }
}
const number = list => p.rows.forEach((_, k) => { const n = rowAt(k), at = list.indexOf(k); n.querySelector('em')?.remove(); if (at >= 0) n.prepend(el('em', {}, String(at + 1))); });
/** order: number the rows as they are touched; a second touch takes it back */
function line(i) { if (answered) return; order = order.includes(i) ? order.slice(0, order.indexOf(i)) : [...order, i]; number(order); if (order.length === p.rows.length) answer(order); }
function ring() { if (p.type === 'tap') rowAt(p.answer).classList.add('ring'); if (p.type === 'order') number(p.answer); const b = $('input').querySelectorAll('.opts button,.cal button')[p.type === 'day' ? p.answer - 1 : p.answer]; b?.classList.add('ring'); }
function answer(x) {
  if (answered) return; answered = true; const ok = x !== null && right(p, x), sat = mode === 'exam', b = $('next'); marks.push(ok); if (!ok) misses++; navigator.vibrate?.(ok ? 20 : [50, 40, 50]);
  if (!ok && x !== null) { if (p.type === 'tap') rowAt(x).classList.add('no'); $('input').querySelectorAll('.opts button,.cal button')[p.type === 'day' ? x - 1 : x]?.classList.add('no'); }
  for (const n of document.querySelectorAll('#input button,#input input,#rows button')) n.disabled = true; $('input').querySelector('.go')?.remove(); ring(); dots(); $('dunno').hidden = true; $('mark').hidden = false;
  $('mark').textContent = ok ? (p.type === 'dial' && Math.abs(x - p.answer) >= p.step ? `맞았어! 딱 계산하면 ${fmt(p, p.answer)}` : '맞았어!') : said(p);
  // in the exam only the mark; in a lesson a miss opens the whole working, a hit only the last line
  if (!sat) { $('steps').className = ok ? 'one' : ''; if (ok) step(p.steps.length - 1); else p.steps.forEach((_, i) => step(i)); plain(); }
  const over = sat ? !queue.length : streak() >= need; b.hidden = false; b.textContent = over ? (sat ? '채점 결과 보기' : '도장 받기') : !sat && !ok ? '알았어, 다른 걸로 또' : '다음 문제';
  b.onclick = () => over ? (sat ? examDone() : roundDone()) : sheet(sat ? queue.shift() : problem(p.skill)); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
}

/* ---------- a stamp, or the mark of the exam ---------- */
function end({ seal, who, title, say, skill, missed = [], more, go }) {
  $('seal').textContent = seal; $('who').src = who; $('title').textContent = title; $('say').textContent = say; $('missed').replaceChildren(...missed.map(s => el('li', {}, s))); $('more').textContent = more; $('more').onclick = go; $('real').hidden = !skill; $('send').hidden = !!skill;
  if (skill) { const a = $('realGo'); a.textContent = skill.real; a.href = skill.url; a.target = skill.url.startsWith('http') ? '_blank' : ''; $('did').checked = !!mine(skill.id).did; $('did').onchange = e => { mine(skill.id).did = e.target.checked; save(); }; }
  show('done');
}
function roundDone() {
  const id = queue.shift(), s = skillOf(id), m = stamp(mine(id), !misses, ymd()); delete m.weak; store.skills[id] = m; save(); const n = gap(m.due), next = queue[0] || plan(store.skills, ymd()).list[0];
  end({ seal: misses ? '해냈음' : '참\n잘했어요', who: pic('korong', misses ? 'happy' : 'love'), title: s.can, say: `이제 할 수 있어. ${n === 1 ? '내일 한 번 더' : `${n}일 뒤에 다시`} 물어볼게`, skill: s, more: next ? `다음: ${skillOf(next).can}` : '표지로', go: () => !next ? cover() : queue.length ? round() : lessons([next]) });
}
let score = 0;
function examDone() {
  score = marks.filter(Boolean).length; const e = store.exams[track], t = TRACK[track], miss = asked.filter((_, i) => !marks[i]).map(q => q.skill), g = gradeOf(score);
  for (const { skill } of asked) { const m = mine(skill); if (miss.includes(skill)) { m.weak = true; if (m.lv) m.due = ymd(); } else delete m.weak; } // a stamped skill missed here comes back today
  store.exams[track] = e ? { ...e, last: { n: score, day: ymd() } } : { first: score, day: ymd() }; save();
  end({ seal: `${score}/8`, who: pic(t.boss, FACE[g]), title: t.grade[g], say: e ? `처음에는 ${e.first}개, 이번에는 ${score}개` : miss.length ? '틀린 것만 배우면 돼' : '배울 게 없네. 다른 쪽도 풀어 봐', missed: miss.map(id => skillOf(id).can), more: miss.length ? '틀린 것부터 배우기' : '표지로', go: () => miss.length ? lessons(miss) : cover() });
}
sender($('send'), 'school.png', { text: () => `나 ${TRACK[track].name} 문제 8개 중에 ${score}개 맞힘. 너는 몇 개나 털리나 보자`, paint: async (g, write) => {
  const t = TRACK[track], k = gradeOf(score), im = await picture(pic(t.boss, FACE[k])); g.fillStyle = '#ffd02e'; g.fillRect(0, 0, 1080, 1350); write('코롱 돈 학습지', 120, 64, '#1d3fb4'); write(`${t.name} 여덟 문제`, 200, 48, '#1a2040');
  g.save(); g.translate(540, 450); g.rotate(-.14); g.strokeStyle = '#d9261f'; for (const [w, r] of [[16, 210], [6, 182]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.translate(-540, -450); write(`${score}/8`, 508, 170, '#d9261f'); g.restore();
  const h = 440, w = h * im.width / im.height; g.drawImage(im, 540 - w / 2, 690, w, h); write(t.grade[k], 1230, 88, '#1a2040'); write('너는 몇 개나 털리나 보자', 1304, 44, '#1d3fb4');
} });

$('dunno').onclick = () => answer(null); $('quit').onclick = $('back').onclick = cover;
function open() { const id = location.hash.slice(1); if (skillOf(id)) lessons([id]); else if (id === 'exam-home' || id === 'exam-stock') startExam(id.slice(5)); else cover(); }
addEventListener('hashchange', () => { if (location.hash) open(); }); open();
