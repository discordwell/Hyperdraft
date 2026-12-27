import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), S = 'http://127.0.0.1:8139'
await Promise.all([0, 1, 2].map(async (k) => { const gs = ['hearthstone', 'mtg', 'draft', 'yugioh', 'kindling', 'minecraft', 'cats', 'scp', 'clankers', 'finance', 'pokemon'].filter((_, i) => i % 3 === k)
  for (const g of gs) { const p = await b.newPage({ viewport: { width: 1728, height: 934 } }); p.on('pageerror', (e) => console.log(g, String(e).slice(0, 200)))
    await p.goto(`${S}/draft/${g}`); await p.waitForTimeout(6000); await p.screenshot({ path: `/tmp/doors/${g}.png`, timeout: 60000 }).catch(() => console.log(g, 'no shot')); console.log(g, await p.evaluate(() => document.documentElement.scrollHeight)); await p.close() } }))
await b.close()
