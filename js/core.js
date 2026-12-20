// Pure logic. No DOM, no storage, no network: everything here is checked by tests/core.test.mjs.
const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const korDate = s => { const d = parse(s); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`; };
// the same day some months earlier; the month's last day when it is shorter
function monthsBefore(s, n) {
  const d = parse(s), last = new Date(d.getFullYear(), d.getMonth() - n + 1, 0);
  return ymd(new Date(last.getFullYear(), last.getMonth(), Math.min(d.getDate(), last.getDate())));
}

// up pct%, then down pct%, for so many days. one: the index. two: a product that moves twice as much every day.
export function swing(pct, days) {
  let one = 100, two = 100;
  for (let i = 0; i < days; i++) { const r = (i % 2 ? -pct : pct) / 100; one *= 1 + r; two *= 1 + 2 * r; }
  return { one, two };
}
export const riseNeeded = fall => 100 / (1 - fall / 100) - 100;

// Housing Lease Protection Act, article 3(1): effective from the day after both moving in and registering
export const shieldFrom = (moved, registered) => addDays(moved > registered ? moved : registered, 1);
// article 6(1), 6-3(1): 6 months to 2 months before the end. last is one day early on purpose, to be safe.
export const noticeWindow = end => ({ from: monthsBefore(end, 6), last: addDays(monthsBefore(end, 2), -1) });

// saving: the same amount at the end of every month, interest rate / 12 each month. one entry per year, 0 first
export function grow(monthly, pct, years) {
  const out = [{ paid: 0, total: 0 }]; let total = 0;
  for (let m = 1; m <= years * 12; m++) { total = total * (1 + pct / 1200) + monthly; if (m % 12 === 0) out.push({ paid: monthly * m, total }); }
  return out;
}
export const yearsToDouble = pct => Math.log(2) / Math.log(1 + pct / 100);
export const feeLeft = (pct, years) => 100 * (1 - pct / 100) ** years;
export const worth = (amount, pct, years) => amount / (1 + pct / 100) ** years;
// a home's cost a month, everything in units of 10,000 won: loan interest + interest my own money would have earned + rent
export function monthlyCost({ deposit, loan, loanRate, saveRate, rent }) {
  const owed = Math.min(loan, deposit);
  return (owed * loanRate + (deposit - owed) * saveRate) / 1200 + rent;
}
// article 7-2 and its decree, article 9
export const rentCap = (amount, baseRate) => amount * Math.min(10, baseRate + 2) / 1200;
// Buying an index back then. closes, dates (yyyymmdd numbers): one entry per trading day, from: the day of the first purchase.
// every: the same amount again on the first trading day of each later month. value and put have one entry per day since then.
// peak: the day (counted from the purchase) with the largest profit. No dividends, taxes or fees.
export function whatIf(closes, dates, from, amount, every) {
  const value = [], put = []; let units = 0, paid = 0, peak = 0, peakWon = -Infinity;
  for (let i = from; i < closes.length; i++) {
    if (i === from || (every && Math.floor(dates[i] / 100) !== Math.floor(dates[i - 1] / 100))) { units += amount / closes[i]; paid += amount; }
    value.push(units * closes[i]); put.push(paid);
    if (value.at(-1) - paid > peakWon + 1e-9) { peakWon = value.at(-1) - paid; peak = i - from; }
  }
  return { paid, now: value.at(-1), value, put, peak, peakWon };
}
// a loan paid back with the same amount every month
export function loanMonthly(loan, pct, years) { const m = pct / 1200, n = years * 12; return m ? loan * m / (1 - (1 + m) ** -n) : loan / n; }
// after so many months: how much was paid, how much of it was interest, what is still owed
export function loanAfter(loan, pct, years, months) {
  const pay = loanMonthly(loan, pct, years); let owed = loan, interest = 0;
  for (let i = 0; i < months; i++) { const t = owed * pct / 1200; interest += t; owed -= pay - t; }
  return { paid: pay * months, interest, owed };
}
// a Korean savings account, simple interest, in won. once: all of it on the first day, else the same amount every month. hoped: the rate times everything put in
export function bankInterest({ put, rate, months, once }) {
  const gross = Math.floor(put * rate / 1200 * (once ? months : months * (months + 1) / 2)), tax = Math.round(gross * .154), paid = once ? put : put * months;
  return { gross, tax, net: gross - tax, paid, hoped: paid * rate / 1200 * months };
}
// the score table of the housing supply rules, annex 1 (2024-12-18). home: full years without a home, -1 when the count has not started (under 30 and never married).
// family: 0 to 6. save: 0 under 6 months, 1 under a year, then full years + 1. spouse: 0 none, 1 under a year, 2 under two, 3 two or more (half of it counts, 3 points at most)
export function aptScore({ home, family, save, spouse }) {
  const s = { home: home < 0 ? 0 : Math.min(32, 2 + 2 * home), family: 5 + 5 * Math.min(6, family), save: Math.min(17, Math.min(17, save + 1) + spouse) };
  return { ...s, total: s.home + s.family + s.save };
}
// after quitting, in units of 10,000 won. sev: 30 days of the average daily wage for every year, only after a full year. days: until nothing is left
export function quitRun({ cash, wage, years, spend, income }) {
  const sev = years >= 1 ? wage * 12 / 365 * 30 * years : 0, out = (spend - income) * 12 / 365;
  return { sev, days: out > 0 ? (cash + sev) / out : Infinity };
}
// a home sold at this share of its price. The bank and earlier tenants are paid before me. need: the share that has to come in before I lose nothing
export function depositBack({ price, bank, prev, mine, at }) {
  const got = Math.max(0, Math.min(mine, price * at - bank - prev));
  return { got, lost: mine - got, need: (bank + prev + mine) / price };
}
// nagging by the line: [{price, n: how many times}] in won. Saying it again costs half as much more. gift: the new year money I already got
export function nagBill(list, gift) {
  const costs = list.map(l => l.price * (l.n + .5 * (l.n - 1))), sum = costs.reduce((a, c) => a + c, 0);
  return { costs, sum, extra: list.reduce((a, l) => a + l.price * .5 * (l.n - 1), 0), gift, due: sum - gift };
}
// little costs that come back: [{won, n: times a month, shut}] in won, the sums in units of 10,000 won
export function leaks(list) {
  const sum = a => a.reduce((s, l) => s + l.won * l.n, 0) / 10000, all = sum(list), kept = sum(list.filter(l => l.shut));
  return { all, kept, open: all - kept };
}
// the type test. answers: 0 or 1, the three sides of me (hot or calm, me or others, today or tomorrow) take turns. score: how many 1s on each side
export function moneyType(answers) {
  const score = [0, 1, 2].map(k => answers.filter((a, i) => i % 3 === k && a).length);
  return { id: score.reduce((s, n) => s * 2 + (n > 1 ? 1 : 0), 0), score };
}
export function man(n) { // n is in units of 10,000 won
  const v = Math.round(n), eok = Math.floor(v / 10000), rest = v % 10000;
  return v ? [eok && eok + '억', rest && rest.toLocaleString('ko-KR') + '만'].filter(Boolean).join(' ') + ' 원' : '0원';
}

// what the desk (kolong-desk) collects from localStorage 'kolong-quiz' and asks again 3 days later
export const quizCard = (p, today) => ({ key: 'money:' + p.id, title: p.title, q: p.q, a: p.a, url: p.url, at: today });
// Lotto 6/45, one game 1,000 won. WAYS[r]: how many of the 8,145,060 tickets win rank r. Half of the sales goes to prizes; ranks 4 and 5 are fixed,
// the rest is split 75, 12.5 and 12.5 percent. PRIZE is what one winning ticket gets on average under those rules, before tax.
export const LOTTO = (() => {
  const ALL = 8145060, WAYS = [0, 1, 6, 228, 11115, 182780], rest = ALL * 500 - 50000 * WAYS[4] - 5000 * WAYS[5];
  return { ALL, WAYS, PRIZE: [0, rest * .75, rest * .125 / WAYS[2], rest * .125 / WAYS[3], 50000, 5000] };
})();
// 22% of a prize over 2 million won, 33% of the part above 300 million
export const lottoNet = p => p <= 2000000 ? p : p - Math.min(p, 3e8) * .22 - Math.max(0, p - 3e8) * .33;
// one week: my numbers, the six winning ones, the bonus
export function lottoRank(mine, win, bonus) { const n = mine.filter(x => win.includes(x)).length; return n === 6 ? 1 : n === 5 ? (mine.includes(bonus) ? 2 : 3) : n === 4 ? 4 : n === 3 ? 5 : 0; }
export function lottoPick(rnd, n = 6) { const a = []; while (a.length < n) { const x = 1 + Math.floor(rnd() * 45); if (!a.includes(x)) a.push(x); } return a; }
// weeks until the first rank 1, playing the same number of games every week. r: one random number, 0 to 1
export function lottoWait(games, r) { return Math.max(1, Math.ceil(Math.log(1 - r) / (games * Math.log(1 - 1 / LOTTO.ALL)))); }
// Chart signals on daily closes: the days each one appeared, from day SIGN_FROM on (the longest one looks back half a year)
export const SIGN_FROM = 130;
export function signDays(c, dates, id) {
  const mean = (i, k) => { let s = 0; for (let j = i - k + 1; j <= i; j++) s += c[j]; return s / k; };
  const rsi = i => { let u = 0, d = 0; for (let j = i - 13; j <= i; j++) { const x = c[j] - c[j - 1]; if (x > 0) u += x; else d -= x; } return 100 * u / (u + d || 1); };
  const cross = (a, b, up) => i => { const was = mean(i - 1, a) - mean(i - 1, b), now = mean(i, a) - mean(i, b); return up ? was <= 0 && now > 0 : was >= 0 && now < 0; };
  const SIGN = {
    gold: cross(5, 20, true), gold60: cross(20, 60, true), dead: cross(5, 20, false),
    cold: i => rsi(i) < 30 && rsi(i - 1) >= 30, hot: i => rsi(i) > 70 && rsi(i - 1) <= 70,
    red5: i => [0, 1, 2, 3, 4].every(k => c[i - k] < c[i - k - 1]) && c[i - 5] >= c[i - 6],
    high: i => { const top = (a, b) => Math.max(...c.slice(a, b)); return c[i] > top(i - 120, i) && c[i - 1] <= top(i - 121, i - 1); },
    crash: i => c[i] / c[i - 1] < .97,
    friday: i => { const d = dates[i]; return new Date(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100).getDay() === 5; },
    any: () => true,
  };
  const out = []; for (let i = SIGN_FROM; i < c.length; i++) if (SIGN[id](i)) out.push(i); return out;
}
// how often the close was higher h trading days later
export function signOdds(c, at, h) {
  const rows = at.filter(i => i + h < c.length).map(i => ({ i, rise: c[i + h] / c[i] - 1 })), up = rows.filter(r => r.rise > 0).length;
  return { n: rows.length, up, share: up / rows.length, mean: rows.reduce((a, r) => a + r.rise, 0) / rows.length, rows };
}
// picking n days blindly strays this far from the usual share 19 times out of 20
export const luck = (n, share) => 2 * Math.sqrt(share * (1 - share) / n);
// buy.html: real firms { a: first month, p: month-end closes, q: yearly reports }. Months are year * 12 + month - 1.
export const riseOf = (f, m, h = 12) => f.p[m - f.a + h] / f.p[m - f.a] - 1;
const take = (list, rnd) => list.splice(Math.floor(rnd() * list.length), 1)[0];
const room = (f, m) => m - f.a >= 24 && m - f.a + 12 < f.p.length; // two years of chart before, one after
const mix = (list, rnd) => { const from = [...list], out = []; while (from.length) out.push(take(from, rnd)); return out; };
// picked by chance, never by how it turned out
export function dealBooks(firms, rnd) {
  const some = (kr, n) => { const pool = firms.filter(f => f.kr === kr && f.q.length); return Array.from({ length: n }, () => { const f = take(pool, rnd); return { f, q: f.q[Math.floor(rnd() * f.q.length)] }; }); };
  return mix([...some(1, 2), ...some(0, 3)], rnd);
}
// one of the four at least doubled within the year, the other three stayed under +50%
export function dealRocket(firms, rnd, used) {
  const pool = mix(firms.filter(f => !used.includes(f.id)), rnd);
  for (const f of pool) {
    const when = []; for (let m = f.a; m - f.a + 12 < f.p.length; m++) if (room(f, m) && riseOf(f, m) >= 1) when.push(m);
    if (!when.length) continue;
    const m = when[Math.floor(rnd() * when.length)], rest = pool.filter(g => g !== f && room(g, m) && riseOf(g, m) < .5); if (rest.length < 3) continue;
    const four = mix([f, ...rest.slice(0, 3)], rnd); return { m, four, hit: four.indexOf(f) };
  }
}
export function dealDraw(firms, rnd) {
  const pool = firms.filter(f => f.p.length > 36); return Array.from({ length: 3 }, () => { const f = take(pool, rnd); return { f, m: f.a + 24 + Math.floor(rnd() * (f.p.length - 36)) }; });
}
// in logs, so twice too high and half too low miss by the same
export const drawScore = (mine, real) => Math.round(100 * Math.exp(-2.5 * mine.reduce((s, v, i) => s + Math.abs(Math.log(v / real[i])), 0) / mine.length));
export function fillDraw(line) {
  let last = -1, v = 1; const out = [...line];
  for (let i = 0; i < out.length; i++) if (out[i] != null) { for (let k = last + 1; k < i; k++) out[k] = v + (out[i] - v) * (k - last) / (i - last); last = i; v = out[i]; }
  return out.map((x, i) => i > last ? v : x);
}
export function bookStory(q, rise) {
  const [was, now] = q[4].slice(-2), up = rise > 0 ? 'Up' : 'Down';
  if (rise >= 1) return now < 0 ? 'redRocket' : 'rocket';
  return rise <= -.5 ? 'crash' : (now < 0 ? 'red' : now > was ? 'more' : 'less') + up;
}
export function bigMoney(v, kr) { // kr: 100 million won, else a million dollars
  const n = Math.abs(v), f = (x, d = x < 10) => (d ? Math.round(x * 10) / 10 : Math.round(x)).toLocaleString('ko-KR');
  return (v < 0 ? '-' : '') + (kr ? n >= 10000 ? f(n / 10000) + '조' : f(n, 0) + '억' : n >= 100 ? f(n / 100) + '억' : f(n * 100, 0) + '만');
}
// clone.html: a clone that invests by the habits found in someone's answers. Data: js/market.json, one card per firm and year, bought on June 30 and held for twelve months.
// Each cue is where the firm stood among that year's firms, -1 (least) to 1 (most); a clone is one weight per cue.
export const CUES = ['up', 'grow', 'gain', 'cheap', 'margin', 'debt', 'div', 'size'], EXAMS = { mock: [0, 7], real: [7, 15] }; // June 2011 to June 2018, June 2018 to June 2026
export function openMarket(data, PICKS = 20) {
  const dice = n => () => { n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const path = (f, month, n) => { const [, , a, r] = data.firms[f], out = [1]; for (let k = 0; k < n; k++) out.push(out[k] * (1 + r[month - a + k] / 1000)); return out; };
  const cards = data.cards.map(([f, y, sales, net, per, debt, div], i) => {
    const past = path(f, y * 12, 12), end = past[12], [s0, s1] = sales.slice(-2), [n0, n1] = net.slice(-2), none = null; // unknown: counted as the middle
    return { i, f, y, after: path(f, y * 12 + 12, 12), past: past.map(v => v / end), raw: [end, s1 / s0, (n1 - n0) / s0, per > 0 ? 1 / per : per === 0 ? 0 : none, n1 / s1, debt === -1 ? Infinity : debt < 0 ? none : debt, div, s1] };
  });
  const years = []; for (const c of cards) (years[c.y] ||= []).push(c);
  for (const list of years) {
    for (const c of list) c.x = [];
    CUES.forEach((_, j) => { const known = list.filter(c => c.raw[j] !== null).sort((a, b) => a.raw[j] - b.raw[j]); for (const c of list) c.x[j] = 0; for (let a = 0, b; a < known.length; a = b) { for (b = a; b < known.length && known[b].raw[j] === known[a].raw[j];) b++; for (let k = a; k < b; k++) known[k].x[j] = (a + b) / known.length - 1; } });
  }
  const toss = dice(7), coin = cards.map(toss); // equals are separated by a fixed coin, not by the alphabet
  const likes = (w, list) => { if (!w.some(v => v)) return list; const s = list.map(c => dot(w, c.x)); return list.map((_, i) => i).sort((a, b) => s[b] - s[a] || coin[list[a].i] - coin[list[b].i]).slice(0, PICKS).map(i => list[i]); }; // no habits at all: it buys everything
  function hold(choose, from, to) { // equal parts every June 30, left alone for a year
    const line = [1], bought = []; let fall = 0, top = 1;
    for (let y = from; y < to; y++) { const l = choose(years[y]), v = line.at(-1); bought.push(...l); for (let m = 1; m <= 12; m++) { let s = 0; for (const c of l) s += c.after[m]; const now = v * s / l.length; line.push(now); top = Math.max(top, now); fall = Math.min(fall, now / top - 1); } }
    return { line, fall, bought };
  }
  const named = c => ({ name: data.firms[c.f][0], what: data.firms[c.f][1], year: 2011 + c.y, rise: c.after[12] - 1 });
  const exam = (w, from, to) => { const { line, fall, bought } = hold(l => likes(w, l), from, to); return { line, fall, picks: bought.map(named) }; };
  function fit(rows) { // logistic, pulled toward "no habit" so that twenty answers cannot shout
    const w = Array(CUES.length + 1).fill(0), step = 1.5 / (rows.length + 6);
    for (let t = 0; t < 300; t++) { const g = w.map((v, j) => j < CUES.length ? 1.5 * v : 0); for (const [x, yes] of rows) { const e = 1 / (1 + Math.exp(-dot(w, x))) - yes; for (let j = 0; j < w.length; j++) g[j] += e * x[j]; } for (let j = 0; j < w.length; j++) w[j] -= step * g[j]; }
    return w;
  }
  function learn(answers) { // [[card, bought?], ...]
    const rows = answers.map(([i, yes]) => [[...cards[i].x, 1], yes ? 1 : 0]), yes = rows.filter(r => r[1]).length;
    const hit = rows.filter((r, k) => (dot(fit(rows.filter((_, i) => i !== k)), r[0]) > 0) === !!r[1]).length, count = (j, s) => { const l = rows.filter(r => r[0][j] * s > .2); return [l.filter(r => r[1]).length, l.length]; };
    const w = fit(rows).slice(0, -1), top = Math.max(.6, ...w.map(Math.abs)); // under .6 nothing is loud enough to be called a habit
    return { w, habits: w.map(v => Math.round(v / top * 2) || 0), hit, same: Math.max(yes, rows.length - yes), n: rows.length, yes, tally: CUES.map((_, j) => ({ more: count(j, 1), less: count(j, -1) })) };
  }
  // of three cards drawn, the one that stands out most: a firm that is average in everything teaches nothing
  // only from the years of the mock exam, so that nobody has seen a chart out of the sealed one
  const lesson = cards.filter(c => c.y < EXAMS.mock[1]);
  function deal(rnd, n, seen) {
    const used = new Set(seen), firm = new Set(), out = [];
    while (out.length < n) { const three = Array.from({ length: 3 }, () => lesson[Math.floor(rnd() * lesson.length)]).filter(c => !used.has(c.i) && !firm.has(c.f)).sort((a, b) => dot(b.x, b.x) - dot(a.x, a.x)); if (!three.length) continue; used.add(three[0].i); firm.add(three[0].f); out.push(three[0].i); }
    return out;
  }
  // the same thousand for everybody. Working them out takes a phone seconds, so the two exams come ready in data.crowd; the test works them out again
  const ranked = c => ({ ...c, rank: v => Math.min(1000, 1 + c.ends.filter(e => e > v).length), soFar: (y, v) => Math.min(1000, 1 + 10 * c.years[y].filter(e => e > v).length) });
  function crowd(from, to) {
    const ready = data.crowd?.[from + '-' + to]; if (ready) return ranked(ready);
    const rnd = dice(20261220), bell = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), lines = Array.from({ length: 1000 }, () => exam(CUES.map(bell), from, to).line);
    const order = lines.map((_, i) => i).sort((a, b) => lines[b].at(-1) - lines[a].at(-1)), ends = order.map(i => lines[i].at(-1)), at = p => lines[0].map((_, m) => lines.map(l => l[m]).sort((a, b) => a - b)[p]);
    const years = Array.from({ length: to - from }, (_, y) => lines.map(l => l[y * 12 + 12]).sort((a, b) => b - a).filter((_, i) => i % 10 === 5));
    return ranked({ order, ends, low: at(100), mid: at(500), high: at(899), years });
  }
  const pairs = () => { const at = []; crowd(...EXAMS.real).order.forEach((i, r) => { at[i] = r + 1; }); return crowd(...EXAMS.mock).order.map(i => at[i]); }; // place in the sealed exam, by place in the mock
  const name = i => data.firms[cards[i].f][4] + (2011 + cards[i].y), index = new Map(cards.map(c => [name(c.i), c.i])); // a name for a card that survives new data
  return { exam, learn, deal, crowd, pairs, name, find: n => index.get(n), all: (from, to) => hold(l => l, from, to), cues: i => cards[i].x,
    card: i => { const c = cards[i], [f, y, sales, net, per, debt, div] = data.cards[i]; return { name: data.firms[f][0], what: data.firms[f][1], year: 2011 + y, sales, net, per, debt, div, past: c.past }; } };
}
export function examStory({ mock, real, v, all, tries }) {
  if (mock <= 200 && real <= 200) return 'both';
  if (mock <= 200 && real > 500) return tries ? 'crammed' : 'faded';
  if (mock > 500 && real <= 200) return 'late';
  return real > 800 ? 'hard' : v < all ? 'under' : 'over';
}
