import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const [,, yard, site, out] = process.argv; const req = createRequire(yard + '/node_modules/.pnpm/playwright-core@1.65.0/node_modules/playwright-core/'); const { chromium } = req('playwright-core');
const T = { '.html':'text/html', '.js':'text/javascript', '.webp':'image/webp', '.json':'application/json', '.css':'text/css', '.png':'image/png', '.woff2':'font/woff2' };
const s = http.createServer((q, r) => { let p = path.join(site, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0, async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const g = await b.newPage({ viewport: { width: 1728, height: 934 } }); const bad = [];
  g.on('pageerror', e => bad.push('error ' + e.message)); g.on('console', m => m.type() === 'error' && bad.push('console ' + m.text())); g.on('response', r => r.status() > 399 && bad.push(r.status() + ' ' + r.url()));
  await g.goto(`http://127.0.0.1:${s.address().port}/wiki/`); await g.waitForTimeout(2500);
  console.log('letters', (await g.evaluate(() => document.body.innerText.length)), 'title', await g.title()); await g.screenshot({ path: out }); 
  for (const t of ['People', 'Ships', 'Stops', 'Odds', 'How it works']) { await g.getByText(t, { exact: true }).first().click(); await g.waitForTimeout(400); console.log(t, await g.evaluate(() => document.body.innerText.length)); }
  console.log('faults', JSON.stringify(bad.slice(0, 8))); await b.close(); s.close(); });
