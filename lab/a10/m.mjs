import { createRequire } from 'module';
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright');
const b = await chromium.launch();
const base = 'http://127.0.0.1:8139';
import fs from 'fs'; fs.mkdirSync('shots', { recursive: true });
for (const [name, vp, dsf] of [['desk', { width: 1728, height: 934 }, 1], ['phone', { width: 390, height: 844 }, 2]]) {
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: dsf });
  for (const path of ['/draft', '/draft/hearthstone', '/draft/clankers', '/draft/cats']) {
    const p = await c.newPage(); const got = []; const errs = [];
    p.on('response', async (r) => { if (r.url().includes('/api/pic')) got.push([r.url().replace(base, ''), r.status(), (await r.body().catch(() => '')).length]); if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    p.on('pageerror', (e) => errs.push(e.message));
    const t = Date.now(); await p.goto(base + path, { waitUntil: 'networkidle' }); const ms = Date.now() - t - 500;
    await p.screenshot({ path: `shots/${name}${path.replaceAll('/', '_')}.png` });
    console.log(name, path, ms + 'ms', got.length + ' pictures', Math.round(got.reduce((s, g) => s + g[2], 0) / 1024) + ' KB', errs.join('; '));
    await p.close();
  }
}
await b.close();
