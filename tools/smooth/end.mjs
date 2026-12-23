// end.mjs <port> "<game> <id>" ... : what the last page costs once it stands
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), [port, ...ms] = process.argv.slice(2), b = await chromium.launch()
for (const m of ms) { const [game, id] = m.split(' '), c = await b.newContext(process.env.PHONE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { } }, game)
  try { await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-ending, .t-over', { timeout: 20000 }); await wait(6000); if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS }); await wait(300)
    const cdp = await c.newCDPSession(p); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value)); await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz' }); await wait(2500); const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
    const s = {}, n = {}; for (const e of events) if (e.ph === 'X') { s[e.name] = (s[e.name] ?? 0) + (e.tdur ?? e.dur) / 1000; n[e.name] = (n[e.name] ?? 0) + 1 } const d = n['DirectRenderer::DrawFrame'] ?? 0, per = (q) => ((q ?? 0) / (d || 1)).toFixed(1)
    const anims = await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) if (a.playState === 'running') { const k = `${a.animationName} .${(a.effect.target?.getAttribute('class') ?? '').slice(0, 24)}`; m[k] = (m[k] ?? 0) + 1 } return m })
    console.log(`${game.padEnd(12)} last page ${(d / 2.5).toFixed(0).padStart(3)}/s draw ${per(s['DirectRenderer::DrawFrame'])} passes ${per(n['DirectRenderer::DrawRenderPass'])} quads ${per(n['SoftwareRenderer::DoDrawQuad'])} raster ${per(s.RasterTask)} script ${per(s.FunctionCall)} ${JSON.stringify(anims).slice(0, 300)}`) } catch (e) { console.log(game, String(e).slice(0, 150)) } await c.close() }
await b.close()
