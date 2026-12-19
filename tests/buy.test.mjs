import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { riseOf, dealBooks, dealRocket, dealDraw, drawScore, fillDraw, bookStory, bigMoney } from '../js/core.js';
import { FIRMS } from '../js/firms.js';

const seeded = n => () => { n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const firm = id => FIRMS.find(f => f.id === id);
test('the data says what the reports said', () => {
  const at = (id, end) => firm(id).q.find(q => q[1] === end);
  // Apple 10-K fiscal 2023: sales 383,285, net income 96,995, diluted EPS 6.13. Nvidia fiscal 2023: 26,974 and 4,368, EPS 1.74
  assert.deepEqual(at('AAPL', 202309).slice(2, 5).map(l => l.at(-1)), [383300, 114300, 97000]);
  assert.deepEqual([at('NVDA', 202301)[2].at(-1), at('NVDA', 202301)[4].at(-1)], [26970, 4368]);
  assert.ok(Math.abs(at('NVDA', 202301)[5] - 232.16 / 1.74) < 2);
  assert.equal(at('005930.KS', 202412)[2].at(-1), 3009000); // Samsung 2024: 300.9 trillion won
});
test('every question has a year of prices after it and no hole in the books', () => {
  for (const f of FIRMS) for (const q of f.q) {
    assert.ok(riseOf(f, q[0]) > -1, f.id); assert.ok(q[2].length >= 2 && q[2].length === q[4].length); assert.ok((q[0] - (Math.floor(q[1] / 100) * 12 + q[1] % 100 - 1)) >= 0, f.id + ' published after the year ended');
  }
  assert.ok(FIRMS.filter(f => !f.kr).every(f => f.p.length > 60), 'a lost summer-time month once cut every US firm to 11 months');
});
test('the rise after a month is taken from that month', () => {
  const f = { a: 100, p: [10, 20, 30, 15] }; assert.equal(riseOf(f, 101, 1), .5); assert.equal(riseOf(f, 101, 2), -.25);
});
test('five books: five different firms, two of them Korean', () => {
  for (let s = 1; s < 200; s++) { const d = dealBooks(FIRMS, seeded(s)); assert.equal(new Set(d.map(x => x.f.id)).size, 5); assert.equal(d.filter(x => x.f.kr).length, 2); assert.ok(d.every(x => x.f.q.includes(x.q))); }
});
test('four charts: the same month, exactly one that doubled, the others nowhere near', () => {
  const where = [0, 0, 0, 0], names = new Set();
  for (let s = 1; s < 400; s++) {
    const d = dealRocket(FIRMS, seeded(s), []), r = d.four.map(f => riseOf(f, d.m)); assert.equal(new Set(d.four.map(f => f.id)).size, 4);
    assert.ok(r[d.hit] >= 1); assert.equal(r.filter(x => x >= .5).length, 1); assert.ok(d.four.every(f => d.m - f.a >= 24)); where[d.hit]++; names.add(d.four[d.hit].id);
  }
  assert.ok(Math.min(...where) > 60, 'the right one sits anywhere'); assert.ok(names.size > 40);
  const first = dealRocket(FIRMS, seeded(5), []), id = first.four[first.hit].id; for (let s = 1; s < 100; s++) assert.ok(!dealRocket(FIRMS, seeded(s), [id]).four.some(f => f.id === id));
});
test('three drawings: two years before and one after', () => {
  for (let s = 1; s < 200; s++) { const d = dealDraw(FIRMS, seeded(s)); assert.equal(new Set(d.map(x => x.f.id)).size, 3); for (const { f, m } of d) assert.ok(m - f.a >= 24 && riseOf(f, m) > -1); }
});
test('a perfect line is 100 points, twice too high is the same miss as half too low', () => {
  assert.equal(drawScore([1, 2, 3], [1, 2, 3]), 100); assert.equal(drawScore([2, 2], [1, 1]), drawScore([.5, .5], [1, 1])); assert.equal(drawScore([2, 2], [1, 1]), 18);
  assert.ok(drawScore([1.1, 1.1], [1, 1]) > 75 && drawScore([9, 9], [1, 1]) < 5);
});
test('a half-drawn line is finished: straight up to the first touch, level after the last', () => {
  assert.deepEqual(fillDraw([null, 2, null, 4, null]), [1.5, 2, 3, 4, 4]); assert.deepEqual(fillDraw([null, null]), [1, 1]);
});
test('what the books said against what the price did', () => {
  const q = (...net) => [0, 0, [], 0, net, 0, 0];
  assert.equal(bookStory(q(5, 9), .2), 'moreUp'); assert.equal(bookStory(q(5, 9), -.2), 'moreDown'); assert.equal(bookStory(q(9, 5), .2), 'lessUp'); assert.equal(bookStory(q(9, 5), -.2), 'lessDown');
  assert.equal(bookStory(q(9, -5), .2), 'redUp'); assert.equal(bookStory(q(-9, -5), -.2), 'redDown'); assert.equal(bookStory(q(-9, -5), 1.5), 'redRocket'); assert.equal(bookStory(q(1, 5), 1), 'rocket'); assert.equal(bookStory(q(1, 5), -.5), 'crash');
});
test('big sums are short enough for a ledger', () => {
  assert.deepEqual([3009000, 11930, 1475, -65670].map(x => bigMoney(x, 1)), ['301조', '1.2조', '1,475억', '-6.6조']);
  assert.deepEqual([383300, 721, 93, -11680, 4].map(x => bigMoney(x, 0)), ['3,833억', '7.2억', '9,300만', '-117억', '400만']);
});
test('the numbers written on the page are the numbers in the data', () => {
  const A = FIRMS.flatMap(f => f.q.map(q => ({ q, r: riseOf(f, q[0]) }))), up = l => Math.round(l.filter(x => x.r > 0).length / l.length * 100), per = (a, b) => A.filter(x => x.q[5] >= a && x.q[5] < b && x.q[5] > 0), grew = x => x.q[4].at(-1) > x.q[4].at(-2);
  const html = readFileSync(new URL('../buy.html', import.meta.url), 'utf8'), says = s => assert.ok(html.includes(s), 'buy.html should say: ' + s);
  says(`${A.length}번`); says(`${FIRMS.length}개`); says(`<b>${up(A)}%</b>`); says(`<b>${up(A.filter(grew))}%</b>`); says(`<b>${up(A.filter(x => !grew(x)))}%</b>`);
  says(`15배 밑은 ${up(per(0, 15))}%`); says(`15배에서 30배는 ${up(per(15, 30))}%`); says(`30배 위는 ${up(per(30, 1e9))}%`);
  assert.ok(readFileSync(new URL('../index.html', import.meta.url), 'utf8').includes('href="buy.html"'), 'index.html does not list buy.html');
  assert.equal(up(A.filter(x => x.q[4].at(-1) < 0)), 55); says('적자 낸 회사도 55%');
});
