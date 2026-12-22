import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const base = 'http://127.0.0.1:8312', b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const n of (process.argv[2] ?? '14 56 14 56').split(' ')) {
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.addInitScript((k) => { globalThis.__parts = +k; window.__f = []; const P = WebGL2RenderingContext.prototype, o = P.fenceSync; P.fenceSync = function (...a) { window.__f.push(performance.now()); return o.apply(this, a) }; window.__r = []; const f = () => { window.__r.push(performance.now()); requestAnimationFrame(f) }; requestAnimationFrame(f) }, n)
  await p.goto(`${base}/draft/minecraft`)
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: 3 })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 90000 }); await wait(6000)
  console.log(n, await p.evaluate(() => { const runs = []; for (const t of window.__f) { const r = runs.at(-1); if (r && t - r[1] < 1500) { r[1] = t; r[2]++ } else runs.push([t, t, 1]) } return runs.map(([a, b, k]) => `${k} parts in ${Math.round(b - a)} ms, ${(window.__r.filter((t) => t >= a && t <= b).length / Math.max(.001, (b - a) / 1000)).toFixed(0)} pictures a second`).join('; ') })); await c.close()
}
await b.close()
