// node step.mjs <port> <size> <id|new:seed:deck:foe:level> <action>...   drag=A>B | tap=A | end | film=n | shot=name
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size, which, ...acts] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const S = { desk: { width: 1728, height: 934 }, laptop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } }[size]
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), c = await b.newContext({ viewport: S, hasTouch: size === 'phone', isMobile: size === 'phone', deviceScaleFactor: size === 'phone' ? 2 : 1 }), p = await c.newPage()
p.on('pageerror', (e) => console.log('page error', String(e).slice(0, 300)))
await p.goto(`${base}/draft/minecraft`)
let id = which
if (which.startsWith('new')) { const [, seed, deck, foe, level] = which.split(':'); id = await p.evaluate(async (m) => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id, { game: 'minecraft', level: level ?? 'hard', seed: Number(seed), deck, foe_deck: foe }) }
await p.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])))
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log('not ready')); await wait(1200)
const at = (q) => p.evaluate((q) => { const e = q.startsWith('place') ? document.querySelector(`[data-place="${q.slice(6)}"]`) : [...document.querySelectorAll('.t-hand [data-thing], .t-board [data-thing]')].find((x) => x.dataset.thing === q || x.getAttribute('aria-label')?.startsWith(q)) ?? document.querySelector(q); if (!e) return null; e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, q)
const state = () => p.evaluate(async (i) => { const s = await (await fetch(`/api/table/${i}?since=0`)).json(); return s }, id)
const mine = async () => { for (let i = 0; i < 90; i++) { const s = await state(); if (s.over || s.turn === 'you' && !(await p.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')))) return s; await wait(400) } return state() }
const cdp = await c.newCDPSession(p)
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
let n = 0
if (acts.length) { await mine(); await wait(600) }
for (const act of acts) {
  const [kind, what = ''] = act.split('=')
  if (kind === 'drag') { const [f, t] = what.split('>'), a = await at(f), z = await at(t); if (!a || !z) { console.log('no', f, a, t, z); continue }
    if (size === 'phone') { await touch('touchStart', ...a); for (let i = 1; i <= 14; i++) { await touch('touchMove', a[0] + (z[0] - a[0]) * i / 14, a[1] + (z[1] - a[1]) * i / 14); await wait(16) } await wait(500); await p.screenshot({ path: `./shots/step-${++n}-held.png` }); await touch('touchEnd') }
    else { await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(...z, { steps: 14 }); await wait(500); await p.screenshot({ path: `./shots/step-${++n}-held.png` }); await p.mouse.up() }
    await wait(1800) }
  if (kind === 'tap') { const a = await at(what); if (a) { size === 'phone' ? await p.touchscreen.tap(...a) : await p.mouse.click(...a); await wait(900) } else console.log('no', what) }
  if (kind === 'end') { const a = await at('.t-end'); size === 'phone' ? await p.touchscreen.tap(...a) : await p.mouse.click(...a); await wait(400) }
  if (kind === 'film') for (let i = 1; i <= Number(what); i++) { await wait(700); await p.screenshot({ path: `./shots/step-film-${i}.png` }) }
  if (kind === 'shot') await p.screenshot({ path: `./shots/step-${what}.png` })
}
const s = await mine(); await wait(1500); await p.screenshot({ path: './shots/step-now.png' })

console.log(id, 'turn', s.turn, 'over', JSON.stringify(s.over ?? null)); for (const m of s.moves) if (!m.why_not) console.log(' ', m.source ?? '-', '|', m.id, '|', m.label)
await b.close()
