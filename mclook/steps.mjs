import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [size='desk', port='8312'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype; window.__t = []; let on = false, last = 0, what = '', quads = 0, draws = 0
  const sync = (g, next) => { if (on) return; on = true; const err = 0; g.finish(); const r = g.getParameter(g.READ_FRAMEBUFFER_BINDING); const px = new Uint8Array(4); g.bindFramebuffer(g.READ_FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); g.bindFramebuffer(g.READ_FRAMEBUFFER, r); const t = performance.now(); if (what) window.__t.push(`${what} ${Math.round(t - last)}ms${draws ? ` (${draws} draws, ${quads} quads)` : ''}`); what = next; last = performance.now(); draws = quads = 0; on = false }
  const wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { f(this, a); return o.apply(this, a) } }
  wrap('drawElements', (g, a) => { draws++; quads += a[1] / 6 })
  wrap('viewport', (g, a) => { if (g.canvas.className === 'mc-world') sync(g, a[2] === 2048 || a[2] === 1024 ? 'shadow' : 'paint') })
  wrap('blitFramebuffer', (g, a) => { if (g.canvas.className === 'mc-world') sync(g, a[8] === g.COLOR_BUFFER_BIT ? 'copy colour' : a[8] === g.DEPTH_BUFFER_BIT ? 'copy depth' : 'copy both') })
})
await p.goto(`${base}/draft/minecraft`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 90000 }); await wait(9000)
console.log((await p.evaluate(() => window.__t)).slice(0, 60).join('\n'))
await b.close()
