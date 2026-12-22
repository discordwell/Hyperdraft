// board.js: the road with its cells, and everything that stands or is painted on it, in three dimensions. It is given a view (board.d.ts) and
// draws it. It knows no rule: where a ship may go, whom a line hits and how hard is all written in the view.
import * as T from 'three'
import { makeStage, makeFinish } from '../../../../games/broadside/client/board/look/stage.js'
import { setSoft, clearFlashes, col, Geo, many, clamp, rect } from '../../../../games/broadside/client/board/look/kit.js'
import * as S from '../../../../games/broadside/client/board/look/ships.js'
import { film, Paint, PAINT, put, lot, streetLamps, trafficLight, cones } from '../../../../games/broadside/client/board/look/road.js'
import { Fx, smoke, thrust } from '../../../../games/broadside/client/board/look/effects.js'
import { gridOf, middle, rim, keyOf, step } from './cells.js'
import { deckShip, driver, hueOf, small, Guards, SIDES, HUES, DECK_HIGH, sideOf } from './pieces.js'

export const C = 4, MINE = '#2ff0ad'
const RAD = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PITCH = 1.0

export function makeBoard(canvas, { phone = false } = {}) {
  if (phone) setSoft(6, 10)
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1)
  const fin = makeFinish(R, { levels: phone ? 4 : 5 }), cam = new T.PerspectiveCamera(24, 1, 8, 900), scale = Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5)
  let W = 1, H = 1, box = [0, 0, 1, 1], world = null, view = null, clock = 0, recs = {}

  // -------------------------------------------------------------- the road, once for each field
  function build(f, act) {
    const g = gridOf(f.kind), cells = f.cells ?? g.field(f.w, f.h).filter((c) => !(f.holes ?? []).some((h) => keyOf(h) === keyOf(c))), all = cells.map(g.at), X = all.map((p) => p[0]), Z = all.map((p) => p[1]), q = g.corners.map((c) => c.map(Math.abs)), hx = Math.max(...q.map((c) => c[0])), hz = Math.max(...q.map((c) => c[1]))
    const x0 = Math.min(...X) - hx, x1 = Math.max(...X) + hx, z0 = Math.min(...Z) - hz, z1 = Math.max(...Z) + hz, ox = (x0 + x1) / 2, oz = (z0 + z1) / 2, RX = (x1 - x0) / 2 * C, RZ = (z1 - z0) / 2 * C
    const st = makeStage(R, act, { shadow: phone ? 1536 : 2048, reach: Math.max(RX, RZ * 1.4) + 6 }), sc = st.scene, w = { st, sc, g, cells, RX, RZ, haze: st.A.hazeV.slice(), has: new Set(cells.map(keyOf)) }
    w.flat = ([a, b]) => [(a - ox) * C, (b - oz) * C]; w.at = (c) => w.flat(g.at(c)); w.poly = (c, k = 1) => { const [x, z] = w.at(c); return g.corners.map(([a, b]) => [x + a * C * k, z + b * C * k]) }; w.near = (x, z) => g.near(x / C + ox, z / C + oz)
    w.edge = (c, face) => { const p = w.poly(c); return [p[face], p[(face + 1) % g.turns]] }
    const m = 6.4, A = RX + 3.2, B = RZ + 3.2
    sc.add(film(act, [[[A, -m], [150, -m], [150, m], [A, m], [A, B], [-A, B], [-A, m], [-150, m], [-150, -m], [-A, -m], [-A, -B], [-m, -B], [-m, -140], [m, -140], [m, -B], [A, -B]]], { thick: 1.4 }))
    // the kerb runs round whatever shape the field has, two stones to an edge
    const k = new Geo(), edges = rim(g, cells), at = {}, id = ([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`, wide = 1.15, y = 0.55; for (const e of edges) { e.p = w.edge(e.cell, e.face); e.n = g.at(g.dirs[e.face]); for (const p of e.p) (at[id(p)] ??= []).push(e.n) }
    const far = (p) => { const n = at[id(p)], a = n[0], b = n[1] ?? a, d = 1 + a[0] * b[0] + a[1] * b[1]; return d < 0.3 ? [p[0] + a[0] * wide, p[1] + a[1] * wide] : [p[0] + (a[0] + b[0]) / d * wide, p[1] + (a[1] + b[1]) / d * wide] }
    for (const e of edges) { const [a, b] = e.p, c = far(a), d = far(b), mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; for (const [i, [a1, b1, d1, c1]] of [[a, mid(a, b), mid(c, d), c], [mid(a, b), b, d, mid(c, d)]].entries()) { k.ink(i ? '#fff6ee' : '#8a73cf', { r: 0.7, d: 0.4 }); k.face([[a1[0], 0, a1[1]], [b1[0], 0, b1[1]], [b1[0], y, b1[1]], [a1[0], y, a1[1]]], [-e.n[0], 0.2, -e.n[1]]); k.face([[a1[0], y, a1[1]], [b1[0], y, b1[1]], [d1[0], y, d1[1]], [c1[0], y, c1[1]]], [0, 1, 0]); k.face([[c1[0], y, c1[1]], [d1[0], y, d1[1]], [d1[0], 0, d1[1]], [c1[0], 0, c1[1]]], [e.n[0], 0.2, e.n[1]]) } }
    sc.add(many(k.bake({ ao: false }), 1))
    const deep = phone ? 34 : 40, out = Math.max(RX * 1.35, 60); for (const [s, seed] of [[-1, 4], [1, 8]]) sc.add(lot([[s * out, -B - deep], [s * (m + 1.2), -B - deep], [s * (m + 1.2), -B - 0.4], [s * out, -B - 0.4]], { seed }))
    // the cells: paving stones in two tones (three on hexes), with a light joint between them
    const road = new Paint({ order: -40, y: 0.02 }), seen = new Set(), tone = (c) => g.kind === 'hex' ? (((c[0] - c[1]) % 3) + 3) % 3 : (c[0] + c[1]) & 1
    for (const c of cells) { const t = tone(c); if (t) road.fill(w.poly(c), { color: t === 1 ? '#ffffff' : '#5a48a8', k: t === 1 ? 0.13 : 0.10 }); g.dirs.forEach((_, i) => { const [a, b] = w.edge(c, i), e = id([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); if (seen.has(e)) return; seen.add(e); const l = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; road.stroke([l(0.1), l(0.9)], { w: 0.055, k: 0.62, style: 'ink', color: '#f3ecff' }) }) }
    for (const s of [-1, 1]) { for (const z of [-m + 0.6, m - 0.6]) road.stroke([[s * (A + 1), z], [s * 150, z]], { w: 0.1, k: 0.85 }); road.stroke([[s * (A + 1), 0], [s * 150, 0]], { w: 0.12, style: 'dash', period: 4, k: 0.8 }); road.stroke([[s * (m - 0.6), -B - 1], [s * (m - 0.6), -140]], { w: 0.1, k: 0.85 }) } road.stroke([[0, -B - 1], [0, -140]], { w: 0.12, style: 'dash', period: 4, k: 0.8 })
    sc.add(streetLamps([-0.82, -0.5, -0.24, 0.24, 0.5, 0.82].map((t) => ({ x: t * RX, z: -B + 0.9, a: Math.PI / 2 })), road, { k: 0.4 })); sc.add(road.done()); w.light = trafficLight(m + 1.4, -B - 0.2, { show: 'red', face: Math.PI / 2 + 0.12 }); sc.add(w.light)
    w.places = new Paint({ order: -38, y: 0.03 }); w.under = new Paint({ order: -34, y: 0.045 }); w.plan = new Paint({ order: -30, y: 0.06 }); w.fx = new Fx({ puffs: 700, flares: 140, rings: 90, streaks: 420, shards: 260 }); w.fleet = new T.Group(); w.things = new T.Group(); sc.add(w.places, w.under, w.plan, w.fx, w.fleet, w.things); return w
  }

  // -------------------------------------------------------------- the eye
  const v3 = V(), ray = new T.Raycaster(), floor = new T.Plane(V(0, 1, 0), 0), pt = new T.Vector2()
  /** a place of the road (x, z in units, h above it) on the canvas */
  const px = (x, z, h = 0) => { v3.set(x, h, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H] }
  const under = (sx, sy, h = 0) => { ray.setFromCamera(pt.set(sx / W * 2 - 1, 1 - sy / H * 2), cam); floor.constant = -h; const p = ray.ray.intersectPlane(floor, v3); return p ? [p.x, p.z] : [1e6, 1e6] }
  function fit() {
    if (!world) return; const { RX, RZ } = world, X = RX + 1.3, Z = RZ + 1.3
    const look = (d, dx, dy) => { cam.aspect = W / H; cam.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, dx, dy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); const p = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(([x, z]) => px(x, z, 0)); return [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))] }
    let lo = 30, hi = 500; for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2, [a, b, c, e] = look(d, 0, 0); if (c - a > box[2] - box[0] || e - b > box[3] - box[1]) lo = d; else hi = d }
    const [a, b, c, e] = look(hi, 0, 0); look(hi, (a + c) / 2 - (box[0] + box[2]) / 2, (b + e) / 2 - (box[1] + box[3]) / 2); world.st.A.hazeV = [hi * 0.99, world.haze[1] * 0.75, world.haze[2], world.haze[3]]
  }
  function resize(w, h, free) { W = w; H = h; box = free; R.setSize(Math.round(W * scale), Math.round(H * scale), false); fin.size(Math.round(W * scale), Math.round(H * scale)); fit() }

  // -------------------------------------------------------------- who stands where
  /** the cells of a ship as they lie when she looks along face 0, from her first cell */
  const shapeOf = (g, s) => { const [a, b] = s.cells[0]; return s.cells.map(([x, y]) => g.spin([x - a, y - b], -s.face)) }
  function stand(q, big) {
    const g = world.g, key = `${g.kind}:${q.kind}:${q.hue ?? ''}:${big ? q.cells.length : 1}`; let r = recs[q.id]; if (r && r.key !== key) { r.group.removeFromParent(); r = null }
    if (!r) {
      r = recs[q.id] = { id: q.id, key, big, group: new T.Group(), seed: Object.keys(recs).length * 1.7, off: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 } }; r.hue = q.mine ? MINE : q.hue ?? (big ? hueOf(q.kind) : HUES.red)
      if (big) { const shape = shapeOf(g, q); r.shape = shape; if (q.mine) r.ship = deckShip(g, shape, C); else { const e = shape.map((c) => g.at(c)), wx = Math.max(...e.map((p) => p[0])) - Math.min(...e.map((p) => p[0])) + 1, wz = Math.max(...e.map((p) => p[1])) - Math.min(...e.map((p) => p[1])) + 1; r.ship = driver(q.kind, r.hue, wx * C, wz * C); r.ship.position.x = r.ship.shift } r.guards = new Guards(g, shape, C); r.group.add(r.ship, r.guards) }
      else { r.piece = small(q.kind, q.mine ? '#17c98d' : r.hue); r.group.add(r.piece) }
    }
    world.fleet.add(r.group); const cells = q.cells ?? [q.cell], [x, z] = world.flat(middle(g, cells)); Object.assign(r, { wx: x, wz: z, h: q.face * g.deg, q, cells, off: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 } })
    if (big) { r.guards.set(Object.fromEntries(SIDES.map((s, i) => [s, q.shields?.[i] ?? 0]))); r.ship.lamps({ head: 1, engine: 0.6 }); if (r.ship.guns) for (const G of r.ship.guns) { const on = q.loaded?.[SIDES.indexOf(G.side)] ?? false; r.ship.setGun(G, 0, on ? 0.85 : 0, on ? 1 : 0.55) } }
    pose(r); return r
  }
  function pose(r) { const o = r.off; r.group.position.set(r.wx + o.x, o.y, r.wz + o.z); r.group.rotation.set(o.roll, -(r.h * RAD + o.yaw), o.pitch, 'YXZ') }
  const drop = (id) => { recs[id].group.removeFromParent(); delete recs[id] }

  // -------------------------------------------------------------- what is painted on the road
  const bow = (cells, face) => { const e = cells.filter((c) => !cells.some((d) => keyOf(d) === keyOf(step(world.g, c, face)))).map((c) => world.edge(c, face)); return [0, 1].map((i) => e.reduce((s, [a, b]) => s + a[i] + b[i], 0) / e.length / 2) }
  function area(p, cells, { color, k = 1, w = 0.11, wash = 0.3, dash = false } = {}) { for (const c of cells) p.fill(world.poly(c), { color, k: wash * k }); for (const e of rim(world.g, cells)) { const [a, b] = world.edge(e.cell, e.face); p.stroke([a, b], { w, color, k, style: dash ? 'dash' : 'solid', period: 0.9 }) } }
  const chevron = (p, [x, z], a, s, color, k) => { const o = [[-0.95, -1.15], [-0.1, -1.15], [0.85, 0], [-0.1, 1.15], [-0.95, 1.15], [0, 0]].map(([u, v]) => [u * s, v * s]); p.fill(put(o, x, z, a), { color, k: 1.7 * k }) }
  const head = (p, pts, color, k, s = 1) => { const [a, b] = pts.slice(-2), t = Math.atan2(b[1] - a[1], b[0] - a[0]); p.fill(put([[-0.7 * s, -0.8 * s], [0.75 * s, 0], [-0.7 * s, 0.8 * s]], b[0], b[1], t), { color, k: 1.7 * k }) }
  function paint(v) {
    const { g, places, under: u, plan } = world, m = v.marks ?? {}; places.clear(); u.clear(); plan.clear()
    for (const q of v.places ?? []) {
      const c = { lane: '#cfe6ff', layby: '#ffffff', test: '#2f5bff', roundabout: '#ffffff' }[q.kind] ?? '#ffffff', [x, z] = world.flat(middle(g, q.cells)); area(places, q.cells, { color: c, k: 0.9, wash: q.kind === 'test' ? 0.75 : q.kind === 'layby' ? 0.42 : 0.26, w: 0.1 })
      if (q.kind === 'lane') for (const c2 of q.cells) { const [a, b] = world.at(c2); places.arrow(a, b, q.face * g.deg * RAD, 'ahead', { s: 0.62, k: 0.85 }) }
      if (q.kind === 'roundabout') { const r = Math.sqrt(q.cells.length) * C * 0.36; places.ring(x, z, r * 0.42, { w: 0.13, k: 0.9 }); for (let i = 0; i < 3; i++) { const t = i * 2.0944, arc = Array.from({ length: 11 }, (_, j) => [x + Math.cos(t + j * 0.13) * r, z + Math.sin(t + j * 0.13) * r]); places.stroke(arc, { w: 0.24, k: 0.95 }); head(places, arc, PAINT.white, 0.8, 0.9) } }
    }
    for (const s of v.ships) area(u, s.cells, { color: recs[s.id].hue, k: 0.9, wash: 0.42, w: 0.1 })
    for (const s of v.smalls ?? []) { const [x, z] = world.at(s.cell); u.ring(x, z, C * 0.42, { w: 0.13, color: recs[s.id].hue, k: 1 }); u.fill(Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * 0.314) * C * 0.42, z + Math.sin(i * 0.314) * C * 0.42]), { color: recs[s.id].hue, k: 0.42 }) }
    for (const t of v.things ?? []) if (t.kind === 'oil') { const [x, z] = world.at(t.cell), blob = (r) => Array.from({ length: 26 }, (_, i) => { const a = i * 0.2417, k = r * (1 + 0.16 * Math.sin(a * 3 + t.cell[0]) + 0.1 * Math.sin(a * 5 + t.cell[1])); return [x + Math.cos(a) * k, z + Math.sin(a) * k] }); u.fill(blob(1.75), { color: '#2a1550', k: 1.5 }); u.stroke(blob(1.2), { w: 0.1, color: '#ff8ad0', k: 0.5, shut: true }); u.stroke(blob(0.75), { w: 0.08, color: '#8adfff', k: 0.5, shut: true }) }
    // what will be done to whom: yours are solid bars of light, theirs are teeth in their own hue
    for (const f of m.fire ?? []) { const hue = f.mine ? '#fff27a' : recs[f.by]?.hue ?? HUES.red, pts = f.cells.map(world.at), a = pts[0], b = pts[1] ?? null, d = f.face !== undefined ? g.at(g.dirs[f.face]) : b ? [(b[0] - a[0]) / C, (b[1] - a[1]) / C] : [1, 0], e = pts.at(-1), start = [a[0] - d[0] * C * 0.5, a[1] - d[1] * C * 0.5]
      for (const c of f.cells) plan.fill(world.poly(c), { color: hue, k: f.mine ? 0.10 : 0.26 }); if (f.mine) plan.stroke([start, e], { w: 0.2, color: hue, k: 1.1 }); else plan.stroke([start, e], { w: 0.85, style: 'teeth', period: 1.35, color: hue, k: 1.2 }) }
    // where they go
    for (const w of m.moves ?? []) { const r = recs[w.id], hue = r?.hue ?? HUES.red, from = r ? [r.wx, r.wz] : null, small = !r?.big, pts = [...(from ? [from] : []), ...(w.cells ?? []).map(world.at)]; if (w.to) area(plan, w.to.cells, { color: hue, k: 0.95, wash: 0.16, dash: true, w: 0.1 }); if (w.to && r) pts.push(world.flat(middle(g, w.to.cells)))
      if (pts.length > 1) { plan.stroke(pts, { w: small ? 0.13 : 0.2, style: 'dash', period: 1.1, color: hue, k: 1.15 }); head(plan, pts, hue, 1, small ? 0.8 : 1.3) } if (w.then) plan.stroke([pts.at(-1), ...w.then.map(world.at)], { w: 0.1, style: 'dash', period: 1.1, color: hue, k: 0.5 }) }
    // where you can go, where you will, and where that leaves you
    const on = (m.go ?? []).find((q) => q.on); for (const q of m.then ?? []) chevron(plan, bow(q.cells, q.face), q.face * g.deg * RAD, 0.8, '#ffffff', 0.42)
    if (on) { area(plan, on.cells, { color: MINE, k: 1.15, wash: 0.34, w: 0.15 }) } for (const q of m.go ?? []) chevron(plan, bow(q.cells, q.face), q.face * g.deg * RAD, q.on ? 1.5 : 1.0, q.on ? '#ffffff' : MINE, q.on ? 1 : 0.85)
    for (const p of [places, u, plan]) p.done()
  }
  function lay(v) { world.things.clear(); const c = (v.things ?? []).filter((t) => t.kind === 'cone'); if (c.length) world.things.add(cones(c.flatMap((t) => { const [x, z] = world.at(t.cell); return [[-0.9, -0.6], [0.9, -0.5], [0, 0.8]].map(([a, b], i) => ({ x: x + a, z: z + b, a: i, s: 0.55, lit: 1 })) }))); for (const t of v.things ?? []) if (t.kind === 'wreck') { const [x, z] = world.at(t.cell); world.things.add(S.fleet([{ kind: 'van', x, z, a: 0.7, c: '#7d6d94', wreck: 1, roll: 0.35, head: 0, brake: 0 }])) } }

  // -------------------------------------------------------------- a view, a frame
  const worlds = {}
  function show(v) {
    const id = JSON.stringify([v.field, v.act]); if (world?.id !== id) { for (const k in recs) drop(k); world = worlds[id] ??= Object.assign(build(v.field, v.act ?? 'dawn'), { id }); fit() } view = v
    const alive = new Set([...v.ships, ...(v.smalls ?? [])].map((q) => q.id)); for (const k in recs) if (!alive.has(k)) drop(k); for (const s of v.ships) stand(s, true); for (const s of v.smalls ?? []) stand(s, false); lay(v); paint(v)
  }
  function tick(dt) {
    if (!world) return; clock += dt; const { fx } = world; clearFlashes(); fx.begin(cam)
    for (const k in recs) { const r = recs[k]; pose(r); if (!r.big) { r.group.position.y += r.q.kind === 'torpedo' ? 0 : 0.06 * Math.sin(clock * 5 + r.seed); continue } r.group.updateMatrixWorld(true); smoke(fx, r.ship, clock + r.seed, { k: 0.45 }); thrust(fx, r.ship, clock, 0.25) }
    fx.end()
  }
  const render = () => { if (world) world.st.render(fin, cam, clock) }
  return { show, tick, render, resize, px, get world() { return world }, get recs() { return recs }, get view() { return view }, cellAt: (sx, sy, h = 0) => { const c = world.near(...under(sx, sy, h)); return world.has.has(keyOf(c)) ? c : null }, DECK_HIGH, C, dispose() { fin.dispose?.(); R.dispose() } }
}
export { SIDES, sideOf, col, clamp, rect }
