// 코롱 학습지: the problems are made by a machine, so a machine checks thousands of them against sums worked out another way.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SKILLS, problem, right, stamp, plan, exam } from '../js/drill.js';

const dice = seed => { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }, many = (id, f, n = 400) => { for (let i = 1; i <= n; i++) f(problem(id, dice(i * 977)), i); };
const eok = s => { const m = s.match(/([\d,]+)억/), k = s.match(/([\d,]+)만/); return (m ? +m[1].replace(/,/g, '') * 10000 : 0) + (k ? +k[1].replace(/,/g, '') : 0); };
for (const s of SKILLS) test(`${s.id}: every problem can be answered and explained`, () => many(s.id, p => {
  assert.ok(p.ask && p.paper && p.rows.length >= 2 && p.steps.length >= 2, s.id); const text = JSON.stringify(p); assert.ok(!/NaN|undefined|Infinity|null/.test(text), text);
  for (const [t, hi] of p.steps) { assert.ok(t.length < 78, t); for (const i of hi) assert.ok(p.rows[i], `${s.id} points at no row: ${t}`); }
  if (p.type === 'pick') { assert.ok(p.options.length === 2 || p.options.length === 4, p.options.join()); assert.equal(new Set(p.options).size, p.options.length); assert.ok(p.options[p.answer] !== undefined); }
  if (p.type === 'dial') { assert.ok(p.answer >= p.min && p.answer <= p.max, `${s.id} ${p.answer} outside ${p.min}..${p.max}`); const near = Math.round((p.answer - p.min) / p.step) * p.step + p.min; assert.ok(right(p, near), `${s.id}: the dial cannot reach ${p.answer}`); assert.ok(p.near * 2 < (p.max - p.min) * .4, 'too easy to hit'); }
  if (p.type === 'tap') assert.ok(p.rows[p.answer]); if (p.type === 'day') assert.ok(p.answer > 1 && p.answer <= 31); if (p.type === 'order') assert.deepEqual([...p.answer].sort(), p.rows.map((_, i) => i));
}));
test('a safe deposit, worked out again from what the paper says', () => many('safe', p => { const v = p.rows.filter(r => !r[2]).map(r => eok(r[1])); assert.equal(p.answer, v[0] * .8 - v.slice(1).reduce((a, b) => a + b, 0)); }));
test('the day of 우선변제권, worked out again from the paper', () => many('day', p => { const [m, r, s] = p.rows.map(x => +x[1].match(/월 (\d+)/)[1]); assert.equal(p.answer, Math.max(Math.max(m, r) + 1, s)); }));
test('what comes back from the auction, worked out again', () => many('got', p => { const [sale, bank, dep] = p.rows.map(r => eok(r[1])), first = p.rows[1][1].includes('2023년'); assert.equal(p.answer, Math.min(dep, first ? Math.max(0, sale - bank) : sale)); }));
test('a loan of the same day stands before the tenant, one of the next day behind', () => many('order', p => {
  const at = t => p.rows.findIndex(r => t.test(r[0])), me = at(/^나$/), bank = at(/은행/), d = i => +p.rows[i][1].match(/3월 (\d+)일/)[1]; assert.equal(p.answer.indexOf(bank) < p.answer.indexOf(me), d(bank) <= d(me));
}));
test('the month of a loan: 100 million won for 30 years at 4% is 48', () => many('loan', p => { const n = eok(p.rows[0][1]), r = +p.rows[1][1].match(/[\d.]+/)[0] / 1200, pay = n * r / (1 - (1 + r) ** -360); assert.equal(+p.options[p.answer].replace(/[^\d]/g, ''), Math.round(pay)); }));
test('the recovery is measured from the bottom', () => many('wreck', p => { const [a, b] = p.rows.map(r => +r[1].replace(/[^\d.]/g, '')), said = +p.options[p.answer].replace(/[^\d]/g, ''); assert.ok(Math.abs((a / b - 1) * 100 - said) < 1.5 + said * .012, `${a} ${b} ${said}`); }));
const won = s => { const m = s.match(/([\d,.]+)(조|억|만)/); return +m[1].replace(/,/g, '') * { 조: 1e12, 억: 1e8, 만: 1e4 }[m[2]]; };
test('dividing the printed figures gives the printed answer', () => {
  many('margin', p => assert.ok(right(p, won(p.rows[1][1]) / won(p.rows[0][1]) * 100), JSON.stringify(p.rows))); many('per', p => assert.ok(right(p, won(p.rows[0][1]) / won(p.rows[1][1])), JSON.stringify(p.rows)));
  many('growth', p => { const a = (won(p.rows[1][1]) / won(p.rows[0][1]) - 1) * 100, said = parseFloat(p.options[p.answer]); assert.ok(Math.abs(a - said) < 1.6, `${a} ${said}`); });
  many('cheap', p => { const [a, b, c, d] = p.rows.map(r => won(r[1])); assert.equal(p.answer, a / b < c / d ? 0 : 1); });
});
test('the front page lists the workbook', () => assert.ok(readFileSync(new URL('../index.html', import.meta.url), 'utf8').includes('href="school.html"')));
test('a clean round comes back later and later, a miss comes back tomorrow', () => {
  let s = stamp(undefined, true, '2026-12-20'); assert.deepEqual(s, { lv: 1, due: '2026-12-21' }); s = stamp(s, true, '2026-12-21'); assert.equal(s.due, '2026-12-24'); s = stamp(s, true, '2026-12-24'); assert.equal(s.due, '2026-12-31'); s = stamp(s, false, '2026-12-31'); assert.deepEqual(s, { lv: 2, due: '2027-01-01' });
});
test('today: what is due first, then the weak spots from the exam', () => {
  const p = plan({ loan: { lv: 2, due: '2026-12-19' }, deed: { lv: 1, due: '2026-12-25' }, per: { weak: true } }, '2026-12-20'); assert.deepEqual(p.due, ['loan']); assert.deepEqual(p.list.slice(0, 2), ['loan', 'per']); assert.ok(!p.list.includes('deed'));
  for (const t of ['home', 'stock']) { const e = exam(t, dice(5)); assert.equal(e.length, 8); assert.equal(new Set(e.map(x => x.skill)).size, 8); }
});
