// node step.mjs <port> <desk|phone> <seed> <deck> <foe> <pace> <step ms> <pictures> <out> <acts>   A scene in a time of its own: the page's clock goes on by one step for each picture, however slow the machine.
import { open } from '~/tools/browse.mjs'
import { mkdirSync } from 'node:fs'
const [, , port, size, seed, deck, foe_deck, pace, every, count, out, acts = ''] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), DT = Number(every)
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const { page, problems, close } = await open({ size, delay: 0, dir: './shots' })
if (process.env.RM) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.context().addInitScript(() => {
  const real = performance.now.bind(performance), rst = window.setTimeout.bind(window)
  let V = 0, live = true, last = real(), ids = 1, frames = []
  const timers = new Map(), born = new WeakMap()
  performance.now = () => V
  Object.defineProperty(DocumentTimeline.prototype, 'currentTime', { get: () => V, configurable: true }); Object.defineProperty(AnimationTimeline.prototype, 'currentTime', { get: () => V, configurable: true })
  Object.defineProperty(Animation.prototype, 'startTime', { get: () => null, set() {}, configurable: true })
  const add = (f, ms, a, every) => { const id = ids++; timers.set(id, { f, at: V + Math.max(0, +ms || 0), a, every }); return id }
  window.setTimeout = (f, ms, ...a) => add(f, ms, a, 0); window.setInterval = (f, ms, ...a) => add(f, ms, a, Math.max(4, +ms || 4))
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id) }
  window.requestAnimationFrame = (f) => { const id = ids++; frames.push([id, f]); return id }
  window.cancelAnimationFrame = (id) => { frames = frames.filter(([i]) => i !== id) }
  const moves = () => { for (const a of document.getAnimations()) { if (!born.has(a)) { born.set(a, V); a.pause() } const t = V - born.get(a), end = a.effect?.getComputedTiming().endTime ?? 0; try { if (Number.isFinite(end) && t >= end) { if (a.playState !== 'finished') a.finish() } else a.currentTime = t } catch {} } }
  const an = Element.prototype.animate; Element.prototype.animate = function (...a) { const x = an.apply(this, a); if (!live) { x.pause(); born.set(x, V); x.currentTime = 0 } return x }
  for (const e of ['transitionrun', 'animationstart']) document.addEventListener(e, () => live || moves(), true)
  const go = (dt) => {
    const to = V + dt
    for (;;) { let next = null; for (const [id, t] of timers) if (t.at <= to && (!next || t.at < next[1].at)) next = [id, t]; if (!next) break; const [id, t] = next; V = Math.max(V, t.at); if (t.every) t.at = V + t.every; else timers.delete(id); try { typeof t.f === 'function' && t.f(...t.a) } catch (e) { console.error(String(e)) } }
    V = to; const now = frames; frames = []; for (const [, f] of now) f(V); moves()
  }
  const pump = () => { if (!live) return; const t = real(); go(t - last); last = t; rst(pump, 16) }
  pump()
  window.__halt = () => { live = false }; window.__go = (dt) => { live = false; let left = dt; while (left > 0) { go(Math.min(20, left)); left -= 20 } moves() }; window.__now = () => V
  window.__heard = []; const start = AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start = function (...a) { this.context instanceof AudioContext && window.__heard.push([Math.round(V + ((a[0] ?? 0) > this.context.currentTime ? (a[0] - this.context.currentTime) * 1000 : 0)), this.buffer?.duration?.toFixed(2)]); return start.apply(this, a) }
})
await page.goto(`${base}/draft/clankers`)
await page.evaluate((p) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)) }, pace)
const { id } = await api('/api/table', { game: 'clankers', level: 'hard', deck, foe_deck, seed: Number(seed) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
if (process.env.NOW) await page.evaluate(() => window.__halt()); else await wait(3500)
mkdirSync(`./shots/${out}`, { recursive: true })
const spot = (name, where) => page.evaluate(([name, where]) => { const el = where.split(', ').flatMap((w) => [...document.querySelectorAll(w)]).find((e) => (e.getAttribute('aria-label') ?? '').includes(name) || e.textContent.includes(name)); const r = el?.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height * 0.5] }, [name, where])
let halted = false
const tick = async (ms) => { if (halted) { await page.evaluate((d) => window.__go(d), ms); await wait(25) } else await wait(ms) }
// Each act is a list of [ms, what to do then].
const plan = []
const list = acts.split(',').filter(Boolean)
const act = async (a) => {
  const [s, how] = a.split('@')
  if (s === 'wait') return [[Number(how), null]]
  if (s !== 'drag') return [[0, () => page.locator(s).first().click({ timeout: 8000, noWaitAfter: true, force: true })]]
  const [x, b] = how.split('>'), from = await spot(x, '.t-hand-card, .clk-lying, .clk-robot'), to = b === 'floor' ? [1250, 480] : b === 'out' ? [1000, 300] : b === 'back' ? null : b[0] === '#' ? b.slice(1).split(':').map(Number) : b[0] === '.' ? await page.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && [r.left + r.width / 2, r.top + r.height / 2] }, b) : await spot(b, '.clk-robot, .clk-core'), via = to ?? [1100, 420]
  if (!from || (!to && b !== 'back')) { console.log('no', x, b, from, to); return [] }
  const moves = [[0, () => page.mouse.move(...from)], [200, () => page.mouse.down()]]
  for (let i = 1; i <= 12; i++) moves.push([28, () => page.mouse.move(from[0] + (via[0] - from[0]) * i / 12, from[1] + (via[1] - from[1]) * i / 12)])
  moves.push([300, null]); if (!to) for (let i = 1; i <= 8; i++) moves.push([20, () => page.mouse.move(via[0] + (from[0] - via[0]) * i / 8, via[1] + (from[1] - via[1]) * i / 8)])
  moves.push([60, () => page.mouse.up()]); return moves
}
const last = list.pop()
for (const a of list) { for (const [ms, f] of await act(a)) { await wait(ms); await f?.() } await wait(1200) }
await page.evaluate(() => window.__halt()); halted = true
const t0 = await page.evaluate(() => window.__now()); let due = t0; for (const [ms, f] of last ? await act(last) : []) plan.push([due += ms, f])
const skip = Number(process.env.START || 0); if (skip) await tick(skip)
for (let i = 0; i < Number(count); i++) {
  const now = await page.evaluate(() => window.__now())
  while (plan.length && plan[0][0] <= now) { const p = plan.shift()[1]; if (p) await Promise.race([p().catch((e) => console.log(String(e).slice(0, 200))), wait(3000)]) }
  await page.screenshot({ path: `./shots/${out}/${String(Math.round(now - t0)).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 80 })
  await tick(DT)
}
console.log(out, JSON.stringify(await page.evaluate((t) => window.__heard.map(([v, d]) => `${v - Math.round(t)}:${d}`), t0)), await problems()); await close()
