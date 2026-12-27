import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, ...gs] = process.argv.slice(2), b = await chromium.launch(), S = `http://127.0.0.1:${port}`
await Promise.all(gs.map(async (g) => { const p = await b.newPage({ viewport: { width: 1728, height: 934 } }); p.on('pageerror', (e) => console.log(g, String(e).slice(0, 200)))
  await p.goto(`${S}/draft/${g}`); await p.waitForTimeout(12000); await p.screenshot({ path: `/tmp/doors/${g}-new.png`, timeout: 60000 }) }))
await b.close()
