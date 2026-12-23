// A film picture by picture, whatever else the machine does: the page's clock stands still between two pictures and goes on by STEP ms for each.
//   import { listenIn, film } from './steady.mjs'; await listenIn(page); … const f = await film(page, dir); await f.run(1200); f.mark('x'); await f.end()
// GPU=1 lets the page believe it has a graphics card (drawn at DPR of its size). CLIP=x,y,w,h films a part, SCALE as large.
import { mkdirSync, writeFileSync } from 'node:fs'
const STEP = +(process.env.STEP ?? 40), CLIP = process.env.CLIP && process.env.CLIP.split(',').map(Number), SCALE = +(process.env.SCALE ?? 0.5)
const hook = ({ gpu, dpr }) => {
  if (window.__steady) return
  const now = performance.now.bind(performance), date = Date.now.bind(Date), base = date() - now(), st = window.setTimeout.bind(window), raf = window.requestAnimationFrame.bind(window)
  let on = false, T = 0, ids = 1e9, frames = new Map(), timers = new Map(), busy = 0; const known = new WeakMap()
  const time = () => (on ? T : now())
  performance.now = time; Date.now = () => Math.round(base + time())
  window.setTimeout = (f, ms = 0, ...a) => { const id = ++ids; timers.set(id, { at: time() + Math.max(0, +ms || 0), f, a }); if (!on) st(due, Math.max(0, +ms || 0)); return id }
  window.setInterval = (f, ms = 0, ...a) => { const id = ++ids, every = Math.max(4, +ms || 0); timers.set(id, { at: time() + every, f, a, every }); return id }
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id) }
  window.requestAnimationFrame = (f) => { const id = ++ids; frames.set(id, f); return id }; window.cancelAnimationFrame = (id) => { frames.delete(id) }
  const call = (f, ...a) => { try { typeof f === 'function' ? f(...a) : (0, eval)(f) } catch (e) { console.error(e) } }
  const due = () => { for (let i = 0; i < 200; i++) { let first = null; for (const [id, t] of timers) if (t.at <= time() + 0.01 && (!first || t.at < first[1].at)) first = [id, t]; if (!first) return; const [id, t] = first; if (t.every) t.at += t.every; else timers.delete(id); call(t.f, ...t.a) } }
  const pic = () => { const all = [...frames.values()]; frames = new Map(); for (const f of all) call(f, time()) }
  const tick = () => { if (!on) { due(); pic() } raf(tick) }; raf(tick); const slow = () => { if (!on) due(); st(slow, 8) }; slow()
  const g = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp').get; Object.defineProperty(Event.prototype, 'timeStamp', { get() { return on ? T : g.call(this) } })
  const hold = (by) => { for (const a of document.getAnimations()) { if (a.playState === 'finished') continue
    if (!known.has(a)) { known.set(a, +(a.currentTime ?? 0)); a.pause(); a.currentTime = known.get(a); if (!by) continue; continue }
    if (!by) continue; const t = known.get(a) + by * (a.playbackRate || 1), end = a.effect?.getComputedTiming().endTime ?? Infinity; known.set(a, t); if (t >= end) a.finish(); else a.currentTime = t } }
  const begun = Object.getOwnPropertyDescriptor(Animation.prototype, 'startTime'); Object.defineProperty(Animation.prototype, 'startTime', { get() { return begun.get.call(this) }, set(v) { begun.set.call(this, on && typeof v === 'number' ? document.timeline.currentTime - (T - v) : v) } })
  const ask = window.fetch.bind(window); window.fetch = async (...a) => { const long = /wait=[1-9]/.test(String(a[0]?.url ?? a[0])); if (!long) busy++; try { return await ask(...a) } finally { if (!long) st(() => { busy-- }, 40) } }
  window.__steady = { on: () => { T = now(); on = true; hold(0) }, off: () => { on = false }, now: () => base + time(),
    step: async (by) => { hold(by); const to = T + by; while (true) { let next = null; for (const t of timers.values()) if (t.at <= to && (next === null || t.at < next)) next = t.at; if (next === null) break; T = Math.max(T, next); due(); await new Promise((r) => st(r, 0)) } T = to; await new Promise((r) => st(r, 0)); hold(0); pic(); await new Promise((r) => st(r, 0)); hold(0); for (let i = 0; busy && i < 150; i++) await new Promise((r) => st(r, 20)) } }
  if (gpu) { // the same picture for a third of the work: no smoothing of edges, one look at the shadow in place of eight
    const context = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return context.call(this, k, k === 'webgl2' && o ? { ...o, antialias: false } : o) }
    const source = WebGL2RenderingContext.prototype.shaderSource; WebGL2RenderingContext.prototype.shaderSource = function (h, t) { return source.call(this, h, t.replace(/int i = 8 - \d+/, 'int i = 7').replace(/sh \/= \d+\./, 'sh /= 1.')) }
  }
  if (gpu) { const get = WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter = function (p) { return p === 0x9246 ? 'Apple M2' : get.call(this, p) }; Object.defineProperty(window, 'devicePixelRatio', { get: () => dpr }) }
  // what is heard
  const log = [], names = new WeakMap(); window.__film = { log, told: [] }
  const con = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...r) { if (to instanceof AudioNode) this.__to = to; return con.call(this, to, ...r) }
  const gainOf = (n) => { let g = 1; for (let i = 0; n && i < 12; i++, n = n.__to) if (n.gain instanceof AudioParam) g *= n.gain.value; return Math.round(g * 1000) / 1000 }
  const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (when, off) { const b = this.buffer, c = this.context; if (!(c instanceof OfflineAudioContext)) log.push({ ms: base + time() + Math.max(0, (when ?? 0) - c.currentTime) * 1000, name: this.__name ?? b?.__name ?? b?.name ?? `${b?.duration.toFixed(3)}s`, seconds: Math.round(((b?.duration ?? 0) - (off ?? 0)) * 1000) / 1000, gain: gainOf(this), state: c.state }); return start.apply(this, arguments) }
  let was = ''; setInterval(() => { const w = document.querySelector('.t-play[data-watching]') ? document.querySelector('.t-strip-said')?.textContent ?? '' : ''; if (w !== was) { was = w; if (w) window.__film.told.push({ ms: base + time(), say: `they: ${w}` }) } }, 40)
}
export const listenIn = (page) => page.addInitScript(hook, { gpu: !!process.env.GPU, dpr: +(process.env.DPR ?? 0.6) })
export async function film(page, dir) {
  mkdirSync(`${dir}/frames`, { recursive: true }); const c = await page.context().newCDPSession(page), frames = [], marks = [], sounds = []; let n = 0
  await page.evaluate(() => window.__steady.on()); const now = () => page.evaluate(() => window.__steady.now()), v = page.viewportSize()
  const clip = CLIP ? { x: CLIP[0], y: CLIP[1], width: CLIP[2], height: CLIP[3], scale: SCALE } : { x: 0, y: 0, width: v.width, height: v.height, scale: v.width < 500 ? 1 : SCALE }
  const take = async () => { const { data } = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 72, clip, optimizeForSpeed: true }); const file = `frames/${String(n++).padStart(5, '0')}.jpg`; writeFileSync(`${dir}/${file}`, Buffer.from(data, 'base64')); frames.push([await now(), file]) }
  return {
    mark: async (say) => marks.push({ ms: await now(), say }),
    run: async (ms) => { for (let t = 0; t < ms; t += STEP) { await page.evaluate((by) => window.__steady.step(by), STEP); await take() } },
    end: async () => { const [s, m] = await page.evaluate(() => [window.__film.log, window.__film.told]); sounds.push(...s); marks.push(...m); const t0 = Math.min(frames[0]?.[0] ?? Infinity, ...marks.map((k) => k.ms))
      const at = (o) => ({ ...o, ms: Math.round(o.ms - t0) }), by = (a, b) => a.ms - b.ms; writeFileSync(`${dir}/film.json`, JSON.stringify({ frames: frames.map(([t, f]) => [Math.round(t - t0), f]), sounds: sounds.map(at).filter((s) => s.ms >= 0).sort(by), marks: marks.map(at).sort(by) })); return { frames: n, sounds: sounds.length, marks: marks.length } },
  }
}
