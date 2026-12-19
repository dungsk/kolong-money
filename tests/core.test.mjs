// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swing, riseNeeded, shieldFrom, noticeWindow, quizCard, grow, yearsToDouble, feeLeft, worth, monthlyCost, rentCap, man, whatIf, loanMonthly, loanAfter, leaks, depositBack, quitRun, aptScore, bankInterest, moneyType, nagBill } from '../js/core.js';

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
test('saving the same amount every month grows slowly first and fast later', () => {
  const r = grow(30, 5, 30); // end-of-month deposits, rate / 12 a month: the usual annuity table (155.28, 411.03, 832.26)
  assert.equal(r.length, 31); assert.deepEqual(r[0], { paid: 0, total: 0 });
  assert.equal(r[10].paid, 3600); assert.equal(Math.round(r[10].total), 4658); assert.equal(Math.round(r[20].total), 12331); assert.equal(Math.round(r[30].total), 24968);
  assert.deepEqual(grow(10, 0, 1)[1], { paid: 120, total: 120 });
});
test('years until money doubles, and the rule of 72 stays close', () => {
  assert.equal(yearsToDouble(100), 1); assert.equal(yearsToDouble(2).toFixed(1), '35.0'); assert.equal(yearsToDouble(6).toFixed(1), '11.9'); assert.equal(yearsToDouble(0), Infinity);
});
test('a yearly fee and rising prices both eat what is left', () => {
  assert.equal(feeLeft(1, 1), 99); assert.equal(feeLeft(1, 30).toFixed(1), '74.0'); assert.equal(feeLeft(0, 30), 100);
  assert.equal(worth(100, 100, 1), 50); assert.equal(worth(100, 0, 9), 100);
});
test('what a home costs a month: interest on the loan, interest given up on my own money, and the rent', () => {
  assert.equal(monthlyCost({ deposit: 12000, loan: 6000, loanRate: 4, saveRate: 2, rent: 0 }), 30); // 20 + 10
  assert.equal(monthlyCost({ deposit: 1200, loan: 0, loanRate: 4, saveRate: 3, rent: 50 }), 53);
  assert.equal(monthlyCost({ deposit: 100, loan: 500, loanRate: 12, saveRate: 0, rent: 0 }), 1); // no loan beyond the deposit
});
test('the most a deposit may turn into monthly rent: the lower of 10% and the base rate + 2%', () => {
  assert.equal(rentCap(12000, 3), 50); assert.equal(rentCap(12000, 9), 100);
});
test('money in words people say', () => {
  assert.equal(man(24968), '2억 4,968만 원'); assert.equal(man(10000), '1억 원'); assert.equal(man(437.5), '438만 원'); assert.equal(man(0), '0원');
});
test('what if I had bought back then, once or every month', () => {
  const D = [20260130, 20260202, 20260203, 20260302, 20260303], C = [100, 50, 200, 100, 150];
  const once = whatIf(C, D, 0, 100, false); // 1 share: 100, 50, 200, 100, 150
  assert.equal(once.paid, 100); assert.equal(once.now, 150); assert.equal(once.peak, 2); assert.equal(once.peakWon, 100); assert.deepEqual(once.value, [100, 50, 200, 100, 150]);
  const every = whatIf(C, D, 0, 100, true); // 1 share, then 2 more at 50, then 1 more at 100: 4 shares
  assert.equal(every.paid, 300); assert.equal(every.now, 600); assert.deepEqual(every.put, [100, 200, 200, 300, 300]); assert.equal(every.value[2], 600); assert.equal(every.peak, 2);
  const late = whatIf(C, D, 2, 100, false); assert.equal(late.now, 75); assert.equal(late.peakWon, 0); assert.equal(late.value.length, 3);
});
test('a loan paid back evenly', () => {
  assert.equal(loanMonthly(1200, 0, 1), 100); assert.equal(loanMonthly(30000, 4, 30).toFixed(2), '143.22'); // annuity table: 0.00477415 a month
  const one = loanAfter(1000, 12, 1, 1); assert.equal(one.interest.toFixed(6), '10.000000'); assert.equal((one.paid - one.interest).toFixed(4), (1000 - one.owed).toFixed(4));
  assert.ok(Math.abs(loanAfter(30000, 4, 30, 360).owed) < 1e-6);
});
test('small leaks in a month, prices in won, the answer in units of 10,000 won', () => {
  const list = [{ won: 4500, n: 20, shut: true }, { won: 20000, n: 4, shut: false }, { won: 3500, n: 0, shut: false }];
  assert.deepEqual(leaks(list), { all: 17, kept: 9, open: 8 }); assert.deepEqual(leaks([]), { all: 0, kept: 0, open: 0 });
});
test('nine answers, three for each side of me, make one of eight types', () => {
  assert.deepEqual(moneyType([0, 0, 0, 0, 0, 0, 0, 0, 0]), { id: 0, score: [0, 0, 0] });
  assert.deepEqual(moneyType([1, 0, 0, 1, 0, 1, 0, 0, 1]), { id: 5, score: [2, 0, 2] }, 'calm, for myself, tomorrow');
  assert.equal(moneyType([1, 1, 1, 1, 1, 1, 1, 1, 1]).id, 7); const seen = new Set();
  for (let i = 0; i < 512; i++) seen.add(moneyType([...i.toString(2).padStart(9, '0')].map(Number)).id); assert.equal(seen.size, 8);
});
test('my deposit comes after the bank and the earlier tenants', () => {
  const home = { price: 30000, bank: 10000, prev: 5000, mine: 10000 };
  assert.deepEqual(depositBack({ ...home, at: 1 }), { got: 10000, lost: 0, need: 25000 / 30000 }); assert.equal(depositBack({ ...home, at: .7 }).got, 6000); assert.equal(depositBack({ ...home, at: .4 }).got, 0);
});
test('days after quitting: no severance before a full year, forever when more comes in than goes out', () => {
  const me = { cash: 365, wage: 365, years: .5, spend: 365, income: 0 }; assert.deepEqual([quitRun(me).sev, Math.round(quitRun(me).days * 100) / 100], [0, 30.42]); // one month
  assert.equal(quitRun({ ...me, years: 1 }).sev, 360); assert.equal(quitRun({ ...me, years: 2.5 }).sev, 900); assert.equal(quitRun({ ...me, income: 365 }).days, Infinity); assert.equal(quitRun({ ...me, cash: 0 }).days, 0);
});
test('the housing score, copied from annex 1 of the rules', () => {
  const at = o => aptScore({ home: 0, family: 0, save: 0, spouse: 0, ...o });
  assert.deepEqual([-1, 0, 1, 7, 8, 14, 15].map(home => at({ home }).home), [0, 2, 4, 16, 18, 30, 32]); assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(family => at({ family }).family), [5, 10, 15, 20, 25, 30, 35]);
  // under 6 months 1, under a year 2, 1 year 3, 7 years 9, 8 years 10, 14 years 16, 15 years 17
  assert.deepEqual([0, 1, 2, 8, 9, 15, 16].map(save => at({ save }).save), [1, 2, 3, 9, 10, 16, 17]); assert.equal(at({ home: 15, family: 6, save: 16 }).total, 84);
  assert.equal(at({ save: 5, spouse: 3 }).save, 9); assert.equal(at({ save: 15, spouse: 3 }).save, 17, 'never over 17 together');
});
test('savings interest: the last month only stays a month', () => { // 1,000,000 a month at 5% for a year pays 325,000 before tax and 274,950 after it
  assert.deepEqual(bankInterest({ put: 1e6, rate: 5, months: 12 }), { gross: 325000, tax: 50050, net: 274950, paid: 12e6, hoped: 600000 });
  assert.equal(bankInterest({ put: 12e6, rate: 5, months: 12, once: true }).gross, 600000); assert.equal(bankInterest({ put: 1e6, rate: 12, months: 1 }).gross, 10000);
});
test('a nagging bill: the second time costs half as much more, and new year money comes off', () => {
  const r = nagBill([{ price: 250000, n: 1 }, { price: 50000, n: 3 }], 100000); assert.deepEqual(r.costs, [250000, 200000]); assert.deepEqual([r.sum, r.extra, r.due], [450000, 50000, 350000]);
  assert.equal(nagBill([], 50000).due, -50000);
});
