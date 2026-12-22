import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), [port] = process.argv.slice(2)
for (const [n, v] of [['desk', { width: 1728, height: 934 }], ['phone', { width: 390, height: 844 }]]) { const p = await b.newPage({ viewport: v }); await p.goto(`http://127.0.0.1:${port}/draft`); await p.waitForTimeout(3500); for (let y = 0; y < 4000; y += 500) { await p.mouse.wheel(0, 500); await p.waitForTimeout(120) } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800); await p.screenshot({ path: `/tmp/doorlook/shelf-${n}.png`, fullPage: true }); console.log(n, await p.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth])) }
await b.close()
