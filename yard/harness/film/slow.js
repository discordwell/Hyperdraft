// Runs in every document before inpage.js, and only on a machine without a graphics card, which draws a scene in 3D three
// times a second. While a moment is filmed there, the page's clock stands still for each picture and goes on a thirtieth of
// a second between two: its timers, its frames and the times of its events all go by it, and film.mjs has what CSS moves
// stand and go with it. So the game does the same things at the same times of its clock, however long a picture takes.
(() => {
  if (window.__filmClock) return
  const origin = performance.timeOrigin, real = performance.now.bind(performance), RealDate = Date
  const later = setTimeout.bind(window), drop = clearTimeout.bind(window), frame = requestAnimationFrame.bind(window), unframe = cancelAnimationFrame.bind(window)
  // The page's time in ms since 1970: the real one less `lag`, which is what the films took, or `stood` while one is taken.
  let { lag, stood } = (() => { try { return window.parent.__filmClock.state() } catch { return { lag: 0, stood: null } } })()
  // A script that waits for the time to pass has to see it pass.
  const film$now = () => (stood === null ? origin + real() - lag : (stood += 0.0005))
  Performance.prototype.now = function film$pnow() { return film$now() - origin }
  const dateNow = () => Math.floor(film$now())
  window.Date = new Proxy(RealDate, { construct: (D, a, T) => Reflect.construct(D, a.length ? a : [dateNow()], T), apply: () => new RealDate(dateNow()).toString(), get: (D, k) => (k === 'now' ? dateNow : Reflect.get(D, k)) })
  const stamp = Object.getOwnPropertyDescriptor(Event.prototype, 'timeStamp').get, stamps = new WeakMap()
  Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, enumerable: true, get() { if (!stamps.has(this)) stamps.set(this, stood === null ? stamp.call(this) - lag : film$now() - origin); return stamps.get(this) } })
  // The browser slows the time it hands to a frame together with what CSS moves, but not from the same moment on: the page's clock counts.
  let held = stood === null ? null : new Map(), no = 1e6, lastN = -1, lastAt = 0
  const film$drawn = (n) => { if (lag === 0) return n; if (n !== lastN) { lastN = n; lastAt = film$now() - origin } return lastAt }
  window.requestAnimationFrame = (f) => { if (held === null) return frame((n) => f(film$drawn(n))); held.set(++no, f); return no }
  window.cancelAnimationFrame = (id) => { if (!held?.delete(id)) unframe(id) }
  // Timers are kept, so that one set before a film still comes when the clock says so.
  const timers = new Map()
  const film$arm = (t) => { if (stood === null) t.real = later(film$fire, Math.max(0, t.due - film$now()), t) }
  const film$fire = (t) => { if (t.every === null) timers.delete(t.id); else { t.due = Math.max(t.due + t.every, film$now()); film$arm(t) } t.f.apply(window, t.a) }
  const film$timer = (f, ms, a, every) => { const t = { id: ++no, f, a, every, due: film$now() + (stood === null ? ms : Math.max(1, ms)) }; timers.set(t.id, t); film$arm(t); return t.id }
  const film$ms = (ms) => Math.max(0, +ms || 0), film$clear = (id) => { const t = timers.get(id); if (t) { drop(t.real); timers.delete(id) } else drop(id) }
  window.setTimeout = (f, ms, ...a) => (typeof f === 'function' ? film$timer(f, film$ms(ms), a, null) : later(f, ms))
  window.setInterval = (f, ms, ...a) => film$timer(typeof f === 'function' ? f : () => (0, eval)(f), film$ms(ms), a, Math.max(4, film$ms(ms)))
  window.clearTimeout = window.clearInterval = film$clear
  const safely = (f) => { try { f() } catch (e) { reportError(e) } }
  window.__filmClock = {
    later, state: () => ({ lag, stood }), drawn: () => new Promise(frame),
    hold: (at) => { stood = Math.max(at, film$now()); held = new Map(); for (const t of timers.values()) drop(t.real) },
    /** To `at`: what is due until then, each at its own time and with what it leads to, and then one frame. */
    to: async (at) => {
      if (stood === null) return
      for (;;) { let t = null; for (const x of timers.values()) if (x.due <= at && (t === null || x.due < t.due)) t = x; if (t === null) break; stood = Math.max(stood, t.due); safely(() => film$fire(t)); await new Promise((go) => later(go, 0)) }
      stood = Math.max(stood, at); const h = held, n = stood - origin; held = new Map(); for (const f of h.values()) safely(() => f(n))
    },
    wake: (behind) => { stood = null; lag = behind; const h = held; held = null; for (const f of h.values()) requestAnimationFrame(f); for (const t of timers.values()) film$arm(t) },
  }
})()
