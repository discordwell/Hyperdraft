import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const base = 'http://127.0.0.1:8591', b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [seed, size] of [[9002, ''], [9007, ''], [9007, 'phone']]) {
  const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.goto(`${base}/draft/clankers`)
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'clankers', level: 'regular', seed, deck: 'mirth', foe_deck: 'forge' })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
  const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 3300)); return Math.round(n / 3) })
  const css = { all: '', noidle: '.clk-whole{animation:none!important}', nosaw: '.clk-saw{animation:none!important}', neither: '.clk-whole,.clk-saw{animation:none!important}', nosmoke: '.clk-whole,.clk-saw,.clk-smoke i{animation:none!important}' }
  const out = {}
  for (let k = 0; k < 2; k++) for (const [name, s] of Object.entries(css)) { await p.evaluate((s) => { let e = document.getElementById('ab'); if (!e) { e = document.createElement('style'); e.id = 'ab'; document.head.append(e) } e.textContent = s }, s); await wait(300); (out[name] ??= []).push(await count()) }
  console.log(seed, size, JSON.stringify(out)); await c.close()
}
await b.close()
