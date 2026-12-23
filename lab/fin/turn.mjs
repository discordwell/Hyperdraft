// turn.mjs <port> <tables> [desk|phone] : their turn, from my bell on: render passes in each quarter of a second, with what moves just then
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [, , port, T, size = 'desk'] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms)), phone = size === 'phone'
const keep = readFileSync(`${T}/kept-finance-7-4.txt`, 'utf8'), id = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
writeFileSync(`${T}/${id}.json`, readFileSync(`${T}/${keep}.json`, 'utf8').replaceAll(keep, id)); if (existsSync(`${T}/${keep}.steps`)) copyFileSync(`${T}/${keep}.steps`, `${T}/${id}.steps`)
const b = await chromium.launch({ args: ['--mute-audio'] }), c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['finance'])) } catch { } })
await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS })
const cdp = await c.newCDPSession(p), events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value))
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'cc,viz,blink.user_timing' })
await p.evaluate(() => {
  performance.mark('zero'); const t0 = performance.now(); window.log = []
  const look = () => {
    const f = document.querySelector('.fi'), t = performance.now() - t0, moving = {}
    for (const a of document.getAnimations()) { if (a.playState !== 'running') continue; const e = a.effect.target; if (!e) continue
      const own = getComputedStyle(e), kids = [e, ...e.querySelectorAll('*')].filter((k) => getComputedStyle(k).filter !== 'none' || getComputedStyle(k).clipPath !== 'none').length
      if (kids) { const n = `${(e.getAttribute('class') ?? e.tagName).split(' ').slice(0, 2).join('.')}${a.pseudoElement ?? ''}:${a.animationName ?? a.id ?? ''}(${kids})`; moving[n] = (moving[n] ?? 0) + 1 } }
    window.log.push([t, f?.dataset.turn, f?.dataset.beat ?? '-', !!document.querySelector('.t-announce-card'), moving]); if (t < 12000) setTimeout(look, 200) }
  look()
  const e = [...document.querySelectorAll('.t-end')].find((x) => x.offsetWidth); e?.click(); })
await wait(12500); const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const zero = events.find((e) => e.name === 'zero').ts, at = (e) => Math.floor((e.ts - zero) / 200000), frames = {}, passes = {}
for (const e of events) if (e.ph === 'X') { if (e.name === 'DirectRenderer::DrawFrame') frames[at(e)] = (frames[at(e)] ?? 0) + 1; if (e.name === 'DirectRenderer::DrawRenderPass') passes[at(e)] = (passes[at(e)] ?? 0) + 1 }
const log = await p.evaluate(() => window.log); for (const [t, turn, beat, card, moving] of log) { const k = Math.floor(t / 200); console.log(String(k * 200).padStart(6), turn, String(beat).padEnd(8), card ? 'card' : '    ', `${frames[k] ?? 0} pictures, ${frames[k] ? (passes[k] / frames[k]).toFixed(1) : '-'} passes `, Object.entries(moving).map(([k, n]) => `${n}x${k}`).join(' ').slice(0, 260)) }
await p.screenshot({ path: `${process.env.HOME}/lab/fin/turn.png` }); await b.close()
