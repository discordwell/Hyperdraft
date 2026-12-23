// fpsmc.mjs <port> <desk|phone> <seed>…   pictures a second of a made position at rest and with a card held over it (as ~/tools/fps.mjs), and how long the page's thread works for one: no graphics card
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size, ...seeds] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const seed of seeds) {
  const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  if (process.env.GPU) await p.addInitScript(() => { const get = WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter = function (k) { return k === 0x9246 ? 'Apple M2' : get.call(this, k) } })
  await p.addInitScript(() => { window.__d = 0; for (const n of ['drawElements', 'drawArrays']) { const f = WebGL2RenderingContext.prototype[n]; WebGL2RenderingContext.prototype[n] = function (...a) { window.__d++; return f.apply(this, a) } } })
  await p.goto(`${base}/draft`); const id = await p.evaluate(async (seed) => { localStorage.setItem('hyperdraft:table:intro', '["minecraft"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed, deck: 'raider', foe_deck: 'miner' }) })).json()).id }, +seed)
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 120000 }); await wait(5000)
  const count = () => p.evaluate(async () => { let n = 0; const d = window.__d, t0 = performance.now(); await new Promise((done) => { const f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f); else done() }; requestAnimationFrame(f) }); return [Math.round(n / ((performance.now() - t0) / 1000)), Math.round((window.__d - d) / n)] })
  const rest = await count(), card = await p.evaluate(() => { const r = document.querySelector('.t-hand [data-thing]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 3 } })
  await p.mouse.move(card.x, card.y); await p.mouse.down(); const v = p.viewportSize(); let on = true; const c2 = count(); const moves = (async () => { for (let i = 0; on; i++) { await p.mouse.move(v.width * (0.3 + 0.2 * Math.sin(i / 9)), v.height * (0.4 + 0.1 * Math.cos(i / 7))); await wait(16) } })()
  const held = await c2; on = false; await moves
  console.log(size, seed, `at rest ${rest[0]} a second (${rest[1]} draws a picture), card held ${held[0]} (${held[1]})`); await c.close()
}
await b.close()
