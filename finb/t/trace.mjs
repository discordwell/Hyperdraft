import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), base = 'http://127.0.0.1:' + (process.argv[2] ?? 8302), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/finance`)
const id = await p.evaluate(async (seed) => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed }) })).json()).id }, Number(process.env.SEED ?? 3))
await p.goto(`${base}/play/${id}`)
const end = p.locator('.t-controls .t-end'); await end.waitFor()
for (let i = 0; i < 90; i++) { if (/Keep/.test(await end.innerText().catch(() => ''))) { await end.click(); break } await wait(100) }
for (let i = 0; i < 200 && !(await p.locator('.t-hand [data-thing]').count()); i++) await wait(100)
for (let i = 0; i < 200 && (await p.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching'))); i++) await wait(100)
await wait(1500)
if (process.env.CSS) await p.addStyleTag({ content: process.env.CSS })
const cdp = await c.newCDPSession(p)
const run = async (name, what) => {
  const events = []; const on = (e) => events.push(...e.value); cdp.on('Tracing.dataCollected', on)
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,disabled-by-default-devtools.timeline,cc,viz' })
  const t0 = Date.now(); await what(); const ms = Date.now() - t0
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done; cdp.off('Tracing.dataCollected', on)
  const sum = {}, n = {}; for (const e of events) if (e.dur) { sum[e.name] = (sum[e.name] ?? 0) + e.dur / 1000; n[e.name] = (n[e.name] ?? 0) + 1 }
  console.log(name, ms + ' ms'); console.log(Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 22).map(([k, v]) => `   ${Math.round(v)} ms ${n[k]}x ${k}`).join('\n'))
}
await run('rest', () => wait(2500))
const card = await p.evaluate(() => { const r = document.querySelector('.t-hand [data-thing][data-can=use], .t-hand [data-thing]').getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
await p.mouse.move(card.x, card.y); await p.mouse.down(); await p.mouse.move(864, 500); await wait(1200)
console.log('mutations held still', await p.evaluate(async () => { const m = {}; const o = new MutationObserver((l) => l.forEach((x) => { const k = `${x.type} ${x.attributeName ?? ''} .${(x.target.getAttribute?.('class') ?? x.target.nodeName).slice(0, 40)}`; m[k] = (m[k] ?? 0) + 1 })); o.observe(document.body, { attributes: true, childList: true, subtree: true, characterData: true }); await new Promise((r) => setTimeout(r, 2000)); return JSON.stringify(m) + ' ' + JSON.stringify(document.getAnimations().filter((a) => a.playState === 'running').map((a) => (a.animationName ?? a.transitionProperty) + ' ' + a.effect.target.className).slice(0, 12)) }))
await run('held still', () => wait(2500))
console.log('mutations moving', await p.evaluate(async () => { const m = {}; const o = new MutationObserver((l) => l.forEach((x) => { const k = `${x.type} ${x.attributeName ?? ''} .${(x.target.getAttribute?.('class') ?? x.target.nodeName).slice(0, 40)}`; m[k] = (m[k] ?? 0) + 1 })); o.observe(document.body, { attributes: true, childList: true, subtree: true, characterData: true }); window.__m = m; }))
await run('held moving', async () => { for (let i = 0; i < 100; i++) { await p.mouse.move(864 + 340 * Math.sin(i / 16), 440 + 140 * Math.cos(i / 16)); await wait(16) } })
console.log(await p.evaluate(() => JSON.stringify(Object.entries(window.__m).sort((a, b) => b[1] - a[1]).slice(0, 25))))
console.log(await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const e = a.effect.target, k = `${a.animationName ?? a.transitionProperty} .${(e?.getAttribute('class') ?? '').slice(0, 24)}`; m[k] = (m[k] ?? 0) + 1 } return JSON.stringify(m) }))
await b.close()
