// The board as it is seen: space, the cells, the pieces of ../pieces, what is painted on the cells, and the acts of a turn played on them.
// It knows no rule. It is told where everybody is (bodies, as `see` gives them) and what happens (acts, from acts.js).
import * as T from 'three'
import * as blows from '../pieces/blows.js'
import * as ridges from '../pieces/ridges.js'
import { frame as massTurns, stand as massAt } from '../pieces/mass.js'
import * as hurt from '../pieces/hurt.js'
import * as boats from '../pieces/boats.js'
import * as scrap from '../pieces/scrap.js'
import * as hauler from '../pieces/hauler.js'
import { looseOf } from './loose.js'
import { makeCards } from '../pieces/cards.js'
import { PIXEL } from '../pieces/hulls.js'
import { makePale } from '../pieces/pale.js'
import * as pieces from '../pieces/pieces.js'
import * as ship from '../her/ship.js'
import * as flank from '../her/beside.js'
import * as ball from '../her/ball.js'
import { LAG } from '../her/weight.js'
import { voice } from '../her/voice.js'
import { hear, loud, ready } from '../pieces/sound.js'
import { hexes, makeSpace, squares } from '../pieces/space.js'
import { gridOf, rim } from './cells.js'
import { isBlow, rows, ways } from './acts.js'
import { openField } from './open.js'
import { flight } from './flight.js'
import { begins as first, entrance, PACE } from './entrance.js'

// the two great ships are drawn by ../her, all the small ones by ../pieces/boats.js, everything else by ../pieces
const { METRES, sound } = pieces, by = (kind) => (ship.has(kind) ? ship : boats.has(kind) ? boats : pieces), make = (kind, o) => by(kind).make(kind, o), pose = (p, o) => by(p.kind).pose(p, o), play = (p, motion, o) => by(p.kind).play(p, motion, o), drop = (p) => by(p.kind).drop(p)
const FIRE = { torpedo: 'hit', carrier: 'hit', tugs: 'hit', rammer: 'ram', bomber: 'bomb', tow: 'hook' }
const S = 50, UP = 21, LIFTED = 16, PITCH = 0.9, TAU = Math.PI * 2
const LATE = 1.0, AFTER = 0.8 // how many seconds after her the picture begins to come round, and how long after her it is there
const HULL = [[-3.6, 1.6, 0], [3.7, 1.2, 0], [-3.6, -1.2, 1], [-2.4, -1, 2.1], [2.6, -1.2, 1], [3.6, -0.6, 1.6]] // how far she reaches, in cells: ahead, to starboard and up; both ships
/** How each of hers goes when it is sent: seconds before it is under way and seconds for a space. What is small flashes, what is heavy crawls. */
const WEIGHT = { fighters: [0.12, 0.05], lead: [0.12, 0.05], drones: [0.14, 0.06], guard: [0.16, 0.07], bombers: [0.24, 0.1], boat: [0.26, 0.13], burglar: [0.26, 0.13], hauler: [0.5, 0.28], corvette: [0.4, 0.2], decoy: [0.4, 0.2], layer: [0.42, 0.22], tender: [0.5, 0.28], destroyer: [0.5, 0.3], frigate: [0.65, 0.4], cannon: [0.55, 0.36], tug: [0.6, 0.42] }
const slowly = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * q * (q * (6 * q - 15) + 10) }
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), quickly = (q) => { q = Math.min(1, Math.max(0, q)); return 1 - (1 - q) ** 3 }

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
  /** slanting bars across a convex cell: they are read on a ship full of lamps, where a tint is lost */
  hatch(pts, color, k, y, { every = 9, w = 3.2 } = {}) {
    const at = pts.map(([x, z]) => (x + z) * Math.SQRT1_2)
    for (let i = Math.floor(Math.min(...at) / every); i * every < Math.max(...at); i++) {
      const cut = []; for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[(j + 1) % pts.length], u = at[j] - i * every, v = at[(j + 1) % pts.length] - i * every; if (u * v < 0) { const q = u / (u - v); cut.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]) } }
      if (cut.length === 2) this.line(cut, w, color, k, { y })
    }
  }
  tip([x, z], a, s, color, k, y = 0.7) { const c = Math.cos(a), n = Math.sin(a), at = (u, v) => [x + (u * c - v * n) * s, z + (u * n + v * c) * s]; this.poly([at(0.5, 0), at(-0.5, 0.5), at(-0.2, 0), at(-0.5, -0.5)], color, k, y) }
  done() { this.geometry.dispose(); this.geometry = new T.BufferGeometry(); this.geometry.setAttribute('position', new T.Float32BufferAttribute(this.P, 3)); this.geometry.setAttribute('color', new T.Float32BufferAttribute(this.C, 4)); this.visible = this.P.length > 0 }
}

/** kinds: { [kind]: { piece } } from the toy's words, naming a piece of ../pieces. */
export function makeScene(canvas, { kinds = {}, phone = false } = {}) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), cam = new T.PerspectiveCamera(26, 1, 2, 9000), space = makeSpace(R, { shadow: phone ? 1536 : 2048 })
  pieces.begin(space.scene); ship.begin(space, { phone }); boats.begin(space, { phone })
  const low = new Paint(-9), high = new Paint(3); high.material.depthTest = false; const pale = makePale(R, { phone, barrels: ship.barrels }), marks = new T.Group(); marks.add(low, high, pale.quad, pale.above, pale.over); space.scene.add(marks) // what is painted on a cell of hers wins over what stands there. Each is shown when there is something in it; a guest on the stage shuts off both, however often the table draws
  const calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches; scrap.begin(space, { calm })
  let g = null, B = null, W = 1, H = 1, box = [0, 0, 1, 1], clock = 0, size = [1, 1]
  const on = new Map() // id -> piece; piece.rate: how fast its motion runs
  const deck = new Paint(4); deck.material.depthTest = false; const onDeck = new T.Group(); onDeck.add(deck) // what is lit on her deck: it hangs on her, so it goes and turns with her, and nothing of hers stands before it
  // On an open board: where she is for the eye, which way is right in the picture, how far the camera is, and how far ahead of her and abeam the middle of the picture lies.
  const eye = { x: 0, z: 0, a: 0, seen: 9, far: 1000, u: 0, v: 0, was: 1000 }
  let comes = null // how the picture comes round after her: { from, by, t0, t1 }. It lets her go first, so that she is seen to turn and not the world
  let wants = null, goes = null // what the picture has to hold, as it lies from her, and the way there: { from, to, t0, t1 }
  let pitch = PITCH
  const loose = new Set() // what is carried along: { p, from, to, turn, t0, t1, ease }
  const waits = new Set()
  let guest = null // who has the stage for a while instead of the board: { frame(dt, clock), leave() }, chart.js for one. The next board takes it back
  let flies = null // the eye on its way from what stood here before: flight.js, and { begins, ends }, told when its first picture and its last are drawn
  const eyed = () => (flies ? flies.seen(cam, on.get('me').at0, clock) : cam), drawn = () => { if (!flies) return; flies.begins?.(); flies.begins = null; if (flies.over(clock)) lands() }, lands = () => { const q = flies; flies = null; q?.lies?.(); q?.begins?.() /* before its first picture: what lay over it for that goes all the same */; q?.ends() }
  const seenBy = { space: Object.assign(Object.create(space), { render: () => { space.render(eyed()); drawn() } }), ship: { ...ship, frame: (_, clock) => ship.frame(eyed(), clock) }, boats: { ...boats, frame: (_, clock) => boats.frame(eyed(), clock) }, flies: () => !!flies, calm } // what a guest draws with
  const home = () => { const q = guest; guest = null; if (q) { q.leave(); fit() } }

  // ------------------------------------------------ cells and the eye
  const flat = ([x, y]) => B.at(g.kind === 'hex' ? x + Math.floor(y / 2) : x, y)
  const cellAt = ([x, z]) => { const [a, b] = flat([0, 0]), [c] = flat([1, 0]); return [(x - a) / (c - a), (z - b) / (c - a)] }
  const poly = (c, k = 1) => { const [x, z] = flat(c); return g.corners.map(([a, b]) => [x + a * S * k, z + b * S * k]) }
  const face = (f) => (f * g.deg * Math.PI) / 180
  /** turns: the picture turns with her, a little late, so that her bow is always to the right. For a board she stands in the middle of. pitch: how steeply it looks down. */
  function field(kind, w, h, turns = false) {
    home(); blows.clear(); ridges.clear(); hurt.clear(); boats.clears(); ship.travels()
    const of = `${kind}${w}x${h}${turns ? ' turns' : ''}`; eye.new = !!turns; if (B?.of === of) return
    if (B) space.scene.remove(B.group)
    g = gridOf(kind); B = (kind === 'hex' ? hexes : squares)(w, h, S); B.of = of; B.turns = turns; pitch = turns?.pitch ?? PITCH; size = [w, h]; space.scene.add(B.group); fit()
  }
  /** A board without an edge. The picture goes with her. fixed: it never turns, so a swing is her hull coming round and what lay above her still does (a fresh player, 2026-12-23: "Whole view had turned with my ship, lost my bearings");
   *  else it turns with her and her bow is always to the right. reach: how many cells it shows ahead and abeam. */
  function open(kind, reach, fixed = false) {
    home(); blows.clear(); ridges.clear(); hurt.clear(); scrap.clear(); boats.clears(); ship.travels(); eye.new = true
    if (B?.of === `open${reach}`) return
    wants = goes = aims1 = slides = null; stood = false; eye.u = eye.v = 0
    if (B) space.scene.remove(B.group)
    g = gridOf(kind); B = openField(S, reach, kind === 'hex'); B.of = `open${reach}`; B.fixed = fixed; pitch = reach[2] ?? PITCH; size = reach; space.scene.add(B.group); for (const o of space.scene.children) if (o.isPoints) o.visible = false
    fit()
  }
  const heads = (a) => (B?.fixed ? 0 : a) // where the picture has its right, for a ship that lies at the angle a
  let dip = 0 // how much steeper than this board has it, for as long as the eye comes down from the map
  /** Where the camera stands for the eye as it is. */
  const middle = () => { const c = Math.cos(eye.a), n = Math.sin(eye.a); return [eye.x + eye.u * c - eye.v * n, eye.z + eye.u * n + eye.v * c] }
  function stand() {
    const c = Math.cos(eye.a), n = Math.sin(eye.a), steep = pitch + dip, back = Math.cos(steep) * eye.far, [x, z] = middle()
    cam.position.set(x - n * back, Math.sin(steep) * eye.far, z + c * back); cam.lookAt(x, 0, z); cam.updateMatrixWorld(true)
    B.eye?.set(x, z)
    const d = space.dir, q = space.sun, r = Math.max(B.wide, B.deep) * 1.86; q.target.position.set(x, 0, z); q.position.set(x + (d.x * c - d.z * n) * r, d.y * r, z + (d.x * n + d.z * c) * r); q.target.updateMatrixWorld()
  }
  /** The sky comes round while she swings: drawn small while it moves, and whole when it stands. */
  function sky(k = 1) { const [x, z] = middle(); eye.seen = eye.a; eye.was = eye.far; eye.k = k; space.aim(cam, x, z, Math.max(B.wide, B.deep) * 0.62, { far: 0.3, w: Math.ceil(W * k), h: Math.ceil(H * k), px: k }); stand() }
  /** WHILE A TURN PLAYS THE PICTURE STANDS, so everybody comes to lie on the pale body that one has seen; when all have arrived it slides once, by what she has gone, and she is at the same place on the glass again. (24 December 2026: "The view jumps" was said eight times by three strangers.) */
  let stood = false, slides = null
  const stays = (is) => { stood = is; if (is) slides = null }, slide1 = (s) => { stood = false; if (s <= 0 || calm || guest || !B?.open) { slides = null; return } slides = { x: eye.x, z: eye.z, t0: clock, t1: clock + s } }
  /** The eye follows her, a little late, so that she is seen to set off and to come round. True while it moves. */
  function follow(dt) {
    const p = on.get('me'); if (!(B?.open || B?.turns) || !p) return false
    if (stood && B.open) return false
    if (slides) { const k = slowly((clock - slides.t0) / (slides.t1 - slides.t0)); if (goes) { const { from, to, t0, t1 } = goes, q = t1 > t0 ? slowly((clock - t0) / (t1 - t0)) : 1; for (const n in to) eye[n] = from[n] + (to[n] - from[n]) * q; if (q >= 1) goes = null; lens() } eye.x = slides.x + (p.position.x - slides.x) * k; eye.z = slides.z + (p.position.z - slides.z) * k; if (clock >= slides.t1) { slides = null; eye.x = p.at0.x; eye.z = p.at0.z; sky() } else stand(); return true }
    if (p.swings > clock && p.act) { if (goes) { goes.t0 += dt; goes.t1 += dt } return true } // the picture stands while she swings: her hull is what moves (the lead, 2026-12-23)
    const x = p.position.x, z = p.position.z, way = -p.rotation.y, a = heads(way), ends = arrivals.size && !loose.size && !p.act, near = 1 - Math.exp(-dt * (ends ? 7 : 2.6)), turn = 1 - Math.exp(-dt * (ends ? 6 : 2)), dx = x - eye.x, dz = z - eye.z; let da = wrap(a - eye.a)
    if (B.slip) { B.slip.x -= Math.cos(way) * dt * 7; B.slip.y -= Math.sin(way) * dt * 7 }
    if (goes) { const { from, to, t0, t1 } = goes, k = t1 > t0 ? slowly((clock - t0) / (t1 - t0)) : 1; for (const q in to) eye[q] = from[q] + (to[q] - from[q]) * k; dip = (from.dip ?? 0) * (1 - k); if (k >= 1) goes = null; lens() }
    else if (!comes && ends && (dx || dz || da) && Math.hypot(dx, dz) < 1.5 && Math.abs(da) < 0.003) { eye.x = x; eye.z = z; eye.a = a; sky(); return true }
    else if (!comes && Math.hypot(dx, dz) < 0.05 && Math.abs(da) < 0.0004) { if (eye.k !== 1) sky(); return false }
    eye.x += dx * near; eye.z += dz * near; if (comes) { const q = (clock - comes.t0) / (comes.t1 - comes.t0); eye.a = wrap(comes.from + comes.by * slowly(q)); da = 1; if (q >= 1) comes = null } else eye.a = wrap(eye.a + da * turn)
    if (Math.abs(da) < 0.0006) eye.a = a
    if (Math.abs(wrap(eye.a - eye.seen)) > 0.03 || Math.abs(eye.far / eye.was - 1) > 0.03) sky(0.3)
    stand(); return true
  }
  const v = new T.Vector3()
  /** Whoever waits until the picture has come to where it goes. It moves while a turn is shown and never while somebody gives orders: a drop would miss (a stranger, 23 December). */
  const arrivals = new Set(), arrived = () => (B?.open && !guest && on.has('me') ? new Promise((go) => arrivals.add(go)) : Promise.resolve())
  const arrives = (moves) => { if (arrivals.size && (!moves && (!goes || stood) && !comes || guest || !on.has('me'))) { for (const go of arrivals) go(); arrivals.clear() } }
  /** The cell under a place on the screen, with what lies between two cells; h above the board. */
  /** Whose drawn body lies under this point of the page: { id, d }, the nearest to the eye, or null. What is drawn there answers, and not the middle of a space. (The list, 2: "any point of a ship".) */
  const ray = new T.Raycaster(), seenOf = (p, out = []) => { if (p.visible && !p.over /* an arm lies over whoever is under it, and that one is meant */) { if (p.isMesh) out.push(p); for (const c of p.children) seenOf(c, out) } return out }
  /** seen: whoever is drawn through what hides it (hulls.js: fourteen units nearer) is what one sees there, and is meant: a Corvette in the claws of a Grapple could not be taken up (act 1 by hand, 2026-12-23). */
  const bodyUnder = (x, y, but = null, seen = false) => { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); const all = []; for (const [id, p] of on) { if (id === but || tried.has(id)) continue /* what is carried lies over what is meant */; const [hit] = ray.intersectObjects(seenOf(p), false); if (!hit) continue; all.push({ id, d: hit.distance, through: p.hull?.through?.visible, cell: cellAt([hit.point.x, hit.point.z]) /* the space over which that point of it is */ }) } all.sort((a, b) => a.d - b.d); const first = (seen && all.find((q) => q.through && q.d > all[0].d + 14)) || (all[0] ?? null); const claws = !!first && !!on.get(first.id)?.claw; if (first && first.id !== 'him' && !claws) return first; const at = cellUnder(x, y).map(Math.round), here = [...on].filter(([id, p]) => p.boat && id !== but && String(cellAt([p.at0.x, p.at0.z]).map(Math.round)) === String(at)), it = here.find(([, p]) => p.claw) ?? (claws ? here[0] : [...on].find(([id, p]) => p.boat && p.side !== 'you' && id !== but && p.hull?.through?.visible && outside(id, x, y) <= 0)) /* and a foe that is drawn through his hull is what one sees there, a flight between its craft too (act 1 by hand, 2026-12-23) */; /* on its own space a Grapple comes before his hull behind it, for it is what one hits; where its arms reach over the next space, whoever lies there is meant (the lead, 2026-12-23, letter 47) */ return it ? { id: it[0], d: first?.d ?? 0, cell: at } : first }
  const spotUnder = (x, y, h = 0) => { const a = new T.Vector3(x / W * 2 - 1, 1 - y / H * 2, -1).unproject(cam), b = new T.Vector3(x / W * 2 - 1, 1 - y / H * 2, 1).unproject(cam), k = (a.y - h) / (a.y - b.y); return [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k] }, cellUnder = (x, y, h = 0) => cellAt(spotUnder(x, y, h))
  /** The box on the glass round a small ship as it is drawn, for what must not lie on it. */
  const framed = (id) => { const p = on.get(id); if (!p?.it || !p.visible) return null; const { x, z } = p.position, a = -p.rotation.y, c = Math.cos(a), n = Math.sin(a), l = p.it.long * p.k / 2, w = p.it.wide * p.k / 2, y = p.at0.y - depth(p), at = [[l, w], [l, -w], [-l, w], [-l, -w]].flatMap(([u, v]) => [0, 5].map((up) => px([x + u * c - v * n, z + u * n + v * c], y + up))), [X, Y] = [0, 1].map((i) => at.map((q) => q[i])); return { left: Math.min(...X), right: Math.max(...X), top: Math.min(...Y), bottom: Math.max(...Y) } }
  /** How far a point of the glass lies outside the outline of a small ship as it is drawn there, in pixels: 0 inside it, and between the craft of a flight too. */
  const outside = (id, x, y) => { const p = on.get(id); if (!p?.it || !p.visible) return Infinity; const [u, w] = spotUnder(x, y, p.at0.y - depth(p) + 3), { x: X, z: Z } = p.position, a = -p.rotation.y, c = Math.cos(a), n = Math.sin(a), one = Math.hypot(...[0, 1].map((k) => px([X + 1, Z])[k] - px([X, Z])[k])); return one * Math.hypot(Math.max(0, Math.abs((u - X) * c + (w - Z) * n) - p.it.long * p.k / 2), Math.max(0, Math.abs((w - Z) * c - (u - X) * n) - p.it.wide * p.k / 2)) }
  /** a place of the board on the screen, in pixels; h above it */
  const px = ([x, z], h = 0) => { v.set(x, h, z).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] }
  /** Where the middle of the free part of the page looks at, on an open board. */
  const lens = () => { cam.near = eye.far * 0.12; cam.far = eye.far * 6 + 3000; cam.setViewOffset(W, H, W / 2 - (eye.mx ?? (box[0] + box[2]) / 2), H / 2 - (eye.my ?? (box[1] + box[3]) / 2), W, H); cam.updateProjectionMatrix() } // mx, my: where on the page the middle of the picture is
  /** How far up a thing of so many pixels at this place across the page has to stay for the lifts of her hand (box[4]: [left, their top, right]). Only what one has to see does (clear): the empty spaces round her may lie behind them. */
  const laps = (X, { pad, clear }) => { const lap = clear && box[4], x = (box[0] + box[2]) / 2 + X; return lap && x + pad[2] > lap[0] && x - pad[0] < lap[2] ? Math.max(0, box[3] - (lap[3] ? Math.min(lap[4], ...lap[3].filter(([l, , r]) => x + pad[2] > l && x - pad[0] < r).map(([, top]) => top)) : lap[1])) : 0 }
  /** The nearest the camera can come, looking down as steeply as it does, so that everything wanted lies in the free part of the page: { far, u, v }. */
  const frustum = () => ({ k: H / 2 / Math.tan((cam.fov * Math.PI) / 360), n: Math.sin(pitch), c: Math.cos(pitch), wide: box[2] - box[0], deep: box[3] - box[1] })
  /** Does the picture as it stands hold everything that is wanted? */
  function holds({ far, u, v }, all = wants) { const { k, n, c, wide, deep } = frustum(); return all.every((w) => { const { x, z, y, pad } = w; const q = k / (far - (z - v) * c - y * n), X = (x - u) * q, Y = ((z - v) * n - y * c) * q; return X - pad[0] >= -wide / 2 - 2 && X + pad[2] <= wide / 2 + 2 && Y - pad[1] >= -deep / 2 - 2 && Y + pad[3] + laps(X, w) <= deep / 2 + 2 }) }
  function nearest(wants, keeps = null) {
    const { k, n, c, wide, deep } = frustum()
    const at = (far) => { // the middle for this distance, and whether all of it has room
      let u = 0, v = 0, fits = false
      for (let i = 0; i < 8; i++) {
        let a = Infinity, b = Infinity, e = -Infinity, f = -Infinity
        for (const w of wants) { const { x, z, y, pad } = w, q = k / (far - (z - v) * c - y * n), X = (x - u) * q, Y = ((z - v) * n - y * c) * q; a = Math.min(a, X - pad[0]); e = Math.max(e, X + pad[2]); b = Math.min(b, Y - pad[1]); f = Math.max(f, Y + pad[3] + laps(X, w)) }
        fits = e - a <= wide && f - b <= deep
        u += ((a + e) / 2 * far) / k; v += ((b + f) / 2 * far) / k / n
      }
      return { far, u, v, fits }
    }
    const most = S * k / least(); let lo = 200, hi = Math.max(210, Math.min(9000, most)); for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2; if (at(d).fits) hi = d; else lo = d }
    let { far, u, v, fits } = at(hi); if (!fits && keeps) { const own = nearest(keeps), here = (q) => ({ far, u: own.u + (u - own.u) * q, v: own.v + (v - own.v) * q }); let a = 0, b = 1; for (let i = 0; i < 16; i++) { const q = (a + b) / 2; if (holds(here(q), keeps)) a = q; else b = q } ({ u, v } = here(a)) } // not all of them have room: she is in the picture, and the picture looks as far toward the others as that lets it
    return { far, u, v, mx: (box[0] + box[2]) / 2, my: (box[1] + box[3]) / 2 }
  }
  /** The picture nearest to the one that stands in which all of these have room: moved over by the least that brings them in, and farther off only if it has to be. null: they have no room, however far off. */
  function least1(now, list, most = S * frustum().k / least()) {
    const { k, n, c, wide, deep } = frustum(), at = (far) => {
      let { u, v } = now; for (let i = 0; i < 12; i++) {
        let a = Infinity, b = Infinity, e = -Infinity, f = -Infinity; for (const w of list) { const { x, z, y, pad } = w, q = k / (far - (z - v) * c - y * n), X = (x - u) * q, Y = ((z - v) * n - y * c) * q; a = Math.min(a, X - pad[0]); e = Math.max(e, X + pad[2]); b = Math.min(b, Y - pad[1]); f = Math.max(f, Y + pad[3] + laps(X, w)) }
        const over = (from, to, room) => Math.max(0, to - room / 2) - Math.max(0, -room / 2 - from), [dx, dy] = [over(a, e, wide), over(b, f, deep)]; if (e - a > wide + 1 || f - b > deep + 1) return null; if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) break; u += dx * far / k; v += dy * far / k / n
      } return holds({ far, u, v }, list) ? { ...now, far, u, v } : null
    }
    const here = at(now.far); if (here) return here; let lo = now.far, hi = most, best = hi > lo ? at(hi) : null; if (!best) return null; for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2, q = at(d); if (q) { best = q; hi = d } else lo = d } return best
  }
  /** A space of the board is never narrower than so many pixels: who does not fit then has a small picture at the rim, with an arrow. ("Half the size", 12 times in two matches.) */
  let tight = 1 // smaller by a third where somebody who must be seen would lie outside or behind a lift of her hand: a ship of hers there could not be taken up
  const least = () => (phone ? 30 : Math.max(30, Math.min(56, H * 0.06))) * tight
  /** Who must be seen; and whether a space may be smaller for them. */
  const musts = () => { const must = wants.filter((w) => w.must); const fits = () => holds(nearest(must), must); tight = 1; if (!fits()) tight = phone ? 0.85 : 0.66; if (phone && must.some((w) => w.him) && !fits()) tight = 0.62 /* but whoever has a ship as large as hers is seen whole */ /* on a phone she is the largest thing there is, and whoever has no room beside her then stands at the rim (a player by hand, 28 December 2026: her bays could not be made out) */; return must }
  /** From a picture that holds whoever must be seen to one that holds as many of the others as may be, the nearest to her first: moved over for them, and a little farther off, but no more. Whoever has no room even so lies outside, with a name at the rim. (A foe under Swing and Fire, a torpedo behind the hand: they were neither seen nor pointed at, 21 times in three first games. 24 December 2026) */
  const FARTHER = phone ? { here: 1.8, comes: 1.4 } : { here: 1.6, comes: 1.22 } /* here: who lies there now. A Launcher lay wholly under the hand while a space was a hundred pixels wide (a newcomer, 25 December 2026) */; function wider(view, must) {
    const list = [...must], first = view.far, room = S * frustum().k / least() * (phone ? 1 : 1.14); for (const w of wants.filter((w) => !w.must).sort((a, b) => (phone ? b.foe - a.foe : 0) /* whoever lies there now before whoever comes, and both before where somebody will lie: of five boards two had a ship of his under the bar or the cards (28 December 2026) */ || a.x * a.x + a.z * a.z - b.x * b.x - b.z * b.z)) { const more = [...list, w], to = holds(view, more) ? view : least1(view, more, Math.min(first * FARTHER[w.here ? 'here' : 'comes'], room)); if (to) { list.push(w); view = to } } return { view, list }
  }
  /** The picture stays as it is, or moves over by the least that brings in whoever must be seen. False: that cannot be had. (24 December 2026: it was picked anew whenever the row of her cards got longer or shorter, and so she lay elsewhere on the glass, larger or smaller, in more than half of all turns.) */
  function keeps(s, must) {
    let now = { ...(goes?.to ?? eye) }; const mx = (box[0] + box[2]) / 2, my = (box[1] + box[3]) / 2, { k, n } = frustum(); if (now.mx !== undefined && (now.mx !== mx || now.my !== my)) now = { ...now, u: now.u + (mx - now.mx) * now.far / k, v: now.v + (my - now.my) * now.far / k / n }; now.mx = mx; now.my = my // the free part of the page is another: the same picture, told from its middle
    const near = holds(now, must) ? now : least1(now, must); if (!near) return false; const to = holds(near, wants) ? near : wider(near, must).view, was = goes?.to ?? eye; if (Math.abs(to.far / was.far - 1) > 0.001 || Math.hypot(to.u - was.u, to.v - was.v, to.mx - was.mx, to.my - was.my) > 0.5) goesTo(to, s); return true
  }
  /** On an open board, what the picture has to hold: the whole of her with her pipes, as she lies at `her`, and cells round her. places: [{ at, h, pad, clear, must, here }], h: so many cells over the board, pad: the room round it for what is written there, in pixels: left, over, right, under; must: who strikes her or can, and where the great ships will lie.
   *  How far off the eye is, is settled when a fight begins. calm: a turn is over, and it changes only for a reason: somebody who must be seen would lie outside, and then by as little as brings them in; or it has been much too far for two turns, or a little too far with spaces smaller than `least`. */
  let wide1 = 0
  function hold(her, places, s = 0, calm = false) {
    if (!B?.open) return
    const [x, z] = flat(her.at), to = face(her.face), c = Math.cos(heads(to)), n = Math.sin(heads(to)), i = Math.cos(to - heads(to)), j = Math.sin(to - heads(to))
    wants = [...HULL.map(([a, b, h]) => ({ x: (a * i - b * j) * S, z: (a * j + b * i) * S, y: h * S, pad: [6, 4, 6, 4], must: true, own: true })), ...places.map(({ at, h = 0, pad, clear, must, own, here, him, foe = 0 }) => { const [a, b] = flat(at); return { x: (a - x) * c + (b - z) * n, z: (b - z) * c - (a - x) * n, y: h * S, pad, clear, must, own, here, him, foe } })]
    if (guest) return; const now = goes?.to ?? eye, must = musts(), all = nearest(wants), fits = holds({ ...all }, wants), small = S * frustum().k / now.far < least() / tight * 0.98 /* he began far off, and a space is smaller than it should be */; wide1 = calm && now.far > all.far * (small ? 1.2 : 1.7) ? wide1 + 1 : 0; aims1 = fits ? wants : wider(nearest(must), must).list
    if (calm && wide1 < 2 && keeps(s, must)) return
    wide1 = 0; airy = calm ? 1.15 : 1; nears(s)
  }
  /** The four ends of a great ship as it is drawn, in cells, for a body as `see` has it: he reaches over his cells, and whoever holds the end of an act farther than the others. */
  const corners = ({ at, face: f, great, half }) => { const [aft, fore, wide] = ship.reach(ship.shipOf(great, half)).map((v) => v / S), [a, b] = g.dirs[f]; return [[fore, wide], [fore, -wide], [aft + 1.3, wide], [aft + 1.3, -wide]].map(([t, o]) => [at[0] + a * t - b * o, at[1] + b * t + a * o]) }
  /** How high he stands there, in cells. */
  const tall = ({ great, half }) => ship.tall(ship.shipOf(great, half)) / S
  /** How this board shows her, for the map (chart.js): where she is on the page, how far off, how steeply it is looked at, and which way she lies there. him: he has broken up, where his wreck is from her, and how it broke. */
  const seen = () => { const p = on.get('me'), q = on.get('him'), e = q?.wreck && q.end, dx = e && q.at0.x - p.at0.x, dz = e && q.at0.z - p.at0.z, c = Math.cos(eye.a), n = Math.sin(eye.a); return { him: e ? { x: dx * c + dz * n, z: dz * c - dx * n, turn: wrap(q.at0.turn - eye.a), end: { x: e.at.x, z: e.at.z, way: e.way } } : null, x: px([p.at0.x, p.at0.z])[0], y: px([p.at0.x, p.at0.z])[1], far: eye.far, pitch, turn: wrap(p.at0.turn - eye.a) } }
  /** How a fight will lie: which way she does in the picture, and where he is from her. me, him: { at, face } as rules.see has them. */
  function lies(me, him) { const a = face(me.face), h = heads(a), [x, z] = flat(me.at), at = (b) => { const [u, w] = flat(b.at), c = Math.cos(h), n = Math.sin(h); return { x: (u - x) * c + (w - z) * n, z: (w - z) * c - (u - x) * n, turn: wrap(face(b.face) - h) } }; return { turn: wrap(a - h), him: him?.at ? at(him) : null } }
  /** A fight has begun that the map has led into: the eye stands where the map has left it, as `seen` says it, and in s seconds it is where this fight wants it. */
  function arrive({ x, y, far, pitch: steep }, s) { if (!B?.open || calm || guest) return; const { k } = frustum(), n = Math.sin(steep), c = Math.cos(steep), Y = y - (box[1] + box[3]) / 2, v = -Y * far / (n * k + Y * c), u = -(x - (box[0] + box[2]) / 2) * (far + v * c) / k; goes = { from: { far, u, v, dip: steep - pitch }, to: { far: eye.far, u: eye.u, v: eye.v }, t0: clock, t1: clock + s }; Object.assign(eye, { far, u, v }); dip = steep - pitch; lens(); stand() }
  /** The picture as it is now, on a canvas of its own. */
  const shot = () => { if (guest?.shot) guest.shot(); else if (guest) guest.frame(0, clock); else space.render(cam); const q = document.createElement('canvas'); q.width = R.domElement.width; q.height = R.domElement.height; q.getContext('2d').drawImage(R.domElement, 0, 0); return q }
  let airy = 1, aims1 = null // how much farther than the nearest the camera stands; and what it holds: all, or, where that is too much, only who must be seen
  function nears(s) {
    const must = wants.filter((w) => w.must), own = wants.filter((w) => w.own), all = nearest(aims1 ?? wants, own), to = !aims1 || holds(all, must) ? all : wider(nearest(must, own), must).view /* whoever must be seen comes before the others */, room = S * frustum().k / least(); to.far = Math.max(to.far, Math.min(to.far * airy, room)); const now = goes?.to ?? eye; if (s && Math.abs(to.far / now.far - 1) < 0.004 && Math.hypot(to.u - now.u, to.v - now.v, to.mx - now.mx, to.my - now.my) < 1) return
    goesTo(to, s)
  }
  function goesTo({ far, u, v, mx, my }, s) { const to = { far, u, v, mx, my }; if (!s) { goes = null; dip = 0; Object.assign(eye, to); lens(); return sky() } goes = { from: { ...eye, dip }, to, t0: clock, t1: clock + s } }
  function fit() {
    if (!B || guest) return // a guest has the eye and the sun
    if (B.open && wants) { cam.aspect = W / H; return nears(0) }
    const X = B.wide / 2 + S * 0.15, Z = B.deep / 2 + S * 0.15, ends = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]
    const look = (d, dx, dy) => { cam.aspect = W / H; cam.near = d * 0.12; cam.far = d * 6 + 3000; cam.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, dx, dy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); const p = ends.map((e) => px(e)); return [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))] }
    let lo = 200, hi = 9000
    for (let i = 0; i < 30; i++) { const d = (lo + hi) / 2, [a, b, c, e] = look(d, 0, 0); if (c - a > box[2] - box[0] || e - b > box[3] - box[1]) lo = d; else hi = d }
    const [a, b, c, e] = look(hi, 0, 0); base = [(a + c) / 2 - (box[0] + box[2]) / 2, (b + e) / 2 - (box[1] + box[3]) / 2]; look(hi, base[0] - aside[0], base[1] - aside[1])
    if (B.open || B.turns) { eye.far = hi; stand(); return sky() }
    space.aim(cam, 0, 0, Math.max(B.wide, B.deep) * 0.62, { far: 0.3, w: W, h: H, px: 1 })
  }
  /** The whole picture moves over by so many pixels, so that nobody lies under a button: x to the right, y down. Only where the camera keeps its distance. */
  let base = [0, 0], aside = [0, 0], leans = null
  function lean(to, s = 0.5) { if (!B?.open || wants || Math.hypot(to[0] - (leans?.to ?? aside)[0], to[1] - (leans?.to ?? aside)[1]) < 2) return; leans = { from: aside, to, t0: clock, t1: clock + s } }
  function leaning() {
    if (!leans) return false
    const k = slowly((clock - leans.t0) / (leans.t1 - leans.t0)); aside = [0, 1].map((i) => leans.from[i] + (leans.to[i] - leans.from[i]) * k)
    cam.setViewOffset(W, H, base[0] - aside[0], base[1] - aside[1], W, H); cam.updateProjectionMatrix(); if (clock >= leans.t1) { leans = null; sky() } return true
  }
  /** The page leaves the picture other room, and in s seconds it is there. (The orders of a phone lie over its top: table.js, fit.) */
  function frees(free, s) { box = free; if (B?.open && wants && !guest) { if (!s || !keeps(s, musts())) nears(s) } else fit() }
  function resize(w, h, free) { W = w; H = h; box = free; R.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5)); R.setSize(w, h, false); fit() }

  // ------------------------------------------------ who stands where
  const TORPEDO = { slow: 'slowTorpedo', spread: 'smallTorpedo' } // the rules call all of them a torpedo
  const kindOf = (b) => (b.id === 'me' ? 'her' : b.gun ? looseOf(b.gun) : b.kind === 'torpedo' && TORPEDO[b.card?.replace(/2$/, '')] ? TORPEDO[b.card.replace(/2$/, '')] : b.id === 'him' || b.great ? ship.shipOf(b.great, b.half) : boats.OF[b.kind] ?? kinds[b.kind]?.piece ?? (METRES[b.kind] ? b.kind : 'corvette'))
  const cut = (p) => { p.act = null; p.held = null; p.queue = Promise.resolve(); p.rate = 1 }
  const rest = (b) => { const [x, z] = flat(b.at); return { x, z, turn: face(b.face), hurt: b.hullMax ? (ship.has(kindOf(b)) ? 1 : 0.8) * (1 - b.hull / b.hullMax) : 0, run: 0, sunk: false } }
  function put(b) {
    const kind = kindOf(b), side = b.mine || b.id === 'me' ? 'you' : 'them'; let p = on.get(b.id); const news = b.id === 'me' && ship.sails(p, b.great); if (p && news && b.arms) ship.arms(p, b.arms.has, true); if (p?.kind === kind && p.side === side /* his torpedo flew in her colors: one of hers had had its number in the fight before */) { if (b.hull > 0) p.wreck = false; return p }
    if (p) drop(p) // another fight, and another ship by the same number
    p = make(kind, { side, square: S * (b.big ?? 1), seed: Number(b.id.replace(/\D/g, '')) })
    p.is = b.kind; if (b.id === 'me') { p.add(onDeck); if (b.arms) ship.arms(p, b.arms.has, true) }
    p.rides = b.rides; if (p.boat) pose(p, { y: depth(p) })
    cut(p); space.scene.add(p); on.set(b.id, p); return p
  }
  /** How the bays of a great ship stand, told to it. */
  const arm = (b, quiet = false) => { const p = on.get(b.id ?? 'me'); if (p && b.bays) ship.bays(p, b.bays, { quiet }); if (p && ship.has(p.kind)) { ship.plates(p, b.armor?.bow); if (b.tube !== undefined) ship.tubed(p, b.tube, { quiet }) } if (b.orders) ship.swings(p, b.orders.find((o) => o.by)?.in ?? 0) }
  /** Everybody where they belong, at once: at the beginning, after an undo, and when a turn is over or cut short. parts: [{ on: [ahead, across], piece }] bolted to her. */
  function settle(bodies, glide = 0, quiet = glide > 0) {
    if (guest) return // it has her and the eye until it leaves, and whoever begins a board after it settles that one. (The map, 23 December: she lay beside her course and the stops stood elsewhere, after a match whose captain was still thinking)
    for (const w of [...waits]) { waits.delete(w); w.go() }
    loose.clear(); led = tow = coming = null; hauler.cut(); ridges.free(); tried.clear()
    // On an open board what counts is where they stand from her: with a glide they slide from the one place to the other round her, and she does not stir.
    const her = on.get('me'), round = (h, p) => { const c = Math.cos(h.turn), n = Math.sin(h.turn), x = p.x - h.x, z = p.z - h.z; return { x: x * c + z * n, z: z * c - x * n, turn: p.turn - h.turn } }, was = glide && her && B.open ? new Map([...on].map(([id, p]) => [id, round(her.at0, p.at0)])) : null
    const stay = new Set(bodies.map((b) => b.id))
    for (const [id, p] of on) if (!stay.has(id)) { drop(p); on.delete(id) }
    for (const b of bodies) { const p = put(b); if (p.wreck) continue /* it lies as it broke: put where it belongs, it was whole again beside the last page (lost in a merge, 2026-12-23) */; cut(p); pose(p, rest(b)); p.whole = b.hullMax; p.open = opens(b); if (p.boat) boats.counts(p, b); if (ship.has(p.kind)) arm(b, quiet); if (b.id === 'him' || b.great) ship.walled(p, !!b.most, false, !!(b.most || b.later)) }
    for (const b of bodies) if (b.rides) { const p = on.get(b.id), h = on.get('me').at0, q = round(h, p.at0); p.rides = q; aboard(p) }
    const me = on.get('me'); if (me && (eye.new || glide)) me.late = null // somebody wanted to see the end: she lies there
    if (eye.new) { stood = false; slides = null; comes = null; blows.done(); ridges.done(); hurt.clear(); for (const p of on.values()) if (ship.has(p.kind)) ship.stands(p, true) }
    if (eye.new && on.has('me')) { const h = on.get('me').at0; eye.new = false; eye.x = h.x; eye.z = h.z; eye.a = wrap(heads(h.turn)); sky() } // what begins stands there at once; the picture comes round only when she does
    if (!was) return
    const h = on.get('me').at0, back = (q) => { const c = Math.cos(h.turn), n = Math.sin(h.turn); return { x: h.x + q.x * c - q.z * n, z: h.z + q.x * n + q.z * c, turn: h.turn + q.turn } }
    for (const b of bodies) if (b.id !== 'me' && !b.rides && was.has(b.id)) { const p = on.get(b.id), to = rest(b), from = back(was.get(b.id)); pose(p, from); loose.add({ p, a: [from.x, from.z], b: [to.x, to.z], t0: clock, t1: clock + glide, ease: quickly, turn: [from.turn, wrap(to.turn - from.turn)] }) }
    eye.x = h.x; eye.z = h.z; eye.a = wrap(heads(h.turn)); sky()
  }
  /** What is on its way to her, and in how many turns: [{ id, by, kind, in, cells, at }], as a toy's `see` gives it in `falls` (README.md). */
  /** ice pressed up, on these cells; left: those of them where it still stands when the turn is over */
  const heaps = (cells, left, way, wrecks = []) => { ridges.flights(wrecks.map((w) => ({ ...w, at: flat(w.at) }))); ridges.stand(cells.map(flat), left?.map(flat), way) } // way: which way it moves at the end of the turn; wrecks: which of them are flights that ran dry, { at, kind, mine }
  /** the dark mass of act 3, on its middle; null: there is none */
  const mass = (at) => massAt(space, at && flat(at), S)
  /** What stays open of it (No Time to Weld, ../her/seam.js): the sides of a great ship, or that a small one still has its hole. */
  const opens = (b) => (b.id === 'me' || b.id === 'him' ? (Object.keys(b.open ?? {}).length ? b.open : null) : b.open ?? null)
  const falls = (list = []) => blows.coming(list.map((q) => { const p = on.get(q.by); return { ...q, at: flat(q.at), pts: q.cells.map(flat), from: p ? [p.at0.x, p.at0.z] : null } }))
  /** What leans on her goes where she goes. */
  const aboard = (p) => boats.beside(p, on.get('me'), p.rides)
  /** What is bolted to her, each at the bay it has: [{ id, bay }], ../her/fit.js */
  const parts = (list) => { const her = on.get('me'); if (her) ship.fit(her, list) }
  /** The arms he still has, [port, starboard], or the ship one has set out in: who 'me' */
  const arms = (list, still, who = 'him') => { const p = on.get(who); if (p) ship.arms(p, list, still) }
  /** The ship one sets out in, where no fight says it: whose hull it is, or null for hers, and its arms. */
  const flagship = (great = null, has = null) => { const p = on.get('me'), is = ship.sails(p, great); if (p && has) ship.arms(p, has, true); return is }
  /** His bulkheads shut as one looks (../her/lives.js) */
  const shuts = () => { const him = on.get('him'); if (him) ship.walled(him, true, true) }

  // ------------------------------------------------ a turn, act by act
  const wait = (s) => new Promise((go) => { if (s <= 0) return go(); waits.add({ t: clock + s, go }) })
  /** plays one motion so that it takes `s` seconds (null: as it was made). Nothing waits for it. */
  const go = (p, motion, o, s = null) => { if (p.boat) boats.leave(p); else if (ship.has(p.kind) && p.act) Object.assign(p.at0, p.act.end); cut(p); void play(p, motion, o); void Promise.resolve().then(() => Promise.resolve()).then(() => { if (p.act) p.rate = s < 0 ? 1 : s ? p.act.len / s : 1.25; else if (motion === 'move' || motion === 'turn') slide(p, o, s ?? 0.5) }); return p }
  /** A ship that has no such motion of its own is carried there. */
  const slide = (p, { to = [p.at0.x, p.at0.z], turn = p.at0.turn }, s) => loose.add({ p, a: [p.at0.x, p.at0.z], b: to, t0: clock, t1: clock + s, ease: slowly, turn: [p.at0.turn, wrap(turn - p.at0.turn)] })
  const carry = (id, to, t0, t1, ease = slowly, arc = null) => { const p = on.get(id); if (p) loose.add({ p, a: [p.at0.x, p.at0.z], b: flat(to), t0: clock + t0, t1: clock + t1, ease, arc }) }

  /** Sides told to fire together are one long roll of guns, and each is told when its own begins. */
  const volley = (list) => list.map((a) => (a.do === 'side' ? { ...a, lines: a.lines.map((l) => ({ ...l, side: a.side })) } : a)).reduce((out, a) => {
    const b = out.at(-1); if (a.do !== 'side' || b?.do !== 'side' || b.id !== a.id) { out.push(a.do === 'side' ? { ...a, sides: [{ side: a.side, f: 0, n: a.lines.length }] } : a); return out }
    const n = b.lines.length, all = n + a.lines.length, k = n / all, into = (list, from, by) => list.map((d) => ({ ...d, f: from + d.f * by }))
    out[out.length - 1] = { ...b, lines: [...b.lines, ...a.lines], does: [...into(b.does, 0, k), ...into(a.does, k, 1 - k)], sides: [...b.sides.map((s) => ({ ...s, f: s.f * k })), { side: a.side, f: k }] }
    return out
  }, [])
  /** The seconds of a side: before the first gun, from then until the last shot has landed, and the quiet after it. len: how long the motion is stretched to, below 0 for as it was made. A ship may bring its own. */
  const pace = (a, both) => { const q = ship.pace(a.lines.map((l) => `${l.side ?? a.side}${l.bay}`), both); for (const d of a.does) d.f = q.lands[Math.max(0, Math.round(d.f * a.lines.length) - 1)] / q.span; return B.open ? { ...q, rest: both ? 0.45 : 0.15 } : q } // on an open board whoever goes next sets off while the smoke still hangs (polish 3: after the guns nothing moved for 1.3 s)
  /** So many spaces before the middle of a ship, as it lies now. */
  const ahead = ({ at0: { x, z, turn } }, n) => [x + Math.cos(turn) * S * n, z + Math.sin(turn) * S * n]
  /** Does somebody else go next, small or great? Then they set off nearly together. */
  const small = (a, list) => { const n = list[list.indexOf(a) + 1]; return B.open && ['move', 'turn'].includes(n?.do) && n.id !== a.id }
  /** Her small ships that go because she goes: they set off with her and are there with her. */
  const beside = (list, i, whose = 'you') => { const out = []; for (let k = i + 1; k < list.length && ['move', 'turn', 'push'].includes(list[k].do); k++) { const q = on.get(list[k].id); if (list[k].do === 'move' && q?.side === whose && !ship.has(q.kind)) out.push(list[k]) } return out }
  /** The other great ship goes at the same time: its next going, if nothing else happens in between. */
  const both = (list, i) => { for (let k = i + 1; k < list.length && ['move', 'turn', 'push'].includes(list[k].do); k++) { const q = on.get(list[k].id); if (q && ship.has(q.kind) && list[k].id !== list[i].id && list[k].do !== 'push') return k } return -1 }
  /** How far through a swing her bow or her stern comes to where q stands: the nearer of the two, and a little before its middle. */
  const reached = (p, turn, q) => { const by = turn - p.at0.turn, dx = q.at0.x - p.at0.x, dz = q.at0.z - p.at0.z, to = Math.atan2(dz, dx) - p.at0.turn, early = Math.atan2(S * 1.6, Math.hypot(dx, dz)), u = Math.min(...[to, to + Math.PI].map((t) => { let k = Math.sign(by) * wrap(t); if (k < 0) k += TAU; return k })) - early; let lo = 0, hi = 1; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (slowly(m) * Math.abs(by) < u) lo = m; else hi = m } return Math.max(0.12, Math.min(0.9, lo)) }
  /** Where a shot at a great ship goes in: where the hole will be, and not the space it was told to strike */
  const goesIn = (d) => { const q = on.get(d.to); return q && ship.has(q.kind) ? ship.hole(q, d.met ?? flat(d.cell), d.bay ?? -1).pos : flat(d.cell) }
  /** Whom the shells of a line end on, when it is a small one: where that lies */
  const onto = (a, l) => { const end = l.cells.at(-1); if (!end) return null; const [x, z] = flat(end), q = a.does.filter((d) => d.t === 'hit').map((d) => on.get(d.to)).find((q) => q?.boat && Math.max(Math.abs(q.at0.x - x), Math.abs(q.at0.z - z)) < S * (q.square > S ? 0.8 : 0.3)); return q ? [q.at0.x, q.at0.z] : null }
  /** What a side does to the ice: each of her sides that fires is one row. A gun or two are nothing to it. */
  /** A great ship breaks up, and its wreck stays where it lay (../her/wreck.js). It is part of the turn that did it; whoever cut that turn short sees it when it is asked for afterwards. done: it lies there already. (The lead, 2026-12-23.) */
  async function dies(id, done = false, half = false) {
    const p = on.get(id); if (!p || !ship.has(p.kind) || p.wreck) return; p.wreck = true; cut(p); if (done) return void pose(p, { sunk: true })
    jolt(0.6); hurt.take(p, ship.dies(p, half, [...on.values()].find((q) => q !== p && ship.has(q.kind) && !q.wreck)), { n: 4 }); await wait(ship.dying(p))
  }
  /** a great ship goes: whoever is held would go with it, and pulls (../pieces/claw.js) */
  const goes1 = (a) => ['move', 'turn'].includes(a.do) && ship.has(on.get(a.id)?.kind)
  /** Plays the acts. say(kind, data) is called as things land: 'hit', 'gone', 'order'. Ends early when `live()` turns false. won: with the last who falls in them the match is won. */
  let orders = false // what he orders goes out in 0.7 s, all of it together, so that one sees them go on
  async function run(list, say, live, won = false, end = false, own = false) {
    if (own) { // what he orders between two turns: each of his goes its own way, and nobody waits for the one before (the lead, 2026-12-23: "The turn is no longer than it was")
      orders = true; const all = new Map(); for (const a of list) { const id = a.piece?.id ?? a.id ?? ''; all.set(id, [...(all.get(id) ?? []), a]) }
      return void await Promise.all([...all.values()].map((way) => (live() ? run(way, say, live) : null))).finally(() => { orders = false })
    }
    const sails = list.filter((a) => goes1(a)).map((a) => a.id); if (end && !sails.length) boats.strains()
    const last = won && list.flatMap((a) => a.does ?? []).filter((d) => d.t === 'gone' && !d.mine && d.why !== 'left' && on.get(d.id)?.side === 'them').at(-1)
    const great = (id) => ship.has(on.get(id)?.kind); if (B.open) list = rows(volley(list), great)
    list.forEach((a, i) => { if (a.do !== 'side' || a.pace) return; const q = list[i + 1], two = q?.do === 'side' && q.id !== a.id && [a, q].every((r) => ship.has(on.get(r.id)?.kind)); for (const r of two ? [a, q] : [a]) r.pace = pace(r, two) })
    await through(list); await wait(B.open ? 0.12 : 0.3)
    /** One act after the other, as far as they are that. */
    async function through(list) {
    let there = 0; const late = [] // when the last of those that sail now is where it goes; and who is still on the way while the great ships go already
    const gone = new Set() // the acts that were played with another
    /** The seconds from the beginning of a blow until whatever comes next begins. Small ones land close behind one another, a volley; the one that costs the most hull and whatever breaks something have their own moment. Never two in the same tenth of a second. (The lead, 2026-12-23, letter 39) */
    const lead = (a) => (a.do === 'strike' ? 0.4 : a.how === 'clear' && on.get(a.id)?.it?.swarm ? boats.PASS : 0.32), costs = (a) => a.does.reduce((n, d) => n + (d.t === 'hit' && great(d.to) ? d.dmg ?? 0 : 0), 0), most = list.filter((q) => isBlow(q, great)).reduce((a, q) => (costs(q) >= Math.max(1, costs(a)) ? q : a), { does: [] }), own = (a) => a === most || a.does.some((d) => d.t === 'gone' && d.id !== a.id)
    const next = (i) => { const a = list[i], b = list.slice(i + 1).find((q) => !gone.has(q)); return b && isBlow(b, great) ? Math.max(0.05, lead(a) + (own(a) || own(b) ? 0.3 : 0.15) - lead(b)) : lead(a) + (own(a) ? 0.2 : 0.1) }
    const one = async (i, a) => {
      const p = on.get(a.id), big = !!p && ship.has(p.kind); if (end && a === list.find(goes1)) boats.strains(sails)
      say('act', a)
      const does = (span) => { for (const d of a.does ?? []) void wait(d.f * span).then(() => { const q = on.get(d.to ?? d.id); if (live() && d.plate !== undefined && q) { const at = ship.strip(q, d.met ?? flat(d.cell)); if (at) { jolt(0.35); voice.strip(d.plate, q.kind !== 'her'); hurt.take(q, { ...at, out: [], armor: true, between: ship.between(q, at, on.get(d.by)?.kind ?? d.by) }, { n: 0 }) } if (d.dmg) return wait(0.34) } }).then(() => { /* first the plate, and then the hull behind it */ if (!live()) return; const q = on.get(d.to ?? d.id), great = d.t === 'hit' && q && ship.has(q.kind); if (great && a.aside) d.met = flank.touches(q, p, d.f); if (great) { d.hole = ship.hole(q, d.met ?? flat(d.cell), d.bay ?? -1); d.last = d.dmg > 0 && !d.holds && q.at0.hurt < 1 - 1e-6 && q.at0.hurt + d.dmg / (q.whole || 1) > 1 - 1e-6 } say(d.t, d); if (!q || d.t === 'gone' && ship.has(q.kind)) return; if (d.t === 'hit' && ship.has(q.kind)) { const n = d.dmg / (q.whole || 1) * 12, armor = !d.dmg && !d.stopped && d.armor > 0; if (!d.who) jolt(d.last ? 1.3 : Math.min(1.2, (d.bay ?? -1) >= 0 && !armor ? 0.2 + 0.15 * n : 0.18 * n)); const at = ship.struck(q, d.met ?? flat(d.cell), { harm: d.dmg > 0, part: d.dmg / (q.whole || 1), over: !!d.who, held: !!d.card && !n, bay: d.bay ?? -1, armor, lost: !!d.lost, open: !!d.open, holds: !!d.holds, by: on.get(d.by)?.kind ?? d.by ?? '' }); if (at && !d.who) hurt.take(q, at, { n, held: !!d.card, lost: d.lost }) }
        const line = a.do === 'side' && d.cell && a.lines.find((l) => String(l.cells.at(-1)) === String(d.cell)), from = d.from ?? (line ? flat(line.from) : p && p !== q ? [p.at0.x, p.at0.z] : [q.at0.x + S, q.at0.z]); if (d.t === 'hit' && q.boat && (d.dmg > 0 || d.n > 0) && !d.stopped && !d.lost) boats.struck(q, from, d.dmg || d.n)
        if (d.t === 'gone') { blows.cut(d.id); if (q.boat && q.side === 'them' && !['left', 'spent', 'fuel'].includes(d.why)) jolt(0.04); if (q.boat && d.why === 'taken' && !d.burst && !q.claw && q.side === 'them') { cut(q); on.delete(d.id); void boats.prize(q, from); return } /* it is hers now, and leaves the board by itself */ if (q.under) q.force = true; else go(q, ...(d.why === 'spent' ? ['spent', {}] : [q.boat ? 'taken' : 'sink', { from, much: big && a.lines ? Math.min(1, (a.lines.length - 1) / 4) : 0, last: d === last }]), q.boat ? -1 : null); void wait(2.6).then(() => { if (on.get(d.id) === q && live()) { drop(q); on.delete(d.id) } }) }
        else if (!q.act && !q.rides && !ship.has(q.kind) && q.kind !== 'hulk' && a.do !== 'move') go(q, 'hit', { from }) }) }
      // whom she will run over sees her coming: that begins when she sets off, and not when she is there
      if (big && ['move', 'turn'].includes(a.do)) for (const d of a.does) { const q = d.t === 'gone' && d.why === 'crushed' && on.get(d.id); if (q?.boat) { q.under = true; go(q, 'under', {}, -1) } }
      const along = (s, from = 0.1) => { for (const w of a.with ?? []) if (on.has(w.id)) { if (a.aside && great(w.id)) carry(w.id, w.to, 0, s, (u) => flank.taken(w.f, slowly(u))); else carry(w.id, w.to, s * from, s) } }
      const other = big && ['move', 'turn'].includes(a.do) ? both(list, i) : -1; let goes = null, pair = a.pair; if (other > 0 && !gone.has(list[other])) { pair = list[other]; pair.pair = a; gone.add(pair); goes = one(other, pair) } // both great ships go together, space by space
      if (big && a.do === 'side') { const q = list[i + 1]; if (q?.do === 'side' && q.id !== a.id && ship.has(on.get(q.id)?.kind) && !gone.has(q)) { gone.add(q); goes = one(i + 1, q) } } // the guns of both great ships go off at once
      const bends = (b, q = on.get(b?.id)) => b?.do === 'turn' && q?.boat && /torpedo(?!boat)/i.test(q.kind)
      /** What fires as soon as this is over winds up in the last of it: early, for as long as that. Both great ships do when both fire. */
      const readies = (over, early) => { const k = list.findIndex((q, k) => k > i && !gone.has(q)), b = list[k]; if (b?.do !== 'side' || !b.pace || b.winds) return; b.winds = true; const all = b.pace.both ? [b, list[k + 1]] : [b], by = Math.min(over, early ?? b.pace.first - 0.12); void wait(over - by).then(() => { if (live()) for (const r of all) { ship.readies(on.get(r.id), r.lines.map((l) => { const [x, z] = flat(l.from), [u, v] = flat(l.cells.at(-1) ?? l.from); return { bay: l.bay, by: [u - x, v - z] } }), r.pace.first); r.ready = clock } }) }
      const spent = p?.boat && (a.do === 'move' ? a.does.find((d) => d.why === 'spent' && d.id === a.id) : a.do === 'gone' && a.why === 'spent' ? a : null), way = p && [Math.cos(p.at0.turn), Math.sin(p.at0.turn)], ice = spent && ridges.next(a.to ? flat(a.to) : [p.at0.x, p.at0.z], way)
      if (ice) { // its way ends in rubble: it goes into it without a stop, and the block breaks the way it went
        const done = new Promise((is) => { go(p, 'bores', { to: [ice[0] - way[0] * 20, ice[1] - way[1] * 20], done: is }, -1); void wait(1.2).then(is) }).then(() => { if (!live()) return; say('gone', spent); ridges.bored(ice, way); if (on.get(a.id) === p) { drop(p); on.delete(a.id) } }); if (small(a, list) || list[i + 1]?.do === 'gone') await wait(0.1); else { await done; await wait(0.12) }
      } else if (a.do === 'move' && p?.boat && !a.does.length && list.slice(i + 1).some((b) => b.id === a.id && bends(b))) { go(p, 'comes', { to: flat(a.to) }, -1); await wait(small(a, list) ? 0.07 : 0.3) } // the mass turns it at the end of the turn: until then it is not quite there
      else if (bends(a)) { go(p, 'bend', { turn: face(a.face) }, -1); await wait(bends(list[i + 1]) ? 0.12 : 0.6) }
      else if (a.do === 'move' && p) {
        const w = p.side === 'you' && WEIGHT[p.is], n = a.pushed ? a.pushed.by.n : a.n, s = big ? (B.open ? 0.8 + 0.45 * n : 1.1 + 0.6 * n) : w ? (w[0] + w[1] * a.n) * (a.sent ? 1 : 0.5) : orders ? 0.7 : 0.24 + 0.08 * a.n, [x, z] = flat(a.to), dir = Math.atan2(z - p.at0.z, x - p.at0.x), on1 = Math.abs(wrap(dir - p.at0.turn)) < 0.1
        if (big) { for (const q of beside(list, i, p.side)) { gone.add(q); carry(q.id, q.to, s * 0.08, s) } }
        if (a.aside) { sound('deep', p); go(p, 'aside', { to: [x, z], way: a.aside }, s) } else if (a.pushed) { const { by, i, d: [u, v] } = a.pushed; go(p, 'move', { to: [x - u * S, z - v * S], push: { d: [u * S, v * S], from: i / by.n } }, s) } else if (on1 || (B.open && !big)) go(p, 'move', { to: [x, z] }, s); else { if (big) sound('deep', p); carry(a.id, a.to, 0, s) }
        along(s); does(s); there = Math.max(there, clock + s * (a.sent ? 1 : 0.75)); if (B.open) big ? pair?.do !== 'turn' /* she still comes round, and he has long been there: they draw in when that is over too */ && readies((0.8 + 0.45 * Math.max(a.n, pair?.n ?? 0)) * 0.94) : !small(a, list) && readies(there - clock, 0.25); await wait(big ? (B.open && ['new', 'fuel', 'drift', 'plates'].includes(list.slice(i + 1).find((q) => !gone.has(q))?.do) ? s - 0.55 /* the bays open while it comes to rest */ : s * 0.94) : small(a, list) ? (a.does.length ? 0.1 : 0.05) : there - clock)
      } else if (a.do === 'turn' && p) {
        const s = big ? (B.open ? 2.8 : 3) + (Math.abs(a.by) > 1 ? 1.5 : 0) : 0.3, turn = p.at0.turn + wrap(face(a.face) - p.at0.turn)
        if (big) for (const d of a.does) { const q = d.why === 'crushed' && on.get(d.id); if (q) d.f = reached(p, turn, q) + LAG / s }
        const k = p.ball ? list.findIndex((b, k) => k > i && b.do === 'sweep' && b.id === a.id) : -1, now = k > 0 && list.slice(i + 1, k).every((b) => ['move', 'turn', 'push'].includes(b.do)); if (big) ball.starts(p, turn - p.at0.turn, now, clock); if (now) { gone.add(list[k]); goes = Promise.all([goes, one(k, list[k])]) } // whoever it hits is hit while she still comes to rest
        go(p, 'turn', { turn }, s); if (big) for (const q of beside(list, i, p.side)) { gone.add(q); carry(q.id, q.to, s * 0.2, s * 0.8) }
        if (a.id === 'me' && B.fixed) p.swings = clock + s
        if (a.id === 'me') { const by = turn - p.at0.turn; if (!calm && !B.fixed && (B.open || B.turns)) comes = { from: eye.a, by: wrap(turn - eye.a), t0: clock + LATE, t1: clock + s + AFTER } }
        if (String(a.from) !== String(a.to)) { const f = p.at0.turn, k = (a.pivot ?? 0) * S, c = [p.at0.x + Math.cos(f) * k, p.at0.z + Math.sin(f) * k]; carry(a.id, a.to, big ? LAG : 0, s + (big ? LAG : 0), slowly, (u) => { const t = f + (turn - f) * u; return [c[0] - Math.cos(t) * k, c[1] - Math.sin(t) * k] }) }
        along(s, 0.3); does(s); if (B.open && !big && !small(a, list)) readies(s * 0.5, 0.25); await wait(s * (big ? 0.82 : small(a, list) ? 0.1 : 0.5))
      } else if (a.do === 'side' && p) {
        const { first, span, rest, len, lands, both: two } = a.pace, side = wrap(face(a.face) - p.at0.turn) > 0 ? 'right' : 'left', lines = a.lines.map((l) => [flat(l.from), flat(l.cells.at(-1) ?? l.from), l.side ?? a.side, a.does.some((d) => d.cell && String(d.cell) === String(l.cells.at(-1))), l.bay, onto(a, l)])
        if (a.some) { // only some of her guns fire: one row after the other, each as far as its own shot flies
          const f = p.at0.turn, rows = lines.map(([[x, z]], i) => ({ x: ((x - p.at0.x) * Math.cos(f) + (z - p.at0.z) * Math.sin(f)) / S, cells: a.lines[i].cells.length }))
          go(p, 'fire', { side, rows, lines, power: a.some, first, lands, both: two }, len)
        } else go(p, 'fire', { side, cells: Math.max(1, ...a.lines.map((l) => l.cells.length)), lines, first, lands, both: two }, len)
        await wait(a.ready == null ? first : Math.max(0.02, first - (clock - a.ready))); if (!live()) return
        ridges.shot(a.lines.flatMap((l) => l.cells.map(flat)), [p.at0.x, p.at0.z])
        for (const q of a.sides ?? []) void wait(q.f * span).then(() => live() && say('side', q))
        does(span); await wait(span + rest)
      } else if (a.do === 'shot' && a.falls && blows.has(a.falls)) { // told turns ago, and now it is there
        const hits = a.does.filter((d) => d.to === 'me' && d.cell), { lead, rest, met } = blows.strike(a.falls); for (const d of a.does) d.f = d.cell ? blows.over(a.falls, ...flat(d.cell)) : 0; for (const d of hits) d.met = met
        await wait(lead); if (!live()) return; does(rest); await wait(rest)
      } else if (a.do === 'shot' && p) {
        const end = flat(a.at ?? a.cells.at(-1) ?? [0, 0]), hits = a.does.filter((d) => d.t === 'hit' && d.cell), more = list[list.indexOf(a) + 1]?.do === 'shot'
        if (big) boats.send([p.at0.x, p.at0.z], end); else if (a.cells.length || a.at) go(p, p.boat ? 'fire' : FIRE[p.kind] ?? 'fire', { at: end, on: hits.length ? hits.map(goesIn) : [end], deep: !hits.some((d) => d.to === 'me'), last: a.cells.slice(-2).map(flat) }, p.boat ? -1 : null)
        const winds = p.boat && p.side === 'them' && !calm ? boats.DRAWS : 0; does(winds + boats.FLY); await wait(more ? boats.NEXT : B.open && !a.does.length ? winds + 0.2 /* it meets nobody: whoever goes next goes while it flies */ : winds + boats.FLY + 0.3)
      } else if (a.do === 'strike' && p) { const hit = a.does.find((d) => d.t === 'hit'), q = on.get(hit?.to); go(p, 'strike', { at: q && ship.has(q.kind) ? ship.mouth(q, flat(a.at), hit.bay) : flat(a.at) }, -1); does(0.4); await wait(B.open ? next(i) : 0.75) }
      else if (a.do === 'work' && p) { // one after the other, so that each number is seen to add to the last
        if (p.over) return; const q = on.get(a.to), met = q && ship.has(q.kind) && a.does.find((d) => d.cell), end = met ? goesIn(met) : q ? [q.at0.x, q.at0.z] : flat(a.at), dx = end[0] - p.at0.x, dz = end[1] - p.at0.z, more = list[i + 1]?.do === 'work', { x, z } = p.at0, beat = Math.min(0.32, 1.2 / list.filter((o) => o.do === 'work').length), k = a.how === 'hit' ? 0.12 : a.how === 'shove' ? 0.45 : 0.25
        if (a.same) goes = one(i, a.same)
        let pair = false; const twice = a.how === 'hit' && p.boat ? list.findIndex((b, k) => k > i && b.do === 'work' && b.id === a.id && b.to === a.to && b.how === 'hit') : -1 // it works twice this turn: two blows, the second right behind the first, and nobody in between (the lead, 2026-12-23)
        if (twice > 0 && !a.second && list.slice(i, twice).every((b) => b.do === 'work' && !b.does.some((d) => d.t === 'gone')) && !gone.has(list[twice])) { const b = list[twice]; gone.add(b); pair = b.second = true; goes = wait(0.4).then(() => live() && one(twice, b)) }
        const takes = a.how === 'clear' && p.it?.swarm && q?.boat && /torpedo/i.test(q.kind); if (takes) go(p, 'pass', { at: end }, -1)
        else if (['hit', 'clear'].includes(a.how) && p.boat && boats.strafes(p)) { if (!a.second) go(p, 'strafe', { at: end, deep: !met, twice: pair }, -1) } // the second blow is the other half of them, and already on its way
        else if (['hit', 'clear', 'guard'].includes(a.how) && p.boat) go(p, 'fire', { at: end, on: [end], deep: !met, near: true, again: !!a.second }, -1)
        else if (a.how === 'board' && p.boat) { go(p, 'board', { at: end }, -1); if (a.shuts != null) void wait(0.7).then(() => { if (live()) ship.bays(q, [{ bay: a.shuts, shut: 'taken' }]) }) } // the bay is lost, and its lid closes while they still hold on to it
        else if (a.how === 'rob' && p.boat) go(p, 'rob', { at: a.bay === undefined ? end : ship.mouth(q, end, a.bay, 0), card: a.card, takes: () => { if (!live() || a.bay === undefined) return; ship.bays(q, [{ bay: a.bay, holds: null }]); Object.assign(q.bays[a.bay], { rise: 0, out: 0 }) } }, -1) // thief.js: it does not sink into the bay, for it is out of it
        else loose.add({ p, a: [x, z], b: [x, z], t0: clock, t1: clock + 0.55, ease: (u) => Math.min(1, u), arc: (u) => { const e = Math.sin(Math.PI * u); return [x + dx * k * e, z + dz * k * e] } })
        does(takes ? boats.PASS : 0.32); await wait(a.how === 'rob' ? 1.15 /* it goes home with what it has, and not before */ : B.open ? next(i) : takes ? (more ? 0.4 : 0.62) : more ? beat : a.how === 'hit' ? 0.4 : 0.3)
      }
      else if (a.do === 'home' && p) { const { x, z, turn } = on.get(p.side === 'them' && on.has('him') ? 'him' : 'me').at0, c = Math.cos(turn), n = Math.sin(turn), u = (p.at0.x - x) * c + (p.at0.z - z) * n, o = (p.at0.z - z) * c - (p.at0.x - x) * n, v = Math.sign(o) * S * 0.7; go(p, 'move', { to: [x + u * c - v * n, z + u * n + v * c] }, 0.4); if (p.side === 'you') sound('home', p, 0.3); void wait(0.36).then(() => { if (on.get(a.id) === p && live()) { drop(p); on.delete(a.id) } }); await wait(list[i + 1]?.do === 'home' ? 0.12 : 0.36) }
      else if (a.do === 'fuel' && p) { say('gone', { id: a.id, why: 'fuel' }); on.delete(a.id); if (p.boat) boats.dries(p, flat(a.at)); else drop(p); await wait(list[i + 1]?.do === 'fuel' ? 0.12 : 0.5) } // it goes on lying down while the bays open
      else if (a.do === 'ram' && p) { // it goes in, stands, and falls back to where it lies; the other one is pushed as it is struck
        const q = on.get(a.to), two = a.by === 'both', IN = 0.3, BACK = 0.55, deep = S * (two ? 0.4 : 0.75), [mine, other = 0] = a.swings ?? [0]
        const lunge = (r, by) => { const { x, z, turn } = r.at0, c = by ? 0 : Math.cos(turn) * deep, n = by ? 0 : Math.sin(turn) * deep; loose.add({ p: r, a: [x, z], b: [x, z], t0: clock, t1: clock + IN + BACK, turn: [turn, face(by) * 0.4], ease: (u) => { const s = Math.max(0, Math.min(1, u)) * (IN + BACK); return s < IN ? (s / IN) ** 2 : 1 - slowly((s - IN) / BACK) }, arc: (e) => [x + c * e, z + n * e] }) }
        voice.nears(0.2 + IN); await wait(0.2); if (!live()) return // a breath in which nothing is heard
        for (const r of [p, q]) if (r?.act) { Object.assign(r.at0, r.act.end); cut(r) } // the last breath of the way there is still being shown: they are where it ends
        lunge(p, mine); if (two) lunge(q, other)
        await wait(IN); if (!live()) return; voice.ram(p.kind === 'her')
        const at = ahead(p, 3.6)
        for (const [r, n] of two ? [[p, a.dmg], [q, a.dmg]] : [[q, a.dmg], [p, a.cost]]) if (n) { const met = ship.struck(r, at, { harm: true, part: n / (r.whole || 1), holds: r === on.get(a.holds), by: 'ram' }); if (met) hurt.take(r, met, { n: n * 2 }) }
        say('ram', { ...a, at: cellAt(at) }); for (const w of a.with) carry(w.id, w.to, 0, 0.5, (u) => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3); does(0.3); await wait(list[i + 1]?.do === 'drift' ? 0.3 : 0.6)
      }
      else if (a.do === 'drift') { ridges.slide(a.way[0] * S, a.way[1] * S, 0.8); for (const w of a.with) carry(w.id, w.to, 0, 0.8); does(0.8); await wait(0.6) }
      else if (a.do === 'plates') { const { x, z } = on.get('him')?.at0 ?? { x: 0, z: 0 }; ridges.comes(a.at.map(flat), [x, z], 0.9); await wait(0.7) }
      else if (a.do === 'push') { for (const w of a.with) carry(w.id, w.to, 0, 0.35); does(0.35); await wait(B.open ? 0.35 : 0.5) }
      else if (a.do === 'held') await wait(0.25)
      else if (a.do === 'new' && tried.delete(a.piece.id)) { if (a.bay >= 0) ship.leaves(on.get(a.of), a.bay, a.piece.kind) } // it lay there while its card was held
      else if (a.do === 'new') { if (a.bay >= 0) ship.leaves(on.get(a.of), a.bay, a.piece.kind); const q = put(a.piece), h = rest(a.piece); if (q.boat) boats.counts(q, a.piece); const [cx, cz] = [h.x - Math.cos(h.turn) * S, h.z - Math.sin(h.turn) * S]; pose(q, h); const ahead = a.bay === 'bow', of = (ahead || a.bay >= 0) && on.get(a.of), side = of && ship.has(of.kind) ? (ahead ? ship.fires(of) : ship.mouth(of, [cx, cz], a.bay, 0)) : null; go(q, 'launch', { from: side ?? [cx, cz], to: [h.x, h.z], ...(side && { out: (ahead ? 0 : a.bay > 2 ? 1 : -1) * Math.PI / 2 - of.rotation.y }) }); await wait(list[i + 1]?.do === 'new' ? 0.12 : q.claw ? 0.75 : 0.4) }
      else if (a.do === 'dies' && big) { await dies(a.id, false, !!(a.then || a.half)); if (!live()) return; say('gone', { t: 'gone', id: a.id, why: 'destroyed' }); if (!a.then && !a.half) return; drop(p); on.delete(a.id); const q = on.get(a.then); if (q) { on.delete(a.then); on.set(a.id, q) } } // half of him went, and nothing of it stays in the way
      else if (a.do === 'parts' && p) { const { great } = a.piece, { x, z, turn } = p.at0; on.delete(a.id); const q = put({ id: a.id, great, half: 'front', hull: 1 }), r = put(a.piece); pose(q, { x, z, turn, hurt: 0 }); pose(r, rest(a.piece)); r.whole = a.piece.hullMax; ship.parts(p, q, r); drop(p); jolt(1); hurt.take(q, { x: -60, z: 0, y: 20, breaks: { x: [-60], at: [0] } }, { n: 9 }); await wait(1.3) }
      else if (a.do === 'gone' && p?.boat && p.side === 'them' && a.why === 'left' && !/torpedo/i.test(p.own)) { go(p, 'leaves', {}, -1); void wait(2).then(() => { if (on.get(a.id) !== p) return; drop(p); on.delete(a.id) }); await wait(0.12) }
      else if (a.do === 'gone' && p) { const f = p.at0.turn; go(p, 'move', { to: [p.at0.x + Math.cos(f) * S, p.at0.z + Math.sin(f) * S] }); await wait(0.3); if (!live()) return; drop(p); on.delete(a.id) }
      else if (a.do === 'sweep' && p) { // the ball comes round: everybody is hit as it gets there
        ball.comes(p, clock); const met = new Map(), at = (d) => { const id = d.to ?? d.id, q = on.get(id); if (!met.has(id)) met.set(id, ball.meets(p, great(id) && d.cell ? flat(d.cell) : q ? [q.at0.x, q.at0.z] : flat(d.cell ?? d.at), clock)); return met.get(id) }, span = Math.max(0.1, ...a.does.map((d) => at(d).in))
        for (const d of a.does) { d.f = at(d).in / span; d.from = at(d).from } for (const c of a.cells.map(flat)) void wait(ball.meets(p, c, clock).in).then(() => live() && ridges.shot([c], [p.at0.x, p.at0.z]))
        does(span); if (a.does.length) await wait(span + 0.15)
      }
      else if (a.do === 'arm' && p) { ship.swingsOut(p); sound('deep', p); does(0.5); await wait(a.does.length ? 0.9 : 0.6) }
      else if (a.do === 'haul') { // it lies there already where one has pointed: then it only lets go
        const from = flat(a.from), h = coming?.id === a.id && a.id ? coming.h : (() => { const t = load(a.thing, from) ?? load(a.thing, flat(a.at)); return t && hauler.takes(p ?? null, t, from) })(); coming = null; if (h) await hauler.goes(h, flat(a.at), p ? flat(a.to) : null, true)
      }
      else if (a.do === 'roll' && p) { if (a.id !== 'me') ship.rolls(p) /* she has begun with the press that ordered it: table.js */; while (p.rolls && live()) await wait(0.05) }
      else if (a.do === 'scrap' && p) { // she throws her hand overboard: one piece close behind the other, and each number stands where its own piece lands
        const [from, to] = [flat(a.from), flat(a.at)], hit = a.does.find((d) => d.t === 'hit'), q = on.get(hit?.to ?? a.does[0]?.id), way = [Math.cos(face(a.face)), Math.sin(face(a.face))], ice = !hit && ridges.next([to[0] - way[0] * S, to[1] - way[1] * S], way), end = hit && ship.has(q?.kind) ? goesIn(hit) : q ? [q.at0.x, q.at0.z] : to
        const span = scrap.throws(from, end, { n: a.i + a.face, spaces: Math.hypot(end[0] - from[0], end[1] - from[1]) / S, met: !!q || !!ice || a.stopped }); sound('scrap', p); does(span); if (ice) void wait(span).then(() => live() && ridges.bored(ice, way)); await wait(list[i + 1]?.do === 'scrap' ? list[i + 1].i === a.i ? 0.05 : scrap.NEXT : a.stopped ? span : span + 0.3)
      }
      else if (a.do === 'order') { say('order', a); if (a.is !== 'given') await wait(B.open ? 0.03 : 0.18) }
      await goes
    }
    for (const [i, a] of list.entries()) {
      if (!live()) return; if (gone.has(a)) continue
      const side = B.open && ways(list, i, great); if (side) { for (let k = i; k < i + side.n; k++) gone.add(list[k]); let at = 0; const all = Promise.all(side.all.map((way) => { const from = at; at += ['new', 'fuel', 'gone'].includes(way[0].do) || way.some((q) => q.does.length) ? 0.1 : 0.05; return wait(from).then(() => live() && through(way)) })); if (side.apart) { late.push(all); await wait(at) } else await all; continue }
      if (a.do !== 'new') { await one(i, a); continue }
      const all = new Map() // whoever comes out of a bay now, on both sides: they leave nearly together, each by its own way, and nobody waits for the one before
      for (let k = i; list[k]?.do === 'new' || (list[k]?.do === 'move' && all.has(list[k].id)); k++) { const id = list[k].piece?.id ?? list[k].id; all.set(id, [...(all.get(id) ?? []), k]); gone.add(list[k]) }
      await Promise.all([...all.values()].map((way, n) => wait(n * 0.1).then(async () => { for (const k of way) if (live()) await one(k, list[k]) })))
    }
    await Promise.all(late)
    }
  }

  /** The last small one of his broke: one sees it go, and what of it comes across to her has knocked on her plates, before anything lies over it. (The Mac's list, 2026-12-23: "until 1500 ms".) */
  const rests = () => wait(calm ? 0 : 1.3 - boats.since())
  /** Something enormous has come down on something: the clock drags for a moment. The picture never shakes: she does not notice. k: 1 for the biggest there is. */
  let drag = 0, owed = 0 // owed: the seconds a guest has not been shown yet
  const jolt = (k = 1) => { if (!calm && !kept) voice.drags(drag = Math.max(drag, 0.55 * k)) } // said before what it is the jolt of: who is heard with it has to know how late it will be seen
  /** One step of dt seconds, and the picture of it. show: false for a step nobody sees, on a machine too slow to draw them all (pulse.js) */
  let lifted = null, led = null
  /** The craft of a flight fly on a level of their own, and looked at askew the whole flight was drawn a sixth of a space over the space it lies in. (A stranger, 2026-12-23: small ships "float above their square".) So it lies as much lower: nothing is under it. */
  const depth = (p) => (p.it?.swarm ? -(p.it.swarm.high + 2.2) * p.k : 0)
  /** The ship that is held stands a little over the ice until it is let go. */
  const lift = (id) => { lifted = id }
  /** A ship that is dragged is where the pointer is, at once and all the way. drops: it goes on from there, or it flies back to where it came from. (The lead, 2026-12-23, letter 42: "It goes or it does not, and one sees which"; a stranger believed fighters on their way that had never left.) */
  const takes = (id, cell) => { if (led?.id === id) return true; drops(); const p = on.get(id); if (!p || p.rides) return false; hauler.ends(p); for (const l of loose) if (l.p === p) loose.delete(l) /* it was still on its way */; led = { id, p, home: [...flat(cell), p.at0.turn], at: null, to: null }; return true }
  const leads = (id, at, cell) => { if (takes(id, cell)) led.at = at }
  /** Held over what it can go to, it lies there already, as it will when it is let go: at the pointer it lay on his bow, and let go it jumped to a space before it. to: that space, or null; way: which way it looks there; cell: where it lies by the rules. (The lead's letter 53, 2026-12-24: "WHILE it is held one sees where it will be [...] its body there, not only a line [...] After letting go what was shown stands there.") */
  const lays = (id, cell, to, way = null) => { if (id == null || !(to ? takes(id, cell) : led?.id === id)) return; if (!to && !led.at) return drops(); led.to = to && [...flat(to), way === null ? led.home[2] : led.home[2] + wrap(face(way) - led.home[2])] }
  const drops = (goes = false) => { if (tow) goes ? coming = tow : back(tow); const q = tow ? null : led; led = tow = null; if (!q || goes) return; const { x, z, turn } = q.p.at0, far = Math.hypot(x - q.home[0], z - q.home[1]) / S; loose.add({ p: q.p, a: [x, z], b: q.home, t0: clock, t1: clock + 0.3 + 0.015 * Math.min(8, far) /* one sees it go back */, ease: quickly, turn: [turn, wrap(q.home[2] - turn)] }) }
  /** The card that is held lies already where it will lie when it is let go: in its bay or in her tube, and who leaves at once is out there. me: her bays and her tube as they would be; out: who would be out; real: who is out by the rules, whose body is no longer only tried. (2026-12-24, the order "What is picked up shows every place that takes it": "Before one lets go it already lies in the place it is over, with the numbers that would be true then".) */
  const tried = new Set(), tries = (me, out, real) => {
    const p = on.get('me'); if (p) { ship.bays(p, me.bays ?? [], { tried: true }); if (me.tube !== undefined) ship.tubed(p, me.tube, { tried: true }) }
    for (const id of tried) if (!out.some((b) => b.id === id) && !real.has(id)) { drop(on.get(id)); on.delete(id); tried.delete(id) }
    for (const b of out) { tried.add(b.id); pose(put(b), rest(b)) }
  }
  /** What a Hauler has hold of, as something it can carry (../pieces/hauler.js): one of the board by its id, or none: the block of rubble that lies there, [x, z] */
  const load = (id, at) => { const q = id && on.get(id); if (!q) { const t = id ? null : ridges.held(at); return t && { ...t, half: () => 24 } } for (const l of loose) if (l.p === q) loose.delete(l); return { put: (x, z) => pose(q, { x, z }), done() {}, half: (way) => (Math.abs(Math.cos(way - q.at0.turn)) * q.it.long + Math.abs(Math.sin(way - q.at0.turn)) * q.it.wide) * q.k / 2 } }
  /** Hauler `id` has hold of a thing for as long as one points: thing as `see` gives it; cell: where that lies; own: the space of the Hauler; to, by: the spaces where both would lie, or none. Nothing named: it is put back. */
  let tow = null, coming = null // coming: it was let go there, and what comes of it is played next
  const back = ({ id, p, h, from, home }) => { const flies = () => { if (on.get(id) !== p || hauler.has(p)) return; loose.add({ p, a: [p.at0.x, p.at0.z], b: home, t0: clock, t1: clock + 0.35, ease: quickly, turn: [p.at0.turn, wrap(home[2] - p.at0.turn)] }) }; if (h.had) void hauler.goes(h, from, null, true).then(flies); else { hauler.ends(p); flies() } }
  const tows = (id = null, thing, cell, own, to = null, by = null) => {
    if (tow && (tow.id !== id || tow.thing !== thing)) { back(tow); tow = null } if (id === null) return
    if (!tow) { const p = on.get(id), from = flat(cell); if (!p) return; const home = [...flat(own), p.at0.turn]; led = null; hauler.ends(p); for (const l of loose) if (l.p === p) loose.delete(l); const t = load(thing[0] === 'r' ? null : thing, from); if (!t) return; tow = { id, thing, p, from, home, h: hauler.takes(p, t, from) } }
    void hauler.goes(tow.h, to ? flat(to) : tow.from, by && flat(by))
  }
  const hover = (dt) => { for (const [id, p] of on) { if (ship.has(p.kind) || p.rides) continue; if (led?.id === id) { const [x, z, turn = led.home[2]] = led.to ?? spotUnder(...led.at, LIFTED + 3), k = 1 - Math.exp(-dt * (led.to ? 24 : 40)); pose(p, { x: p.at0.x + (x - p.at0.x) * k, z: p.at0.z + (z - p.at0.z) * k, turn: p.at0.turn + wrap(turn - p.at0.turn) * k }) } const to = depth(p) + (id === lifted ? LIFTED : 0), y = p.at0.y ?? 0; if (y === to) continue; const n = Math.abs(to - y) < 0.4 ? to : y + (to - y) * (1 - Math.exp(-dt * 12)); if (p.act) p.at0.y = n; else pose(p, { y: n }) } }
  function tick(dt, show = true) {
    if (!B) return false
    if (guest) { clock += dt; owed += dt; if (show) { guest.frame(owed, clock); owed = 0 } return false }
    const real = dt; if (drag > 0) { drag -= dt; dt *= 0.3 }
    clock += dt
    for (const w of [...waits]) if (clock >= w.t) { waits.delete(w); w.go() }
    for (const l of loose) { const u = l.ease((clock - l.t0) / (l.t1 - l.t0)), [x, z] = l.arc ? l.arc(u) : [l.a[0] + (l.b[0] - l.a[0]) * u, l.a[1] + (l.b[1] - l.a[1]) * u]; pose(l.p, l.turn ? { x, z, turn: l.turn[0] + l.turn[1] * u } : { x, z }); if (clock >= l.t1) loose.delete(l) }
    for (const p of on.values()) if (p.act && p.act.t0 != null) p.act.t0 -= dt * ((p.rate ?? 1) - 1)
    flies?.moves?.(clock); hover(dt); hauler.frame(dt, { pose, bites: boats.grabs }); const follows = follow(dt), moved = leaning() || follows; arrives(follows)
    const seen = eyed(); ship.frame(seen, clock); for (const p of on.values()) if (p.rides?.turn !== undefined && !p.act) aboard(p)
    pieces.frame(seen, clock); boats.frame(seen, clock, on.get('me')); scrap.frame(clock); massTurns(clock, calm); PIXEL.value = eye.far / frustum().k; pale.frame(seen, clock); if (show) { space.render(seen); drawn() } return moved
  }

  /** THE TURN IS PLAYED ONCE BEFORE IT IS ENDED, AND GOES BACK (table.js, rehearse): nothing is heard of it, the clock does not drag, and what it leaves on the two great ships is remembered, so that it can be undone. false: it is the turn itself now, from there on. */
  let kept = null
  const rehearses = (is) => { voice.mutes(is); if (!is) { kept = null; return } stays(true); kept = { ice: ridges.keeps(), ships: new Map([...on].filter(([, p]) => ship.has(p.kind)).map(([id, p]) => [id, { holes: p.holes.map((h) => ({ ...h })), dark: p.dark.slice(), met: p.met, stall: p.stall, falls: p.falls }])) } }
  /** Everybody glides back to where they lay, in s seconds: whoever is gone is there again, whoever came is not, and no wound is left. */
  const backs = (bodies, s = 0.3) => {
    const was = new Map([...on].map(([id, p]) => [id, { x: p.position.x, z: p.position.z, turn: -p.rotation.y }])); for (const w of [...waits]) { waits.delete(w); w.go() } loose.clear(); drag = 0; hurt.clear(); blows.clear(); scrap.clear(); boats.clears(); if (kept) ridges.restores(kept.ice, s + 0.05); settle(bodies, 0, true)
    for (const [id, p] of on) if (ship.has(p.kind)) { ship.stands(p); Object.assign(p, kept?.ships.get(id)) } kept = null; voice.mutes(false)
    if (s > 0 && !calm) for (const b of bodies) { const p = on.get(b.id), from = was.get(b.id), to = rest(b); if (!from || p.rides || Math.hypot(from.x - to.x, from.z - to.z) < 0.5 && Math.abs(wrap(from.turn - to.turn)) < 0.01) continue; pose(p, from); if (p.late) p.late = null; loose.add({ p, a: [from.x, from.z], b: [to.x, to.z], t0: clock, t1: clock + s, ease: quickly, turn: [from.turn, wrap(to.turn - from.turn)] }) }
    void wait(s + 0.02).then(() => { if (!kept && stood) stood = false })
  }
  /** Some go on from where they lie, in s seconds: [{ id, at }]. */
  const hops = (list, s) => { for (const { id, at } of list) { const p = on.get(id); if (!p || !at) continue; const [x, z] = flat(at), { x: X, z: Z, turn } = p.at0, d = Math.hypot(x - X, z - Z); if (d < 2) continue; if (p.act) { Object.assign(p.at0, p.act.end); cut(p) } loose.add({ p, a: [X, Z], b: [x, z], t0: clock, t1: clock + s, ease: slowly, turn: [turn, wrap(Math.atan2(z - Z, x - X) - turn)] }) } }
  /** Where everybody will lie: [{ ...a body as `see` has it, can: it can strike her in the turn after, then: it comes with the turn after, stays: it lies there now too, and has its outline alone, guns: [{ bay, at }], those of a great ship that strike from there }], and stones: the cells on which rubble comes to lie (../pieces/pale.js) */
  const shows = (list, stones = []) => { ridges.opens(list.filter((b) => !b.stays && !ship.has(kindOf(b)) && !/^(torpedo|mine)$/.test(b.kind)).map((b) => { const [x, z] = flat(b.at); return { position: { x, z } } })); pale.show(list.map((b) => { const [x, z] = flat(b.at), kind = kindOf(b); return { id: b.id, piece: ship.has(kind) ? null : kind, mine: b.mine, can: !!b.can, then: !!b.then, stays: !!b.stays, x, z, turn: face(b.face), p: on.get(b.id) ?? null, guns: b.guns?.map(({ bay, at }) => [bay, flat(at)]) ?? null } }), boats.scaleOf, ridges.will(stones.map(flat))) }
  /** Who strikes her, in the ships themselves: Map(key -> 'now' | 'later'), the keys of sight.js. A gun or an arm of his that only can has its rim drawn on the glass (glass.js). */
  const heat = (of) => { for (const [id, p] of on) if (p.boat) p.heat = { now: 2, later: 1 }[of.get(id)] ?? 0; const him = on.get('him'); if (him && ship.has(him.kind)) ship.heat(him, { bays: [0, 1, 2, 3, 4, 5].filter((b) => of.get(`him:${b}`) === 'now'), bow: of.has('him:bow'), arms: ['him:port', 'him:starboard'].map((k) => of.get(k) === 'now') }) }
  const cards = makeCards({ R, space, ship, her: () => on.get('me'), board: () => [B.group, marks] })
  return {
    /** Which guns of a great ship will fire, and at whom, as places on the board: [{ bay, at }]; [] when Fire is not ordered. They come round and stay so (../her/ship.js) */
    aims: (id, list = [], ordered = false) => { const p = on.get(id); if (p && ship.has(p.kind)) ship.aims(p, list.map(({ bay, at }) => ({ bay, at: at && flat(at) })), ordered) },
    cards: { ...cards, ...Object.fromEntries(['draw', 'above', 'stand', 'small'].map((k) => [k, (...a) => (guest?.apart ? guest.apart(() => cards[k](...a)) : cards[k](...a))])) }, shipOf: ship.shipOf, shapes: (great) => ship.shapes(great === 'me' ? 'her' : ship.shipOf(great)), /** the hull of one of them, for its outline (frame.js) */ solid: (great) => ship.solid(great === 'me' ? 'her' : ship.shipOf(great)), lend: (make, { dead = false, anew = false } = {}) => { home(); const h = on.get('me'); ship.swings(h, 0); if (h && !dead && (anew || h.end || h.at0.hurt > 0.999)) { h.wreck = false; ship.pose(h, { hurt: 0, sunk: false }); ship.bays(h, h.bays.map(({ i }) => ({ bay: i })), { quiet: true }); ship.tubed(h, null, { quiet: true }); ship.plates(h) } /* another run: she lives, and nothing of the last fight is on her: her guns stood in her bays when the next run began */; return guest = make({ R, cam, ...seenBy, her: on.get('me'), him: on.get('him') }) }, home,
    /** What stands here now goes over into what will be set next, by one way of the eye round her: called before that is set. The picture as it is now is given back. */
    flies(seconds, begins, ends) { const last = shot(); flies = { ...flight(eyed(), on.get('me').at0, calm ? 0 : seconds), begins, ends }; return last }, lands, get flying() { return !!flies },
    /** He who waits comes before her, and then the eye rises to where the board has it (entrance.js). last: he holds the end of an act. Gives how long that takes (PACE), or null where there is nobody or nothing should move. */
    meets(last, ends) { const her = on.get('me'), him = on.get('him'); if (!him || calm || !B?.open) return null; const pace = PACE[+last]; flies = { ...entrance({ him, her, aspect: W / H, reach: ship.reach(him.kind), ...pace, pose, with: [...on.values()].filter((p) => p !== him && p !== her && p.side === 'them'), shows: (k) => { ridges.sinks(500 * (1 - k)); B.seen.value = k; for (const q of [low, high, deck]) q.material.opacity = k }, lights: (p, q) => { for (let i = 0; i < 6; i++) if (q > 0.22 + 0.07 * i) ship.lights(p, i) } }), ends }; return pace },
    /** How that begins, as it lies from her: for the map, whose eye comes down to there. */
    first: (me, him, last) => first(lies(me, him).him, W / H, last, ship.reach(ship.shipOf(him.great))), /** What of the glass her hull lies on, or his, as points in pixels: his bow plates lie before the cells he has. */ hull: (id) => { const p = on.get(id); if (!p) return [] /* the page is drawn once before anybody is set */; const c = Math.cos(p.at0.turn) * S, n = Math.sin(p.at0.turn) * S; return Array.from({ length: 42 }, (_, i) => { const u = -3.7 + 0.61 * Math.floor(i / 3), v = (i % 3 - 1) * 1.3; return px([p.at0.x + u * c - v * n, p.at0.z + u * n + v * c], UP) }) },
    /** The next time everybody is put where they belong, the picture stands there at once. */
    stands: () => { voice.cut(); boats.rushed(); eye.new = !!(B?.open || B?.turns) },
    pale: shows, heat, stays, slides: slide1, rehearses, backs, hops, calm, get unit() { return PIXEL.value }, get stood() { return stood },
    lift, leads, lays, drops, tries, tows, cast: ship.cast,
    /** This stays open from now on: of a great ship the side that is named (what stays open there already stays), of a small one its hole. */
    tears: (id, open) => { const p = on.get(id); if (p) p.open = typeof open === 'object' ? { ...p.open, ...open } : open },
    /** She rolls about her own length, from now on; and whatever still rolls is there in half a second, for something else is ordered (../her/ship.js) */
    rolls: () => ship.rolls(on.get('me')), hastens: () => { for (const id of ['me', 'him']) ship.hastens(on.get(id)) },
    /** Everybody but her, who has just been put here, comes along his own course into his place in so many seconds. */
    enters(seconds) { if (calm) return; for (const [id, p] of on) { if (id === 'me' || p.rides || p.wreck) continue; const { x, z, turn } = p.at0, far = S * 9, from = { x: x - Math.cos(turn) * far, z: z - Math.sin(turn) * far, turn }; pose(p, from); loose.add({ p, a: [from.x, from.z], b: [x, z], t0: clock, t1: clock + seconds, ease: quickly, turn: [turn, 0] }) } },
    over: (cells) => { const p = on.get('me'); if (p) ship.over(p, cells && flat(cells.reduce((a, c) => [a[0] + c[0] / cells.length, a[1] + c[1] / cells.length], [0, 0]))) },
    until: (who, bay) => ship.until(on.get(who), bay),
    jolt, falls, heaps, mass,
    sound: (name, later) => sound(name, on.get('me'), later),
    field, open, hold, corners, tall, lean, dies,
    get aside() { return aside }, deck, resize, frees, settle, rests, wrecks: () => boats.lies().map((w) => px([w.x, w.z], w.y)), arm, parts, arms, flagship, shuts, seat: ship.seat, world: ship.heavens, seen, lies, arrive, shot, run, tick, px, flat, poly, face, low, high,
    hear, loud, ready, voice, UP, S,
    rim: (cells) => rim(g, cells), get g() { return g }, get size() { return size },
    edge: (c, f) => { const p = poly(c); return [p[f], p[(f + 1) % g.turns]] },
    mood: (id, o) => { const p = on.get(id); if (p?.boat) boats.mood(p, o) }, // what of it changes besides its place: ../pieces/models.js, NAMES
    great: (id) => ship.has(on.get(id)?.kind), // is it drawn as a great ship?
    arrived, cellUnder, bodyUnder, outside, framed, cellOf: (id) => { const p = on.get(id); return p ? cellAt([p.at0.x, p.at0.z]) : null }, where: (id) => { const p = on.get(id); return p ? [p.position.x, p.position.z] : null },
    near: (pt, list) => { let best = null, d = Infinity; for (const c of list) { const [x, y] = px(flat(c.at), c.h ?? 0), k = Math.hypot(x - pt[0], y - pt[1]); if (k < d) { d = k; best = c } } return best && { ...best, d } },
    info: () => R.info.render, TAU, get still() { return flies ? false : guest ? !!guest.still : !goes && eye.k === 1 && !waits.size && !blows.busy() && !ridges.busy() && !hauler.busy() }, // the picture has come to where it is going, and nobody waits for the clock
  }
}
