import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = 'http://127.0.0.1:8312'
for (const n of [4, 0, 4, 0]) {
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.addInitScript((k) => { globalThis.__samples = k; const P = WebGL2RenderingContext.prototype, o = P.fenceSync; window.__f = []; P.fenceSync = function (...a) { window.__f.push(Math.round(performance.now())); return o.apply(this, a) } }, n)
  await p.goto(`${base}/draft/minecraft`)
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: 3 })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 60000 }); await wait(3000)
  const f = await p.evaluate(() => window.__f); console.log(n, 'first', f[0], 'land in', f[14] - f[0], JSON.stringify(f.map((t) => t - f[0])))
  await p.screenshot({ path: `shots/samples-${n}.png` }); await c.close()
}
await b.close()
