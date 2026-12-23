// why.mjs <port> <game[:phone]> "<css>"...: pictures a second at rest, as it is and with each piece of CSS, by turns
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, which, ...css] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), [game, size] = which.split(':')
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/${game}`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
const keep = p.locator('.t-end').first(); if (await keep.count()) { await keep.click({ timeout: 3000 }).catch(() => {}); await wait(5000) }
await p.evaluate(() => { const s = document.createElement('style'); s.id = 'why'; document.head.append(s) })
if (process.env.HELD) { const card = p.locator('.t-hand-card[data-can=use], .t-hand-card').first(), r = await card.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 3); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2, 500, { steps: 6 }) }
const v = p.viewportSize(); let k = 0
const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 1500) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 1700)); return Math.round(n / 1.5) })
const all = ['', ...css], got = all.map(() => [])
for (let r = 0; r < (Number(process.env.N) || 6); r++) for (const [i, x] of all.entries()) { await p.evaluate((x) => { document.querySelector('#why').textContent = x }, x); await wait(250); let on = true; const stir = (async () => { while (on && process.env.HELD) { k++; await p.mouse.move(v.width / 2 + 200 * Math.sin(k / 6), v.height / 2 + 60 * Math.cos(k / 6)); await wait(12) } })(); got[i].push(await count()); on = false; await stir }
all.forEach((x, i) => console.log(got[i].join(' '), ' ', x || 'as it is'))
console.log(await p.evaluate(() => JSON.stringify(Object.entries(document.getAnimations().reduce((m, a) => { const k = (a.animationName ?? a.transitionProperty ?? 'waapi') + ' .' + (a.effect?.target?.className?.toString().slice(0, 24) ?? ''); m[k] = (m[k] ?? 0) + 1; return m }, {})))))
await b.close()
