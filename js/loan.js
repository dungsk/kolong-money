// How much of a salary a home loan eats, in chickens. The sums are in core.js.
import { loanMonthly, man } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), CHICKEN = 2.5; // 만 원
const num = n => Math.round(n).toLocaleString('ko-KR'), any = a => a[Math.random() * a.length | 0];
// how heavy: up to this share of the salary, which Korong, what it says, where its head starts in the picture
const WEIGHT = [
  [.2, 'love', ['가볍다! 집이 모자 같아', '이 정도면 업고 산책도 간다'], .95],
  [.35, 'main', ['숨은 쉬어져', '무겁긴 한데 걸을 만해'], .92],
  [.5, 'sulky', ['외식이 뭐였더라', '배달 앱을 지웠다', '커피는 회사에서만'], .9],
  [.75, 'tired', ['집이 나를 샀다', '월급이 인사만 하고 간다', '주말에도 집에 있어야 본전이야'], .74],
  [Infinity, 'lying', ['여기까지인가 보다…', '영혼은 이미 은행에 있다', '집은 있는데 내가 없어'], .88],
];
let s = {}, line = '', level = -1;
const dogs = WEIGHT.map(w => { const i = new Image(); i.src = `sprites/${w[1]}.webp`; return i; }); // loaded ahead so a fast slider never shows an empty dog
// the house stands on the dog's head, however flat the dog is. The stage is 640 wide and 700 high.
function pose(load) {
  const dog = dogs[level], tall = .56 * (dog.naturalHeight / dog.naturalWidth || 1) * (1 - load * .3) * 640 / 700;
  $('me').style.transform = `scale(${1 + load * .12},${1 - load * .3})`; $('home').style.width = 30 + load * 46 + '%'; $('home').style.bottom = 5 + tall * 97 * WEIGHT[level][3] + '%';
}
function show(chatty) {
  const v = id => +$(id).value, loan = v('ll') * 1000, rate = v('lr'), years = v('ly'), pay = v('ls'), up = v('lu');
  const month = loanMonthly(loan, rate, years), share = month / pay, left = pay - month, more = loanMonthly(loan, rate + up, years) - month, lv = WEIGHT.findIndex(w => share <= w[0]);
  s = { loan, rate, years, pay, month, share, left, lv };
  $('llP').textContent = man(loan); $('lrP').textContent = rate.toFixed(1) + '%'; $('lyP').textContent = years + '년'; $('lsP').textContent = man(pay); $('luP').textContent = up.toFixed(1) + '%p';
  $('now').textContent = man(month); $('now').style.fontSize = 'min(84px, 14vw)'; $('gain').textContent = `월급의 ${num(share * 100)}%. 다 갚을 때까지 이자만 ${man(month * years * 12 - loan)}`;
  $('rest').textContent = left > 0 ? `남는 돈 ${man(left)}. 치킨 ${num(Math.floor(left / CHICKEN))}마리` : `월급보다 ${man(-left)} 더 나가요. 치킨은 없어요`;
  $('moreV').textContent = `한 달 ${man(month + more)}. 치킨 ${num(more / CHICKEN)}마리가 날아가요`;
  $('pie').style.width = Math.min(100, share * 100) + '%';
  if (lv !== level) { level = lv; $('me').src = dogs[lv].src; chatty = true; }
  pose(Math.min(1, share));
  if (chatty) { line = any(WEIGHT[lv][2]); $('say').textContent = line; }
}
for (const i of ['ll', 'lr', 'ly', 'ls', 'lu']) $(i).addEventListener('input', () => show(false));
$('stage').addEventListener('click', () => { const l = WEIGHT[level][2].filter(x => x !== line); line = any(l); $('say').textContent = line; const b = $('stage'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
sender($('send'), 'korong-loan.png', {
  text: () => `${man(s.loan)}을 ${s.rate.toFixed(1)}%로 ${s.years}년 빌리면 한 달 ${man(s.month)}. ${line}`,
  paint: async (g, write) => {
    g.fillStyle = '#1f4fd1'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(540, 600, 400, 0, 7); g.fill();
    const [dog, home] = await Promise.all([picture(`sprites/${WEIGHT[s.lv][1]}.webp`), picture('img/house.svg')]), load = Math.min(1, s.share), w = 400 * (1 + load * .12), h = 400 * dog.naturalHeight / dog.naturalWidth * (1 - load * .3), hw = 220 + load * 440, hh = hw * 420 / 480;
    const cut = /sulky|tired/.test(dog.src) ? .91 : 1; // the scrap of floor under these two
    g.drawImage(dog, 0, 0, dog.naturalWidth, dog.naturalHeight * cut, 540 - w / 2, 960 - h, w, h * cut); g.drawImage(home, 540 - hw / 2, 960 - h * .97 * WEIGHT[s.lv][3] - hh, hw, hh);
    write(line, 130, 84, '#fff'); write(`${man(s.loan)}, ${s.rate.toFixed(1)}%, ${s.years}년`, 1060, 50, '#fff'); write(`한 달 ${man(s.month)}`, 1185, 112, '#ffd93b'); write('영끌 계산기, dungsk.github.io/kolong-money', 1285, 34, '#ffffffcc');
  },
});
for (const d of dogs) d.addEventListener('load', () => pose(Math.min(1, s.share)));
show(true);
