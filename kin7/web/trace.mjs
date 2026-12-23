// trace.mjs <port> <size> <seed> <drag from css> <to css> <ms>: what takes long, on which thread, from the letting go on
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size, seed, from, to, ms, css = ''] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (n) => new Promise((r) => setTimeout(r, n))
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone'
const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/kindling`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'kindling', level: 'regular', seed: Number(seed), deck: 'dawn', foe_deck: 'storm' })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(6000); if (css) await p.addStyleTag({ content: css })
const box = async (s) => { const [q, n = 0] = s.split('@@'); const r = await p.locator(q).nth(+n).boundingBox(); return [r.x + r.width * .5, r.y + r.height * .4] }
const cdp = await c.newCDPSession(p); const events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value))
if (process.env.SEE) console.log(await p.evaluate(() => [...document.querySelectorAll('[data-thing]')].map((e) => `${e.dataset.thing} ${e.className}`.slice(0, 60)).join(' | ')))
const [x0, y0] = await box(from); await p.mouse.move(x0, y0); await wait(300)
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,disabled-by-default-devtools.timeline,cc,viz,blink.user_timing,toplevel' })
if (to === 'tap') { await p.evaluate(() => performance.mark('go')); await p.mouse.click(x0, y0) } else { const [x1, y1] = await box(to); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 6 }); await p.mouse.move(x1, y1, { steps: 6 }); await wait(500); await p.evaluate(() => performance.mark('go')); await p.mouse.up() }
await wait(+ms); if (process.env.SEE) await p.screenshot({ path: `${process.env.HOME}/lab/kin6-trace.png` })
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const names = {}; for (const e of events) if (e.ph === 'M' && e.name === 'thread_name') names[`${e.pid}/${e.tid}`] = e.args.name
const go = events.find((e) => e.name === 'go')?.ts ?? 0
const draws = events.filter((e) => e.name === 'DirectRenderer::DrawFrame' && e.ts > go).map((e) => (e.ts - go) / 1000).sort((a, b) => a - b), gaps = draws.slice(1).map((t, i) => [t - draws[i], draws[i]]).sort((a, b) => b[0] - a[0]).slice(0, 6)
console.log('pictures', draws.length, 'gaps', gaps.map(([g, t]) => `${Math.round(g)}ms at ${Math.round(t)}`).join(', '))
const top = events.filter((e) => e.ph === 'X' && e.dur > 25000 && e.ts > go && !/RunTask|ThreadPool|ThreadController|Receive|SimpleWatcher|Scheduler/.test(e.name)).sort((a, b) => a.ts - b.ts)
for (const e of top.slice(0, 40)) console.log(`${String(Math.round((e.ts - go) / 1000)).padStart(6)} ${String(Math.round(e.dur / 1000)).padStart(4)} ms  ${(names[`${e.pid}/${e.tid}`] ?? '').slice(0, 22).padEnd(22)} ${e.name} ${JSON.stringify(e.args).slice(0, 170)}`)
await b.close()
