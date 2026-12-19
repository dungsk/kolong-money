// Is this home a tin can? What is left of my deposit when the house is sold. The sums are in core.js.
import { depositBack, man } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), any = a => a[Math.random() * a.length | 0];
// the share of the price that has to come in before I get everything back, which Korong, what it says
const MOOD = [
  [.6, 'love', ['속이 꽉 찬 집이네', '두드려도 맑은 소리가 안 나. 합격']],
  [.75, 'main', ['숨 쉴 틈은 있다', '나쁘지 않아. 등기부 한 번만 더']],
  [.9, 'sulky', ['집값이 조금만 빠지면 내 돈이야', '이 정도면 밤에 잠이 안 와']],
  [1, 'surprised', ['깡깡 소리 나는데?', '한 뼘만 더 쌓으면 넘쳐']],
  [Infinity, 'surprised', ['이건 집이 아니라 깡통이야', '내 돈이 뚜껑 밖에 있어', '튀자. 지금']],
];
let s = {}, line = '', level = -1;
for (const m of MOOD) { m.push(new Image()); m[3].src = `sprites/${m[1]}.webp`; }
const ROOM = 62; // the can is this high in the picture, in %. More debt than 1.3 times the price shrinks everything
function show(chatty) {
  const v = id => +$(id).value * 1000, home = { price: v('cp'), bank: v('cb'), prev: v('cv'), mine: v('cm') }, at = +$('cs').value / 100, r = depositBack({ ...home, at }), lv = MOOD.findIndex(m => r.need <= m[0]);
  s = { ...home, at, ...r, lv };
  for (const [i, n] of [['cp', home.price], ['cb', home.bank], ['cv', home.prev], ['cm', home.mine]]) $(i + 'P').textContent = man(n); $('csP').textContent = Math.round(at * 100) + '%';
  $('now').textContent = r.got ? man(r.got) : '0원'; $('now').style.fontSize = 'min(76px, 13vw)'; $('now').className = r.lost > 0 ? 'down' : '';
  $('gain').textContent = r.lost > 0 ? `내 보증금에서 ${man(r.lost)}이 사라져요` : '내 보증금을 다 돌려받아요';
  $('rest').textContent = r.need > 1 ? '제값에 팔려도 다 못 받는 집이에요' : `시세의 ${Math.ceil(r.need * 100)}%보다 싸게 팔리면 잃기 시작해요`;
  const k = ROOM / home.price / Math.max(1, r.need / 1.3); let y = 0;
  $('tin').style.height = home.price * k + '%';
  for (const [id, n] of [['bB', home.bank], ['bP', home.prev], ['bM', home.mine]]) { const b = $(id); b.style.bottom = y / home.price * 100 + '%'; b.style.height = n / home.price * 100 + '%'; b.hidden = !n; y += n; }
  $('bM').firstChild.style.height = r.lost / home.mine * 100 + '%'; $('cut').style.bottom = at * 100 + '%'; $('cut').firstChild.textContent = '경매 ' + Math.round(at * 100) + '%';
  $('rider').style.bottom = 6 + y * k - 1 + '%';
  if (lv !== level) { level = lv; $('rider').src = MOOD[lv][3].src; chatty = true; }
  if (chatty) { line = any(MOOD[lv][2]); $('say').textContent = line; }
}
for (const i of ['cp', 'cb', 'cv', 'cm', 'cs']) $(i).addEventListener('input', () => show(false));
$('stage').addEventListener('click', () => { line = any(MOOD[level][2].filter(x => x !== line)); $('say').textContent = line; const b = $('stage'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); navigator.vibrate?.(15); });
sender($('send'), 'korong-can.png', {
  text: () => `집값 ${man(s.price)}, 앞에 ${man(s.bank + s.prev)}, 내 보증금 ${man(s.mine)}. 시세의 ${Math.round(s.at * 100)}%에 팔리면 ${man(s.got)} 받는대. 이 집 어때?`,
  paint: async (g, write) => {
    g.fillStyle = '#1f4fd1'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(540, 590, 390, 0, 7); g.fill();
    const dog = await picture(`sprites/${MOOD[s.lv][1]}.webp`), k = 420 / s.price / Math.max(1, s.need / 1.3), x = 330, w = 420, base = 930; let y = base; g.lineWidth = 9; g.strokeStyle = '#1c1b22';
    g.fillStyle = '#ffffffb0'; g.fillRect(x, base - s.price * k, w, s.price * k);
    for (const [n, c, t] of [[s.bank, '#6fa4f5', '은행'], [s.prev, '#79cf73', '앞 세입자'], [s.mine, '#ff8fae', '나']]) { if (!n) continue; const q = n * k; y -= q; g.fillStyle = c; g.beginPath(); g.roundRect(x + 12, y, w - 24, q, 12); g.fill(); g.lineWidth = 5; g.stroke(); if (q > 44) write(t, y + q / 2 + 14, 40, '#1c1b22'); }
    g.lineWidth = 10; g.beginPath(); g.roundRect(x, base - s.price * k, w, s.price * k, 30); g.stroke();
    const h = 190, dw = h * dog.naturalWidth / dog.naturalHeight; g.drawImage(dog, 540 - dw / 2, y - h + 12, dw, h);
    g.strokeStyle = '#d7263d'; g.setLineDash([26, 16]); g.beginPath(); g.moveTo(150, base - s.price * s.at * k); g.lineTo(930, base - s.price * s.at * k); g.stroke(); g.setLineDash([]);
    write(line, 120, 72, '#fff'); write(`시세의 ${Math.round(s.at * 100)}%에 팔리면 내가 받는 돈`, 1045, 46, '#fff'); write(s.got ? man(s.got) : '0원', 1175, 118, s.lost > 0 ? '#ffb3c0' : '#ffd93b'); write('깡통 계산기, dungsk.github.io/kolong-money', 1285, 34, '#ffffffcc');
  },
});
show(true);
