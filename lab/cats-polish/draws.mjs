// draws.mjs <port> <game> <css>...: what one picture costs while a card is held: passes, quads, ms
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, game, ...css] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/${game}`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
const keep = p.locator('.t-end').first(); if (await keep.count()) { await keep.click({ timeout: 3000 }).catch(() => {}); await wait(5000) }
await p.evaluate(() => { const s = document.createElement('style'); s.id = 'why'; document.head.append(s) })
if (!process.env.REST) { const card = p.locator('.cats-thing[data-where=hand]').first(), r = await card.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 3); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2, 500, { steps: 6 }) }
console.log(await p.evaluate(() => { const m = {}; for (const e of document.querySelectorAll('body *')) { const c = getComputedStyle(e), why = [c.opacity < 1 && 'opacity', c.filter !== 'none' && 'filter', c.backdropFilter !== 'none' && 'backdrop', c.mixBlendMode !== 'normal' && 'blend', c.clipPath !== 'none' && 'clip', c.maskImage !== 'none' && 'mask', c.isolation === 'isolate' && 'isolate', c.willChange !== 'auto' && 'will:' + c.willChange, (c.overflow !== 'visible' && parseFloat(c.borderRadius)) && 'round'].filter(Boolean).join('+'); if (!why || !e.getClientRects().length) continue; const k = `${why} .${(e.getAttribute('class') ?? e.tagName).slice(0, 34)}`; m[k] = (m[k] ?? 0) + 1 } return Object.entries(m).map(([k, n]) => n + ' ' + k).join('\n') }))
const cdp = await c.newCDPSession(p); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value)); let k = 0
for (const x of ['', ...css, '']) {
  await p.evaluate((x) => { document.querySelector('#why').textContent = x }, x); await wait(400); events = []
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz' })
  const t0 = Date.now(); while (Date.now() - t0 < 2500) { k++; if (process.env.REST) await wait(16); else await p.mouse.move(864 + 200 * Math.sin(k / 6), 467 + 60 * Math.cos(k / 6)); await wait(8) }
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
  const sum = {}, n = {}; for (const e of events) if (e.ph === 'X') { sum[e.name] = (sum[e.name] ?? 0) + e.dur / 1000; n[e.name] = (n[e.name] ?? 0) + 1 }
  const d = n['DirectRenderer::DrawFrame'] ?? 1
  console.log(`${port} ${(d / 2.5).toFixed(0)} pictures/s, each ${((sum['DirectRenderer::DrawFrame'] ?? 0) / d).toFixed(1)} ms, ${((n['DirectRenderer::DrawRenderPass'] ?? 0) / d).toFixed(1)} passes, ${((n['SoftwareRenderer::DoDrawQuad'] ?? 0) / d).toFixed(0)} quads; raster ${((sum.RasterTask ?? 0) / 2.5).toFixed(0)} ms/s; main ${((n['ProxyMain::BeginMainFrame'] ?? 0) / 2.5).toFixed(0)}/s   ${x || 'as it is'}`)
}
await b.close()
