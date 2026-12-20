// Every number an article states about KOSPI is computed again from the arcade's real closes and looked for in the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { riseNeeded, grow, yearsToDouble, feeLeft, worth, rentCap, monthlyCost, man, loanMonthly, loanAfter, leaks, depositBack, quitRun, aptScore, bankInterest, LOTTO, lottoNet, lottoRank, lottoPick, lottoWait, signDays, signOdds, luck } from '../js/core.js';

const ARCADE = new URL('../../kolong-arcade/', import.meta.url), here = existsSync(new URL('kospi.js', ARCADE));
const page = n => readFileSync(new URL(`../${n}.html`, import.meta.url), 'utf8');
const has = (n, ...words) => { const h = page(n).replace(/<[^>]+>/g, ''); for (const w of words) assert.ok(h.includes(w), `${n}.html should say "${w}" (recomputed from kospi.js)`); };
const num = n => Math.round(n).toLocaleString('ko-KR'), pct = (a, b) => Math.round(a / b * 100) + '%';

test('KOSPI numbers in the articles match the data', { skip: !here && 'kolong-arcade is not next to this folder' }, () => {
  const K = new Function(readFileSync(new URL('kospi.js', ARCADE), 'utf8') + ';return KOSPI')();
  const I = createRequire(import.meta.url)('../../kolong-arcade/invest.js');
  const c = K.map(b => b[4]), at = d => K.findIndex(b => b[0] === d), DAYS = 750, ids = I.RUNNERS.map(r => r.id);

  const a = at(20260130), z = at(20261207);
  has('flat', num(c[a]), '-' + Math.round(100 - I.race(c, a, z - a).lev.at(-1)) + '%', '71만 원'); assert.equal(num(c[a]), num(c[z]));

  const n = { all: 0, parts: 0, down: 0, downParts: 0, up: 0, upParts: 0 }, win = {}, last = {}, worst = {};
  for (const i of ids) { win[i] = last[i] = 0; worst[i] = []; }
  for (let f = 119; f + DAYS < c.length; f++) {
    const r = I.race(c, f, DAYS), e = Object.fromEntries(ids.map(i => [i, r[i].at(-1)])), v = Object.values(e), p = e.parts > e.hold ? 1 : 0;
    n.all++; n.parts += p; if (e.hold < 100) { n.down++; n.downParts += p; } else { n.up++; n.upParts += p; }
    for (const i of ids) { if (e[i] === Math.max(...v)) win[i]++; if (e[i] === Math.min(...v)) last[i]++; worst[i].push(I.worst(r[i])); }
  }
  const mid = i => Math.round(worst[i].sort((x, y) => x - y)[n.all >> 1] * 100) + '%';
  has('race', num(n.all) + '번', ...ids.map(i => { const name = I.RUNNERS.find(r => r.id === i).name; return `${name}${pct(last[i], n.all)}${pct(win[i], n.all)}`; }));
  assert.equal(last.hold, 0); assert.ok(worst.lev.sort((x, y) => x - y)[n.all >> 1] > .59);
  has('split', num(n.all) + '번', pct(n.parts, n.all), pct(n.downParts, n.down), pct(n.upParts, n.up), mid('hold'), mid('parts'));

  const top = c[at(20260622)], low = c[at(20261125)], end = c.at(-1);
  assert.equal(top, Math.max(...c)); assert.equal(K.at(-1)[0], 20261218);
  has('half', num(top), num(low), pct(top - low, top), '+' + Math.round(riseNeeded((1 - low / top) * 100)) + '%', num(end), Math.round(riseNeeded((1 - end / top) * 100)) + '%', ...[20, 30, 70].map(x => Math.round(riseNeeded(x)) + '%'));

  const below = c.filter(x => x < end).length, year = K.filter(b => b[0] > 20260100), low12 = at(20200319);
  assert.equal(c[low12], Math.min(...c));
  has('parrot', num(c.length) + '일', num(below) + '일', pct(below, c.length), year.length + '일', year.filter(b => b[4] < end).length + '일', num(c[low12]), (end / c[low12]).toFixed(1) + '배', Math.round((1 - c[low12] / c[low12 - 1]) * 100) + '%', '-' + pct(top - end, top));

  const m = c.slice(1).map((x, i) => [x / c[i], i + 1]).sort((x, y) => y[0] - x[0]), good = m.slice(0, 10), bad = m.slice(-10), all = c.at(-1) / c[0] * 100;
  const without = s => Math.round(s.reduce((v, x) => v / x[0], all));
  for (const v of [Math.round(all), without(good), without(bad)]) assert.ok(page('tendays').includes(`data-v="${v}"`), 'tendays.html button ' + v);
  const near = good.filter(g => bad.some(b => Math.abs(b[1] - g[1]) <= 10)).length, move = d => (Math.abs(c[at(d)] / c[at(d) - 1] - 1) * 100).toFixed(1) + '%';
  has('tendays', num(m.length) + '일', `${near}일은`, move(20260728), move(20260731), move(20260304), move(20260305));
});

test('numbers in the saving and rent articles come out of the same formulas as the toys', () => {
  const g = grow(30, 5, 30), last = g[30].total - g[20].total;
  has('grow', man(g[10].total), man(last), man(g[10].paid), (last / g[10].total).toFixed(1) + '배');
  has('double', (72 / 6) + '년', (72 / 3) + '년', (72 / 18) + '년', yearsToDouble(4).toFixed(1) + '년');
  for (let p = 2; p <= 15; p += .5) assert.ok(Math.abs(72 / p - yearsToDouble(p)) <= 1.01, `double.html says the gap stays within a year, not true at ${p}%`);
  has('fee', `-${Math.round(100 - feeLeft(1, 30))}%`, `${Math.round(100 - feeLeft(.1, 30))}%만`);
  const up = [...page('cash').matchAll(/20\d\d년<\/span>.*?<b>([\d.]+)%/g)].reduce((v, m) => v * (1 + m[1] / 100), 1); // the five yearly rates drawn on the page
  has('cash', Math.round(100 / up) + '만 원', ((up - 1) * 100).toFixed(1) + '%'); assert.ok(worth(103, 2.1, 1) < 101);
  const cap = rentCap(10000, 3.25) * 10000; assert.equal(cap, 437500); has('rent', '43만 7,500원', '5.25%', '3.25%');
  has('rent', Math.round(monthlyCost({ deposit: 20000, loan: 0, loanRate: 0, saveRate: 2.5, rent: 0 })) + '만 원쯤');
});

test('every article has one question with one right answer, a source and a date', () => {
  for (const f of readdirSync(new URL('..', import.meta.url)).filter(f => f.endsWith('.html') && !/^(index|about|buy|clone|school)/.test(f))) {
    const h = page(f.slice(0, -5)), right = +h.match(/data-right="(\d)"/)[1];
    assert.equal(h.match(/data-k="/g).length, 3, f); assert.ok(right < 3, f);
    assert.match(h, /어디서 봤냐면/, f); assert.match(h, /확인한 날: \d{4}년/, f); assert.match(h, /투자 권유나 법률 상담이 아니에요/, f);
    assert.ok(page('index').includes(`href="${f}"`), 'index.html does not list ' + f);
  }
});
test('the loan page says what its own calculator says', () => {
  const m = loanMonthly(30000, 4, 30), five = loanAfter(30000, 4, 30, 60), y20 = loanMonthly(30000, 4, 20); let k = 1;
  while (loanAfter(30000, 4, 30, k).interest - loanAfter(30000, 4, 30, k - 1).interest > m / 2) k++;
  has('loan', man(m), man(m * 360), man(m * 360 - 30000), man(loanAfter(30000, 4, 30, 1).interest), k + '번째', `${Math.floor(k / 12)}년 ${k % 12}개월째`, man(five.paid), man(30000 - five.owed), man(five.interest), man(y20), man(y20 * 240 - 30000), man(loanMonthly(30000, 5, 30)));
});
test('the leak page says what its own calculator says', async () => {
  const START = [...readFileSync(new URL('../js/leak.js', import.meta.url), 'utf8').matchAll(/n: '[^']+', won: (\d+), n0: (\d+)/g)].map(([, won, n]) => ({ won: +won, n: +n })), all = leaks(START).all;
  assert.equal(START.length, 6); const y10 = grow(9, 3, 10)[10];
  has('leak', `${Math.floor(all)}만 ${num(all * 10 % 10 * 1000)}원`, man(9), man(108), man(y10.paid), man(y10.total));
});
test('the type test: ten years from 500 to 1,000', () => {
  has('type', (100 * (2 ** (1 / 10) - 1)).toFixed(1) + '%', (72 / 10).toFixed(1));
});
test('the can page says what its own calculator says', () => {
  const r = depositBack({ price: 30000, bank: 15000, prev: 0, mine: 12000, at: .8 });
  has('can', man(27000), man(24000), man(r.got), man(r.lost)); assert.deepEqual([r.got, r.lost, r.need], [9000, 3000, .9]);
});
test('the quit page says what its own calculator says', () => {
  const from = Object.fromEntries([...page('quit').matchAll(/id="(q\w)" min="[^"]+" max="[^"]+" step="[^"]+" value="([^"]+)"/g)].map(m => [m[1], +m[2]])), me = { cash: from.qc, wage: from.qw, years: from.qy, spend: from.qs, income: from.qi }, d = x => Math.floor(quitRun({ ...me, ...x }).days);
  has('quit', '약 ' + man(quitRun(me).sev), d() + '일을 버텨요', d({ spend: me.spend - 10 }) + '일로 ' + (d({ spend: me.spend - 10 }) - d()) + '일이 늘어요', d({ cash: me.cash + 100 }) + '일이에요');
});
test('the housing score page says what its own calculator says', () => {
  const full = { home: 15, family: 0, save: 16, spouse: 0 }, r = aptScore(full); has('apt', `${r.home}점, ${r.family}점, ${r.save}점을 더하면 ${r.total}점`, `15년을 채워도 ${r.total}층`);
  const top = aptScore({ home: 15, family: 6, save: 16, spouse: 0 }); has('apt', `기간 ${top.home}점, 부양가족 ${top.family}점, 청약통장 ${top.save}점`);
  const a = { home: 3, family: 1, save: 5, spouse: 0 }; has('apt', `한 해에 ${aptScore({ ...a, home: 4, save: 6 }).total - aptScore(a).total}점`);
});
test('the savings page says what its own calculator says', () => {
  const w = n => `${Math.floor(n / 10000)}만 ${num(n % 10000)}원`, m = bankInterest({ put: 300000, rate: 5, months: 12 }), d = bankInterest({ put: 3600000, rate: 5, months: 12, once: true });
  has('jar', w(m.gross), w(m.net), w(d.net), '18만 원', (5 * .846).toFixed(2) + '%'); assert.equal(m.hoped, 180000); assert.ok(d.net / m.net > 1.8 && d.net / m.net < 2);
});
test('lottery: ranks, the odds of the official table, half of the sales paid out', () => {
  const win = [1, 2, 3, 4, 5, 6]; assert.deepEqual([[1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 7], [1, 2, 3, 4, 5, 8], [1, 2, 3, 4, 7, 8], [1, 2, 3, 7, 8, 9], [1, 2, 7, 8, 9, 10]].map(m => lottoRank(m, win, 7)), [1, 2, 3, 4, 5, 0]);
  assert.deepEqual(LOTTO.WAYS.slice(1).map(w => Math.round(LOTTO.ALL / w)), [8145060, 1357510, 35724, 733, 45]);
  assert.ok(Math.abs(LOTTO.WAYS.reduce((a, w, r) => a + w * LOTTO.PRIZE[r], 0) / LOTTO.ALL - 500) < 1e-6);
  for (let i = 0; i < 200; i++) { const p = lottoPick(Math.random, 7); assert.equal(new Set(p).size, 7); assert.ok(p.every(x => x >= 1 && x <= 45)); }
  assert.equal(lottoNet(2000000), 2000000); assert.equal(lottoNet(2e9), 1373000000); assert.ok(lottoWait(5, 0) >= 1 && lottoWait(5, .5) < lottoWait(5, .9) && lottoWait(10, .5) < lottoWait(5, .5));
});
test('the lottery page says what its own calculator says', () => {
  const per = r => LOTTO.WAYS[r] * LOTTO.PRIZE[r] / LOTTO.ALL, man = n => num(Math.round(n / 1e4)), p1 = LOTTO.PRIZE[1];
  has('lotto', num(Math.round(LOTTO.ALL / 5 / 52)) + '년', `${num(Math.round(LOTTO.ALL / 2600))}명 중`, `${Math.round(per(1) / 10) * 10}원은 1등`, `${Math.round(per(2) / 10) * 10}원은 2등`, `${Math.round((per(3) + per(4) + per(5)) / 10) * 10}원이에요`, `${Math.floor(p1 / 1e8)}억 ${man(p1 % 1e8)}만`, `${man(LOTTO.PRIZE[2])}만`, `${man(LOTTO.PRIZE[3])}만`);
  assert.equal(Math.round(100 * (1 - Math.exp(-2600 * 235 / LOTTO.ALL))), 7); assert.ok(LOTTO.ALL / 5 > 1620000);
});
test('chart signals: found where they should be, counted right, and the page says the same', { skip: !here && 'kolong-arcade is not next to this folder' }, () => {
  const flat = Array(200).fill(100), up = flat.map((x, i) => i === 150 ? 96 : i > 150 ? 100 + i : x), dates = flat.map(() => 20261218);
  assert.deepEqual(signDays(up, dates, 'crash'), [150]); assert.equal(signDays(flat, dates, 'gold').length, 0); assert.equal(signDays(flat, dates, 'friday').length, 70); assert.equal(signOdds(up, [150, 190], 5).up, 2); assert.equal(signOdds(up, [199], 5).n, 0);
  const K = new Function(readFileSync(new URL('kospi.js', ARCADE), 'utf8') + ';return KOSPI')(), c = K.map(b => b[4]), d = K.map(b => b[0]), S = (id, h = 20) => signOdds(c, signDays(c, d, id), h), p = x => Math.round(x * 100) + '%';
  const g = S('gold'), any = S('any'), big = S('gold60'), crash = S('crash'), w = luck(g.n, any.share);
  has('chart', `골든크로스 ${p(g.share)}, 아무 날이나 ${p(any.share)}`, `코스피에서 ${g.n}번 떴고`, `${g.up}번 올라 있었어요`, `${p(any.share - w)}에서 ${p(any.share + w)}까지`, `${big.n}번 중 ${big.up}번 올랐어요`, `${crash.n}번 중 ${crash.up}번이었어요`, `${p(crash.share)}예요`); assert.equal(big.up * 2, big.n);
  for (const h of [5, 20, 60]) for (const id of ['gold', 'gold60', 'dead', 'cold', 'hot', 'red5', 'high', 'crash', 'friday']) { const s = S(id, h), b = S('any', h).share; assert.ok(Math.abs(s.share - b) <= luck(s.n, b), `${id} ${h}`); }
});
