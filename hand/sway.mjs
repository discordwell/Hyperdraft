// draws.mjs <port> <game> <css>...: what one picture costs while a card is held: passes, quads, ms
import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const [port, game, ...css] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/${game}`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
const keep = p.locator('.t-end').first(); if (await keep.count()) { await keep.click({ timeout: 3000 }).catch(() => {}); await wait(5000) }
await p.evaluate(() => { const s = document.createElement('style'); s.id = 'why'; document.head.append(s) })
await p.evaluate(() => {
  const from = document.querySelector('.t-hand-card'), face = document.createElement('div'), box = document.createElement('div'), copy = from.cloneNode(true)
  copy.removeAttribute('style'); Object.assign(copy.style, { position: 'relative', left: 0, top: 0, bottom: 'auto', width: '250px', height: '350px', transform: 'none', margin: 0 })
  const src = from.querySelectorAll('canvas'); copy.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d')?.drawImage(src[i], 0, 0))
  box.className = 't-announce-card zz'; face.className = 't-announce-face'; face.append(copy); box.append(face); document.querySelector('.t-overlay, .t-table').append(box)
})
await p.addStyleTag({ content: '@keyframes sways { 0%, 100% { transform: perspective(900px) rotateY(0deg) } 33% { transform: perspective(900px) rotateY(7deg) rotateX(-2.5deg) } 66% { transform: perspective(900px) rotateY(-6deg) rotateX(2deg) } } .zz { animation: none !important }' })
process.env.REST = '1'
const cdp = await c.newCDPSession(p); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value)); let k = 0
for (const x of ['.zz { display: none }', '', '.zz .t-announce-face { animation: sways 3.6s infinite }', '.zz { filter: drop-shadow(0 20px 40px rgb(0 0 0 / .5)) } .zz::before { display: none } .zz .t-announce-face { animation: sways 3.6s infinite }', '.zz .t-announce-face { animation: sways 3.6s infinite }']) {
  await p.evaluate((x) => { document.querySelector('#why').textContent = x }, x); await wait(400); events = []
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz' })
  const t0 = Date.now(); while (Date.now() - t0 < 2500) { k++; if (process.env.REST) await wait(16); else await p.mouse.move(864 + 200 * Math.sin(k / 6), 467 + 60 * Math.cos(k / 6)); await wait(8) }
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
  const sum = {}, n = {}; for (const e of events) if (e.ph === 'X') { sum[e.name] = (sum[e.name] ?? 0) + e.dur / 1000; n[e.name] = (n[e.name] ?? 0) + 1 }
  const d = n['DirectRenderer::DrawFrame'] ?? 1
  console.log(`${port} ${(d / 2.5).toFixed(0)} pictures/s, each ${((sum['DirectRenderer::DrawFrame'] ?? 0) / d).toFixed(1)} ms, ${((n['DirectRenderer::DrawRenderPass'] ?? 0) / d).toFixed(1)} passes, ${((n['SoftwareRenderer::DoDrawQuad'] ?? 0) / d).toFixed(0)} quads; raster ${((sum.RasterTask ?? 0) / 2.5).toFixed(0)} ms/s; main ${((n['ProxyMain::BeginMainFrame'] ?? 0) / 2.5).toFixed(0)}/s   ${x || 'as it is'}`)
}
await b.close()
