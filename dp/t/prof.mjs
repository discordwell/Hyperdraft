import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const base = 'http://127.0.0.1:' + (process.argv[2] ?? 8221)
for (const size of ['desk', 'phone']) {
  const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.goto(`${base}/draft/depths`)
  const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'depths', level: 'regular', seed: 3 }) })).json()).id })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(5000)
  const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 3300)); return Math.round(n / 3) })
  for (const off of (process.argv[3] ?? ',all,paint,beams,boats,waves,motes,place,beams waves,beams waves boats motes').split(',')) { await p.evaluate((o) => { window.dpOff = o }, off); await wait(300); console.log(size, `[${off}]`, await count()) }
  await c.close()
}
await b.close()
