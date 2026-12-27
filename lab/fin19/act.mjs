// act.mjs <desk|phone> <seed> <port> <name> "<steps>"   steps with ; between: play:Whale  attack:Fox  block:Dove:Hawk  pump:Whale:1500  coin:Whale:900  press:.t-end  end  wait:900  raise:Dove
import { open } from '~/lab/fin19/browse.mjs'
import { film, listenIn } from './film2.mjs'
const [, , size, seed, port, name, steps] = process.argv, base = `http://127.0.0.1:${port}`, SLOW = +(process.env.SLOW ?? 5), wait = (ms) => new Promise((r) => setTimeout(r, ms * SLOW))
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const { page, shot, problems, close } = await open({ size, delay: 0 }); await listenIn(page); page.setDefaultTimeout(90000); if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
if (process.env.WATCH) { page.on('console', (m) => m.text().startsWith('W ') && console.log(m.text())); await page.addInitScript(() => { const old = Element.prototype.animate; Element.prototype.animate = function (k, o) { if (this.matches?.('.fi-trader, .t-held, .fi-body, .fi-air')) console.log('W ' + Math.round(performance.now()) + ' ' + (this.dataset.thing ?? this.className) + ' ' + JSON.stringify(k).slice(0, 170) + ' ' + JSON.stringify(o)); return old.call(this, k, o) }; document.addEventListener('t-lands', (e) => console.log('W ' + Math.round(performance.now()) + ' lands ' + JSON.stringify(e.detail)), true) }) }
const { id } = await post('/api/table', { game: 'finance', level: process.env.LEVEL || 'regular', seed: +seed, deck: process.env.DECK ?? 'The Deep End', foe_deck: process.env.FOE ?? 'Vulture Fund' })
await page.goto(base + '/draft'); await page.evaluate((p) => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); if (p) localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) }, process.env.PACE)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi'); await wait(500); await wait(+(process.env.READY ?? 3500))
const reel = await film(page, `./shots/${name}`, { width: +(process.env.WIDE ?? 864) })
const box = async (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.5 } }, sel)
const card = (l) => `.t-hand-card[aria-label^="${l}"]`, trader = (l) => `.fi-trader[aria-label*="${l}"]`
const drag = async (a, b, hold = 260) => { if (!a || !b) return console.log('nothing there', JSON.stringify([a, b])); await page.mouse.move(a.x, a.y, { steps: 3 }); await wait(120); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 7 }); await page.mouse.move(b.x, b.y, { steps: 7 }); await wait(hold); await page.mouse.up() }
const cdp = size !== 'desk' ? await page.context().newCDPSession(page) : null; let hx = 0, hy = 0
const hand = { down: async (x, y) => { [hx, hy] = [x, y]; cdp ? await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }) : (await page.mouse.move(x, y), await page.mouse.down()) },
  to: async (x, y, ms) => { const [ax, ay] = [hx, hy], n = Math.max(3, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { hx = ax + (x - ax) * i / n; hy = ay + (y - ay) * i / n; cdp ? await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: hx, y: hy }] }) : await page.mouse.move(hx, hy); await wait(ms / n) } },
  up: async () => { cdp ? await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : await page.mouse.up() } }
for (const s of steps.split(';').filter(Boolean)) {
  const [what, a, b] = s.split(':'); reel.mark(s)
  const street = size === 'phone' || size === 'small' ? { x: 200, y: 360 } : { x: 864, y: 330 }, home = size === 'phone' || size === 'small' ? { x: 200, y: 560 } : { x: 864, y: 640 }
  if (what === 'play') { await drag(await box(card(a)), b ? await box(trader(b)) : home); await wait(1400) }
  if (what === 'attack') { await drag(await box(trader(a)), street, 120); await wait(500) }
  if (what === 'block') { await drag(await box(trader(a)), await box(trader(b)), 200); await wait(500) }
  if (what === 'pump' || what === 'coin') { await drag(await box(trader(a)), await box(what === 'pump' ? '[data-place=pump]' : '[data-place=cash]'), +(b ?? 900)); await wait(1100) }
  if (what === 'hold') { const p = await box(trader(a)); await hand.down(p.x, p.y); await wait(60) }
  if (what === 'to') { const p = await box(`[data-place=${a}]`); await hand.to(p.x, p.y, +(b ?? 350)) }
  if (what === 'pull') await hand.to(hx, hy + +a, +(b ?? 120))
  if (what === 'let') await hand.up()
  if (what === 'over') { const p = await box(trader(a)); await hand.to(p.x, p.y, +(b ?? 500)) }
  if (what === 'tap') { const p = await box(a.startsWith('.') || a.startsWith('[') ? a : trader(a)); await hand.down(p.x, p.y); await wait(50); await hand.up(); await wait(250) }
  if (what === 'aim') { const p = await box(card(a)), q = await box(trader(b)); await hand.down(p.x, p.y); await hand.to((p.x + q.x) / 2, (p.y + q.y) / 2, 200); await hand.to(q.x, q.y, 200); await wait(500) }
  if (what === 'raise') { const p = await box(card(a)); await page.mouse.move(p.x, p.y, { steps: 6 }); await wait(500) }
  if (what === 'press') { await page.locator(a).first().click(); await wait(+(b ?? 2500)) }
  if (what === 'end') { await page.locator('.t-controls .t-end').click(); await wait(+(a ?? 3000)) }
  if (what === 'wait') await wait(+a)
  if (what === 'dump') console.log(JSON.stringify(await page.evaluate((n) => [...document.querySelectorAll('*')].filter((e) => (e.src || getComputedStyle(e).backgroundImage || '').includes(n)).map((e) => { const r = e.getBoundingClientRect(); return [e.outerHTML.slice(0, 260), e.parentElement.outerHTML.slice(0, 200), [r.x, r.y, r.width, r.height].map(Math.round)] }), a), null, 1))
  if (what === 'rects') console.log(a, JSON.stringify(await page.evaluate((q) => [...document.querySelectorAll(q)].map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute('aria-label') ?? e.className, e.getAttribute('style')?.slice(0, 160), [r.x, r.y, r.right, r.bottom].map(Math.round)] }), a)))
  if (what === 'shot') await shot(`${name}-${a}`)
}
console.log(JSON.stringify(await reel.end()), JSON.stringify(await problems())); await close()
