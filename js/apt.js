// The housing lottery score as floors of a tower. The score table is in core.js.
import { aptScore } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), any = a => a[Math.random() * a.length | 0];
const MOOD = [ // up to this score, which Korong, what it says
  [19, 'main', ['1층 로비가 참 좋네', '경비 아저씨랑 친해졌어', '엘리베이터 버튼이 안 눌려']],
  [34, 'curious', ['놀이터는 잘 보인다', '아직 나무보다 낮아']],
  [49, 'sulky', ['위층 발소리가 들려', '절반은 왔는데 왜 이렇게 멀지']],
  [64, 'mung', ['바람이 좀 부네', '여기부터는 귀가 먹먹해']],
  [83, 'love', ['구름이 손에 닿아', '펜트하우스 초인종 눌러도 돼?']],
  [84, 'surprised', ['84점이 진짜 있구나', '전설을 만났다. 악수해 줘']],
];
let s = {}, line = '', level = -1, spouse = 0;
for (const m of MOOD) { m.push(new Image()); m[3].src = `sprites/${m[1]}.webp`; }
const years = i => i < 1 ? '1년 미만' : i > 14 ? '15년 이상' : `${i}년 넘게`, account = i => i < 1 ? '6개월 미만' : i < 2 ? '1년 미만' : years(i - 1);
function show(chatty) {
  const me = { home: +$('ah').value, family: +$('af').value, save: +$('as').value, spouse }, r = aptScore(me), lv = MOOD.findIndex(m => r.total <= m[0]);
  s = { ...me, ...r, lv };
  $('ahP').textContent = me.home < 0 ? '아직 안 셈' : years(me.home); $('afP').textContent = me.family > 5 ? '6명 이상' : me.family ? `${me.family}명` : '없음'; $('asP').textContent = account(me.save);
  $('now').textContent = r.total + '점'; $('now').style.fontSize = 'min(96px, 17vw)'; $('gain').textContent = `기간 ${r.home}점, 가족 ${r.family}점, 통장 ${r.save}점. 만점은 84점`;
  const later = aptScore({ ...me, home: me.home < 0 ? -1 : Math.min(15, me.home + 5), save: Math.min(16, Math.max(1, me.save) + 5) }).total;
  $('rest').textContent = me.home < 0 ? '30살 생일이나 혼인신고 날부터 기간 점수가 붙기 시작해요' : later > r.total ? `숨만 쉬어도 5년 뒤에는 ${later}층` : '시간으로 올릴 수 있는 점수는 다 올렸어요';
  $('tower').style.setProperty('--lit', r.total / 84 * 100 + '%'); $('gondola').style.bottom = 1 + r.total / 84 * 67 + '%'; $('floor').textContent = r.total + '층';
  if (lv !== level) { level = lv; $('rider').src = MOOD[lv][3].src; chatty = true; }
  if (chatty) { line = any(MOOD[lv][2]); $('say').textContent = line; }
}
for (const i of ['ah', 'af', 'as']) $(i).addEventListener('input', () => show(false));
$('ap').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; spouse = +b.dataset.v; for (const x of $('ap').children) x.setAttribute('aria-pressed', String(x === b)); show(false); });
$('stage').addEventListener('click', () => { line = any(MOOD[level][2].filter(x => x !== line)); $('say').textContent = line; const b = $('stage'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
sender($('send'), 'korong-apt.png', {
  text: () => `내 청약 가점은 ${s.total}점. 84층 아파트의 ${s.total}층이래. 너는 몇 층이야?`,
  paint: async (g, write) => {
    const dog = await picture(`sprites/${MOOD[s.lv][1]}.webp`); g.fillStyle = '#12348f'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(800, 360, 190, 0, 7); g.fill();
    const X = 330, W = 420, B = 990, H = 780, cut = B - H * s.total / 84; g.fillStyle = '#1c1b22'; g.fillRect(X - 10, B - H - 10, W + 20, H + 10); g.fillStyle = '#5570c4'; g.fillRect(X, B - H, W, H);
    for (let r = 0; r < 21; r++) for (let c = 0; c < 6; c++) { const y = B - 32 - r * 37; g.fillStyle = y > cut ? '#ffe27a' : '#2b3f86'; g.fillRect(X + 24 + c * 64, y, 46, 22); }
    const y = Math.max(330, cut), dw = 190, dh = dw * dog.naturalHeight / dog.naturalWidth; g.strokeStyle = '#1c1b22'; g.lineWidth = 6; for (const x of [430, 650]) { g.beginPath(); g.moveTo(x, B - H); g.lineTo(x, y); g.stroke(); }
    g.drawImage(dog, 540 - dw / 2, y - dh + 14, dw, dh); g.fillStyle = '#d7263d'; g.beginPath(); g.roundRect(405, y, 270, 70, 14); g.fill(); g.stroke(); g.font = "900 46px 'Pretendard Variable',sans-serif"; g.fillStyle = '#fff'; g.fillText(`${s.total}층`, 540, y + 52);
    write(line, 125, 74, '#fff'); write(`내 청약 가점 ${s.total}점`, 1140, 112, '#ffd93b'); write(`기간 ${s.home}, 가족 ${s.family}, 통장 ${s.save}`, 1215, 44, '#fff'); write('청약 가점 계산기, dungsk.github.io/kolong-money', 1295, 34, '#ffffffcc');
  },
});
show(true);
