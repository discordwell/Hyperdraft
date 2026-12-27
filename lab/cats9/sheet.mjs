// All signs large and at the sizes of the table, painted by the page's own painter. node sheet.mjs OUT [dpr]
import { open } from '~/tools/browse.mjs';
const out = process.argv[2] ?? '~/lab/cats9/sheet.png';
const b = await open({ size: 'desk', delay: 0 }); await b.page.setViewportSize({ width: 1500, height: 1000 });
const page = b.page ?? b;
await page.goto((process.env.BASE ?? 'http://127.0.0.1:9695') + '/', { waitUntil: 'domcontentloaded' });
await page.evaluate(async () => {
  const { paintMark, markBox } = await import('/src/table/games/cats/paint/marks.ts');
  const { paintSign } = await import('/src/table/games/cats/paint/signs.ts');
  const all = ['rosette','torn','torn:theirs','nap','arrow','arrow:theirs','behind','behind:theirs','sofa','sofa:theirs','sofa:to','sofa:to theirs','sofa:also','sofa:also theirs','sofa:theirs none','sofa:none','sun','sun:theirs','sun:to','sun:to theirs','dish','dish:theirs','dish:to','dish:to theirs','quilt','quilt:theirs','quilt:to','quilt:to theirs','plate:+4','plate:5','plate:+1 each','plate:-1 each','plate:3 each','brass:+3','brass:-3','brass:11','brass:±3','brass:+2 each','brass:8+','brass:8+ theirs','brass:=','gift:+3','room:+2','room:-2','room:7','room:7 theirs','head','head:theirs','head:2','head:4','head:?','head:? theirs','friend','friend:theirs','off','off:theirs','off:all','on','signpost','signpost:theirs','swap','steal','steal:theirs','peek','peek:quilt','secret','both','hushed','home','low','high'];
  document.body.innerHTML = '';
  document.documentElement.style.cssText = document.body.style.cssText = 'margin:0;background:#2f4a8f;color:#fff;font:12px sans-serif;overflow:auto;height:auto';
  const d = devicePixelRatio, big = document.createElement('div');
  big.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;padding:8px';
  document.body.append(big);
  const put = (m, h) => { const [, , w] = markBox(m), c = paintMark(m, (h / 100) * d); c.style.cssText = `height:${h}px;width:${(w * h) / 100}px`; return c; };
  for (const m of all) { const e = document.createElement('div'); e.style.cssText = 'text-align:center'; e.append(put(m, 84), document.createElement('br'), put(m, 30), put(m, 25), Object.assign(document.createElement('div'), { textContent: m })); big.append(e); }
});
await page.waitForTimeout(300);
await page.screenshot({ path: out });
await (b.close ? b.close() : b.browser.close());
