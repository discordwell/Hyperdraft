// The board as it is seen: space, the cells, the pieces of ../pieces, what is painted on the cells, and the acts of a turn played on them.
// It knows no rule. It is told where everybody is (bodies, as `see` gives them) and what happens (acts, from acts.js).
import * as T from 'three'
import { begin, bolt, drop, frame, make, METRES, play, pose, ROW, sound } from '../pieces/pieces.js'
import { hear } from '../pieces/sound.js'
import { hexes, makeSpace, squares } from '../pieces/space.js'
import { gridOf, rim } from './cells.js'

const S = 50, UP = 21, PITCH = 0.9, TAU = Math.PI * 2
const slowly = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * q * (q * (6 * q - 15) + 10) }
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/** Flat light on the cells: fills, edges, lines, arrows. Built when something changes, not at every picture. */
class Paint extends T.Mesh {
  constructor(order) { super(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.renderOrder = order; this.frustumCulled = false; this.clear() }
  clear() { this.P = []; this.C = []; this.c = new T.Color() }
  tri(a, b, c, y, k) { const { r, g, b: bl } = this.c; for (const p of [a, b, c]) { this.P.push(p[0], y, p[1]); this.C.push(r, g, bl, k) } }
  poly(pts, color, k, y = 0.5) { this.c.set(color); for (let i = 1; i + 1 < pts.length; i++) this.tri(pts[0], pts[i], pts[i + 1], y, k) }
  line(pts, w, color, k, { y = 0.6, dash = 0 } = {}) {
    this.c.set(color)
    for (let i = 0; i + 1 < pts.length; i++) {
      const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-6) continue
      const nx = -dz / l * w / 2, nz = dx / l * w / 2, n = dash ? Math.max(1, Math.round(l / dash)) : 1
      for (let j = 0; j < n; j++) { const s = (j + (dash ? 0.22 : 0)) / n, e = (j + (dash ? 0.78 : 1)) / n, p = [a[0] + dx * s, a[1] + dz * s], q = [a[0] + dx * e, a[1] + dz * e]; this.tri([p[0] + nx, p[1] + nz], [p[0] - nx, p[1] - nz], [q[0] - nx, q[1] - nz], y, k); this.tri([p[0] + nx, p[1] + nz], [q[0] - nx, q[1] - nz], [q[0] + nx, q[1] + nz], y, k) }
    }
  }
  tip([x, z], a, s, color, k, y = 0.7) { const c = Math.cos(a), n = Math.sin(a), at = (u, v) => [x + (u * c - v * n) * s, z + (u * n + v * c) * s]; this.poly([at(0.5, 0), at(-0.5, 0.5), at(-0.2, 0), at(-0.5, -0.5)], color, k, y) }
  done() { this.geometry.dispose(); this.geometry = new T.BufferGeometry(); this.geometry.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); this.geometry.setAttribute('color', new T.Float32BufferAttribute(this.C, 4)); this.visible = this.P.length > 0 }
}

/** kinds: { [kind]: { piece } } from the toy's words, naming a piece of ../pieces. */
export function makeScene(canvas, { kinds = {}, phone = false } = {}) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), cam = new T.PerspectiveCamera(26, 1, 2, 9000), space = makeSpace(R, { shadow: phone ? 1536 : 2048 })
  begin(space.scene)
  const low = new Paint(-9), high = new Paint(3); space.scene.add(low, high)
  let g = null, B = null, W = 1, H = 1, box = [0, 0, 1, 1], clock = 0, size = [1, 1]
  const on = new Map() // id -> piece; piece.rate: how fast its motion runs
  const loose = new Set() // what is carried along: { p, from, to, turn, t0, t1, ease }
  const waits = new Set()

  // ------------------------------------------------ cells and the eye
  const flat = ([x, y]) => B.at(g.kind === 'hex' ? x + Math.floor(y / 2) : x, y)
  const poly = (c, k = 1) => { const [x, z] = flat(c); return g.corners.map(([a, b]) => [x + a * S * k, z + b * S * k]) }
  const face = (f) => (f * g.deg * Math.PI) / 180
  function field(kind, w, h) {
    if (B && B.of === `${kind}${w}x${h}`) return
    if (B) space.scene.remove(B.group)
    g = gridOf(kind); B = (kind === 'hex' ? hexes : squares)(w, h, S); B.of = `${kind}${w}x${h}`; size = [w, h]; space.scene.add(B.group); fit()
  }
  const v = new T.Vector3()
  /** a place of the board on the screen, in pixels; h above it */
  const px = ([x, z], h = 0) => { v.set(x, h, z).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] }
  function fit() {
    if (!B) return
    const X = B.wide / 2 + S * 0.15, Z = B.deep / 2 + S * 0.15, ends = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]
    const look = (d, dx, dy) => { cam.aspect = W / H; cam.near = d * 0.12; cam.far = d * 6 + 3000; cam.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, dx, dy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); const p = ends.map((e) => px(e)); return [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))] }
    let lo = 200, hi = 9000
    for (let i = 0; i < 30; i++) { const d = (lo + hi) / 2, [a, b, c, e] = look(d, 0, 0); if (c - a > box[2] - box[0] || e - b > box[3] - box[1]) lo = d; else hi = d }
    const [a, b, c, e] = look(hi, 0, 0); look(hi, (a + c) / 2 - (box[0] + box[2]) / 2, (b + e) / 2 - (box[1] + box[3]) / 2)
    space.aim(cam, 0, 0, Math.max(B.wide, B.deep) * 0.62, { far: 0.3, w: W, h: H, px: 1 })
  }
  function resize(w, h, free) { W = w; H = h; box = free; R.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5)); R.setSize(w, h, false); fit() }

  // ------------------------------------------------ who stands where
  const kindOf = (b) => (b.id === 'me' ? 'her' : kinds[b.kind]?.piece ?? (METRES[b.kind] ? b.kind : 'corvette'))
  const cut = (p) => { p.act = null; p.held = null; p.queue = Promise.resolve(); p.rate = 1 }
  const rest = (b) => { const [x, z] = flat(b.at); return { x, z, turn: face(b.face), hurt: b.id === 'me' || !b.hullMax ? 0 : 0.8 * (1 - b.hull / b.hullMax), run: 0, sunk: false } }
  function put(b) { let p = on.get(b.id); if (!p) { p = make(kindOf(b), { side: b.mine ? 'you' : 'them', square: S }); cut(p); space.scene.add(p); on.set(b.id, p) } return p }
  /** Everybody where they belong, at once: at the beginning, after an undo, and when a turn is over or cut short. parts: [{ on: [ahead, across], piece }] bolted to her. */
  function settle(bodies) {
    for (const w of [...waits]) { waits.delete(w); w.go() }
    loose.clear()
    const stay = new Set(bodies.map((b) => b.id))
    for (const [id, p] of on) if (!stay.has(id)) { drop(p); on.delete(id) }
    for (const b of bodies) { const p = put(b); cut(p); pose(p, rest(b)) }
  }
  let bolted = ''
  function parts(list) {
    const key = JSON.stringify(list), her = on.get('me'); if (!her || key === bolted) return
    bolted = key; for (const p of her.bolts ?? []) drop(p)
    her.bolts = list.map(({ piece, on: [a, b] }) => { const p = make(piece); cut(p); bolt(her, p, b + 1, 3 - a); return p })
  }

  // ------------------------------------------------ a turn, act by act
  const wait = (s) => new Promise((go) => { if (s <= 0) return go(); waits.add({ t: clock + s, go }) })
  /** plays one motion so that it takes `s` seconds (null: as it was made). Nothing waits for it. */
  const go = (p, motion, o, s = null) => { cut(p); void play(p, motion, o); void Promise.resolve().then(() => Promise.resolve()).then(() => { if (p.act) p.rate = s < 0 ? 1 : s ? p.act.len / s : 1.25 }); return p }
  const carry = (id, to, t0, t1, ease = slowly, arc = null) => { const p = on.get(id); if (p) loose.add({ p, a: [p.at0.x, p.at0.z], b: flat(to), t0: clock + t0, t1: clock + t1, ease, arc }) }

  /** Plays the acts. say(kind, data) is called as things land: 'hit', 'gone', 'order'. Ends early when `live()` turns false. */
  async function run(list, say, live) {
    for (const a of list) {
      if (!live()) return
      const p = on.get(a.id), big = p?.kind === 'her'
      say('act', a)
      const does = (span) => { for (const d of a.does ?? []) void wait(d.f * span).then(() => { if (!live()) return; const q = on.get(d.to ?? d.id); say(d.t, d); if (!q) return
        if (d.t === 'gone') { if (d.why !== 'spent') go(q, 'sink', {}); void wait(2.6).then(() => { if (on.get(d.id) === q && live()) { drop(q); on.delete(d.id) } }) }
        else if (!q.act && q.kind !== 'her' && a.do !== 'move') go(q, 'hit', { from: p ? [p.at0.x, p.at0.z] : [q.at0.x + S, q.at0.z] }) }) }
      const along = (s, from = 0.1) => { for (const w of a.with ?? []) if (on.has(w.id)) carry(w.id, w.to, s * from, s) }
      if (a.do === 'move' && p) {
        const s = big ? 1.3 + 0.8 * a.n : 0.3 + 0.16 * a.n, [x, z] = flat(a.to), dir = Math.atan2(z - p.at0.z, x - p.at0.x), on1 = Math.abs(wrap(dir - p.at0.turn)) < 0.1
        if (on1) go(p, 'move', { to: [x, z] }, s); else { if (big) sound('deep', p); carry(a.id, a.to, 0, s) }
        along(s); does(s); await wait(big ? s * 0.9 : s * 0.6)
      } else if (a.do === 'turn' && p) {
        const s = big ? 3 : 0.34, turn = p.at0.turn + a.by * face(1)
        go(p, 'turn', { turn }, s)
        if (String(a.from) !== String(a.to)) { const f = p.at0.turn, k = (a.pivot ?? 0) * S, c = [p.at0.x + Math.cos(f) * k, p.at0.z + Math.sin(f) * k]; carry(a.id, a.to, 0, s, slowly, (u) => { const t = f + (turn - f) * u; return [c[0] - Math.cos(t) * k, c[1] - Math.sin(t) * k] }) }
        along(s, 0.3); does(s); await wait(s * (big ? 0.93 : 0.5))
      } else if (a.do === 'side' && p) {
        const right = wrap(face(a.face) - p.at0.turn) > 0
        if (a.some) { // only some of her guns fire: one row after the other, each as far as its own shot flies
          const f = p.at0.turn, rows = a.lines.map((l) => { const [x, z] = flat(l.from); return { x: ((x - p.at0.x) * Math.cos(f) + (z - p.at0.z) * Math.sin(f)) / S, cells: l.cells.length } })
          go(p, 'fire', { side: right ? 'right' : 'left', rows, power: a.some }, -1)
          await wait(ROW.first); does(ROW.each * rows.length); await wait(ROW.each * rows.length + 0.55)
        } else {
        go(p, 'fire', { side: right ? 'right' : 'left', cells: Math.max(1, ...a.lines.map((l) => l.cells.length)) }, 4.6)
        does(2.05); await wait(2.4) }
      } else if (a.do === 'shot' && p) {
        const end = flat(a.at ?? a.cells.at(-1) ?? [0, 0]); if (a.cells.length || a.at) go(p, p.kind === 'torpedo' || p.kind === 'carrier' || p.kind === 'tugs' ? 'hit' : ({ rammer: 'ram', bomber: 'bomb', tow: 'hook' })[p.kind] ?? 'fire', { at: end })
        does(0.3); await wait(0.4)
      } else if (a.do === 'strike' && p) { go(p, 'strike', { at: flat(a.at) }, 1.3); does(0.4); await wait(0.75) }
      else if (a.do === 'push') { for (const w of a.with) carry(w.id, w.to, 0, 0.35); does(0.35); await wait(0.5) }
      else if (a.do === 'held') await wait(0.25)
      else if (a.do === 'new') { const q = put(a.piece), h = rest(a.piece), [cx, cz] = [h.x - Math.cos(h.turn) * S, h.z - Math.sin(h.turn) * S]; pose(q, h); go(q, 'launch', { from: [cx, cz], to: [h.x, h.z] }); await wait(0.45) }
      else if (a.do === 'gone' && p) { const f = p.at0.turn; go(p, 'move', { to: [p.at0.x + Math.cos(f) * S, p.at0.z + Math.sin(f) * S] }); await wait(0.3); if (!live()) return; drop(p); on.delete(a.id) }
      else if (a.do === 'order') { say('order', a); if (a.is !== 'given') await wait(0.18) }
    }
    await wait(0.6)
  }

  /** One picture. dt in seconds. */
  function tick(dt) {
    if (!B) return
    clock += dt
    for (const w of [...waits]) if (clock >= w.t) { waits.delete(w); w.go() }
    for (const l of loose) { const u = l.ease((clock - l.t0) / (l.t1 - l.t0)), [x, z] = l.arc ? l.arc(u) : [l.a[0] + (l.b[0] - l.a[0]) * u, l.a[1] + (l.b[1] - l.a[1]) * u]; pose(l.p, { x, z }); if (clock >= l.t1) loose.delete(l) }
    for (const p of on.values()) if (p.act && p.act.t0 != null) p.act.t0 -= dt * ((p.rate ?? 1) - 1)
    frame(cam, clock); space.render(cam)
  }

  return {
    field, resize, settle, parts, run, tick, px, flat, poly, face, low, high, hear, UP, S, rim: (cells) => rim(g, cells), get g() { return g }, get size() { return size },
    edge: (c, f) => { const p = poly(c); return [p[f], p[(f + 1) % g.turns]] },
    where: (id) => { const p = on.get(id); return p ? [p.position.x, p.position.z] : null },
    near: (pt, list) => { let best = null, d = Infinity; for (const c of list) { const [x, y] = px(flat(c.at), c.h ?? 0), k = Math.hypot(x - pt[0], y - pt[1]); if (k < d) { d = k; best = c } } return best && { ...best, d } },
    info: () => R.info.render, TAU,
  }
}
