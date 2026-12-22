import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [size='desk', port='8312', shotname='paint'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype; window.__t = []
  const V = P.viewport; let t0 = 0, shadow = 0
  P.viewport = function (x, y, w, h) { if (this.canvas.className === "mc-world") shadow++; return V.call(this, x, y, w, h) }
  const px = new Uint8Array(4)
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (f) => raf((t) => { const n = shadow, a = performance.now(); f(t); if (shadow > n) { const g = window.__gl; const m = performance.now(); if (g) g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); window.__t.push([Math.round(a), shadow - n, Math.round(m - a), Math.round(performance.now() - m)]) } })
  const G = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (k, ...o) { const g = G.call(this, k, ...o); if (k === 'webgl2' && this.className === 'mc-world') window.__gl = g; return g }
})
await p.goto(`${base}/draft/minecraft`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 90000 }); await wait(7000)
const say = async (what) => console.log(size, what, JSON.stringify(await p.evaluate(() => window.__t.splice(0))))
await say('start  [at, paints, js ms, gpu ms]')
const fig = await p.evaluate(() => { const y = [...document.querySelectorAll(".t-board [data-thing]")].find((e) => /^p[12]$/.test(e.dataset.thing)); const r = y.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
await p.mouse.move(fig.x, fig.y); await p.mouse.down()
for (let i = 0; i < 25; i++) { await p.mouse.move(fig.x + i * 9, fig.y - i * 5); await wait(40) }
await say('held'); await p.screenshot({ path: `shots/${shotname}-${size}-held.png` })
await p.keyboard.press('Escape'); await p.mouse.move(5, 5); await p.mouse.up(); await wait(5000); await say('let go'); await p.screenshot({ path: `shots/${shotname}-${size}.png` })
await b.close()
