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

// what the desk (kolong-desk) collects from localStorage 'kolong-quiz' and asks again 3 days later
export const quizCard = (p, today) => ({ key: 'money:' + p.id, title: p.title, q: p.q, a: p.a, url: p.url, at: today });
