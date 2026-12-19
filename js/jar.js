// What a savings account really pays, in fish-shaped buns. The sums are in core.js.
import { bankInterest, man } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), any = a => a[Math.random() * a.length | 0], num = n => Math.round(n).toLocaleString('ko-KR');
const BUN = 2000 / 3, won = n => n >= 10000 ? `${num(Math.floor(n / 10000))}만${Math.round(n) % 10000 ? ` ${num(Math.round(n) % 10000)}` : ''}원` : `${num(n)}원`;
const MOOD = [ // up to this many buns, which Korong, what it says
  [15, 'sulky', ['한 입이면 끝나겠다', '팥은 들어 있는 거지?']],
  [60, 'curious', ['생각보다 적은데?', '18만 원이 아니었어?']],
  [200, 'main', ['동네 사람들이랑 나눠 먹자', '꼬리부터 먹을까 머리부터 먹을까']],
  [800, 'love', ['붕어빵 장사 해도 되겠다', '겨울 내내 먹겠다']],
  [Infinity, 'lying', ['배불러서 못 움직여', '이제 팥만 봐도 배불러']],
];
let s = {}, line = '', level = -1, once = false;
for (const m of MOOD) { m.push(new Image()); m[3].src = `sprites/${m[1]}.webp`; }
// buns stand in rows on the tray, ghosts first: what I had hoped for
const spots = Array.from({ length: 40 }, (_, i) => { const row = [0, 8, 16, 24, 32].findLastIndex(k => k <= i); return [4 + (i % 8) * 11.6 + (row % 2) * 4, 3 + row * 8.2]; });
const bun = $('pile').firstElementChild, FISH = new XMLSerializer().serializeToString(bun.firstElementChild);
$('pile').replaceChildren(...spots.map(([x, y]) => { const b = bun.cloneNode(true); b.style.left = x + '%'; b.style.bottom = y + '%'; return b; }));
function show(chatty) {
  const put = +$('jm').value * (once ? 10 : 1) * 10000, rate = +$('jr').value, months = +$('jn').value, r = bankInterest({ put, rate, months, once }), buns = Math.floor(r.net / BUN), lv = MOOD.findIndex(m => buns <= m[0]);
  s = { put, rate, months, buns, lv, ...r };
  $('jmT').textContent = once ? '한 번에 넣는 돈' : '한 달에 넣는 돈'; $('jmP').textContent = man(put / 10000); $('jrP').textContent = rate + '%'; $('jnP').textContent = months % 12 ? (months > 12 ? `${Math.floor(months / 12)}년 ` : '') + '6개월' : months / 12 + '년';
  $('now').textContent = won(r.net); $('now').style.fontSize = 'min(68px, 11.6vw)'; $('gain').textContent = `세금 ${won(r.tax)}은 벌써 뗐어요. 다 찾으면 ${won(r.paid + r.net)}`;
  $('rest').textContent = once ? `붕어빵 ${num(buns)}마리` : `붕어빵 ${num(buns)}마리. 넣은 돈에 ${rate}%\u2060를 그냥 곱했다면 ${num(Math.floor(r.hoped / BUN))}마리`;
  // the tray always holds what I had hoped for; only the real ones are baked
  const full = once ? Math.min(40, Math.max(1, buns)) : 40, real = once ? full : Math.max(1, Math.round(r.net / r.hoped * 40)); [...$('pile').children].forEach((b, i) => { b.className = i < real ? 'on' : i < full ? '' : 'off'; });
  if (lv !== level) { level = lv; $('rider').src = MOOD[lv][3].src; chatty = true; }
  if (chatty) { line = any(MOOD[lv][2]); $('say').textContent = line; }
}
for (const i of ['jm', 'jr', 'jn']) $(i).addEventListener('input', () => show(false));
$('jk').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; once = b.dataset.v === '1'; for (const x of $('jk').children) x.setAttribute('aria-pressed', String(x === b)); show(false); });
$('stage').addEventListener('click', () => { line = any(MOOD[level][2].filter(x => x !== line)); $('say').textContent = line; const b = $('stage'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
sender($('send'), 'korong-jar.png', {
  text: () => `${once ? `${man(s.put / 10000)}을 한 번에` : `한 달 ${man(s.put / 10000)}씩`} ${s.rate}%로 ${$('jnP').textContent} 넣으면 이자는 ${won(s.net)}. 붕어빵 ${num(s.buns)}마리래`,
  paint: async (g, write) => {
    const [dog, bun] = await Promise.all([picture(`sprites/${MOOD[s.lv][1]}.webp`), picture('data:image/svg+xml,' + encodeURIComponent(FISH.replace('<svg ', '<svg width="200" height="124" fill="#e79a3c" stroke="#1c1b22" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" ')))]);
    g.fillStyle = '#0a7a52'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(540, 560, 380, 0, 7); g.fill();
    const w = 300, h = w * dog.naturalHeight / dog.naturalWidth; g.drawImage(dog, 540 - w / 2, 640 - h, w, h);
    const n = Math.min(40, Math.max(1, s.buns)); for (let i = n - 1; i >= 0; i--) g.drawImage(bun, 130 + (i % 8) * 100 + (Math.floor(i / 8) % 2) * 30, 830 - Math.floor(i / 8) * 52, 132, 82);
    write(line, 130, 76, '#fff'); write(`${once ? '예금' : '적금'} ${s.rate}%, 손에 쥐는 이자`, 1025, 50, '#fff'); write(won(s.net), 1145, 112, '#ffd93b'); write(`붕어빵 ${num(s.buns)}마리`, 1220, 54, '#fff'); write('적금 계산기, dungsk.github.io/kolong-money', 1295, 34, '#ffffffd0');
  },
});
show(true);
