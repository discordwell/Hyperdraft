import { createRequire } from 'module';
const { chromium } = createRequire(process.argv[2] + '/')('playwright');
import { readFileSync, existsSync } from 'fs';
const rows = JSON.parse(readFileSync('/tmp/doorlook/games.json','utf8'));
const lines = { 'four-dollars': 'Every fight has its own painted place, and leads carry over.', delve: 'Skip a card without losing a coin.', mothlight: 'Win a fight with exactly 1 energy left and the lantern stays lit: the next fight starts with one more.' };
rows.games.forEach((g) => { if (lines[g.id]) g.news = { said: lines[g.id], at: '2026-12-22T06:00:00Z' }; });
const b = await chromium.launch();
for (const [name, w, h] of [['desk', 1728, 934], ['phone', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.route('**/*', async (r) => {
    const u = new URL(r.request().url());
    if (u.pathname === '/roguelike/games.json') return r.fulfill({ json: rows });
    if (u.pathname.startsWith('/roguelike/') || u.pathname.startsWith('/api/')) return r.continue({ url: 'https://hyperdraft.discordwell.com' + u.pathname + u.search }).catch(() => r.abort());
    const f = '/tmp/newsdist' + (existsSync('/tmp/newsdist' + u.pathname) && u.pathname !== '/' ? u.pathname : '/index.html');
    return r.fulfill({ path: f });
  });
  await p.goto('https://hyperdraft.discordwell.com/'); await p.waitForTimeout(5000);
  await p.screenshot({ path: `/tmp/doorlook/news-${name}.png` });
  console.log(name, await p.locator('.shelf-new').count());
}
await b.close();
