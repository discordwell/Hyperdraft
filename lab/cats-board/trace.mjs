import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, css = ''] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/cats`)
const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'cats', level: 'regular', seed: 3 }) })).json()).id })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(7000)
if (css) await p.addStyleTag({ content: css }); await wait(500)
console.log(await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const k = a.animationName + ' ' + a.playState + ' ' + a.startTime; m[k] = (m[k] ?? 0) + 1 } return m }))
const cdp = await c.newCDPSession(p); const ev = []
cdp.on('Tracing.dataCollected', (e) => ev.push(...e.value))
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,disabled-by-default-devtools.timeline,cc,viz,gpu,toplevel' })
await wait(3000)
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const sum = {}; const names = {}; for (const e of ev) if (e.name === 'thread_name') names[e.pid + '/' + e.tid] = e.args.name
for (const e of ev) if (e.ph === 'X' && e.dur) { const k = (names[e.pid + '/' + e.tid] ?? '?') + ' | ' + e.name; const s = sum[k] ??= [0, 0]; s[0] += e.dur / 1000; s[1]++ }
for (const [k, [t, n]] of Object.entries(sum).sort((a, b) => b[1][0] - a[1][0]).slice(0, 45)) console.log(t.toFixed(0).padStart(7), 'ms', String(n).padStart(6), k)
await b.close()
