// what a board at rest costs, in processor time of this browser alone (so a crowded machine does not matter much): node cost.mjs <phone|desk> [game]
import { createRequire } from 'module'
import { readdirSync, readFileSync } from 'node:fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const phone = process.argv[2] === 'phone', game = process.argv[3] ?? 'hearthstone', b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const spent = () => { const by = new Map(); for (const d of readdirSync('/proc')) if (/^\d+$/.test(d)) try { const s = readFileSync('/proc/' + d + '/stat', 'utf8'), r = s.slice(s.lastIndexOf(')') + 2).split(' '); by.set(+d, { up: +r[1], ms: (+r[11] + +r[12]) * 10 }) } catch { /* gone */ } let sum = 0; for (const [d, x] of by) { let p = d; for (let i = 0; p && i < 9; i++) { if (p === process.pid) { if (d !== process.pid) sum += x.ms; break } p = by.get(p)?.up } } return sum }
const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(), base = 'http://127.0.0.1:8391'
await p.goto(`${base}/draft/${game}`)
const id = await p.evaluate(async (game) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, level: 'regular', seed: 3 }) })).json()).id }, game)
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(5000)
await p.locator('.t-end').first().click({ timeout: 6000 }).catch(() => {}); await wait(7000)
const none = '{animation:none!important}'
const ways = game !== 'hearthstone' ? { all: '' } : { all: '', aligned: 'align', 'no motes': '.hs-motes{display:none!important}', 'no fire': '.hs-fire *' + none, 'no fire': '.hs-fire{display:none!important}', neither: '.hs-motes,.hs-fire{display:none!important}', ...JSON.parse(process.env.WAYS || '{}') }
const out = {}
for (let round = 0; round < (Number(process.env.ROUNDS) || 3); round++) for (const [name, css] of Object.entries(ways)) {
  await p.evaluate((css) => { let s = document.getElementById('x'); if (!s) { s = document.createElement('style'); s.id = 'x'; document.head.append(s) } s.textContent = css === 'align' ? '' : css; if (css === 'align') { void document.body.offsetWidth; for (const a of document.getAnimations()) if (/hs-(lick|drifts|glints)/.test(a.animationName)) a.startTime = Math.round(a.startTime / 80) * 80 } }, css)
  await wait(150); const a = spent(), t = Date.now(); await wait(1500); (out[name] ??= []).push(Math.round(((spent() - a) / (Date.now() - t)) * 100))
}
console.log(game, phone ? 'phone' : 'desk', 'percent of one processor:', JSON.stringify(out)); await b.close()
