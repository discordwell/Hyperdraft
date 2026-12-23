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
const [x0, y0] = await box(from); await p.mouse.move(x0, y0); await wait(300); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start')
if (to === 'tap') { await p.evaluate(() => performance.mark('go')); await p.mouse.click(x0, y0) } else { const [x1, y1] = await box(to); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 6 }); await p.mouse.move(x1, y1, { steps: 6 }); await wait(500); await p.evaluate(() => performance.mark('go')); await p.mouse.up() }
await wait(+ms); const { profile: P } = await cdp.send('Profiler.stop')
const node = new Map(P.nodes.map((n) => [n.id, n])), up = new Map(); for (const n of P.nodes) for (const c of n.children ?? []) up.set(c, n.id)
const name = (n) => `${n.callFrame.functionName || '?'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber}:${n.callFrame.columnNumber}`
const self = {}, all = {}; P.samples.forEach((id, i) => { const d = P.timeDeltas[i] / 1000, seen = new Set(); let n = node.get(id); if (/idle|program/.test(n.callFrame.functionName)) return; self[name(n)] = (self[name(n)] ?? 0) + d; for (let k = id; k !== undefined; k = up.get(k)) { const x = name(node.get(k)); if (!seen.has(x)) { seen.add(x); all[x] = (all[x] ?? 0) + d } } })
for (const [t, o] of [['itself', self], ['with all it calls', all]]) { console.log(t); for (const [k, v] of Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, t === 'itself' ? 14 : 45)) console.log(String(Math.round(v)).padStart(6), k) }
await b.close()
