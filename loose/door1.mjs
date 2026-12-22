import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), S = 'http://127.0.0.1:8139'
await Promise.all(['hearthstone', 'cats', 'kindling'].map(async (g) => { const p = await b.newPage({ viewport: { width: 1728, height: 934 } }); p.on('pageerror', (e) => console.log(g, String(e).slice(0, 200)))
  await p.goto(`${S}/draft/${g}`); await p.waitForTimeout(30000); await p.screenshot({ path: `/tmp/doors/${g}-30.png`, timeout: 60000 }); console.log(g, await p.evaluate(() => [...document.querySelectorAll('.t-door-picture *')].map((e) => `${e.tagName}.${e.className} ${e.width ?? ''}x${e.height ?? ''} ${getComputedStyle(e).opacity}`).slice(0, 8).join(' | '))) }))
await b.close()
