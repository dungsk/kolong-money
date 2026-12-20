// 코롱 학습지: every problem is made fresh, from real annual reports and prices (firms.js) or a made-up home whose sums follow the law (auction() of the visit app).
// No screen, no storage. A problem: { skill, ask, rows: [[label, value, struck]], type, ..., answer, steps: [[text, rows it talks about]] }
//   tap: touch a row   pick: one of options   dial: a number within near of the answer   order: touch rows first to last   day: a day of March 2026
import { man, riseNeeded, feeLeft, loanMonthly, monthlyCost } from './core.js';
import { FIRMS } from './firms.js';
import { auction, dayAfter, standsFrom } from '../../kolong-visit/js/core.js';

const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1)), any = (rnd, l) => l[Math.floor(rnd() * l.length)], mix = (rnd, l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = int(rnd, 0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const won = n => man(Math.round(n)), round = (n, to) => Math.round(n / to) * to, year = fy => `${Math.floor(fy / 100)}년`, pct = n => `${Math.round(n * 10) / 10}%`, signed = n => `${n > 0 ? '+' : ''}${Math.round(n)}%`, josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 > 0 ? a : b);
/** Four answers to choose from, the right one among them, never two that look alike. */
function four(rnd, right, wrongs, show, gap) { const l = [right]; for (const w of wrongs) if (l.length < 4 && l.every(x => Math.abs(x - w) >= gap) && show(w) !== show(right)) l.push(w); const o = mix(rnd, l); return { options: o.map(show), answer: o.indexOf(right) }; }

/* ---------- 회사 장부: real firms ---------- */
// three figures on the paper, so that dividing what is printed gives the printed answer
const digits = x => x >= 100 ? Math.round(x).toLocaleString('ko-KR') : x >= 10 ? x.toFixed(1) : x.toFixed(2);
const money = (v, kr) => kr ? (v >= 10000 ? digits(v / 10000) + '조 원' : Math.round(v).toLocaleString('ko-KR') + '억 원') : v >= 100 ? digits(v / 100) + '억 달러' : Math.round(v * 100).toLocaleString('ko-KR') + '만 달러';
const BOOKS = FIRMS.flatMap(f => f.q.map(q => { const [, fy, sales, op, net, per, debt] = q, s = sales.at(-1), o = op ? op.at(-1) : 0, n = net.at(-1); return { f, fy, sales, op, net, s, o, n, per, debt, cash: v => money(v, f.kr) }; })).filter(b => b.op && b.s > 0);
const title = b => `${b.f.name} ${year(b.fy)} 장부`, sound = b => b.o > 0 && b.n > 0 && b.per >= 4 && b.per <= 70 && b.o / b.s < .6, cap = b => b.per * b.n, choose = (rnd, ok) => { for (;;) { const b = any(rnd, BOOKS); if (ok(b)) return b; } };
const three = b => [['매출', b.cash(b.s)], ['영업이익', b.cash(b.o)], ['순이익', b.cash(b.n)]];
const monthName = m => `${Math.floor(m / 12)}년 ${m % 12 + 1}월`, price = (f, v) => f.kr ? Math.round(v).toLocaleString('ko-KR') + '원' : digits(v) + '달러';

function line(rnd) {
  const b = choose(rnd, sound), i = int(rnd, 0, 2);
  return { paper: title(b), rows: three(b), type: 'tap', answer: i, ask: [`${josa(b.f.name, '이', '가')} 물건 팔고 받은 돈 전부는 어느 줄이야?`, '본업으로 벌어서 남긴 돈은 어느 줄이야?', '이자랑 세금까지 다 내고 마지막에 남은 돈은?'][i],
    steps: [['매출은 들어온 돈 전부. 아직 아무것도 안 뺐어', [0]], ['여기서 재료값, 월급, 가겟세를 빼면 영업이익. 본업 성적표야', [1]], ['이자, 세금, 다른 데서 번 돈까지 더하고 빼면 순이익', [2]]] };
}
function margin(rnd) {
  const b = choose(rnd, b => sound(b) && b.o / b.s > .02), a = b.o / b.s * 100;
  return { paper: title(b), rows: three(b), type: 'dial', min: 0, max: 60, step: 1, unit: '원', answer: a, near: Math.max(2, a * .12), ask: `${josa(b.f.name, '은', '는')} 100원어치 팔면 본업에서 몇 원 남겨?`,
    steps: [[`본업으로 남긴 돈은 영업이익 ${b.cash(b.o)}`, [1]], [`매출 ${b.cash(b.s)} 중에 그만큼이니까 나누기`, [0]], [`100원 팔아서 ${Math.round(a * 10) / 10}원. 이게 영업이익률 ${pct(a)}`, []]] };
}
function growth(rnd) {
  const g = b => (b.s / b.sales.at(-2) - 1) * 100, b = choose(rnd, b => Math.abs(g(b)) >= 8 && Math.abs(g(b)) < 150), a = g(b), old = b.sales.at(-2);
  return { paper: title(b), rows: [['그 전해 매출', b.cash(old)], ['올해 매출', b.cash(b.s)]], type: 'pick', ...four(rnd, Math.round(a), [(b.s - old) / b.s * 100, a * 1.7, -a, a / 2.5, a + 24].map(Math.round), signed, 3), ask: '매출이 한 해 동안 몇 % 변했어?',
    steps: [[`변한 돈은 ${b.cash(Math.abs(b.s - old))}${a < 0 ? ' 줄었어' : ' 늘었어'}`, [0, 1]], ['늘 예전 돈으로 나눠. 올해 돈으로 나누면 틀려', [0]], [`그래서 ${signed(a)}`, [1]]] };
}
function per(rnd) {
  const b = choose(rnd, sound), c = cap(b), a = b.per;
  return { paper: title(b), rows: [['회사 전체 값 (시가총액)', b.cash(c)], ['1년 순이익', b.cash(b.n)]], type: 'dial', min: 1, max: 80, step: 1, unit: '년', answer: a, near: Math.max(1.5, a * .13), ask: '지금처럼만 벌면 몇 년 벌어야 회사 값이 돼?',
    steps: [[`회사를 통째로 사면 ${b.cash(c)}`, [0]], [`1년에 ${b.cash(b.n)}씩 버니까 나누기`, [1]], [`${Math.round(a * 10) / 10}년. 이게 PER ${Math.round(a * 10) / 10}배야`, []], [a > 30 ? '높으면 앞으로 더 벌 거라고 다들 기대한다는 뜻이야. 못 벌면 많이 떨어져' : '낮다고 꼭 싼 건 아니야. 이익이 곧 줄 거라고 보는 걸 수도 있어', []]] };
}
function cheap(rnd) {
  const x = choose(rnd, sound), y = choose(rnd, b => sound(b) && b.f !== x.f && b.f.kr === x.f.kr && Math.max(b.per, x.per) / Math.min(b.per, x.per) >= 1.7), a = x.per < y.per ? 0 : 1, l = [x, y];
  return { paper: l.map(b => `${b.f.name} ${year(b.fy)}`).join(', '), rows: l.flatMap(b => [[`${b.f.name} 전체 값`, b.cash(cap(b))], [`${b.f.name} 1년 순이익`, b.cash(b.n)]]), type: 'pick', options: l.map(b => b.f.name), answer: a, ask: '버는 돈에 비해 값이 싼 쪽은?',
    steps: [[`${x.f.name}: 값을 이익으로 나누면 ${Math.round(x.per * 10) / 10}배`, [0, 1]], [`${y.f.name}: 값을 이익으로 나누면 ${Math.round(y.per * 10) / 10}배`, [2, 3]], [`배수가 낮은 ${josa(l[a].f.name, '이', '가')} 싼 쪽. 회사 크기나 주가 한 장 값은 상관없어`, []]] };
}
function wreck(rnd) {
  for (;;) {
    const f = any(rnd, FIRMS), i = int(rnd, Math.max(0, f.p.length - 150), f.p.length - 14), j = i + int(rnd, 3, 13), k = f.p[j] / f.p[i]; if (k < .12 || k > .78) continue;
    const fall = (1 - k) * 100, a = riseNeeded(fall), o = four(rnd, Math.round(a), [fall, fall / 2, a * 2, fall * 1.25, a + 60].map(Math.round), signed, 5); if (o.options.length < 4) continue;
    return { paper: `${f.name} 주가`, rows: [[monthName(f.a + i), price(f, f.p[i])], [monthName(f.a + j), price(f, f.p[j])]], type: 'pick', ...o, ask: `${Math.round(fall)}% 떨어졌어. 본전이 되려면 몇 % 올라야 해?`,
      steps: [[`${price(f, f.p[j])}에서 다시 ${price(f, f.p[i])}까지 가야 해`, [0, 1]], ['이번에는 떨어진 값이 출발점이라 작은 숫자로 나눠', [1]], [`그래서 ${signed(a)}. 떨어진 것보다 늘 더 많이 올라야 해`, []]] };
  }
}
function fee(rnd) {
  const r = any(rnd, [.3, .5, 1, 1.5, 2]), y = any(rnd, [10, 20, 30]), a = feeLeft(r, y);
  return { paper: '펀드 설명서', rows: [['한 해 수수료(보수)', `${r}%`], ['맡기는 기간', `${y}년`], ['수수료가 없었다면', '100만 원']], type: 'dial', min: 40, max: 100, step: 1, unit: '만 원', answer: a, near: 4, ask: '수수료를 떼면 얼마 남아?',
    steps: [[`해마다 남는 건 ${100 - r}%`, [0]], [`그걸 ${y}번 곱해. 어림으로는 ${r} 곱하기 ${y}, 그러니까 ${Math.round(r * y)}%보다 조금 덜 빠져`, [1]], [`${Math.round(a)}만 원 남고 ${Math.round(100 - a)}만 원은 수수료로 나가`, [2]]] };
}
function basket(rnd) {
  for (;;) {
    const m = 12 * int(rnd, 2016, 2024) + int(rnd, 0, 11), l = mix(rnd, FIRMS).map(f => ({ f, r: (f.p[m - f.a + 12] / f.p[m - f.a] - 1) * 100 })).filter(x => x.r > -97 && x.r < 190).slice(0, 5), a = l.reduce((s, x) => s + x.r, 0) / 5; if (l.length < 5 || a < -70 || a > 140) continue;
    return { paper: `${monthName(m)}에 사서 1년`, rows: l.map(x => [x.f.name, signed(x.r)]), type: 'dial', min: -80, max: 150, step: 1, unit: '%', answer: a, near: 7, ask: '다섯 회사에 똑같이 나눠 넣었어. 내 돈 전체는 몇 %?',
      steps: [['똑같이 나눴으니까 그냥 평균이야', []], [`다섯 개를 더하면 ${signed(l.reduce((s, x) => s + x.r, 0))}, 다섯으로 나누면 ${signed(a)}`, [0, 1, 2, 3, 4]], [`제일 망한 ${l.reduce((p, q) => (q.r < p.r ? q : p)).f.name}에 몰빵했으면 ${signed(Math.min(...l.map(x => x.r)))}`, [l.indexOf(l.reduce((p, q) => (q.r < p.r ? q : p)))]]] };
  }
}

/* ---------- 집 계약: made-up homes, real order of the law. Sums in 만 원. ---------- */
const WHO = ['김두식', '박말순', '이창포', '최고봉', '정다운', '한방울', '오만원'], BANK = ['곰표은행', '바위은행', '당근은행', '노을은행'], TRUST = ['한마음신탁', '든든신탁'], date = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, say = s => { const [y, m, d] = s.split('-').map(Number); return `${y}년 ${m}월 ${d}일`; }, march = d => `3월 ${d}일`;

function deed(rnd) {
  const [a, b] = mix(rnd, WHO), [x, y] = mix(rnd, BANK), trust = rnd() < .34, owner = trust ? any(rnd, TRUST) : b;
  const rows = [['표제부', `철근콘크리트 ${int(rnd, 2, 9)}층, ${int(rnd, 33, 84)}㎡`], ['갑구 1', `소유자 ${a}, 2015년`], ['갑구 2', `소유자 ${b}, 2021년 매매`], ...(trust ? [['갑구 3', `수탁자 ${owner}, 2024년 신탁`]] : []), ['을구 1', `${x} 근저당 ${won(round(int(rnd, 8000, 20000), 1000))}, 2015년`, true], ['을구 2', `${y} 근저당 ${won(round(int(rnd, 9000, 30000), 1000))}, 2022년`]];
  const now = trust ? 3 : 2, paid = rows.length - 2, alive = rows.length - 1, [ask, answer] = any(rnd, [['지금 이 집 주인이 적힌 줄은?', now], ['아직 안 갚은 빚은 어느 줄이야?', alive], ['이미 갚고 지운 빚은 어느 줄이야?', paid], ...(trust ? [['집주인이 신탁회사로 넘어간 줄은?', now]] : [])]);
  return { paper: '등기부', rows, type: 'tap', answer, ask, steps: [['갑구는 주인 얘기, 을구는 빚 얘기야', []], [`주인은 갑구 맨 마지막 줄을 봐. 지금은 ${owner}${trust ? '. 신탁회사 동의 없이 계약하면 큰일 나' : ''}`, [now]], ['빨간 줄이 그어진 빚은 이미 갚은 거야', [paid]], ['무서운 건 줄이 안 그어진 빚', [alive]]] };
}
function safe(rnd) {
  const p = 10000 * int(rnd, 3, 9), old = round(p * (.2 + rnd() * .2), 1000), loan = rnd() < .2 ? 0 : round(p * (.1 + rnd() * .3), 1000), prev = rnd() < .35 ? round(p * .12, 1000) : 0, a = p * .8 - loan - prev, struck = rnd() < .5;
  const rows = [['집값', won(p)], ...(struck ? [['2019년 근저당', won(old), true]] : []), [loan ? '2023년 근저당' : '근저당', loan ? won(loan) : '없음'], ...(prev ? [['먼저 들어온 세입자 보증금', won(prev)]] : [])];
  return { paper: '이 집에 전세로 들어간다면', rows, type: 'dial', min: 0, max: p, step: 500, unit: '만', answer: a, near: p * .04, ask: '보증금은 얼마까지 괜찮아?',
    steps: [[`집이 경매로 가면 제값을 못 받아. 80%만 잡으면 ${won(p * .8)}`, [0]], ...(struck ? [['줄 그어진 빚은 이미 갚았으니까 빼지 마', [1]]] : []), [loan || prev ? `나보다 먼저 온 돈 ${won(loan + prev)}을 빼` : '먼저 온 빚은 없어', rows.map((r, i) => i).filter(i => i && !rows[i][2])], [`남는 ${won(a)}까지가 내 자리야. 80%는 법이 아니라 조심하려고 잡은 어림값`, []]] };
}
function tenantSay(t) { return `${say(t.moved)}에 이사, 전입신고, 확정일자`; }
function order(rnd) {
  const day = int(rnd, 5, 20), me = { kind: 'tenant', who: '나', amount: 20000, moved: date(2026, 3, day), reported: date(2026, 3, day), stamped: date(2026, 3, day) }, gap = any(rnd, [-9, -1, 0, 0, 1, 6]);
  const list = [me, { kind: 'mortgage', who: any(rnd, BANK), amount: 15000, date: date(2026, 3, Math.max(1, day + gap)) }, rnd() < .5 ? { kind: 'tax', who: '세무서', amount: 3000, date: date(2025, int(rnd, 2, 11), 28) } : { kind: 'tenant', who: '옆방 사람', amount: 20000, moved: date(2024, 5, 3), reported: date(2024, 5, 3), stamped: date(2024, 5, 3) }];
  const claims = mix(rnd, list), sold = auction({ price: 999999, claims }), answer = sold.steps.filter(s => s.why === 'line').map(s => s.i), at = claims.indexOf(me), bank = claims.findIndex(c => c.kind === 'mortgage');
  return { paper: '경매로 팔린 집에 줄 선 사람들', rows: claims.map(c => [c.who, c.kind === 'tenant' ? tenantSay(c) : c.kind === 'tax' ? `세금 법정기일 ${say(c.date)}` : `근저당 ${say(c.date)}`]), type: 'order', answer, ask: '돈을 먼저 받는 순서대로 눌러 봐',
    steps: [['날짜가 빠른 사람부터 받아', []], [`그런데 내 힘은 전입신고 다음 날 0시에 생겨. 그러니까 ${say(dayAfter(me.moved))}`, [at]], [gap === 0 ? '같은 날 대출은 나보다 앞이야. 하루 차이로 밀려' : gap > 0 ? '은행은 그날이나 그 뒤에 왔으니까 내 뒤' : '은행이 먼저 왔으니까 내 앞', [bank]]] };
}
function day(rnd) {
  const moved = int(rnd, 2, 14), reported = rnd() < .5 ? moved : moved + int(rnd, 1, 9), stamped = any(rnd, [moved, reported, Math.max(1, moved - 1), reported + int(rnd, 2, 5)]), from = +standsFrom({ moved: date(2026, 3, moved), reported: date(2026, 3, reported) }).slice(8), a = Math.max(from, stamped);
  return { paper: '3월 내 이사 기록', rows: [['이사한 날', march(moved)], ['전입신고한 날', march(reported)], ['확정일자 받은 날', march(stamped)]], type: 'day', answer: a, ask: '경매 때 내 자리(우선변제권)가 생기는 날은?',
    steps: [['셋 다 있어야 줄을 설 수 있어', [0, 1, 2]], [`이사랑 전입신고가 다 끝난 다음 날 0시부터 힘이 생겨. 그러니까 ${march(from)}`, reported > moved ? [1] : [0, 1]], [stamped > from ? `확정일자가 더 늦으니까 ${march(stamped)}까지 기다려야 해` : `확정일자는 그 전에 받아 뒀으니까 ${march(a)} 그대로`, [2]]] };
}
function got(rnd) {
  const sale = 10000 * int(rnd, 3, 8), dep = Math.max(18000, round(sale * (.5 + rnd() * .4), 1000)), bank = round(sale * (.2 + rnd() * .45), 1000), after = rnd() < .3, claims = [{ kind: 'mortgage', who: '은행', amount: bank, date: after ? '2026-03-20' : '2023-05-10' }, { kind: 'tenant', who: '나', amount: dep, moved: '2026-03-02', reported: '2026-03-02', stamped: '2026-03-02' }], a = auction({ price: sale, claims }).rows[1].got;
  return { paper: '집이 경매로 팔렸다', rows: [['팔린 값', won(sale)], ['은행 근저당', `${won(bank)}, ${say(claims[0].date)}`], ['내 보증금', `${won(dep)}, 전입 ${say('2026-03-02')}`]], type: 'dial', min: 0, max: round(dep, 1000), step: 500, unit: '만', answer: a, near: dep * .05, ask: '나는 얼마 돌려받아?',
    steps: [[after ? '내가 은행보다 먼저 왔어. 그러니까 내가 먼저 받아' : `은행이 먼저 왔으니까 ${won(Math.min(bank, sale))}을 먼저 가져가`, [1, 2]], [after ? `팔린 값이 ${won(sale)}` : `${won(sale)}에서 빼면 ${won(Math.max(0, sale - bank))} 남아`, [0]], [a >= dep ? '내 보증금보다 많이 남으니까 다 받아' : `내 보증금 ${won(dep)} 중에 ${won(a)}만 받아. ${won(dep - a)}은 못 받아`, [2]]] };
}
function loan(rnd) {
  const p = 5000 * int(rnd, 2, 10), r = any(rnd, [3.5, 4, 4.5, 5]), a = loanMonthly(p, r, 30), each = loanMonthly(10000, r, 30);
  return { paper: '주택 담보 대출', rows: [['빌리는 돈', won(p)], ['금리', `연 ${r}%`], ['갚는 기간', '30년, 매달 똑같이']], type: 'pick', ...four(rnd, Math.round(a), [p / 360, a * 1.5, a * 2, a * .75, a * .5].map(Math.round), n => `${n.toLocaleString('ko-KR')}만 원`, 6), ask: '한 달에 얼마씩 갚아?',
    steps: [['외울 건 하나. 1억을 30년, 4%로 빌리면 한 달 48만 원', [1, 2]], [`금리가 0.5%p 움직이면 3만 원쯤 움직여. ${r}%면 1억에 ${Math.round(each)}만 원`, [1]], [`${won(p)}이니까 한 달 ${Math.round(a)}만 원. 30년 동안 이자만 ${won(a * 360 - p)}`, [0]]] };
}
function dsr(rnd) {
  const y = 500 * int(rnd, 6, 22), k = rnd() < .7 ? 60 * int(rnd, 1, Math.floor(y * .2 / 60)) : 0, a = (y * .4 - k) / 12;
  return { paper: '은행에서 물어본 것', rows: [['세금 떼기 전 연봉', won(y)], ['다른 대출로 1년에 갚는 돈', k ? won(k) : '없음']], type: 'dial', min: 0, max: round(y * .6 / 12, 10), step: 1, unit: '만', answer: a, near: Math.max(6, a * .07), ask: '집 대출은 한 달에 얼마까지 갚게 해 줘? (은행 DSR 40%)',
    steps: [[`1년에 갚는 돈을 다 합쳐서 연봉의 40%까지. ${won(y * .4)}`, [0]], [k ? `다른 대출에 ${won(k)}을 벌써 쓰고 있으니까 빼` : '다른 대출은 없어', [1]], [`열두 달로 나누면 한 달 ${Math.round(a)}만 원`, []], ['진짜 심사에서는 금리를 실제보다 높여 잡아서 이것보다 적게 나와', []]] };
}
function cost(rnd) {
  const p = 1000 * int(rnd, 21, 60), tax = p * .011, f = p * .004, a = tax + f;
  return { paper: '처음 사는 집', rows: [['집값', won(p)], ['취득세와 지방교육세', '1.1%'], ['복비 상한', '0.4%']], type: 'pick', ...four(rnd, Math.round(a), [p * .004, p * .011, p * .03, p * .05, a * 1.35].map(Math.round), n => won(n), 40), ask: '집값 말고 더 들고 가야 하는 돈은?',
    steps: [[`세금이 ${won(tax)}. 집이 없던 사람이 6억 원 이하, 85㎡ 이하 집을 살 때야`, [0, 1]], [`복비는 많아야 ${won(f)}. 깎아 달라고 해도 돼`, [2]], [`합쳐서 ${won(a)}. 여기에 이사비, 등기 비용이 또 들어`, []]] };
}
function rentvs(rnd) {
  for (;;) {
    const mine = 1000 * int(rnd, 3, 8), dep = 5000 * int(rnd, 3, 7), r = any(rnd, [3.5, 4, 4.5]), rent = 5 * int(rnd, 8, 22), A = monthlyCost({ deposit: dep, loan: dep - mine, loanRate: r, saveRate: 0, rent: 0 }); if (Math.abs(A - rent) / Math.max(A, rent) < .15) continue;
    return { paper: `내 돈은 ${won(mine)}`, rows: [['전세', `보증금 ${won(dep)}`], ['모자란 돈 빌리기', `${won(dep - mine)}, 연 ${r}%`], ['월세', `보증금 ${won(mine)}에 월 ${rent}만 원`]], type: 'pick', options: ['전세', '월세'], answer: A < rent ? 0 : 1, ask: '한 달에 나가는 돈이 적은 쪽은?',
      steps: [[`전세는 빌린 돈 이자가 한 달 값이야. ${won(dep - mine)}의 ${r}%를 열두 달로 나누면 ${Math.round(A)}만 원`, [0, 1]], [`월세는 그대로 ${rent}만 원`, [2]], [`${A < rent ? '전세' : '월세'}가 한 달 ${Math.round(Math.abs(A - rent))}만 원 덜 들어. 보증금을 떼일 위험은 따로 봐야 해`, []]] };
  }
}

const S = (id, track, can, real, url, make) => ({ id, track, can, real, url, make });
export const SKILLS = [
  S('deed', 'home', '등기부에서 주인과 빚 찾기', '인터넷등기소에서 내가 사는 집 등기부 열어 보기', 'https://www.iros.go.kr', deed),
  S('safe', 'home', '안전한 보증금 어림하기', '우리 집 실거래가 찾아서 80% 계산해 보기', 'https://rt.molit.go.kr', safe),
  S('day', 'home', '내 보증금이 지켜지는 날 알기', '내 전입신고 날짜와 확정일자 확인하기', 'https://www.gov.kr', day),
  S('order', 'home', '경매에서 돈 받는 순서 알기', '지금 올라온 경매 물건 하나에서 근저당 날짜 보기', 'https://www.courtauction.go.kr', order),
  S('got', 'home', '경매 나면 얼마 받을지 계산하기', '내 보증금으로 깡통 계산기 돌려 보기', 'can.html', got),
  S('rentvs', 'home', '전세랑 월세 한 달 값으로 견주기', '지금 사는 집 한 달 값 적어 보기', 'rent.html', rentvs),
  S('loan', 'home', '대출 한 달 갚을 돈 어림하기', '은행 앱에서 오늘 금리를 보고 영끌 계산기에 넣기', 'loan.html', loan),
  S('dsr', 'home', '은행이 빌려줄 만큼 알기', '내 대출 전부 모아서 1년에 갚는 돈 더해 보기', 'loan.html', dsr),
  S('cost', 'home', '집 살 때 더 드는 돈 세기', '위택스에서 취득세 미리 계산해 보기', 'https://www.wetax.go.kr', cost),
  S('line', 'stock', '장부에서 매출, 영업이익, 순이익 구별하기', '전자공시에서 내가 아는 회사 사업보고서 열어 보기', 'https://dart.fss.or.kr', line),
  S('margin', 'stock', '장사를 얼마나 잘하는지 계산하기', '자주 가는 가게 회사의 영업이익률 구해 보기', 'https://dart.fss.or.kr', margin),
  S('growth', 'stock', '얼마나 컸는지 제대로 나누기', '내가 가진 주식의 작년, 올해 매출 찾기', 'https://dart.fss.or.kr', growth),
  S('per', 'stock', 'PER이 무슨 뜻인지 계산하기', '관심 있는 회사 시가총액을 순이익으로 나눠 보기', 'https://kind.krx.co.kr', per),
  S('cheap', 'stock', '두 회사 값 견주기', '같은 업종 두 회사 PER 견줘 보기', 'https://kind.krx.co.kr', cheap),
  S('wreck', 'stock', '떨어진 주식이 본전 되는 길 알기', '내 주식 중 제일 떨어진 것, 본전까지 몇 %인지 적기', 'half.html', wreck),
  S('basket', 'stock', '나눠 담았을 때 결과 어림하기', '내 주식에서 제일 큰 하나가 몇 %인지 보기', 'split.html', basket),
  S('fee', 'stock', '수수료가 먹는 돈 어림하기', '내 펀드나 ETF의 총보수를 찾아서 계산기에 넣기', 'fee.html', fee),
];
export const skillOf = id => SKILLS.find(s => s.id === id);
export const problem = (id, rnd = Math.random) => ({ skill: id, ...skillOf(id).make(rnd) });
export const right = (p, x) => p.type === 'dial' ? Math.abs(x - p.answer) <= p.near + 1e-9 : p.type === 'order' ? x.length === p.answer.length && x.every((v, i) => v === p.answer[i]) : x === p.answer;

/* ---------- coming back before it is forgotten ---------- */
export const WAIT = [0, 1, 3, 7, 21, 60], NEED = 3; // days until it comes again, right answers for a stamp
const later = (d, n) => { const [y, m, k] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, k + n)).toISOString().slice(0, 10); };
/** A finished round: passed without a miss goes a step up, with misses it stays and comes back tomorrow. */
export function stamp(s, clean, today) { const lv = clean ? Math.min(WAIT.length - 1, (s?.lv || 0) + 1) : Math.max(1, Math.min(s?.lv || 1, 2)); return { ...s, lv, due: later(today, clean ? WAIT[lv] : 1) }; }
/** What to do today: first what is due, the longest waiting first, then new ones, those missed in the exam before the rest. */
export function plan(state, today, n = 3) {
  const due = SKILLS.filter(s => state[s.id]?.lv && state[s.id].due <= today).sort((a, b) => (state[a.id].due < state[b.id].due ? -1 : 1)), fresh = SKILLS.filter(s => !state[s.id]?.lv).sort((a, b) => (state[b.id]?.weak ? 1 : 0) - (state[a.id]?.weak ? 1 : 0));
  return { due: due.map(s => s.id), list: [...due, ...fresh].slice(0, Math.max(n, 1)).map(s => s.id) };
}
/** Eight problems without help, one of each skill, so before and after can be compared. */
export const exam = (track, rnd = Math.random) => mix(rnd, SKILLS.filter(s => s.track === track)).slice(0, 8).map(s => problem(s.id, rnd));
