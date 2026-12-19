// "send it" for the two calculators: a 1080x1350 picture plus a line of text, or just the text where pictures cannot be sent.
const FONT = "'Pretendard Variable',Pretendard,sans-serif";
export const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// paint(g, write): draw on g; write(text, y, size, color) is one centred line that shrinks to fit
export function sender(button, name, { text, paint }) {
  const label = button.textContent, note = s => { button.textContent = s; setTimeout(() => { button.textContent = label; }, 1800); };
  button.addEventListener('click', async () => {
    const url = location.origin + location.pathname, say = text();
    try {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1350; g.textAlign = 'center';
      await paint(g, (s, y, size, color) => { g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width; if (w > 980) g.font = `900 ${size * 980 / w}px ${FONT}`; g.fillStyle = color; g.fillText(s, 540, y); });
      const file = await new Promise(ok => c.toBlob(b => ok(new File([b], name, { type: 'image/png' })), 'image/png'));
      if (navigator.share) { const data = { text: say, url }; if (navigator.canShare?.({ files: [file] })) data.files = [file]; await navigator.share(data); return; }
      await navigator.clipboard.writeText(`${say}\n${url}`); note('글을 복사했어요');
    } catch (e) { if (e.name !== 'AbortError') note('화면을 캡처해서 보내 주세요'); }
  });
}
