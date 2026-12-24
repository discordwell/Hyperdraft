// prof.mjs <game[:phone]> <port> : the page's own thread from Play on (7 s): the longest tasks, and what ran in each, by function (inclusive of its own file)
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), [which, port] = process.argv.slice(2), [game, size] = which.split(':'), base = `http://127.0.0.1:${port}`
const b = await chromium.launch(), c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(), cdp = await c.newCDPSession(p)
await p.goto(`${base}/draft/${game}`); await p.waitForSelector('.t-start, .t-door-ready'); await wait(2500); if (!(await p.locator('.t-door-foot .t-start').count())) { await p.locator('.t-door-ready .t-button').first().click(); await wait(800) }
await p.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) }, game)
let ev = []; cdp.on('Tracing.dataCollected', ({ value }) => ev.push(...value))
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start')
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,disabled-by-default-devtools.timeline' })
const t0 = await p.evaluate(() => performance.now()); await p.locator('.t-door-foot .t-start').first().click(); await p.waitForSelector('.t-play', { timeout: 40000 }); await wait(Number(process.env.LONG ?? 6000))
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const { profile } = await cdp.send('Profiler.stop'); const { nodes, samples, timeDeltas, startTime } = profile, node = new Map(nodes.map((n) => [n.id, n])); for (const n of nodes) for (const k of n.children ?? []) node.get(k).up = n
const main = ev.find((e) => e.name === 'EvaluateScript' || e.name === 'FunctionCall')?.tid, tasks = ev.filter((e) => e.ph === 'X' && /RunTask/.test(e.name) && e.tid === main && e.dur > 40000).sort((a, b) => b.dur - a.dur).slice(0, Number(process.env.N ?? 5)), first = Math.min(...ev.filter((e) => e.ts).map((e) => e.ts))
let at = startTime; const times = samples.map((s, i) => { at += timeDeltas[i]; return [at, node.get(s), timeDeltas[i]] })
const label = (n) => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop().replace(/-[\w-]{8}\.js/, '')}:${n.callFrame.lineNumber}`
for (const t of tasks) { const incl = {}, self = {}; let sum = 0
  for (const [ts, n, d] of times) if (ts >= t.ts && ts <= t.ts + t.dur) { sum += d; const l = label(n); self[l] = (self[l] ?? 0) + d; const seen = new Set(); for (let m = n; m; m = m.up) { const k = label(m); if (!seen.has(k)) { seen.add(k); incl[k] = (incl[k] ?? 0) + d } } }
  const inside = {}; for (const e of ev) if (e.ph === 'X' && e.tid === main && e.ts >= t.ts && e.ts < t.ts + t.dur && !/RunTask/.test(e.name)) inside[e.name] = (inside[e.name] ?? 0) + e.dur / 1000
  const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([l, d]) => `${Math.round(d / 1000)} ${l}`).join(' | ')
  console.log(`\n${which} task of ${Math.round(t.dur / 1000)} ms (cpu ${Math.round((t.tdur ?? 0) / 1000)}) at ${Math.round((t.ts - first) / 1000)}: ${Object.entries(inside).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')}\n  self: ${top(self, 10)}\n  incl: ${top(incl, 28)}`) }
await b.close()
