// trace.mjs <port> [phone]: where the time goes while a card is held
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size, seed = '3'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/hearthstone`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: +seed })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
await p.locator('.t-end').first().click().catch(() => {}); await wait(6000)
const fps = (ms) => p.evaluate(async (ms) => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, ms + 200)); return n * 1000 / ms }, ms)
const measure = async (name, act) => {
  const events = []; await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'viz', 'gpu', 'toplevel'] })
  const r = await act(); const buf = await b.stopTracing(), t = JSON.parse(buf.toString()).traceEvents, sum = {}, names = {}
  for (const e of t) if (e.ph === 'M' && e.name === 'thread_name') names[`${e.pid}:${e.tid}`] = e.args.name
  for (const e of t) if (e.ph === 'X' && e.dur > 200) { const k = `${(names[`${e.pid}:${e.tid}`] ?? '?').slice(0, 22)} | ${e.name}`; (sum[k] ??= [0, 0])[0] += e.dur / 1000; sum[k][1]++ }
  console.log(`== ${name}: ${r.toFixed(1)} a second`); for (const [k, [ms, n]] of Object.entries(sum).sort((a, b) => b[1][0] - a[1][0]).slice(0, 26)) console.log(ms.toFixed(0).padStart(7), String(n).padStart(5), k)
}
await measure('rest', () => fps(2000))
const card = await p.evaluate(() => { const e = document.querySelector('.t-hand [data-thing][data-can=use]') ?? document.querySelector('.t-hand [data-thing]'); const r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
await p.mouse.move(card.x, card.y); await p.mouse.down(); const v = p.viewportSize(); let on = true
const mover = (async () => { for (let i = 0; on; i++) { await p.mouse.move(v.width * (.5 + .2 * Math.sin(i / 6)), v.height * (.5 + .15 * Math.cos(i / 6))); await wait(16) } })()
await wait(800); await measure('held', () => fps(3000)); on = false; await mover; await p.mouse.up(); await b.close()
