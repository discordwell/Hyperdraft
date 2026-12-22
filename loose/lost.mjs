import { open } from '~/tools/browse.mjs';
const port = process.argv[2];
for (const [game, size, sel] of [['minecraft','desk','.mc-world'],['scp','desk','.scp-light'],['minecraft','phone','.mc-world'],['scp','phone','.scp-light']]) {
  const { page, shot, close } = await open({ size, delay: 0, dir: '/tmp/lost' });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e).slice(0,200)));
  const id = await page.evaluate(async ([p, g]) => (await (await fetch(`http://127.0.0.1:${p}/api/table`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ game: g, seed: 5 }) })).json()).id, [port, game]).catch(async () => { await page.goto(`http://127.0.0.1:${port}/draft`); return page.evaluate(async (g) => (await (await fetch('/api/table', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ game: g, seed: 5 }) })).json()).id, game); });
  await page.goto(`http://127.0.0.1:${port}/draft/${game}`); await page.evaluate((g) => { for (const k of Object.keys(localStorage)) void k; }, game);
  await page.goto(`http://127.0.0.1:${port}/play/${id}`);
  await page.waitForSelector(sel, { timeout: 30000 }); await page.waitForTimeout(6000);
  await shot(`${game}-${size}-1before`);
  const n = await page.evaluate((s) => { let n = 0; for (const c of document.querySelectorAll(s)) { c.dataset.old = '1'; const x = c.getContext('webgl2')?.getExtension('WEBGL_lose_context'); if (x) { x.loseContext(); n++; } } return n; }, sel);
  await page.waitForTimeout(120); await shot(`${game}-${size}-2gone`);
  await page.waitForTimeout(9000); await shot(`${game}-${size}-3after`);
  console.log(game, size, 'taken away:', n, 'old canvases left:', await page.locator(`${sel}[data-old]`).count(), 'ready:', await page.locator('.mc').first().getAttribute('data-ready').catch(() => '-') , errs);
  await close();
}
process.exit(0);
