// Runs in every document before inpage.js, and only on a machine without a graphics card, which draws a scene in 3D three
// times a second. There the page's own clock goes slower while a moment is filmed: its timers, its frames and the times of
// its events all go by it (film.mjs slows what CSS moves), so the game does the same things at the same times of its clock.
// And it draws one frame for each picture taken: left to itself it asks for more than the machine can draw, and the
// pictures wait behind them for seconds.
(() => {
  if (window.__filmClock) return
  const origin = performance.timeOrigin, real = performance.now.bind(performance), RealDate = Date
  const later = setTimeout.bind(window), drop = clearTimeout.bind(window), frame = requestAnimationFrame.bind(window), unframe = cancelAnimationFrame.bind(window)
  // The page's time for a real one, both in ms since 1970. Until `from` the clock goes as it `was`.
  let c = (() => { try { return window.parent.__filmClock.state() } catch { return { from: 0, at: 0, slow: 1, was: null } } })()
  const film$at = (t, k = c) => (k.was && t < k.from ? film$at(t, k.was) : k.at + (t - k.from) / k.slow)
  const film$now = () => film$at(origin + real())
  Performance.prototype.now = function film$pnow() { return film$now() - origin }
  const dateNow = () => Math.floor(film$now())
  window.Date = new Proxy(RealDate, { construct: (D, a, T) => Reflect.construct(D, a.length ? a : [dateNow()], T), apply: () => new RealDate(dateNow()).toString(), get: (D, k) => (k === 'now' ? dateNow : Reflect.get(D, k)) })
  // The browser slows the time it hands to a frame together with what CSS moves, but not from the same moment on: the page's clock counts.
  let held = null, no = 1e6, lastN = -1, lastAt = 0
  const film$drawn = (n) => { if (c.was === null) return n; if (n !== lastN) { lastN = n; lastAt = film$now() - origin } return lastAt }
  window.requestAnimationFrame = (f) => { if (held === null) return frame((n) => f(film$drawn(n))); held.set(++no, f); return no }
  window.cancelAnimationFrame = (id) => { if (!held?.delete(id)) unframe(id) }
  const hold = (on) => { const h = held; held = on ? h ?? new Map() : null; if (!on && h) for (const f of h.values()) requestAnimationFrame(f) }
  const step = () => new Promise((done) => frame((n) => { const t = film$drawn(n), h = held; if (h) { held = new Map(); for (const f of h.values()) try { f(t) } catch (e) { reportError(e) } } done(origin + t) }))
  const stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp').get
  Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, enumerable: true, get() { return film$at(origin + stamp.call(this)) - origin } })
  // Timers are kept, so that one set before the clock changed its pace still comes when the clock says so.
  const timers = new Map()
  const film$arm = (t) => { t.real = later(() => { if (t.every === null) timers.delete(t.id); else { t.due = Math.max(t.due + t.every, film$now()); film$arm(t) } t.f.apply(window, t.a) }, Math.max(0, (t.due - film$now()) * c.slow)) }
  const film$timer = (f, ms, a, every) => { const t = { id: ++no, f, a, every, due: film$now() + ms }; timers.set(t.id, t); film$arm(t); return t.id }
  const film$ms = (ms) => Math.max(0, +ms || 0), film$clear = (id) => { const t = timers.get(id); if (t) { drop(t.real); timers.delete(id) } else drop(id) }
  window.setTimeout = (f, ms, ...a) => (typeof f === 'function' ? film$timer(f, film$ms(ms), a, null) : later(f, ms))
  window.setInterval = (f, ms, ...a) => film$timer(typeof f === 'function' ? f : () => (0, eval)(f), film$ms(ms), a, Math.max(4, film$ms(ms)))
  window.clearTimeout = window.clearInterval = film$clear
  window.__filmClock = { later, hold, step, state: () => c, set: (next) => { c = next; for (const t of timers.values()) { drop(t.real); film$arm(t) } } }
})()
