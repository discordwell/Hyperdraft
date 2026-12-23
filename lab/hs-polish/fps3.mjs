// pictures a second at rest, with parts of the board stopped, alternating in one page: node fps2.mjs [phone]
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const phone = process.argv[2] === 'phone', b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(), base = 'http://127.0.0.1:8391'
await p.goto(`${base}/draft/hearthstone`)
const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'hearthstone', level: 'regular', seed: 3 }) })).json()).id })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
await p.locator('.t-end').first().click({ timeout: 6000 }).catch(() => {}); await wait(6000)
const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 1500) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 1700)); return Math.round(n / 1.5) })
const ways = { all: '', 'no filter': '*{filter:none!important;backdrop-filter:none!important}', 'no shadow': '*{box-shadow:none!important;text-shadow:none!important}', 'no sheet': '.hs-shards,.hs-felt{display:none!important}', 'no hand': '.hs-hand{display:none!important}', 'no wall': '.hs-wall,.hs-room{display:none!important}', 'no fields': '.hs-field{display:none!important}', 'no kiln glow': '.hs-kiln *{filter:none!important;mask:none!important;-webkit-mask:none!important;mix-blend-mode:normal!important}', 'no turns': '.t-turns{display:none!important}', 'no blend': '*{mix-blend-mode:normal!important}', 'no fire': '.hs-mouth *,.hs-fire *{animation:none!important}', 'neither': '.hs-mote{display:none!important}.hs-mouth *,.hs-fire *{animation:none!important}' }
const out = {}
for (let round = 0; round < 2; round++) for (const [name, css] of Object.entries(ways)) {
  await p.evaluate((css) => { let s = document.getElementById('x'); if (!s) { s = document.createElement('style'); s.id = 'x'; document.head.append(s) } s.textContent = css }, css); await wait(200); (out[name] ??= []).push(await count())
}
console.log(phone ? 'phone' : 'desk', JSON.stringify(out)); await b.close()
