// How many days I last after quitting, on a float in the sea. The sums are in core.js.
import { quitRun, man, addDays, korDate, ymd } from './core.js';
import { sender, picture } from './share.js';
const $ = id => document.getElementById(id), any = a => a[Math.random() * a.length | 0], num = n => Math.round(n).toLocaleString('ko-KR');
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); Object.assign(n, props); n.append(...kids); return n; };
// up to this many days, which Korong, what it says
const MOOD = [
  [30, 'surprised', ['내일도 출근하자', '사표 말고 물티슈를 꺼내', '저기 지느러미 아니야?']],
  [90, 'sulky', ['사표는 서랍에 넣어 둬', '화장실에서 한 번만 더 참자']],
  [180, 'mung', ['여행은 짧게 다녀오자', '두 달 놀고 한 달 불안할 각']],
  [365, 'main', ['숨 고르기엔 충분해', '계절 두 번은 볼 수 있겠다']],
  [1095, 'lying', ['좀 놀다 와도 돼', '알람부터 지우자', '부장님, 안녕히 계세요']],
  [Infinity, 'lying', ['이건 퇴사가 아니라 은퇴야', '부장님이 나를 부러워해']],
];
const DIARY = [[1, 'love', '알람을 끄고 다시 잔다. 천국이다'], [7, 'main', '평일 낮 카페가 이렇게 조용했나'], [30, 'mung', '오늘이 무슨 요일이더라'], [90, 'curious', '"요즘 뭐 해?"가 세상에서 제일 어려운 질문'], [180, 'tired', '냉장고 정리의 달인이 됐다'], [365, 'sulky', '퇴사 1주년. 케이크는 작은 걸로'], [730, 'main', '백수 경력 2년. 스카우트는 없었다']];
let s = {}, line = '', level = -1, size = 0;
const dogs = MOOD.map(m => { const i = new Image(); i.src = `sprites/${m[1]}.webp`; return i; }), today = ymd(new Date());
const length = d => d === Infinity ? '평생' : d > 36500 ? '100년 넘게' : `${num(d)}일`;
function show(chatty) {
  const v = id => +$(id).value, me = { cash: v('qc'), wage: v('qw'), years: v('qy'), spend: v('qs'), income: v('qi') }, r = quitRun(me), days = Math.floor(r.days), lv = MOOD.findIndex(m => days < m[0] || m[0] === Infinity), end = days < 36500 ? addDays(today, days) : '';
  s = { ...me, ...r, days, lv, end };
  $('qcP').textContent = man(me.cash); $('qwP').textContent = man(me.wage); $('qyP').textContent = me.years ? `${Math.floor(me.years) ? Math.floor(me.years) + '년 ' : ''}${me.years % 1 ? '6개월' : ''}` : '갓 입사'; $('qsP').textContent = man(me.spend); $('qiP').textContent = man(me.income);
  $('now').textContent = length(days); $('now').className = days < 90 ? 'down' : ''; $('now').style.fontSize = 'min(88px, 15vw)';
  $('gain').textContent = end ? `${korDate(end)}에 통장이 바닥나요` : days === Infinity ? '쓰는 돈보다 들어오는 돈이 많아요' : '통장보다 내가 먼저 늙어요';
  const more = quitRun({ ...me, spend: me.spend - 10 }).days; $('rest').textContent = `${r.sev ? `퇴직금 약 ${man(r.sev)} 포함` : '1년이 안 돼서 퇴직금은 없어요'}${end && more < 36500 && Math.floor(more) > days ? `\n한 달에 10만 원 덜 쓰면 ${num(Math.floor(more) - days)}일 더` : ''}`;
  const low = 1 - Math.min(1, days / 365); $('stage').style.setProperty('--low', low); document.body.classList.toggle('shark', days < 90);
  const rows = DIARY.filter(d => d[0] <= days).slice(0, 7); if (end) { if (days > 45) rows.push([days - 30, 'surprised', '이력서 파일 이름이 최종_진짜최종']); rows.push([days, 'lying', '통장 0원. 그 전에 출근하자']); rows.sort((a, b) => a[0] - b[0]); }
  if (rows.length !== size || chatty !== undefined) { size = rows.length; $('diary').replaceChildren(...rows.map(([, f, t]) => el('li', {}, el('img', { src: `sprites/${f}.webp`, alt: '' }), el('b'), el('span', { textContent: t })))); }
  rows.forEach(([d], i) => { $('diary').children[i].children[1].textContent = `${num(d)}일째`; });
  if (lv !== level) { level = lv; $('rider').src = dogs[lv].src; $('rider').className = MOOD[lv][1] === 'lying' ? 'flat' : ''; chatty = true; }
  if (chatty) { line = any(MOOD[lv][2]); $('say').textContent = line; }
}
for (const i of ['qc', 'qw', 'qy', 'qs', 'qi']) $(i).addEventListener('input', () => show());
$('stage').addEventListener('click', () => { line = any(MOOD[level][2].filter(x => x !== line)); $('say').textContent = line; const b = $('stage'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); });
sender($('send'), 'korong-quit.png', {
  text: () => `지금 사표 내면 백수로 ${length(s.days)} 가능${s.end ? ` (${korDate(s.end)}까지)` : ''}. 너는 며칠이야?`,
  paint: async (g, write) => {
    const dog = await picture(`sprites/${MOOD[s.lv][1]}.webp`), flat = MOOD[s.lv][1] === 'lying', wave = (y, c, up) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let x = 0; x < 1080; x += 135) g.quadraticCurveTo(x + 67, y + ((x / 135) % 2 ? up : -up), x + 135, y); g.lineTo(1080, 1350); g.lineTo(0, 1350); g.fill(); };
    g.fillStyle = '#0b6796'; g.fillRect(0, 0, 1080, 1350); g.fillStyle = '#ffd93b'; g.beginPath(); g.arc(540, 560, 310, 0, 7); g.fill(); wave(690, '#27a5cf', 40);
    const w = flat ? 420 : 270, h = w * dog.naturalHeight / dog.naturalWidth; g.lineWidth = 11; g.strokeStyle = '#1c1b22'; g.fillStyle = '#ff8fae'; g.beginPath(); g.roundRect(260, 690, 560, 118, 59); g.fill(); g.fillStyle = '#fff'; for (const x of [350, 465, 580, 695]) g.fillRect(x, 694, 34, 110); g.beginPath(); g.roundRect(260, 690, 560, 118, 59); g.stroke(); g.drawImage(dog, 540 - w / 2, 722 - h, w, h);
    wave(790, '#128ab6', -34); write(line, 130, 78, '#fff'); write('지금 사표 내면 백수로', 975, 50, '#fff'); write(length(s.days), 1145, 180, '#ffd93b'); write(s.end ? `${korDate(s.end)}까지` : '출근은 취미로', 1225, 44, '#fff'); write('사표 계산기, dungsk.github.io/kolong-money', 1300, 34, '#ffffffd0');
  },
});
show(true);
