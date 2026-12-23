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
const l = boxes[0][0] - 6, r = boxes.at(-1)[2] + 6, t = Math.min(...boxes.map((b) => b[1])), b = Math.min(932, Math.max(...boxes.map((b) => b[3])))
for (let y = t + 4; y < b; y += (b - t) / 7) for (let x = l; x < r; x += 11) {
  await page.mouse.move(x, t - 90); await wait(90); await page.evaluate(() => { window.__n = [] }); await page.mouse.move(x, y); await wait(420); n++
  const seen = await page.evaluate(() => window.__n); if (seen.length > 1) bad.push([Math.round(x), Math.round(y), seen.join('')])
}
console.log(n, 'places,', bad.length, 'flutter'); for (const b of bad) console.log(b.join(' ')); await close()
