// ladder.mjs <port>: pictures a second at rest, and while somebody waits on a ladder; and a held card
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const base = `http://127.0.0.1:${process.argv[2]}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage()
await p.goto(`${base}/draft/scp`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'scp', level: 'regular', seed: 3 , deck: 'graves', foe_deck: 'nightshift' })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play')
for (let i = 0, q = 0; q < 5 && i < 60; i++) { await wait(500); q = await p.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching')) ? q + 1 : 0 }
const fps = () => p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 3000 ? requestAnimationFrame(f) : r((n / 3).toFixed(1)) }; requestAnimationFrame(f) }))
await wait(1500); const c = await p.locator('[data-place="cell/1"]').first().boundingBox()
await p.mouse.move(c.x + 130, c.y + 120); await wait(800); console.log('rest', await fps()); await p.mouse.down(); await p.mouse.up()
const t = await p.evaluate(() => new Promise((r) => { const t0 = performance.now(), f = () => document.querySelector('.scp-body[data-way]') ? r(performance.now() - t0) : requestAnimationFrame(f); f() })); await wait(900)
console.log('on the ladder', await fps(), 'seen after', Math.round(t), 'ms'); await b.close()
