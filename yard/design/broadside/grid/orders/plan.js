// Her, from above, as a plan on the bridge would show her: a few thousand lit windows, the pipes down both sides, and a
// light wherever an order is being carried out. A schematic, not her look: hand makeCommand another `picture` with the
// same four functions (size, point, show, draw) and the rest of the module does not notice.
//
// Along her: 0 is the stern, 1 the bow, and the bow is at the right. Across her: -1 is port, at the top, 1 is starboard.

const TAU = Math.PI * 2
const clamp = (x, a = 0, z = 1) => Math.max(a, Math.min(z, x))
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t) }
const dice = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

export const COLORS = { port: '#e2604a', starboard: '#4db48c', lamp: '#ffd48a', hot: '#fff4d8', brass: '#c79a55' }
const HULL = '#1d4450', DECK = '#16363f', EDGE = '#3c6d78', LAKE = '#0c2b3a', MEADOW = '#1c4c44'
const ROWS = 3, COLS = 8, FROM = 0.125, TO = 0.93, PIPES = [0.2, 0.86]

/** Half her width at x, as a share of her widest: nearly straight, with a long blunt bow. The round stern is drawn by the fires. */
const half = (x) => x < 0.72 ? 0.9 + 0.05 * Math.sin((clamp((x - 0.07) / 0.65)) * Math.PI) : 0.9 * Math.sqrt(Math.max(0, 1 - ((x - 0.72) / 0.28) ** 2.5))
/** Pipes stand in arches, as they do in a hall: long in the middle of each and short at its ends. */
const pipe = (x) => { const u = ((x - PIPES[0]) / (PIPES[1] - PIPES[0])) * 6, f = u - Math.floor(u); return 0.12 + 0.2 * Math.sin(f * Math.PI) ** 0.8 }

const AT = { works: [0.24, 0], wheel: [0.7, 0], bridge: [0.76, 0], fires: [0.09, 0], reader: [0.6, -0.12], boats: [0.42, 0.72], decks: [0.5, 0], bow: [0.985, 0], stern: [0.01, 0], pipes: [0.54, 0.78], ports: [0.36, 0.9] }

export function makePlan({ places }) {
  const rng = dice(11), windows = []
  for (let d = 0; d < ROWS * COLS; d++) {
    const col = Math.floor(d / ROWS), row = d % ROWS, x0 = TO - ((col + 1) * (TO - FROM)) / COLS, w = (TO - FROM) / COLS
    const quiet = places[d] === 'Long Meadow' ? 0.12 : places[d] === 'Fifth Water' ? 0.1 : 1, slope = (rng() - 0.5) * 0.5
    for (let i = 0; i < 300 * quiet; i++) {
      // Streets: windows stand in lines, and a line is a little crooked.
      const street = Math.floor(rng() * 9) / 9 + 0.05, along = rng(), across = rng() < 0.6
      let u = across ? along : clamp(street + (along - 0.5) * slope * 0.3), v = across ? clamp(street + (along - 0.5) * slope) : along
      windows.push({ d, x: x0 + w * (0.05 + 0.9 * u), y: ((row + 0.06 + 0.88 * v) / ROWS) * 2 - 1, b: 0.35 + rng() * 0.65, k: rng() < 0.12 ? 1 : 0, r: rng() })
    }
  }
  const centre = (d) => [TO - ((Math.floor(d / ROWS) + 0.5) * (TO - FROM)) / COLS, (((d % ROWS) + 0.5) / ROWS) * 2 - 1]

  let W = 0, H = 0, dpr = 1, len = 0, beam = 0, ox = 0, cy = 0, dense = 1, base = null
  const state = { full: {}, open: {}, dark: new Set(), out: 0, shut: 0, lit: 1 }
  let running = []       // { kind, t0, ms, side, d }
  let lamps = []         // orders under way: { at, side, left, phase }

  const px = (x) => ox + x * len, py = (x, y, k = 0.8) => cy + y * half(x) * beam * k
  const spot = (at, side, place) => {
    if (at === 'place') { const d = places.indexOf(place); return centre(d < 0 ? 0 : d) }
    const [x, y] = AT[at] ?? AT.decks; return [x, side ? Math.abs(y) * (side === 'port' ? -1 : 1) : y]
  }

  function size(w, h, room, ratio = 1) {
    W = w; H = h; dpr = ratio; len = w * 0.94; ox = w * 0.03; beam = Math.min((h - room) * 0.36, len / 11); cy = room + (h - room) / 2; dense = clamp((len * beam) / 90000, 0.22, 1)
    base = null
  }
  const path = (c) => { c.beginPath(); const n = 160, step = (i) => 0.07 + (0.93 * (1 - Math.cos((i / n) * Math.PI))) / 2; for (let i = 0; i <= n; i++) { const x = step(i); c[i ? 'lineTo' : 'moveTo'](px(x), py(x, -1, 1)) } for (let i = n; i >= 0; i--) { const x = step(i); c.lineTo(px(x), py(x, 1, 1)) } c.closePath() }

  /** What does not change from one moment to the next. */
  function still() {
    base = document.createElement('canvas'); base.width = W * dpr; base.height = H * dpr
    const c = base.getContext('2d'); c.scale(dpr, dpr)
    path(c); c.fillStyle = HULL; c.fill(); c.strokeStyle = EDGE; c.lineWidth = 1; c.stroke()
    // Districts, with an avenue between any two.
    for (let d = 0; d < ROWS * COLS; d++) {
      const [mx, my] = centre(d), w = (TO - FROM) / COLS, a = mx - w * 0.47, z = mx + w * 0.47, y0 = my - 0.31, y1 = my + 0.31
      c.beginPath(); for (let i = 0; i <= 8; i++) { const x = a + ((z - a) * i) / 8; c[i ? 'lineTo' : 'moveTo'](px(x), py(x, y0)) } for (let i = 8; i >= 0; i--) { const x = a + ((z - a) * i) / 8; c.lineTo(px(x), py(x, y1)) } c.closePath()
      c.fillStyle = places[d] === 'Long Meadow' ? MEADOW : DECK; c.fill()
      if (places[d] === 'Fifth Water') { c.beginPath(); c.ellipse(px(mx), py(mx, my), w * len * 0.4, beam * 0.17, -0.08, 0, TAU); c.fillStyle = LAKE; c.fill(); c.strokeStyle = EDGE; c.stroke() }
    }
    // Twelve fires, in a fan at the stern, and the lamp house at the bow.
    c.strokeStyle = EDGE; c.fillStyle = HULL
    for (let i = 0; i < 12; i++) { const [x, y, r] = mouth(i); c.beginPath(); c.arc(x, y, r * 1.75, 0, TAU); c.fill(); c.stroke() }
    c.beginPath(); c.ellipse(px(0.075), cy, beam * 0.64, beam * 0.86, 0, Math.PI / 2, Math.PI * 1.5); c.fill(); c.fillRect(px(0.07) - 1, cy - beam * 0.88, len * 0.02, beam * 1.76)
    for (let i = 0; i < 12; i++) { const [x, y, r] = mouth(i); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#0c252d'; c.fill() }
    c.beginPath(); c.arc(px(0.962), cy, beam * 0.13, 0, TAU); c.strokeStyle = EDGE; c.stroke()
  }

  /** The middle of one of the twelve fires, which stand in a half ring and make her stern round. */
  const turnOf = (i) => Math.PI + ((i - 5.5) / 12) * Math.PI
  const mouth = (i) => { const a = turnOf(i); return [px(0.075) + Math.cos(a) * beam * 0.62, cy + Math.sin(a) * beam * 0.79, Math.max(1.2, beam * 0.07)] }

  const go = (kind, ms, more) => running.push({ kind, ms, t0: null, ...more })
  const has = (kind) => running.find((r) => r.kind === kind)

  /** Begin showing one event. */
  function show(e, order) {
    const side = e.side, at = e.e === 'report' ? 'place' : order?.at
    if (e.e === 'given') go('run', 620, { to: spot(at, side) })
    const act = `${e.id}.${e.e}`
    if (act === 'wheel.begun') go('sway', 3600, { way: side === 'port' ? -1 : 1 })
    if (act === 'ahead.begun') go('lean', 2600, { way: -1 }), go('burn', 2600)
    if (act === 'stop.begun') go('lean', 3000, { way: 1 })
    if (act === 'load.begun') { state.full[side] = 1; go('fill', 2600, { side }) }
    if (act === 'open.begun') { state.open[side] = 1; go('open', 1900, { side }) }
    if (act === 'fire.begun') { state.full[side] = 0; go('fire', 3600, { side }) }
    if (act === 'fire.done') state.open[side] = 0
    if (act === 'send.begun') { state.out++; go('boat', 2400, { away: true }) }
    if (act === 'back.done') { state.out = Math.max(0, state.out - 1); go('boat', 1800, { away: false }) }
    if (act === 'hold.begun' || act === 'hold.given') { if (!state.shut) go('shut', 900); state.shut = 1 }
    if (act === 'hold.done') { state.shut = 0; go('unshut', 1300) }
    if (act === 'over.begun') go('puff', 1700, { side })
    if (act === 'roll.done') { const f = state.full; state.full = { port: f.starboard, starboard: f.port } }
    if (act === 'stand.begun') { state.full = {}; go('lean', 1600, { way: 1.6 }) }
    if (act === 'about.begun' || act === 'anchor.begun' || act === 'drift.begun') go('sway', 3000, { way: act[0] === 'd' ? 0.6 : 1.4 })
    if (act === 'roll.begun') go('sway', 3400, { way: 1.8 })
    if (e.e !== 'report') return
    const d = places.indexOf(e.place)
    if (e.id === 'dark' && d >= 0) { state.dark.add(d); go('out', 1500, { d }) }
    if (e.id === 'lit' && d >= 0) { state.dark.delete(d); go('lit', 900, { d }) }
    if (e.id === 'bump') go('bump', 700)
    if (e.id === 'aboard') go('boat', 1800, { away: false })
    if (e.id === 'lamp') { state.dark.clear(); state.lit = Math.min(12, state.lit === 1 ? 4 : state.lit + 4); go('dawn', 6000) }
    if (e.id === 'stopped') { go('dusk', 4600); for (let i = 0; i < ROWS * COLS; i++) state.dark.add(i) }
  }

  /** Draw her at `now`. True while something is still moving. */
  function draw(c, now) {
    if (!base) still()
    for (const r of running) r.t0 ??= now
    running = running.filter((r) => now - r.t0 < r.ms)
    const at = (kind) => { const r = has(kind); return r && { ...r, t: (now - r.t0) / r.ms } }
    const sway = at('sway'), lean = at('lean'), fire = at('fire'), dusk = at('dusk'), dawn = at('dawn'), shut = at('shut'), unshut = at('unshut')
    c.clearRect(0, 0, W, H); c.save()
    // A full side pushes her the other way, slowly, and she comes back more slowly.
    if (fire) c.translate(0, (fire.side === 'port' ? 1 : -1) * beam * 0.09 * Math.sin(Math.PI * ease(fire.t) ** 0.6))
    c.drawImage(base, 0, 0, W, H)

    // Each flash a breath before its gun: the sound has twelve of them, from 0.37 to 2.04 seconds.
    const front = fire ? PIPES[1] - ((PIPES[1] - PIPES[0]) * (fire.t * fire.ms - 300)) / 1670 : 0
    pipes(c, now, fire, front)

    // Windows. The bow feels a turn first and the stern last.
    const dot = Math.max(1, Math.min(2, beam / 62)), sleepy = Math.floor(now / 700)
    for (const pass of [0, 1]) {
      c.fillStyle = pass ? '#cfeee6' : COLORS.lamp
      for (const w of windows) {
        if (w.k !== pass || w.r > dense) continue
        let b = w.b, x = px(w.x), y = py(w.x, w.y)
        const out = at0('out', w.d, now), lit = at0('lit', w.d, now)
        if (dusk) b *= clamp((dusk.t * 1.25 - w.x) * -14 + 1); else if (out !== null) b *= out < 0.7 ? (Math.sin(out * 60 + w.r * 9) > out * 2 - 0.6 ? 1 : 0.1) : 0; else if (state.dark.has(w.d)) b = 0
        if (lit !== null) b *= clamp((lit - w.r * 0.7) * 6)
        if (state.shut || unshut) { const edge = Math.abs(w.y), k = shut ? clamp((shut.t * 1.3 - (1 - edge)) * 5) : unshut ? 1 - clamp((unshut.t * 1.3 - edge) * 5) : 1; b *= 1 - 0.8 * k }
        if (b <= 0.02) continue
        if ((sleepy * 7 + w.r * 997) % 61 < 1) b *= 0.25
        if (sway) { const t = clamp(sway.t * 1.7 - (1 - w.x) * 0.7); y += sway.way * beam * 0.05 * Math.sin(t * Math.PI) }
        if (lean) x += lean.way * beam * 0.06 * Math.sin(Math.PI * clamp(lean.t * 1.3 - (lean.way < 0 ? w.x : 1 - w.x) * 0.3))
        if (fire) b += 1.6 * Math.exp(-(((w.x - front) / 0.07) ** 2)) * clamp(0.75 + (fire.side === 'port' ? -w.y : w.y) * 0.7)
        c.globalAlpha = clamp(b); c.fillRect(x, y, dot, dot)
      }
    }
    c.globalAlpha = 1
    fires(c, at('burn'), dusk)
    c.restore()

    c.globalCompositeOperation = 'lighter'
    if (fire) flashes(c, fire, front)
    if (dawn) { const x = px(1.25 - dawn.t * 1.7), g = c.createLinearGradient(x - len * 0.4, 0, x + len * 0.5, 0), k = Math.sin(Math.PI * dawn.t) ** 0.5; g.addColorStop(0, 'rgba(255,190,110,0)'); g.addColorStop(0.3, `rgba(255,196,120,${0.75 * k})`); g.addColorStop(1, `rgba(255,214,160,${0.35 * k})`); path(c); c.fillStyle = g; c.fill() }
    const run = at('run'), bump = at('bump'), puff = at('puff'), boat = at('boat')
    if (run) spark(c, run)
    if (bump) glow(c, px(1), cy + beam * 0.2, beam * 0.3 * Math.sin(Math.PI * bump.t), COLORS.hot, 0.9)
    if (puff) for (let i = 0; i < 40; i++) { const x = PIPES[0] + ((PIPES[1] - PIPES[0]) * i) / 39, y = puff.side === 'port' ? -1 : 1, t = clamp(puff.t * 1.3 - (i % 5) * 0.04); glow(c, px(x), py(x, y, 1.05) + y * t * beam * 0.6, beam * (0.05 + 0.16 * t), '#dfeee9', 0.5 * (1 - t)) }
    c.globalCompositeOperation = 'source-over'
    boats(c, boat)
    for (const l of lamps) lamp(c, l)
    return running.length > 0
  }
  const at0 = (kind, d, now) => { const r = running.find((q) => q.kind === kind && q.d === d); return r ? (now - r.t0) / r.ms : null }

  function pipes(c, now, fire, front) {
    const n = Math.round(clamp(len / 7, 60, 200)), filling = { port: null, starboard: null }, opening = {}
    for (const r of running) { if (r.kind === 'fill') filling[r.side] = (now - r.t0) / r.ms; if (r.kind === 'open') opening[r.side] = (now - r.t0) / r.ms }
    c.lineWidth = Math.max(1, (len * (PIPES[1] - PIPES[0])) / n * 0.5)
    for (const side of ['port', 'starboard']) {
      const s = side === 'port' ? -1 : 1
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x = PIPES[1] - (PIPES[1] - PIPES[0]) * u, y1 = py(x, s, 1), y0 = y1 - s * pipe(x) * beam
        const heard = fire?.side === side ? Math.exp(-Math.max(0, (x - front) * 9)) * (x > front ? 1 : 0) : 0
        const full = filling[side] !== null ? clamp((filling[side] * 1.15 - u) * 9) : state.full[side] ? 1 : 0, wobble = heard > 0.03 ? Math.sin(now / 9 + i) * heard * 1.4 : 0
        c.globalAlpha = 1; c.strokeStyle = heard > 0.05 ? COLORS.hot : full > 0.5 ? COLORS.brass : '#4e7f88'
        c.beginPath(); c.moveTo(px(x) + wobble, y0); c.lineTo(px(x), y1); c.stroke()
        const wide = opening[side] !== undefined ? clamp((opening[side] * 1.15 - u) * 12) : state.open[side] ? 1 : 0
        if (wide) { c.fillStyle = COLORS[side]; c.fillRect(px(x) - 0.5, s < 0 ? y1 - 4 * wide : y1 + 1, Math.max(1, c.lineWidth), 3 * wide) }
      }
    }
  }
  /** `state.lit` of the twelve burn, from the middle of the fan outward. */
  function fires(c, burn, dusk) {
    const k = dusk ? 1 - dusk.t : state.dark.size === ROWS * COLS ? 0 : 1, push = burn ? Math.sin(Math.PI * burn.t) : 0
    if (!k) return
    for (let n = 0; n < state.lit; n++) {
      const i = 5 + (n % 2 ? 1 : -1) * Math.ceil(n / 2), [x, y, r] = mouth(i), a = turnOf(i)
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = COLORS.lamp; c.globalAlpha = k; c.fill(); c.globalAlpha = 1
      glow(c, x, y, beam * (0.2 + 0.2 * push), '#ffb566', 0.9 * k)
      if (push) { const l = beam * 0.7 * push, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, g = c.createLinearGradient(x, y, X, Y); g.addColorStop(0, 'rgba(255,205,130,.9)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.strokeStyle = g; c.lineWidth = r * 1.7; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke() }
    }
  }
  function flashes(c, fire, front) {
    const s = fire.side === 'port' ? -1 : 1
    // The light stands up out of the pipes in the arches the pipes are cut in: for a moment she is the front of an organ.
    const n = Math.round(clamp(len / 14, 34, 100)), w = (len * (PIPES[1] - PIPES[0])) / n
    for (let i = 0; i < n; i++) {
      const x = PIPES[1] - ((PIPES[1] - PIPES[0]) * i) / (n - 1), since = (x - front) * 7
      if (since < 0 || since > 2.4) continue
      const k = Math.exp(-since * 1.9), y = py(x, s, 1), tall = beam * pipe(x) * 4.4 * (0.55 + 0.45 * Math.min(1, since * 6))
      glow(c, px(x), y + s * beam * 0.08, beam * (0.16 + 0.22 * since), '#ffdca0', 0.42 * k)
      const g = c.createLinearGradient(0, y, 0, y + s * tall); g.addColorStop(0, `rgba(255,240,205,${0.85 * k})`); g.addColorStop(0.7, `rgba(255,214,150,${0.4 * k})`); g.addColorStop(1, 'rgba(255,200,120,0)')
      c.fillStyle = g; c.fillRect(px(x) - w * 0.28, s < 0 ? y - tall : y, w * 0.56, tall)
    }
  }
  /** The bell going down: a spark along the middle of her from the bridge, and lamps it leaves lit for a moment. */
  function spark(c, run) {
    const [bx] = AT.bridge, [tx, ty] = run.to, t = ease(run.t), x = bx + (tx - bx) * clamp(t * 1.25), y = ty * clamp(t * 5 - 4)
    for (let i = 0; i < 9; i++) { const k = clamp(t * 1.25) - i * 0.05; if (k > 0) glow(c, px(bx + (tx - bx) * k), cy, beam * 0.1, COLORS.lamp, 0.6 * (1 - i / 9) * (1 - run.t * 0.6)) }
    glow(c, px(x), py(x, y), beam * 0.26, COLORS.hot, 1)
  }
  function boats(c, moving) {
    const door = [AT.boats[0], 1], n = state.out
    const place = (i) => [px(0.42 + 0.11 * i) + beam * 0.5, Math.min(H - 9, cy + beam * (1.36 - 0.1 * (i % 2)))]
    const mote = (x, y) => { glow(c, x, y, beam * 0.11, COLORS.hot, 0.8); c.fillStyle = '#fff'; c.fillRect(x - 1, y - 1, 2.4, 2) }
    for (let i = 0; i < n; i++) {
      let [x, y] = place(i)
      if (moving?.away && i === n - 1) { const t = ease(moving.t); x = px(door[0]) + (x - px(door[0])) * t ** 2; y = py(...door, 1) + (y - py(...door, 1)) * t }
      mote(x, Math.min(y, H - 4))
    }
    if (moving && !moving.away) { const [x, y] = place(n), t = ease(moving.t); mote(x + (px(door[0]) - x) * t, Math.min(H - 4, y) + (py(...door, 1) - Math.min(H - 4, y)) * t) }
  }
  /** An order under way: a lamp where it is being done, with one pip for every turn it still needs. */
  function lamp(c, l) {
    const [x, y] = spot(l.at, l.side), X = px(x) + (l.shift ?? 0) * beam * 0.36, Y = py(x, y), color = COLORS[l.side] ?? COLORS.lamp, r = Math.max(3.2, beam * 0.075)
    glow(c, X, Y, r * 3.4, color, l.phase === 'begun' ? 0.95 : 0.5)
    c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fillStyle = l.phase === 'begun' ? color : '#0e2a33'; c.fill(); c.lineWidth = Math.max(1.4, r * 0.3); c.strokeStyle = color; c.stroke()
    for (let i = 0; i < (l.left ?? 0); i++) { c.beginPath(); c.arc(X + (i - (l.left - 1) / 2) * r * 1.25, Y + r * 2.1, r * 0.42, 0, TAU); c.fillStyle = COLORS.hot; c.fill() }
  }
  const soft = {}
  function glow(c, x, y, r, color, a) {
    if (r <= 0 || a <= 0) return
    const s = (soft[color] ??= (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, color); q.addColorStop(0.25, color + 'aa'); q.addColorStop(1, color + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return k })())
    const was = c.globalAlpha; c.globalAlpha = clamp(a); c.drawImage(s, x - r, y - r, r * 2, r * 2); c.globalAlpha = was
  }

  return {
    size, show, draw,
    /** Where on the picture a place is, in its own pixels. */
    point: (at, side, place) => { const [x, y] = spot(at, side, place); return [px(x), py(x, y)] },
    top: () => cy - beam * 1.02,
    under(list) { const seen = {}; lamps = list.map((l) => { const k = l.at + (l.side ?? ''); seen[k] = (seen[k] ?? -1) + 1; return { ...l, shift: seen[k] * 1.6 } }) },
    finish() { running = [] },
    reset() { running = []; lamps = []; Object.assign(state, { full: {}, open: {}, dark: new Set(), out: 0, shut: 0 }) },
  }
}
