// 잔소리 계산서: every nagging line has a price. Tap what I heard, get a receipt. The sum is in core.js.
import { nagBill } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
const WHO = [['엄마 아빠', .5, '가족 할인'], ['이모 삼촌', 1, '정가'], ['먼 친척', 2, '먼 사이 할증'], ['누구신지', 3, '초면 할증']]; // who said it, the rate, what the receipt calls it
const MENU = [ // what they said, its price in units of 10,000 won, what Korong answers for me
  ['살쪘네?', 10, '털이에요'], ['공부는 잘하니?', 5, '잘하는 과목은 점심시간이에요'], ['취업은 했니?', 15, '회사들이 아직 저를 못 찾았대요'], ['만나는 사람 있니?', 15, '지금 만나고 있잖아요, 우리'],
  ['결혼은 언제 할래?', 25, '축의금 먼저 주시면 내일이요'], ['애는 언제 낳니?', 30, '강아지가 먼저 왔어요. 저요'], ['둘째는?', 50, '키워 주실 분 손 들어 주세요'], ['집은 샀니?', 30, '보태 주시면 오늘 계약할게요'],
  ['연봉은 얼마니?', 20, '세뱃돈 받을 만큼은 적어요'], ['반에서 몇 등 하니?', 10, '출석 번호는 앞쪽이에요'], ['머리가 그게 뭐니?', 5, '미용실에서 환불이 안 된대요'], ['옆집 애는 벌써...', 20, '그 집으로 세배하러 갈게요'],
  ['나 때는 말이야', 10, '그때 집값도 같이 말해 주세요'], ['폰 좀 그만 봐라', 5, '지금 계산서 쓰는 중이에요'], ['그거 해서 먹고살겠니?', 20, '지금 먹으러 왔잖아요'], ['다 너 잘되라고 그래', 5, '잘되면 그때 모른 척할게요'],
];
const won = n => { const m = Math.floor(n / 10000), r = Math.round(n % 10000); return `${m ? m.toLocaleString('ko-KR') + '만' : ''}${m && r ? ' ' : ''}${r || !m ? r.toLocaleString('ko-KR') : ''}${m && !r ? ' ' : ''}원`; };
const TIP = [[0, '아직 공짜예요. 들은 말을 눌러 보세요'], [100000, '떡국 한 그릇 값으로 퉁칠게요'], [300000, '이 정도면 과일 상자는 주셔야 해요'], [1000000, '카드 되고요, 할부도 돼요'], [3000000, '가족회의를 열어야 하는 금액이에요'], [Infinity, '이 돈이면 제가 다 해결할게요']];
let who = 1, bill = [], ac = null; // bill: [{m, w, n}] in the order they were said
const price = (m, w) => MENU[m][1] * 10000 * WHO[w][1], sums = () => nagBill(bill.map(l => ({ price: price(l.m, l.w), n: l.n })), +$('gift').value * 10000);
function ding() { // a till: two short bells
  try { ac = ac || new AudioContext(); ac.resume(); for (const [f, d] of [[1568, 0], [2093, .07]]) { const t = ac.currentTime + d, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); } } catch (e) { /* a quiet till */ }
}
function show() {
  [...$('who').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === who)));
  [...$('menu').children].forEach((b, i) => { b.lastChild.textContent = won(price(i, who)); const n = bill.filter(l => l.m === i).reduce((a, l) => a + l.n, 0); b.dataset.n = n || ''; });
  const r = sums(); $('lines').replaceChildren(...bill.map((l, i) => {
    const less = el('button', { type: 'button', textContent: '-', ariaLabel: `${MENU[l.m][0]} 하나 빼기` }); less.addEventListener('click', () => { if (--l.n < 1) bill.splice(i, 1); show(); });
    return el('li', {}, el('b', { textContent: MENU[l.m][0] }), el('span', { textContent: won(r.costs[i]) }), el('small', { textContent: `${WHO[l.w][0]}, ${WHO[l.w][2]}${l.n > 1 ? `, ${l.n}번 말함` : ''}` }), less);
  }));
  $('empty').hidden = bill.length > 0; $('sum').textContent = won(r.sum); $('giftP').textContent = +$('gift').value ? '-' + won(r.gift) : '0원'; $('extra').hidden = !r.extra; $('extraP').textContent = won(r.extra);
  $('dueT').textContent = r.due < 0 ? '남은 잔소리 쿠폰' : '더 받을 돈'; $('due').textContent = won(Math.abs(r.due)); $('tip').textContent = r.due < 0 ? '세뱃돈이 더 많아요. 몇 마디 더 들어 드릴게요' : bill.length && !r.due ? '딱 맞아요. 웃으면서 헤어져요' : TIP.find(t => r.due <= t[0])[1];
  $('barSum').textContent = won(r.sum); $('bar').hidden = !bill.length; $('send').disabled = !bill.length;
}
WHO.forEach(([n, r, why], i) => { const b = el('button', { type: 'button' }, el('b', { textContent: n }), el('small', { textContent: r === .5 ? '반값' : r === 1 ? '정가' : `${r}배` })); b.title = why; b.addEventListener('click', () => { who = i; show(); }); $('who').append(b); });
MENU.forEach(([s, , back], i) => { const b = el('button', { type: 'button' }, el('b', { textContent: s }), el('span')); b.addEventListener('click', () => {
  const l = bill.find(x => x.m === i && x.w === who); if (l) l.n++; else bill.push({ m: i, w: who, n: 1 }); ding(); navigator.vibrate?.(12); $('say').textContent = $('barSay').textContent = back; const B = $('bar'); B.classList.remove('hop'); void B.offsetWidth; B.classList.add('hop'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); const d = $('dog'); d.classList.remove('hop'); void d.offsetWidth; d.classList.add('hop'); show();
}); $('menu').append(b); });
$('gift').addEventListener('input', show); $('clear').addEventListener('click', () => { bill = []; $('gift').value = 0; $('say').textContent = '무슨 말 들었어요?'; show(); $('menu').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
$('bar').addEventListener('click', () => $('paper').scrollIntoView({ behavior: 'smooth', block: 'center' }));
new IntersectionObserver(([e]) => $('bar').classList.toggle('off', e.isIntersecting || e.boundingClientRect.top < 0)).observe($('sumRow')); // the bar steps aside once the real total is on screen
sender($('send'), 'korong-nag.png', {
  text: () => { const r = sums(); return `잔소리 ${bill.reduce((a, l) => a + l.n, 0)}마디, 합계 ${won(r.sum)}. 계좌로 보내 주세요`; },
  paint: async (g, write) => {
    const r = sums(), top = [...bill.keys()].sort((a, b) => r.costs[b] - r.costs[a]).slice(0, 6), C = ['#e0303f', '#ffc928', '#1f8f5f', '#2c62d6', '#f06aa0'], F = "'Pretendard Variable',Pretendard,sans-serif";
    g.fillStyle = '#fff3dc'; g.fillRect(0, 0, 1080, 1350); for (let i = 0; i < 18; i++) { g.fillStyle = C[i % 5]; g.fillRect(i * 60, 0, 60, 120); g.fillRect(i * 60, 1290, 60, 60); }
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(90, 190); for (let i = 0; i <= 30; i++) g.lineTo(90 + i * 30, i % 2 ? 172 : 190); g.lineTo(990, 1210); for (let i = 30; i >= 0; i--) g.lineTo(90 + i * 30, i % 2 ? 1228 : 1210); g.closePath(); g.shadowColor = '#7a4a1440'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fill(); g.shadowColor = 'transparent';
    write('잔소리 계산서', 300, 92, '#1c1b22'); const row = (a, b, y, s, c) => { g.font = `800 ${s}px ${F}`; g.fillStyle = c; g.textAlign = 'left'; g.fillText(a, 150, y); g.textAlign = 'right'; g.fillText(b, 930, y); g.textAlign = 'center'; };
    let y = 400; for (const i of top) { const l = bill[i]; row(`${MENU[l.m][0]}${l.n > 1 ? ` x${l.n}` : ''}`, won(r.costs[i]), y, 42, '#1c1b22'); y += 66; } if (bill.length > 6) row(`그 밖에 ${bill.length - 6}가지`, won(bill.reduce((a, l, i) => a + (top.includes(i) ? 0 : r.costs[i]), 0)), y, 36, '#6b6477');
    g.setLineDash([14, 12]); g.strokeStyle = '#1c1b22'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 850); g.lineTo(930, 850); g.stroke(); if (r.gift) row('받은 세뱃돈', '-' + won(r.gift), 910, 42, '#2c62d6');
    const [dog, hat] = await Promise.all([picture('sprites/main.webp'), picture('img/gat.svg')]), w = 190, h = w * dog.naturalHeight / dog.naturalWidth; g.drawImage(dog, 130, 1200 - h, w, h); g.drawImage(hat, 130 + w * .02, 1200 - h - w * .16, w * .9, w * .45);
    g.textAlign = 'right'; g.fillStyle = '#1c1b22'; g.font = `800 42px ${F}`; g.fillText(r.due < 0 ? '잔소리 쿠폰' : '더 받을 돈', 930, 1010); g.fillStyle = '#e0303f'; g.font = `900 ${r.due >= 10000000 ? 88 : 108}px ${F}`; g.fillText(won(Math.abs(r.due)), 930, 1130, 540); g.textAlign = 'center'; write('dungsk.github.io/kolong-money/nag.html', 1266, 30, '#7a5a2c');
  },
});
show();
