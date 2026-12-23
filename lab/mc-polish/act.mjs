// act.mjs <desk|phone> <seed> <port> <name> "<steps>"   steps with | between: drag=A>B[>ms held]  hold=A>B>ms (put back)  hover=A  click=A  end[=ms]  wait=ms  shot=x  start (film from the opening of the match)
// A: hand:Name, you.Name, foe.Name, foe.Name#2, me, foe, place:x, sel:css.   DECK FOE LEVEL PACE SLOW WIDE CALM=1
import { open } from '~/tools/browse.mjs'
const { film, listenIn } = await import(process.env.STEADY ? './steady.mjs' : './film2.mjs')
let reel = null
const [, , size, seed, port, name, steps] = process.argv, base = `http://127.0.0.1:${port}`, SLOW = +(process.env.SLOW ?? 5), wait = (ms) => (reel?.run ? reel.run(ms) : new Promise((r) => setTimeout(r, ms * (process.env.STEADY ? 1 : SLOW))))
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const { page, shot, problems, close, context } = await open({ size, delay: 0 }); await listenIn(page); page.setDefaultTimeout(120000); const phone = size === 'phone'
if (process.env.CALM) await page.emulateMedia({ reducedMotion: 'reduce' })
const { id } = await post('/api/table', { game: 'minecraft', level: process.env.LEVEL || 'regular', seed: +seed, deck: process.env.DECK ?? 'raider', foe_deck: process.env.FOE ?? 'miner' })
await page.goto(base + '/draft'); await page.evaluate((p) => { localStorage.setItem('hyperdraft:table:intro', '["minecraft"]'); if (p) localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) }, process.env.PACE)
const opened = steps.startsWith('start')
if (opened && !process.env.STEADY) { reel = await film(page, `./shots/${name}`, { width: +(process.env.WIDE ?? 864) }); reel.mark('the match opens') }
if (opened && process.env.STEADY) { await page.goto(`${base}/play/${id}`, { waitUntil: 'domcontentloaded' }); reel = await film(page, `./shots/${name}`, {}); await reel.mark('the match opens') } else { await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]') }
if (!opened) { await page.mouse.click(860, 6); await wait(+(process.env.READY ?? 2500)); reel = await film(page, `./shots/${name}`, { width: +(process.env.WIDE ?? 864) }) }
const state = async () => (await fetch(`${base}/api/table/${id}`)).json()
const at = async (q) => {
  let e; if (q.startsWith('place:')) e = `[data-place="${q.slice(6)}"]`; else if (q.startsWith('sel:')) e = q.slice(4)
  else { const s = await state(), B = s.steps[s.steps.length - 1].board; let t; if (q === 'me') t = B.you.id; else if (q === 'foe') t = B.foe.id; else if (q.startsWith('hand:')) t = B.you.hand.find((i) => B.cards[i].name === q.slice(5)); else { const [, w, n, k = 1] = /^(you|foe)\.(.+?)(?:#(\d+))?$/.exec(q); t = Object.entries(B.cards).filter(([, x]) => x.side === w && x.name === n && x.lane !== undefined || x.side === w && x.name === n)[k - 1]?.[0] } e = `[data-thing="${t}"]` }
  return page.evaluate((e) => { const x = document.querySelector(e); if (!x) return null; const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, e)
}
const cdp = await context.newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [p] })
const go = async (a, b, n = 12) => { for (let i = 1; i <= n; i++) { const p = { x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }; if (phone) await touch('touchMove', p); else await page.mouse.move(p.x, p.y); if (!reel.run || i % 2) await wait(reel.run ? 1 : 18) } }
const mine = async () => { for (let i = 0; i < 400; i++) { const s = await state(); if (s.over) return; if (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')))) return; await (reel.run ? reel.run(160) : new Promise((r) => setTimeout(r, 200))) } }
for (const s of steps.split('|').filter(Boolean)) {
  const [kind, what = ''] = s.split('='); if (kind !== 'start') await reel.mark(s)
  if (kind === 'drag' || kind === 'hold') {
    const [f, t, ms] = what.split('>'), a = await at(f), z = await at(t); if (!a || !z) { console.log('nothing there', f, JSON.stringify(a), t, JSON.stringify(z)); continue }
    if (phone) await touch('touchStart', a); else { await page.mouse.move(a.x, a.y, { steps: 3 }); await wait(160); await page.mouse.down() }
    await go(a, z); await wait(+(ms ?? 300)); if (kind === 'hold') await go(z, a)
    if (phone) await touch('touchEnd'); else await page.mouse.up(); await wait(kind === 'hold' ? 900 : +(process.env.AFTER ?? 2600))
  }
  if (kind === 'hover') { const a = await at(what); await page.mouse.move(a.x, a.y, { steps: 6 }); await wait(700) }
  if (kind === 'click') { const a = await at(what); if (phone) { await touch('touchStart', a); await touch('touchEnd') } else await page.mouse.click(a.x, a.y); await wait(900) }
  if (kind === 'end') { await page.evaluate(() => document.querySelector('.t-controls .t-end').click()); if (what) await wait(+what); else { await wait(300); await mine(); await wait(1500) } }
  if (kind === 'wait') await wait(+what)
  if (kind === 'start') await wait(+(what || 4000))
  if (kind === 'shot') await shot(`${name}-${what}`)
}
console.log(JSON.stringify(await reel.end()), JSON.stringify(await problems())); await close()
