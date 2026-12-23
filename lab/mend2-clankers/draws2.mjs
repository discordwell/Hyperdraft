// draws.mjs <port> <game> <css>...: what one picture costs while a card is held: passes, quads, ms
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, game, ...css] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/${game}`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: Number(process.env.SEED ?? 3), deck: process.env.DECK, foe_deck: process.env.FOE })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(5000)

await p.evaluate(() => { const s = document.createElement('style'); s.id = 'why'; document.head.append(s) })
if (!process.env.REST) { const card = p.locator('.t-hand-card[data-can=use], .t-hand-card').first(), r = await card.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 3); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2, 500, { steps: 6 }) }
const cdp = await c.newCDPSession(p); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value)); let k = 0
for (const x of ['', ...css, '']) {
  await p.evaluate((x) => { document.querySelector('#why').textContent = x }, x); await wait(400); events = []
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz' })
  const t0 = Date.now(); while (Date.now() - t0 < 2500) { k++; if (process.env.REST) await wait(16); else await p.mouse.move(864 + 200 * Math.sin(k / 6), 467 + 60 * Math.cos(k / 6)); await wait(8) }
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
  const sum = {}, n = {}; for (const e of events) if (e.ph === 'X') { sum[e.name] = (sum[e.name] ?? 0) + e.dur / 1000; n[e.name] = (n[e.name] ?? 0) + 1 }
  if (process.env.DBG) console.log(events.length, JSON.stringify(Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 14)))
  const d = n['DirectRenderer::DrawFrame'] ?? 1
  console.log(`${port} ${(d / 2.5).toFixed(0)} pictures/s, each ${((sum['DirectRenderer::DrawFrame'] ?? 0) / d).toFixed(1)} ms, ${((n['DirectRenderer::DrawRenderPass'] ?? 0) / d).toFixed(1)} passes, ${((n['SoftwareRenderer::DoDrawQuad'] ?? 0) / d).toFixed(0)} quads; raster ${((sum.RasterTask ?? 0) / 2.5).toFixed(0)} ms/s; main ${((n['ProxyMain::BeginMainFrame'] ?? 0) / 2.5).toFixed(0)}/s   ${x || 'as it is'}`)
}
await p.screenshot({ path: '~/lab/mend2-clankers/slow/dr.png' }); await b.close()
