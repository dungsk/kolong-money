import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openMarket, CUES, EXAMS, examStory } from '../js/core.js';

const data = JSON.parse(readFileSync(new URL('../js/market.json', import.meta.url), 'utf8')), M = openMarket(data);
const seeded = n => () => { n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const only = (cue, v = 1) => CUES.map(c => c === cue ? v : 0), find = (name, year) => data.cards.map((_, i) => M.card(i)).find(c => c.name === name && c.year === year);

// a market small enough to work out by hand: 2 years, 3 firms, flat for a year, then one move in the first month of each holding year
const year = (...first) => [...Array(12).fill(0), ...first.flatMap(r => [r, ...Array(11).fill(0)])];
const tiny = openMarket({ from: 2010 * 12 + 5, firms: [['가', '빵', 0, year(1000, 0)], ['나', '떡', 0, year(0, 500)], ['다', '면', 0, year(-500, -500)]],
  cards: [[0, 0, [10, 30], [1, 2], 10, 50, 1], [1, 0, [10, 20], [1, 2], 20, 50, 0], [2, 0, [10, 10], [1, -2], 0, -1, 0], [0, 1, [30, 30], [2, 2], 10, 50, 1], [1, 1, [20, 60], [2, 2], 20, 50, 0], [2, 1, [10, 12], [1, 2], 5, 50, 0]] }, 1);

test('a card shows what the report said: Nvidia and Apple against their own 10-K', () => {
  const n = find('엔비디아', 2023); assert.deepEqual([n.sales.at(-1), n.net.at(-1)], [27000, 4370]); // fiscal January 2023: 26,974 and 4,368
  const a = find('애플', 2020); assert.deepEqual(a.sales, [229000, 266000, 260000]); assert.deepEqual(a.net, [48400, 59500, 55300]); assert.equal(a.past.length, 13); assert.ok(a.past.at(-1) === 1);
  assert.ok(Math.abs(1 / a.past[0] - 1.86) < .04, 'Apple returned about 86% with dividends from June 2019 to June 2020');
});
test('the clone buys the firms its habits like best, and the money follows them', () => {
  const grow = tiny.exam(only('grow'), 0, 2); // year one: firm 0 tripled its sales and then doubled; year two: firm 1 tripled its sales, then +50%
  assert.deepEqual(grow.picks.map(p => p.name), ['가', '나']); assert.equal(grow.line.length, 25); assert.equal(grow.line[0], 1); assert.equal(grow.line[1], 2); assert.equal(grow.line.at(-1), 3); assert.equal(grow.fall, 0);
  const slow = tiny.exam(only('grow', -1), 0, 1); assert.equal(slow.line.at(-1), .5); assert.equal(slow.fall, -.5); assert.equal(slow.picks[0].rise, -.5);
  assert.deepEqual(tiny.exam(only('cheap'), 0, 1).picks.map(p => p.name), ['가']); // a loss is never cheap
  assert.deepEqual(tiny.exam(only('debt'), 0, 1).picks.map(p => p.name), ['다']); // more debt than it owns counts as the most
});
test('buying everything is the plain average', () => assert.ok(Math.abs(tiny.all(0, 1).line.at(-1) - (2 + 1 + .5) / 3) < 1e-12));
test('an exam never looks at the year it is being tested on', () => { // changing what happens later must not change what is bought
  const twisted = structuredClone(data); for (const f of twisted.firms) for (let i = 0; i < f[3].length; i++) if (f[2] + i >= 8 * 12 + 12) f[3][i] = -f[3][i];
  const w = [1, .5, -.3, .8, .2, -.6, .1, .4]; assert.deepEqual(openMarket(twisted).exam(w, 8, 9).picks.map(p => p.name).sort(), M.exam(w, 8, 9).picks.map(p => p.name).sort());
});
test('taught by someone with one clear habit, the clone finds it', () => {
  let right = 0;
  for (let s = 1; s <= 40; s++) {
    const rnd = seeded(s), j = s % CUES.length, sign = s % 2 ? 1 : -1, ids = M.deal(rnd, 20, []); assert.equal(new Set(ids).size, 20);
    const r = M.learn(ids.map(i => [i, M.cues(i)[j] * sign > 0])), top = r.w.map(Math.abs).indexOf(Math.max(...r.w.map(Math.abs))); if (top === j && Math.sign(r.w[j]) === sign) right++;
  }
  assert.ok(right >= 34, `found ${right} of 40`);
});
test('the report counts the answers as they were given and checks itself on answers it has not seen', () => {
  const ids = M.deal(seeded(3), 20, []), up = CUES.indexOf('up'), r = M.learn(ids.map(i => [i, M.cues(i)[up] > 0])), t = r.tally[up];
  assert.equal(t.more[0], t.more[1]); assert.equal(t.less[0], 0); assert.ok(t.more[1] > 3 && t.less[1] > 3); assert.ok(r.hit > r.same, 'a clear habit is easier than always saying the same');
  const coin = seeded(9); let gap = 0; for (let k = 0; k < 20; k++) { const q = M.learn(M.deal(coin, 20, []).map(i => [i, coin() < .5])); gap += q.hit - q.same; } assert.ok(gap / 20 < 1, 'coin flips must not look like a habit');
  assert.doesNotThrow(() => M.learn(ids.map(i => [i, true])));
});
test('the market holds who was really in the index, under the right name', () => { // each of these was wrong once
  for (const [name, year] of [['메타(페이스북)', 2016], ['디즈니', 2014], ['구글(알파벳)', 2013], ['엑슨모빌', 2015], ['블랙록', 2021]]) assert.ok(find(name, year), name + ' ' + year);
  const bank = find('트루이스트', 2014); assert.ok(bank.sales.at(-1) > 5000, 'BBT once was a small bank that took the ticker'); const cards = data.cards.map((_, i) => M.card(i));
  assert.equal(new Set(data.cards.map(c => data.firms[c[0]][4] + c[1])).size, data.cards.length, 'a firm is in a year once'); assert.ok(cards.every(c => c.net.at(-1) <= c.sales.at(-1)), 'fees are not a bank\'s sales');
});
test('PER survives a split between the report and the price', () => { // price / earnings per share worked out by hand from the 10-K
  for (const [name, year, per] of [['애플', 2014, 16.4], ['아마존', 2022, 32.8], ['엔비디아', 2024, 103.6], ['치폴레', 2024, 70.6]]) assert.ok(Math.abs(find(name, year).per / per - 1) < .04, `${name} ${year}: ${find(name, year).per}`);
});
test('someone who always gives the same answer has no habit, and no habit buys everything', () => {
  const r = M.learn(M.deal(seeded(4), 20, []).map(i => [i, true])); assert.ok(r.habits.every(v => v === 0)); assert.deepEqual(M.exam(r.habits, 0, 7).line, M.all(0, 7).line);
});
test('the lesson never shows a year of the sealed exam, and a card keeps its name', () => {
  const ids = M.deal(seeded(8), 400, []); assert.ok(ids.every(i => M.card(i).year < 2011 + EXAMS.real[0])); assert.ok(ids.every(i => M.find(M.name(i)) === i)); assert.equal(M.find('NOPE2011'), undefined);
});
test('what a report card says about two places', () => {
  const s = (mock, real, v = 2, all = 1, tries = 0) => examStory({ mock, real, v, all, tries });
  assert.deepEqual([s(10, 90), s(10, 700), s(10, 700, 2, 1, 5), s(600, 100), s(400, 900), s(400, 600, 1, 2), s(400, 300)], ['both', 'faded', 'crammed', 'late', 'hard', 'under', 'over']);
});
test('cards already answered do not come back', () => { const a = M.deal(seeded(1), 20, []), b = M.deal(seeded(1), 20, a); assert.equal(new Set([...a, ...b]).size, 40); });
test('a thousand clones are the same thousand for everybody, and a rank is a place among them', () => {
  const bare = openMarket({ ...data, crowd: null }), close = (a, b) => assert.ok(a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < .002), 'market.json holds an old crowd: run tools/market/bake.mjs');
  for (const [a, b] of Object.values(EXAMS)) { const now = M.crowd(a, b), made = bare.crowd(a, b); assert.deepEqual(now.order, made.order); for (const k of ['ends', 'low', 'mid', 'high']) close(now[k], made[k]); now.years.forEach((y, i) => close(y, made.years[i])); }
  const c = M.crowd(0, 7); assert.equal(c.ends.length, 1000); assert.ok(Math.abs(c.soFar(6, c.ends[300]) - 301) <= 10);
  assert.equal(c.rank(1e9), 1); assert.equal(c.rank(0), 1000); assert.equal(c.rank(c.ends[0]), 1); assert.ok(Math.abs(c.rank(c.ends[499]) - 500) <= 3);
  assert.equal(c.low.length, 85); assert.ok(c.low.every((v, i) => v <= c.mid[i] && c.mid[i] <= c.high[i]));
});
test('what clone.html says is what the data says', () => {
  const html = readFileSync(new URL('../clone.html', import.meta.url), 'utf8'), says = s => assert.ok(html.includes(s), 'clone.html should say: ' + s);
  assert.ok(readFileSync(new URL('../index.html', import.meta.url), 'utf8').includes('href="clone.html"'), 'index.html does not list clone.html');
  const later = M.pairs().slice(0, 100);
  says(`<b>${Math.round(later.reduce((s, v) => s + v, 0) / 100)}등</b>`); says(`${data.firms.length}개`); says(`${data.cards.length.toLocaleString('ko-KR')}장`);
  const share = y => Math.round(data.cover[y][0] / data.cover[y][1] * 100); says(`2011년에는 ${share(0)}%, 2025년에는 ${share(14)}%`);
  const all = Object.values(EXAMS).map(e => M.all(...e).line.at(-1).toFixed(2)); says(`모의고사 8년에 ${all[0]}배, 진짜 시험 8년에 ${all[1]}배`);
});
