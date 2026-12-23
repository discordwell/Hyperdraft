// node slow.mjs <port> <desk|phone> <seed> <deck> <foe> <pace> <every ms> <pictures> <out> <press,press…>   A scene in slow time: every clock of the page runs K times slower.
import { open } from '~/tools/browse.mjs'
import { mkdirSync } from 'node:fs'
const [, , port, size, seed, deck, foe_deck, pace, every, count, out, acts = ''] = process.argv, K = Number(process.env.K || 10), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const { page, problems, close } = await open({ size, delay: 0, dir: './shots' })
await page.context().addInitScript((K) => {
  const now0 = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), st = window.setTimeout.bind(window)
  let rate = 1, base = 0, from = 0
  const clock = () => base + (now0() - from) / rate
  window.__slow = (k) => { base = clock(); from = now0(); rate = k; for (const a of document.getAnimations()) a.playbackRate = 1 / rate }
  performance.now = clock
  window.requestAnimationFrame = (f) => raf(() => f(clock()))
  window.setTimeout = (f, ms = 0, ...a) => st(f, ms * rate, ...a)
  Object.defineProperty(DocumentTimeline.prototype, 'currentTime', { get: clock, configurable: true }); Object.defineProperty(AnimationTimeline.prototype, 'currentTime', { get: clock, configurable: true })
  const start = Object.getOwnPropertyDescriptor(Animation.prototype, 'startTime'); Object.defineProperty(Animation.prototype, 'startTime', { get: start.get, set() {}, configurable: true })
  const an = Element.prototype.animate
  Element.prototype.animate = function (...a) { const x = an.apply(this, a); x.playbackRate = 1 / rate; return x }
  const each = () => { for (const a of document.getAnimations()) if (a.playbackRate !== 1 / rate) a.playbackRate = 1 / rate; raf(each) }
  raf(each)
  window.__heard = []
}, K)
await page.goto(`${base}/draft/clankers`)
await page.evaluate((p) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) }, pace)
const { id } = await api('/api/table', { game: 'clankers', level: 'hard', deck, foe_deck, seed: Number(seed) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
if (!process.env.NOW) await wait(3500)
const list = acts.split(',').filter(Boolean), last = list.pop()
const spot = (name, where) => page.evaluate(([name, where]) => { const el = [...document.querySelectorAll(where)].find((e) => (e.getAttribute('aria-label') ?? '').includes(name) || e.textContent.includes(name)); const r = el?.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height * 0.5] }, [name, where])
const press = async (sel) => { const [s, how] = sel.split('@');
  if (s === 'drag') { const [a, b] = how.split('>'), from = await spot(a, '.t-hand-card, .clk-lying, .clk-robot'), to = b === 'floor' ? [1250, 480] : b === 'out' ? [1000, 300] : b === 'back' ? null : await spot(b, '.clk-robot'), k = (ms) => wait(ms * K); if (!from || (!to && b !== 'back')) return console.log('no', a, b, from, to)
    await page.mouse.move(...from); await k(250); await page.mouse.down(); const via = to ?? [1100, 420]; for (let i = 1; i <= 12; i++) { await page.mouse.move(from[0] + (via[0] - from[0]) * i / 12, from[1] + (via[1] - from[1]) * i / 12); await k(28) } await k(350)
    if (!to) { for (let i = 1; i <= 8; i++) { await page.mouse.move(via[0] + (from[0] - via[0]) * i / 8, via[1] + (from[1] - via[1]) * i / 8); await k(20) } await k(60) }
    return page.mouse.up() } if (s === 'wait') return wait(Number(how)); await page.locator(s).first().click({ timeout: 8000 }) }
for (const a of list) { await press(a); await wait(1200) }
mkdirSync(`./shots/${out}`, { recursive: true })
await page.evaluate((k) => window.__slow(k), K)
if (last) press(last).catch((e) => console.log(String(e).slice(0, 200)))
if (process.env.START) await wait(Number(process.env.START) * K)
const t0 = await page.evaluate(() => performance.now())
for (let i = 0; i < Number(count); i++) {
  const t = await page.evaluate(() => performance.now()), due = t0 + i * Number(every)
  if (t < due) await wait((due - t) * K)
  const at = Math.round(await page.evaluate(() => performance.now()) - t0)
  await page.screenshot({ path: `./shots/${out}/${String(at).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 })
}
console.log(await problems()); await close()
