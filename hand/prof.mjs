import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, game] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/${game}`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
const keep = p.locator('.t-end').first(); if (await keep.count()) { await keep.click({ timeout: 3000 }).catch(() => {}); await wait(5000) }
const card = p.locator('.t-hand-card[data-can=use], .t-hand-card').first(), r = await card.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 3); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2, 500, { steps: 6 })
const cdp = await c.newCDPSession(p), events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value))
await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz,disabled-by-default-devtools.timeline' })
for (let k = 0; k < 220; k++) { await p.mouse.move(864 + 200 * Math.sin(k / 6), 467 + 60 * Math.cos(k / 6)); await wait(12) }
const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done
const sum = {}, n = {}; let lo = Infinity, hi = 0
for (const e of events) if (e.ph === 'X') { sum[e.name] = (sum[e.name] ?? 0) + e.dur / 1000; n[e.name] = (n[e.name] ?? 0) + 1; lo = Math.min(lo, e.ts); hi = Math.max(hi, e.ts) }
const s = (hi - lo) / 1e6
console.log(port, game, 'sec', s.toFixed(1)); for (const [k, v] of Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 26)) console.log(`  ${k.padEnd(44)} ${(v / s).toFixed(1)} ms/s  ${(n[k] / s).toFixed(0)}/s`)
await b.close()
