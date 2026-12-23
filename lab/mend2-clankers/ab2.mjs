import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
import { readdirSync, readFileSync } from 'fs'
const cpu = () => { const all = {}; for (const d of readdirSync('/proc')) if (/^\d+$/.test(d)) try { const s = readFileSync(`/proc/${d}/stat`, 'utf8'), f = s.slice(s.lastIndexOf(')') + 2).split(' '); all[d] = [f[1], (+f[11] + +f[12]) * 10] } catch {} const mine = (d) => { for (let i = 0; d && i < 20; i++) { if (d === String(process.pid)) return true; d = all[d]?.[0] } return false }; let n = 0; for (const d in all) if (d !== String(process.pid) && mine(d)) n += all[d][1]; return n }
const base = 'http://127.0.0.1:8591', b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const [seed, size] of [[9002, ''], [9007, ''], [9007, 'phone']]) {
  const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.goto(`${base}/draft/clankers`)
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'clankers', level: 'regular', seed, deck: 'mirth', foe_deck: 'forge' })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
  const count0 = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 3300)); return Math.round(n / 3) })
  const count = async () => { const a = cpu(); await wait(4000); return Math.round((cpu() - a) / 4) }
  const css = { smooth: '@media all{.clk-robot:not([data-tired]) .clk-whole{animation:smoothly 1.8s ease-in-out infinite alternate!important}}@keyframes smoothly{to{scale:1 1.013}}', all: '', noidle: '.clk-whole{animation:none!important}', nosaw: '.clk-saw{animation:none!important}', neither: '.clk-whole,.clk-saw{animation:none!important}', nosmoke: '.clk-whole,.clk-saw,.clk-smoke i{animation:none!important}' }
  const out = {}
  for (let k = 0; k < 2; k++) for (const [name, s] of Object.entries(css)) { await p.evaluate((s) => { let e = document.getElementById('ab'); if (!e) { e = document.createElement('style'); e.id = 'ab'; document.head.append(e) } e.textContent = s }, s); await wait(300); (out[name] ??= []).push(await count()) }
  console.log(seed, size, JSON.stringify(out)); await c.close()
}
await b.close()
