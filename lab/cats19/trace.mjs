// trace.mjs [path] : three seconds of the page at rest: what its main thread does, by kind, and what is being animated
import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
await p.goto((process.env.BASE ?? 'http://127.0.0.1:8797') + (process.argv[2] ?? '/draft/cats')); await p.waitForSelector('.t-start'); await p.waitForTimeout(+(process.env.STAY ?? 6000))
if (process.env.EVAL) console.log(JSON.stringify(await p.evaluate(process.env.EVAL)))
const cdp = await b.newBrowserCDPSession(), ev = []; cdp.on('Tracing.dataCollected', (e) => ev.push(...e.value))
await cdp.send('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'blink'] }, transferMode: 'ReportEvents' })
await p.waitForTimeout(3000); const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const sum = {}; for (const e of ev) if (e.dur) { const s = sum[e.name] ??= [0, 0]; s[0] += e.dur / 1000; s[1]++ }
console.log(Object.entries(sum).sort((a, b) => b[1][0] - a[1][0]).slice(0, 40).map(([k, [ms, n]]) => `${(ms / 3).toFixed(1)} ms/s ${n} ${k}`).join('\n'))
console.log(JSON.stringify(await p.evaluate(() => { const by = {}; for (const a of document.getAnimations()) { const t = a.effect.target, k = `${a.playState} ${a.animationName ?? 'js'} ${[...new Set(a.effect.getKeyframes().flatMap((f) => Object.keys(f)).filter((x) => !/offset|easing|composite/i.test(x)))].join(',')} .${String(t.className?.baseVal ?? t.className).split(' ')[0]}`; by[k] = (by[k] ?? 0) + 1 } return by }), null, 1))
await b.close()
