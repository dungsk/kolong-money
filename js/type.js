// The wallet face reading: nine quick questions, one of eight Korongs. The scoring is in core.js.
import { moneyType } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
// [question, answer 0, answer 1, Korong's face]. 0/1 by turns: hot or calm, me or others, today or tomorrow
const ASK = [
  ['택배가 왔다. 뭘 샀는지 기억이 안 난다', '과거의 내가 보낸 선물! 뜯자', '그럴 리 없다. 주문 내역부터', 'surprised'],
  ['생각도 못 한 보너스 10만 원이 들어왔다', '내 장바구니로 바로 간다', '누구랑 먹을지부터 정한다', 'love'],
  ['월급이 들어왔다', '오늘 저녁은 좋은 거', '옮겨 둘 통장부터 연다', 'curious'],
  ['1+1인데 하나만 필요하다', '두 개 산다. 안 사면 손해', '하나 값을 계산해 본다', 'curious'],
  ['여행지 기념품 가게에 들어왔다', '내 자석 하나 고른다', '줄 사람 이름을 세어 본다', 'main'],
  ['비상금이 50만 원 있다. 그런데 휴가다', '지금이 바로 비상이다', '비상금은 없는 돈이다', 'sulky'],
  ['친구가 산 게 너무 좋아 보인다', '"링크 좀"', '별 한 개짜리 후기부터 읽는다', 'mung'],
  ['오늘은 고기 굽는 날', '혼자 구워야 다 내 거', '여럿이 구워야 맛있다', 'love'],
  ['오늘 500만 원, 아니면 10년 뒤 1,000만 원', '오늘 500만 원', '10년 뒤 1,000만 원', 'surprised'],
];
const TYPES = [
  { n: '지름신 코롱', c: '#e3243b', one: '고민은 배송만 늦출 뿐', signs: ['택배 기사님과 눈인사를 한다', '안 뜯은 상자가 하나는 있다', '장바구니를 비우는 방법은 결제다'], leak: '새벽 1시의 결제 버튼', tip: '장바구니에 하루만 재워 두기', pal: 7 },
  { n: '할인 사냥꾼 코롱', c: '#c04a08', one: '안 사면 100% 할인인 건 알지만', signs: ['필요해서가 아니라 싸서 샀다', '휴지는 3년 치가 있다', '품절 임박에 심장이 뛴다'], leak: '무료 배송 맞추려고 담은 것', tip: '할인율 말고 낼 돈만 보기', pal: 6 },
  { n: '내가 쏜다 코롱', c: '#5b2bd6', one: '계산대 앞에서 제일 빠르다', signs: ['"오늘은 내가" 하고 카드를 꺼낸다', '더치페이는 왠지 서운하다', '다음 날 아침에 앱을 열고 놀란다'], leak: '2차', tip: '한 달 쏘는 돈을 미리 정해 두기', pal: 5 },
  { n: '선물 창고 코롱', c: '#c92f68', one: '줄 생각에 이미 신났다', signs: ['석 달 뒤 생일 선물이 벌써 있다', '예쁜 걸 보면 누가 떠오른다', '정작 내 양말엔 구멍이 있다'], leak: '"이거 누구 주면 좋겠다"', tip: '올해는 나한테도 하나 주기', pal: 4 },
  { n: '장비병 코롱', c: '#1c7f8c', one: '시작은 장비가 반이다', signs: ['비교표를 열두 줄 만들었다', '캠핑은 한 번, 장비는 풀세트', '후기는 다 외웠는데 아직 못 골랐다'], leak: '"사는 김에 윗급으로"', tip: '빌려서 세 번 써 보고 사기', pal: 3 },
  { n: '자린고비 코롱', c: '#7a6a2f', one: '굴비는 쳐다보는 것', signs: ['포인트 유효 기간을 외운다', '"집에 있잖아"가 입버릇이다', '커피는 회사 커피가 제일 맛있다'], leak: '아끼느라 안 쓰고 버린 쿠폰', tip: '한 달에 한 번은 나한테 쏘기', pal: 2 },
  { n: '총무 코롱', c: '#178a50', one: '정산은 30초 안에', signs: ['1/7을 암산한다', '모임 통장 이름을 직접 지었다', '10원까지 맞아야 잠이 온다'], leak: '나머지 4원은 늘 내가 낸다', tip: '가끔은 남이 계산하게 두기', pal: 1 },
  { n: '우리 집 재무부 코롱', c: '#1f4fd1', one: '예산안이 통과돼야 치킨이 온다', signs: ['가계부에 색깔이 있다', '가족 통신비까지 내가 바꿔 놨다', '"그거 올해 예산에 없어"'], leak: '계획을 짜느라 놓친 특가', tip: '이유 없이 써도 되는 돈도 예산에 넣기', pal: 0 },
];
const SIDES = [['지른다', '따져 본다'], ['나한테', '남한테'], ['오늘', '내일']];
const faces = [...new Set(ASK.map(q => q[3]))].map(f => { const i = new Image(); i.src = `sprites/${f}.webp`; return i; }); // loaded ahead: people answer fast
let got = [], me = null;
const doll = i => el('span', { className: 'mini' }, el('img', { src: 'sprites/main.webp', alt: '', loading: 'lazy' }), el('img', { src: `img/type-${i}.svg`, alt: '', loading: 'lazy' }));
const screen = id => { for (const k of ['start', 'ask', 'got']) $(k).hidden = k !== id; };
function ask() {
  const i = got.length, [q, a, b, f] = ASK[i]; screen('ask'); document.body.dataset.q = i % 3;
  $('step').replaceChildren(...ASK.map((_, k) => el('i', { className: k < i ? 'on' : k === i ? 'now' : '' }))); $('q').textContent = q; $('face').src = `sprites/${f}.webp`;
  [a, b].forEach((t, k) => { $('two').children[k].textContent = t; }); $('undo').hidden = !i; $('q').focus({ preventScroll: true });
  if (i) { const box = $('ask'); box.classList.remove('in2'); void box.offsetWidth; box.classList.add('in2'); }
}
function show(id, score) {
  const t = TYPES[id]; me = { ...t, id }; screen('got'); document.body.dataset.q = ''; document.body.style.setProperty('--main', t.c);
  $('you').textContent = score ? '내 지갑 관상은' : '이런 코롱이도 있어요'; $('name').textContent = t.n; $('one').textContent = t.one; $('prop').src = `img/type-${id}.svg`; $('signs').replaceChildren(...t.signs.map(s => el('li', { textContent: s })));
  $('more').replaceChildren(...[['돈이 새는 곳', t.leak], ['이거 하나만', t.tip], ['지갑 짝꿍', TYPES[t.pal].n]].flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })]));
  $('sides').hidden = !score; $('again').textContent = score ? '다시 보기' : '나도 관상 보기';
  if (score) $('sides').replaceChildren(...SIDES.map(([a, b], k) => { const r = score[k] > 1, row = el('p', {}, el('span', { textContent: a, className: r ? '' : 'win' }), el('i'), el('span', { textContent: b, className: r ? 'win' : '' })); row.children[1].style.setProperty('--at', score[k] / 3 * 100 + '%'); return row; }));
  const d = $('doll'); d.classList.remove('in2'); void d.offsetWidth; d.classList.add('in2'); $('name').focus({ preventScroll: true }); scrollTo(0, 0);
}
$('go').addEventListener('click', () => { got = []; ask(); });
[...$('two').children].forEach((b, k) => b.addEventListener('click', () => { got.push(k); navigator.vibrate?.(12); if (got.length < ASK.length) return ask(); const r = moneyType(got); show(r.id, r.score); if (typeof count === 'function') count('type-' + r.id); })); /* global count */
$('undo').addEventListener('click', () => { got.pop(); ask(); });
$('again').addEventListener('click', () => { got = []; ask(); scrollTo(0, 0); });
$('crowd').append(...[4, 2, 0].map(doll));
$('all').append(...TYPES.map((t, i) => { const b = el('button', { type: 'button' }, doll(i), el('b', { textContent: t.n }), el('small', { textContent: t.one })); b.style.setProperty('--c', t.c); b.addEventListener('click', () => show(i)); return b; }));
sender($('send'), 'korong-wallet.png', {
  text: () => `내 지갑 관상은 "${me.n}". ${me.one}. 너는 뭐 나와?`,
  paint: async (g, write) => {
    const [dog, prop] = await Promise.all([picture('sprites/main.webp'), picture(`img/type-${me.id}.svg`)]); g.fillStyle = me.c; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffffff24'; g.beginPath(); g.arc(540, 620, 360, 0, 7); g.fill();
    write('내 지갑 관상은', 110, 46, '#ffffffd0'); write(me.n, 225, 116, '#ffe27a'); const x = 220, y = 265, k = 1; g.drawImage(dog, x + 95 * k, y + 110 * k, 451 * k, 512 * k); g.drawImage(prop, x, y, 640 * k, 700 * k);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(60, 1000, 960, 230, 36); g.fill(); write(me.one, 1078, 52, '#1c1b22'); me.signs.slice(0, 2).forEach((s, i) => write(s, 1145 + i * 54, 38, '#5d5a68')); write('지갑 관상, dungsk.github.io/kolong-money/type.html', 1300, 32, '#ffffffcc');
  },
});
