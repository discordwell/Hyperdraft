// far -w 3 -s ~/lab/hs-polish node ~/lab/hs-polish/flutter.mjs <port> <scene> [game]   the pointer rests at many places along the hand: how often does what is under it change by itself?
import { open } from '~/tools/browse.mjs'
const [, , port, scene, game = 'hearthstone'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, close } = await open({ size: 'desk', delay: 20 }), wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 9000 + Number(scene) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-hand-card'); await wait(5000)
await page.evaluate(() => { window.__n = []; const t = (e) => [...document.querySelectorAll('.t-hand-card')].indexOf(e?.closest?.('.t-hand-card')); new MutationObserver((l) => l.forEach((m) => { if (m.target.matches?.('.t-hand-card') && m.target.hasAttribute('data-raised')) window.__n.push(t(m.target)) })).observe(document.querySelector('.t-hand'), { subtree: true, attributes: true, attributeFilter: ['data-raised'] }) })
const boxes = await page.evaluate(() => [...document.querySelectorAll('.t-hand-card')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round) }))
console.log(JSON.stringify(boxes)); const bad = []; let n = 0
const t = Math.min(...boxes.map((b) => b[1])), spots = []
for (const [a, y0, c, y1] of boxes) { const d = Math.min(933, y1), m = (a + c) / 2; for (const up of [2, 5, 9, 14, 20]) spots.push([m, d - up]); for (const dx of [0, 1, 2, 3, 4]) spots.push([a + dx, (y0 + d) / 2], [c - dx, (y0 + d) / 2]) }
for (const [x, y] of spots) {
  await page.mouse.move(x, t - 90); await wait(90); await page.evaluate(() => { window.__n = [] }); await page.mouse.move(x, y); await wait(420); n++
  const seen = await page.evaluate(() => window.__n); if (seen.length > 1) bad.push([Math.round(x), Math.round(y), seen.join('')])
}
console.log(n, 'places,', bad.length, 'flutter'); for (const b of bad) console.log(b.join(' ')); await close()
