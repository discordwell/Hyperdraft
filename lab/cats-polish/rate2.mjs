// far node rate.mjs <port> <desk|phone>: pictures a second at rest, with and without what stirs, in turns, so that a busy machine is busy for all alike.
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size = 'phone'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/cats`)
const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'cats', level: 'regular', seed: 3 }) })).json()).id })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(9000)
await p.evaluate(() => document.querySelectorAll('[data-may-stir]').forEach((e) => e.setAttribute('data-kind-of', e.matches('.cats-ears') ? 'ears' : e.matches('.cats-curtain') ? 'curtain' : e.matches('.cats-butterfly') ? 'butterfly' : e.closest('[data-where=hand]') ? 'hand' : e.closest('.cats-boss') ? 'boss' : 'other'), e => e) || document.querySelectorAll('[data-may-stir]').forEach((e) => e.removeAttribute('data-may-stir')))
await wait(3000)
const V = { none: '', hand: '', boss: '', ears: '', curtain: '', butterfly: '', other: '' }
await p.addStyleTag({ content: '' }).catch(() => {}); await p.evaluate(() => { const s = document.createElement('style'); s.id = 'rate'; document.head.append(s) })
const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 2600) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 2700)); return n / 2.6 })
const got = {}
for (let k = 0; k < 5; k++) for (const [name, css] of Object.entries(V)) { await p.evaluate((css) => { document.getElementById('rate').textContent = '[data-stirs], [data-stirs] * { animation-iteration-count: infinite !important; }'; document.querySelectorAll('[data-stirs]').forEach((e) => e.removeAttribute('data-stirs')); document.querySelector(`[data-kind-of=${css}]`)?.setAttribute('data-stirs', '') }, name); await wait(150); (got[name] ??= []).push(Math.round(await count())) }
console.log(size, JSON.stringify(got)); await b.close()
