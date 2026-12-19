// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swing, riseNeeded, shieldFrom, noticeWindow, quizCard } from '../js/core.js';

test('up and down by the same percent leaves less than before, and twice the move leaves much less', () => {
  const r = swing(10, 2); // 100 -> 110 -> 99, 100 -> 120 -> 96
  assert.equal(r.one.toFixed(6), '99.000000'); assert.equal(r.two.toFixed(6), '96.000000');
  assert.deepEqual(swing(0, 30), { one: 100, two: 100 });
});
test('the rise that brings a loss back to even', () => {
  assert.equal(riseNeeded(50), 100); assert.equal(Math.round(riseNeeded(20)), 25); assert.equal(Math.round(riseNeeded(30)), 43); assert.equal(riseNeeded(0), 0);
});
test('the law protects from the day after both moving in and registering', () => {
  assert.equal(shieldFrom('2027-02-28', '2027-02-28'), '2027-03-01');
  assert.equal(shieldFrom('2027-01-10', '2027-01-20'), '2027-01-21');
  assert.equal(shieldFrom('2027-01-20', '2027-01-10'), '2027-01-21'); // registered early does not help before moving in
});
test('when to ask for a renewal: from 6 months before the end until 2 months before, short months included', () => {
  assert.deepEqual(noticeWindow('2027-06-30'), { from: '2026-12-30', last: '2027-04-29' });
  assert.deepEqual(noticeWindow('2027-04-30'), { from: '2026-10-30', last: '2027-02-27' });
  assert.deepEqual(noticeWindow('2027-08-31'), { from: '2027-02-28', last: '2027-06-29' });
});
test('a question kept for later carries everything the desk needs', () => {
  assert.deepEqual(quizCard({ id: 'flat', title: '제목', q: '왜?', a: '그래서', url: 'https://x/flat.html' }, '2026-12-20'),
    { key: 'money:flat', title: '제목', q: '왜?', a: '그래서', url: 'https://x/flat.html', at: '2026-12-20' });
});
