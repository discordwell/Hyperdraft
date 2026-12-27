// bins.mjs: 16 s of the door at rest, a line a second: main frames, ms of the thread, which functions ran, what was animated by script
import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
await p.goto((process.env.BASE ?? 'http://127.0.0.1:8797') + (process.argv[2] ?? '/draft/cats')); await p.waitForSelector('.t-start'); await p.waitForTimeout(+(process.env.STAY ?? 15000))
const cdp = await b.newBrowserCDPSession(), ev = []; cdp.on('Tracing.dataCollected', (e) => ev.push(...e.value))
await cdp.send('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline', 'cc'] }, transferMode: 'ReportEvents' })
const an = []; for (let i = 0; i < 16; i++) { await p.waitForTimeout(1000); an.push(await p.evaluate(() => { const by = {}; for (const a of document.getAnimations()) if (a.playState === 'running') { const k = a.animationName ?? 'js'; by[k] = (by[k] ?? 0) + 1 } return Object.entries(by).map(([k, n]) => `${k.replace('cats-', '')}${n > 1 ? n : ''}`).join(' ') })) }
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const main = ev.filter((e) => e.name === 'ProxyMain::BeginMainFrame'), pid = main[0].pid, tid = main[0].tid, t0 = Math.min(...main.map((e) => e.ts))
for (let s = 0; s < 16; s++) { const of = ev.filter((e) => e.pid === pid && e.tid === tid && e.dur && Math.floor((e.ts - t0) / 1e6) === s), fn = {}
  for (const e of of) if (/FunctionCall|FireAnimationFrame|TimerFire|FireIdleCallback|HandlePostMessage/.test(e.name)) { const k = e.name === 'FunctionCall' ? `${e.args.data?.functionName || '?'}` : e.name; const x = fn[k] ??= [0, 0]; x[0]++; x[1] += e.dur / 1000 }
  console.log(s, 'frames', of.filter((e) => e.name === 'ProxyMain::BeginMainFrame').length, 'commit ms', (of.filter((e) => e.name === 'Commit').reduce((a, e) => a + e.dur, 0) / 1000).toFixed(0), '|', an[s], '|', Object.entries(fn).sort((a, b) => b[1][1] - a[1][1]).slice(0, 4).map(([k, [n, ms]]) => `${k}x${n} ${ms.toFixed(0)}ms`).join(', ')) }
await b.close()
