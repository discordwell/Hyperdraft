// try.mjs <game[:phone]> <port> rest|held [css]... : what moves, and passes/quads/pictures with each piece of CSS put in, on the kept mid-match
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const T = process.env.TABLES, wait = (ms) => new Promise((r) => setTimeout(r, ms)), [which, port, how = 'rest', ...css] = process.argv.slice(2), [game, size] = which.split(':'), phone = size === 'phone'
const keep = readFileSync(`${T}/kept-${game}-7-m1.txt`, 'utf8'), id = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
writeFileSync(`${T}/${id}.json`, readFileSync(`${T}/${keep}.json`, 'utf8').replaceAll(keep, id)); if (existsSync(`${T}/${keep}.steps`)) copyFileSync(`${T}/${keep}.steps`, `${T}/${id}.steps`)
const b = await chromium.launch(), c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
if (process.env.INIT) await p.addInitScript(process.env.INIT); await p.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { } }, game)
await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-play'); await wait(5000)
await p.evaluate(() => { const s = document.createElement('style'); s.id = 'why'; document.head.append(s) }); await p.mouse.move(4, 400); await wait(500); const v = p.viewportSize()
if (how === 'held') { const r = await p.evaluate(() => { const e = document.querySelector('.t-hand-card[data-can=use]') ?? document.querySelector('.t-hand-card') ?? document.querySelector('.t-board [data-can=use][data-thing]'), r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + Math.min(60, r.height / 3) } }); await p.mouse.move(r.x, r.y); await p.mouse.down(); await p.mouse.move(v.width / 2, v.height / 2, { steps: 8 }); await wait(700) }
console.log(JSON.stringify(await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const e = a.effect?.target, t = a.effect?.getTiming(), kf = a.effect?.getKeyframes?.() ?? []; if (a.playState !== 'running') continue; const k = `${a.animationName ?? a.constructor.name}${a.effect?.pseudoElement ?? ''} .${(e?.getAttribute?.('class') ?? e?.tagName ?? '').slice(0, 40)} ${t?.duration}ms x${t?.iterations} ${t?.easing}/${kf[0]?.easing} [${Object.keys(kf[0] ?? {}).filter((x) => !/offset|easing|composite/i.test(x))}]`; m[k] = (m[k] ?? 0) + 1 } return m }), null, 1))
const cdp = await c.newCDPSession(p); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value)); let k = 0
if (process.env.SHOT) await p.screenshot({ path: `${process.env.HOME}/lab/smooth/try-${game}-${size ?? 'desk'}-${how}-${port}.png` })
for (const x of ['', ...css]) { await p.evaluate((x) => { document.querySelector('#why').textContent = x }, x); await wait(500); events = []
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz' }); const t0 = Date.now(); while (Date.now() - t0 < 2500) { k++; if (how === 'held') await p.mouse.move(v.width / 2 + 120 * Math.sin(k / 6), v.height / 2 + 40 * Math.cos(k / 6)); else await wait(16); await wait(8) }
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
  const ms = {}, n = {}; for (const e of events) if (e.ph === 'X') { ms[e.name] = (ms[e.name] ?? 0) + (e.tdur ?? e.dur) / 1000; n[e.name] = (n[e.name] ?? 0) + 1 } const d = n['DirectRenderer::DrawFrame'] || 1, per = (q) => (q / d).toFixed(1)
  console.log(`${(d / 2.5).toFixed(0).padStart(3)}/s draw ${per(ms['DirectRenderer::DrawFrame'] ?? 0).padStart(5)} passes ${per(n['DirectRenderer::DrawRenderPass'] ?? 0).padStart(5)} quads ${per(n['SoftwareRenderer::DoDrawQuad'] ?? 0).padStart(6)} raster ${per(ms.RasterTask ?? 0)} script ${per(ms.FunctionCall ?? 0)} main ${((n['ProxyMain::BeginMainFrame'] ?? 0) / 2.5).toFixed(0)}/s  ${x || 'as it is'}`) }
await b.close()
