import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size, how] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/hearthstone`); await p.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone'])))
await wait(6000); await p.locator('.t-start, .t-door .t-main').first().click(); await p.waitForSelector('.t-play', { timeout: 20000 }); if (how === 'reload') { await p.reload(); await p.waitForSelector('.t-play') }
const t0 = Date.now(), look = () => p.evaluate(() => { const w = document.querySelector('.hs-wall'); return { wall: w ? w.width > 300 : null, not: [...document.querySelectorAll('.hs .hs-glass:not([data-ready])')].map((e) => e.className + (e.dataset.shape ?? '')).reduce((m, k) => ({ ...m, [k]: (m[k] ?? 0) + 1 }), {}) } })
for (const s of [0.3, 1, 2, 4, 8, 12]) { await wait(Math.max(0, s * 1000 - (Date.now() - t0))); console.log(size, how ?? '', (Date.now() - t0) / 1000, JSON.stringify(await look())); if (s === 1 || s === 8) await p.screenshot({ path: `/tmp/doorlook/open-${size}-${how ?? 'play'}-${s}.png` }) }
await b.close()
