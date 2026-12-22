// perf.mjs <port> [phone]: pictures a second with a card held, with one thing after another taken away
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size, seed = '3'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/hearthstone`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: +seed })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
await p.locator('.t-end').first().click().catch(() => {}); await wait(5000)
const V = { base: '', fire: '.hs-fire path { animation: none !important; }', wakes: '.hs-held[data-wakes] { animation: none !important; }', spend: '.hs-stone[data-spends], .hs-bed { animation: none !important; }',
  heldshadow: '.t-held-card { filter: none !important; }', glassshadow: '.hs-glass { filter: none !important; }', gemshadow: '.hs-gem, .hs-gem-body { filter: none !important; }', allfilters: '* { filter: none !important; }', allanim: '* { animation: none !important; }', both: '* { filter: none !important; animation: none !important; transition: none !important; }' }
const s = await p.evaluateHandle(() => { const e = document.createElement('style'); document.head.append(e); return e })
const count = (ms) => p.evaluate(async (ms) => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, ms + 200)); return n * 1000 / ms }, ms)
const rest = await count(2000)
const card = await p.evaluate(() => { const e = document.querySelector('.t-hand [data-thing][data-can=use]') ?? document.querySelector('.t-hand [data-thing]'); const r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
await p.mouse.move(card.x, card.y); await p.mouse.down(); const v = p.viewportSize(); let on = true
const mover = (async () => { for (let i = 0; on; i++) { await p.mouse.move(v.width * (.5 + .2 * Math.sin(i / 6)), v.height * (.5 + .15 * Math.cos(i / 6))); await wait(16) } })()
const got = Object.fromEntries(Object.keys(V).map((k) => [k, []]))
for (let round = 0; round < 3; round++) for (const [k, css] of Object.entries(V)) { await s.evaluate((e, css) => { e.textContent = css }, css); await wait(300); got[k].push(await count(1000)) }
on = false; await mover
console.log(size ?? 'desk', 'rest', rest.toFixed(0), 'held', JSON.stringify(Object.fromEntries(Object.entries(got).map(([k, l]) => [k, l.map((n) => +n.toFixed(0)).join('/')]))))
console.log(JSON.stringify(await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const e = a.effect.target, k = `${a.animationName ?? 'transition'} on .${(e?.getAttribute('class') ?? '').slice(0, 30)}`; m[k] = (m[k] ?? 0) + 1 } return m })))
await p.mouse.up(); await b.close()
