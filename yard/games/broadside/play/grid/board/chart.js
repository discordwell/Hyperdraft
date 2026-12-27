// chart.js: the map of a run, on the stage of the board for as long as no fight is on it (scene.js `lend`): the same space as in a fight, seen from further away. At the right lies the mass that everything here goes round, larger from act to act; the rows of stops are its orbits,
// and the ways she can go are courses from one orbit to the next: long curves, thin and pale. Between them lies ice, and where she has been it stays open (gap.js). He lies where a match waits, as he is, only smaller. Rock drifts between them. She herself lies at the stop where she is.
// It knows no rule: road.js tells it where the ways are and what each is now, and puts its marks where `px` says a stop stands. Every color is one of ../pieces/palette.js: another manner is put on there.
import * as T from 'three'
import { U } from '../her/look.js'
import { CAPTAINS } from '../her/captains.js'
import { his } from '../her/his.js'
import { lain } from '../her/wreck.js'
import { clamp, lerp, rnd, smooth } from '../pieces/hulls.js'
import { FLAT, INK, vec } from '../pieces/palette.js'
import { rock } from '../pieces/rock.js'
import { discOf, flat, hang, seat, stars, world } from '../pieces/worlds.js'
import { alongside } from './alongside.js'
import { gap } from './gap.js'
import { there } from './there.js'
import { beside, between as on, stands } from './flight.js'

const STEP = 420, LANES = { 4: 720 }, PITCH = 1.0, HALF = 160 // units from stop to stop, and from the middle to the outer lane where that is not 540; how steeply the eye looks down; half of her length and a little
export const OPENS = 1.3, STANDS = 0.5, RISES = 0.9 // seconds: from the last picture of a fight to his wreck alongside her, for that is what the fight was for (24 December 2026: it was half a second, and the cards lay over her before the crane had come); until what hangs somewhere can be read, where the eye is there already; and from there up to the map
const MASS = [1500, 2600, 760], HIM = 0.9, LAST = 1.25, BESIDE = -104, CLEAR = 96 // act by act: how large what she goes toward is; how large he is, and whoever holds the end; how far from her way one lies whom she has broken, on her port side, where he has lain when she cut him open (alongside.js); how far from a stop its courses begin
export const OTHER = 'other' // the ship of the one who is there from the first map on and is the last (the owner, 2026-12-24: "people only really have enough mental capacity for one major villain")
const FADES = 0.3 // seconds the place she leaves is still there: ./road.css takes it away in them
const slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/** A stone turns in its own time and about its own axis, the small ones quicker. (The Mac's list, 2026-12-23: "For 12 s not one point changes. Then: Rocks turn, engines breathe, signals pulse.") */
const TURNS = `uniform float uT; vec3 turned(vec3 p, float i, float rate){ vec3 k = normalize(sin(vec3(i*1.7, i*2.9 + 1.0, i*4.3 + 2.0))); float a = uT*rate*(0.6 + 0.8*fract(i*0.618)); return p*cos(a) + cross(k, p)*sin(a) + k*dot(k, p)*(1.0 - cos(a)); }`
/** The ring she goes through in the second act: stones without number, lane beside lane, between the orbits of the stops. They go round, and the inner ones overtake. */
function dust(mid, rows, wide) {
  const n = 5200, m = new T.InstancedMesh(rock(5), flat('dust', `varying vec3 vN; varying float vI; uniform float uT; void main(){ vN = normalize(mat3(instanceMatrix)*normal); vI = float(gl_InstanceID % 7)/7.0; vec3 p = (instanceMatrix*vec4(position, 1.0)).xyz, o = instanceMatrix[3].xyz; float r = length(vec2(${mid.toFixed(1)} - o.x, o.z)), far = asin(min(0.9, ${(2.9 * wide).toFixed(1)}/r)), a = atan(o.z, ${mid.toFixed(1)} - o.x), b = mod(a + far + uT*(9.0 + 9.0*vI)*${mid.toFixed(1)}/(r*r), 2.0*far) - far; gl_Position = projectionMatrix*viewMatrix*vec4(p - o + vec3(${mid.toFixed(1)} - r*cos(b), o.y, r*sin(b)), 1.0); }`, `varying vec3 vN; varying float vI; uniform vec3 uSun; void main(){ gl_FragColor = vec4(mix(${vec(INK.space)}, mix(${vec(INK.ice)}, ${vec(INK.rock)}, step(0.5, vI)), (dot(normalize(vN), uSun) > 0.25 ? 0.52 : 0.20)*(0.6 + 0.4*vI)), 1.0); }`), n), M = new T.Object3D()
  for (let i = 0; i < n; i++) { const lane = Math.floor(rnd(i, 61) * (rows + 3)) - 1, r = mid - (lane + 0.5 + (rnd(i, 62) - 0.5) * (0.24 + 0.36 * rnd(lane + 9, 63))) * STEP, a = (rnd(i, 64) - 0.5) * 2 * Math.asin(Math.min(0.9, 2.9 * wide / r)); M.position.set(mid - r * Math.cos(a), -95 - 60 * rnd(i, 65), r * Math.sin(a)); M.scale.setScalar(2.2 + 9 * rnd(i, 66) ** 5); M.rotation.set(rnd(i, 67) * 6, rnd(i, 68) * 6, 0); M.updateMatrix(); m.setMatrixAt(i, M.matrix) }
  m.frustumCulled = false; m.renderOrder = -40; return m
}

/** Rock that drifts there, a little under the ways and never on one. free(x, z): how far a place is from every way and every stop. */
function rocks(count, box, seed, free) {
  const g = new T.Group(), at = []; for (let i = 0; at.length < count && i < count * 12; i++) { const size = 5 + 40 * rnd(i, seed + 4) ** 4, x = lerp(box[0], box[1], rnd(i, seed)), z = lerp(box[2], box[3], rnd(i, seed + 1)); if (free(x, z) > 46 + size * 1.5) at.push([x, z, size, i]) }
  const stuff = flat('rock', `varying vec3 vN; varying float vI; attribute float ice; ${TURNS} void main(){ float i = float(gl_InstanceID), rate = 0.34 - 0.20*clamp(length(instanceMatrix[0].xyz)/30.0, 0.0, 1.0); vN = normalize(mat3(instanceMatrix)*turned(normal, i, rate)); vI = ice; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(turned(position, i, rate), 1.0); }`, `varying vec3 vN; varying float vI; uniform vec3 uSun; void main(){ float l = dot(normalize(vN), uSun); gl_FragColor = vec4(mix(${vec(INK.space)}, vI > 0.5 ? ${vec(INK.ice)} : ${vec(INK.rock)}, l > 0.72 ? 0.80 : l > 0.15 ? 0.46 : 0.17), 1.0); }`), M = new T.Object3D()
  for (const k of [0, 1, 2]) { const mine = at.filter((_, i) => i % 3 === k), m = new T.InstancedMesh(rock([3, 8, 21][k]), stuff, mine.length); m.geometry.setAttribute('ice', new T.InstancedBufferAttribute(new Float32Array(mine.map((q) => rnd(q[3], 9) > 0.55 ? 1 : 0)), 1)); mine.forEach(([x, z, size, i], n) => { M.position.set(x, -60, z); M.scale.setScalar(size); M.rotation.set(rnd(i, 5) * 6, rnd(i, 6) * 6, rnd(i, 7) * 6); M.updateMatrix(); m.setMatrixAt(n, M.matrix) }); m.renderOrder = -40; m.frustumCulled = false; g.add(m) }
  return g
}

/** Lines of one width on the page, whatever the eye does: [{ way: [[x, z]], ink, plain: 0 to 1, wide: in pixels }]. */
function lines() {
  const uniforms = { uPage: { value: new T.Vector2(1, 1) }, uDots: { value: 1 }, uSeen: { value: 1 } }, m = new T.Mesh(new T.BufferGeometry(), flat('lines', `attribute vec2 along; attribute vec4 ink; attribute vec2 how; varying vec4 vInk; varying float vOut, vHalf; uniform vec2 uPage; uniform float uDots;
    void main(){ vec4 a = projectionMatrix*viewMatrix*vec4(position, 1.0), b = projectionMatrix*viewMatrix*vec4(position + vec3(along.x, 0.0, along.y)*8.0, 1.0); vec2 d = normalize((b.xy/b.w - a.xy/a.w)*uPage); vHalf = how.y*0.5*uDots; vOut = how.x*(vHalf + 1.0); vInk = ink; a.xy += vec2(-d.y, d.x)*vOut*2.0/uPage*a.w; gl_Position = a; }`,
  'varying vec4 vInk; varying float vOut, vHalf; uniform float uSeen; void main(){ gl_FragColor = vec4(vInk.rgb, vInk.a*uSeen*clamp(vHalf + 0.5 - abs(vOut), 0.0, 1.0)); }', { uniforms, with: { transparent: true, depthWrite: false, side: T.DoubleSide } })); m.frustumCulled = false; m.renderOrder = -20
  return { m, u: uniforms, draw(list) {
    const P = [], D = [], C = [], H = [], I = [], c = new T.Color(); for (const { way, ink, plain = 1, wide = 1.4 } of list) {
      c.set(ink).convertLinearToSRGB(); const n = P.length / 3; way.forEach(([x, z], i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (const o of [-1, 1]) { P.push(x, Y, z); D.push((b[0] - a[0]) / l, (b[1] - a[1]) / l); C.push(c.r, c.g, c.b, plain); H.push(o, wide) } if (i) I.push(n + i * 2 - 2, n + i * 2 - 1, n + i * 2, n + i * 2, n + i * 2 - 1, n + i * 2 + 1) })
    }
    m.geometry.dispose(); const g = m.geometry = new T.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['along', D, 2], ['ink', C, 4], ['how', H, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); g.setIndex(I)
  } }
}
const Y = -19

/** Whoever waits has his engines warm: out of each comes a short flame that swells and sinks, no two alike. m: the ships they belong to, with where each is; shows: how much of each there is. */
function fires({ engines, burns }, m, shows) {
  const g = new T.BufferGeometry(), P = [], H = []; engines.forEach(([x, y, z, r], n) => { for (const inner of [0, 1]) for (const [tip, side] of [[0, -1], [0, 1], [1, 0]]) { P.push(x + 2, y + inner, z + side * r * (inner ? 0.55 : 1)); H.push(tip * r * (inner ? 0.55 : 1), inner, n) } })
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('how', new T.Float32BufferAttribute(H, 3)); g.setAttribute('shows', shows)
  const f = new T.InstancedMesh(g, flat('fires', 'attribute vec3 how; attribute float shows; varying float vIn, vI; uniform float uT; void main(){ vIn = how.y; vI = shows; float b = 0.5 + 0.5*sin(uT*1.25 - how.z*0.8 - float(gl_InstanceID)*1.9); gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position - vec3(how.x*(1.2 + 3.2*b), 0.0, 0.0), 1.0); }',
    `varying float vIn, vI; void main(){ gl_FragColor = vec4(mix(${vec(INK.space)}, mix(${vec(burns[0])}, ${vec(burns[1])}, step(0.5, vIn)), vI), 1.0); }`, { with: { side: T.DoubleSide } }), m.instanceMatrix.count); f.instanceMatrix = m.instanceMatrix; f.frustumCulled = false; f.renderOrder = -11; return f
}
/** Where the pieces of whoever held the end of an act go as the eye rises from him: his bow to one side of her way, the rest of him to the other, beyond the gap, and she lies between them. (The lead, 2026-12-24: "so that one sees that she went through".) */
const FLUNG = { 2: [[-187, -200], [112, 150], [112, 150]], 3: [[-187, -200], [60, 142], [135, 164]] }, ASIDE = [40, 125] // broken in two, or in more: piece by piece from his bow on, in his own frame; ASIDE: so much further his bow and the rest lie on the last map, for there they go by on both sides of her
const two = ([x, z], more) => `vec2(${x.toFixed(1)}, ${(z < 0 ? z - more[0] : z + more[1]).toFixed(1)})`
/** So many captains who have the same ship, as it is in a match: one of ../her/captains.js, or ../her/his.js. end: how it broke up; more: how much further apart its pieces go than FLUNG says. */
export function captains(ship, count, end = null, more = [0, 0]) {
  const great = CAPTAINS[ship] ?? his, g = end ? lain(great, end) : great.shapes().hull.clone(), to = end && FLUNG[g.attributes.piece.array.at(-1) < 2 ? 2 : 3], m = new T.InstancedMesh(g, flat('him', `varying vec3 vN, vC; varying float vI; attribute float shows; ${end ? 'attribute float piece, flung; ' : ''}void main(){ vec3 p = position; ${end ? `p.xz += flung*(piece < 0.5 ? ${two(to[0], more)} : piece < 1.5 ? ${two(to[1], more)} : ${two(to[2], more)}); ` : ''}vN = normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); vC = color; vI = shows; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p, 1.0); }`,
    `varying vec3 vN, vC; varying float vI; uniform vec3 uSun; ${FLAT} void main(){ vec3 c = lined(back(vC), ${vec(INK.himEdge)}, normalize(vN), uSun, 1.0); gl_FragColor = vec4(mix(${vec(INK.space)}, c, vI), 1.0); }`, { with: { vertexColors: true, side: T.DoubleSide } }), count), O = new T.Object3D()
  for (const k of ['shows', 'flung']) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(count).fill(k === 'shows' ? 1 : 0), 1)); m.frustumCulled = false; m.renderOrder = -10; m.count = 0; if (!end) m.add(fires(CAPTAINS[ship] ?? his, m, g.attributes.shows))
  return { m, stand(list) { m.count = list.length; for (const f of m.children) f.count = m.count; list.forEach(({ x, z, turn, size, plain, flung = 0 }, i) => { O.position.set(x, 0, z); O.rotation.set(0, -turn, 0); O.scale.setScalar(size); O.updateMatrix(); m.setMatrixAt(i, O.matrix); g.attributes.shows.array[i] = plain; g.attributes.flung.array[i] = flung }); m.instanceMatrix.needsUpdate = g.attributes.shows.needsUpdate = g.attributes.flung.needsUpdate = true } }
}

/** table.scene.lend((s) => chart(s, ...)). rows: how many stops before the end, abreast: how many lanes, act: 0 to 2. phone: a finger, and a small page. other: the ship of whoever is the last of this run. */
export function chart({ R, cam, space, ship, her, flies = () => false }, { rows, abreast = 3, act = 0, calm = false, phone = false, other = OTHER, shows = () => {}, heard = () => {} }) {
  const WIDE = LANES[abreast] ?? 540, small = HIM * (abreast > 3 ? 0.88 : 1)
  const big = MASS[act] ?? MASS[0], mid = (rows + 1.72) * STEP + big // where the middle of it is, on the axis of the act
  /** Where a stop lies: before the first row at 0, then the rows, then the end. lane: null is the middle, whatever number of lanes there is. A row is a piece of an orbit, and the lanes bow outward between the beginning and the end. */
  const place = (at, lane = null) => { const z = lane === null ? 0 : (2 * lane / (abreast - 1) - 1) * WIDE * (0.84 + 0.16 * Math.sin(Math.PI * at / (rows + 1))), r = mid - at * STEP; return [at > rows + 1 ? at * STEP : mid - Math.sqrt(Math.max(r * r - z * z, 0)), z] }
  /** Which way everything goes there. */
  const flow = (at, lane) => { if (lane === null) return [STEP, 0]; const a = place(at - 0.5, lane), b = place(at + 0.5, lane); return [b[0] - a[0], b[1] - a[1]] }
  /** A course from one stop to another, by how much of it: it leaves as things go there and comes in the same way. */
  const course = (from, to) => { const a = place(...from), b = place(...to), k = to[0] - from[0], u = flow(...from).map((v) => v * 1.15 * k), v = flow(...to).map((q) => q * 1.15 * k); return (t) => { const s = t * t, c = s * t, h = [2 * c - 3 * s + 1, c - 2 * s + t, 3 * s - 2 * c, c - s]; return [0, 1].map((i) => h[0] * a[i] + h[1] * u[i] + h[2] * b[i] + h[3] * v[i]) } }
  const POINTS = 28, line = (from, to) => { const f = course(from, to); return Array.from({ length: POINTS + 1 }, (_, i) => f(i / POINTS)) }
  /** Of a course what lies clear of the marks at both ends of it. */
  const between = (l, end, begin = CLEAR) => { const off = ([x, z], [a, b]) => Math.hypot(x - a, z - b), [a, b] = [l[0], l.at(-1)]; return l.filter((p) => off(p, a) > begin && off(p, b) > end) }
  const { scene, sun } = space, all = new T.Group(), sky = stars(), far = world(act, big), planet = far.w, ice = gap({ act, rows, abreast, STEP, WIDE, HALF, place, course, mid, big, planet, phone, calm, other }), net = lines(), fleet = new Map(), most = rows * abreast + 1; if (act === 2) planet.position.set(mid, -80, 0); else planet.position.set(mid, -big, -big * Math.cos(PITCH) / Math.sin(PITCH));
  const lanes = [...Array(abreast).keys()], stops = Array.from({ length: rows }, (_, r) => lanes.map((l) => place(r + 1, l))).flat().concat([place(0), place(rows + 1)]), near = lanes.flatMap((l) => Array.from({ length: rows * 4 }, (_, i) => place(1 + i / 4, l)))
  const free = (x, z) => Math.min(...stops.map(([a, b]) => Math.hypot(a - x, (b + 40 - z) * 0.8) - 90), ...near.map(([a, b]) => Math.hypot(a - x, b - z)), Math.hypot(mid - x, z) - big - 0.72 * STEP - 150)
  all.add(sky, planet, ...(act === 1 ? [dust(mid, rows, WIDE)] : []), ice.g, net.m, ...(act ? [] : [rocks(26, [-1.4 * STEP, 0.5 * STEP, -2.1 * WIDE, 2.4 * WIDE], 3, free)])) /* rock drifts where no ice is: she comes to it out of the open */; scene.add(all)
  const hers = new Set([her, sun.target, all, ...(ship.stays?.() ?? [])]), away = new Set(), was = { x: her.at0.x, z: her.at0.z, turn: her.at0.turn, near: cam.near, far: cam.far, back: scene.background }
  const v = new T.Vector3(), size = new T.Vector2(), villain = act < 2 ? captains(other, 1) : null /* on the last map he is one of those who wait */, fades = (k) => villain?.stand([{ x: 0, z: 0, turn: 0, size: 1, plain: (other === 'fall' ? 1 : 0.68) * k }]) /* who holds on there is dark himself */; if (villain) { ice.him.add(villain.m); fades(1) }
  const ground = planet.position.clone()
  let W = 1, H = 1, box = [0, 0, 1, 1], span = [0, rows + 1.7], eye = { x: 0, z: 0, far: 6000 }, disc = null, dive = null, goes = null, clock = 0, gone = false, stale = true, painted = '', dims = 1 // stale: the picture is not what it should be. While nothing moves none is drawn
  let hung = false; sky.onBeforeRender = (_, scene, eye) => { if (eye.disc) { const d = eye.disc(disc); hung = true; far.dark = 1 - d.k; hang(far, eye, d) } else if (hung) { hung = false; behind() } } // on the way here from another page it comes from where it lay there (flight.js)
  const map = cam.clone() // the eye that has all of the map: the marks stand where that one sees the stops, wherever the eye is now
  const px = ([x, z], y = 0, by = cam) => { v.set(x, y, z).project(by); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H] }
  function stand(e) { cam.aspect = W / H; cam.near = e.far * 0.12; cam.far = e.far * 6 + 3000; cam.position.set(e.x, Math.sin(PITCH) * e.far, e.z + Math.cos(PITCH) * e.far); cam.lookAt(e.x, 0, e.z); cam.setViewOffset(W, H, (W - box[0] - box[2]) / 2, (H - box[1] - box[3]) / 2, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); R.getDrawingBufferSize(size); const dots = R.getPixelRatio(); net.u.uPage.value.copy(size); net.u.uDots.value = dots; sky.material.uniforms.uDots.value = dots }
  /** The nearest the eye can come so that these columns and all three lanes lie in the free part of the page. */
  function whole() {
    const k = H / 2 / Math.tan(cam.fov * Math.PI / 360), n = Math.sin(PITCH), c = Math.cos(PITCH), x0 = (span[0] - 0.60) * STEP, x1 = (span[1] + 0.62) * STEP, ends = [[x0, -WIDE - 70], [x1, -WIDE - 70], [x0, WIDE + 130], [x1, WIDE + 130]]
    let lo = 600, hi = 20000, best = null
    for (let i = 0; i < 26; i++) { const far = (lo + hi) / 2; let u = (x0 + x1) / 2, w = 0, X = [0, 0], Q = [0, 0]; for (let j = 0; j < 6; j++) { const P = ends.map(([x, z]) => { const q = k / (far - (z - w) * c); return [(x - u) * q, (z - w) * n * q] }); X = [Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0]))]; Q = [Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[1]))]; u += (X[0] + X[1]) / 2 * far / k; w += (Q[0] + Q[1]) / 2 * far / k / n } if (X[1] - X[0] <= box[2] - box[0] && Q[1] - Q[0] <= box[3] - box[1]) { hi = far; best = { x: u, z: w, far } } else lo = far }
    return best ?? { x: (x0 + x1) / 2, z: 0, far: hi }
  }
  /** What she goes toward begins right behind the wall that shuts it in (gap.js), whatever the page is: it lies far below the map, and where its edge is seen depends on the eye. */
  function settles() { stand(eye); planet.scale.setScalar(1); const want = px([(rows + 1) * STEP + 150, 0])[0]; for (let i = 0; i < 5; i++) { planet.position.copy(ground); planet.updateMatrixWorld(true); const d = discOf(far, cam); ground.x += (want - (d.x + 1) * W / 2 + d.r * H / 2) * big / (d.r * H / 2) } }
  const aim = (x = eye.x, z = eye.z, reach = Math.max(1500, eye.far * 0.44)) => space.aim(cam, x, z, reach, { far: 0.3, w: W, h: H, px: 1 })
  /** free: the part of the page the chart has, in pixels: left, top, right, bottom. columns: the first and the last that have to be seen. */
  function fit(free, columns = [0, rows + 1.7]) { R.getSize(size); W = size.x; H = size.y; box = free; span = columns; eye = whole(); settles(); lands(); stale = true; if (moor?.to) { moor.k = 1; moor.opens = null; down() } }
  /** The eye stands beside her and him, or goes to there from the whole map. */
  const down = () => { dives(moor.stop, { turn: moor.she.turn, low: () => moor.side.spec }) }
  const put = (x, z, turn, burn = null) => ship.pose(her, { x, z, turn, burn }), by = () => !!moor && !!dive && moor.to === 1 && moor.k >= 1 && !moor.opens && !moor.side.moves /* the eye stands beside her and him */, moves = () => !!(goes || (dive && !by())), wayOf = (f, k) => { const a = f(Math.max(0, k - 0.01)), b = f(Math.min(1, k + 0.01)); return Math.atan2(b[1] - a[1], b[0] - a[0]) }
  let who = [] // where a captain waits, or lies
  const kind = ({ ship, end }) => (end ? `${ship} ${end.x} ${end.z}` : ship)
  /** Where he is on the map: across her way when he waits, and beside it when she has broken him. */
  const rest = ({ at, lane, end, last }) => { const [x, z] = place(at, lane), [a, b] = flow(at, lane), turn = Math.atan2(b, a) + Math.PI; const { x: to, z: aside } = ice.him.position; return end && last ? [x + 210, z, turn] : end ? [x - 50, z + BESIDE, turn + 0.4] : last && !villain ? [x + to, z + aside, turn + ice.him.rotation.y] /* on the last map he shuts the gap that he lies in: gap.js, shut */ : [x, z, turn] }
  let swung = 0, yields = 0 // he on the last map was out of his place in the last picture; how far those who wait have made way when the last gap is open: then nobody lies in a lane any more
  /** Everybody who waits, each where he is, or one of them on his way: { of, x, z, turn, size }. shown: how much of the others there is. */
  function waits(one = null, shown = 1) {
    for (const [of, h] of fleet) h.stand(who.filter((q) => kind(q) === of && (shown > 0.02 || q === one?.of)).map((q) => { const { at, lane, plain, last, end } = q, k = last ? LAST * (phone ? 1.2 : 1) : small /* no larger on a phone, though it is small there: two of them one after the other are two ships, with the way between them (the lead, 2026-12-23) */; const flung = end && last ? 1 : 0; if (q === one?.of) return { ...one, size: lerp(k, 1, one.k), plain: lerp(plain, end ? 0.7 : 1, one.k), flung: flung * (1 - one.k) }; const [x, z, turn] = rest(q), o = last || end ? 0 : ice.opens; return { x: x - 50 * o, z: z + 1.45 * BESIDE * o /* clear of whoever comes through in his lane */, turn: turn + 0.22 * o, size: k, plain: plain * shown * (1 - 0.4 * o), flung } })); yields = ice.opens
  }
  /** An eye that was told from her, in the world. */
  const from = (q, { x, z, turn }) => { const c = Math.cos(turn), n = Math.sin(turn); return { ...q, at: { x: x + q.ahead * c - q.abeam * n, z: z + q.ahead * n + q.abeam * c }, side: q.side - turn } }
  /** That is the eye now. */
  const sees = (e) => { cam.position.copy(e.position); cam.quaternion.copy(e.quaternion); cam.projectionMatrix.copy(e.projectionMatrix); cam.projectionMatrixInverse.copy(e.projectionMatrixInverse); cam.near = e.near; cam.far = e.far; cam.updateMatrixWorld(true) }
  /** The world of the act lies where a fight has it, so much of it. */
  const seats = (k) => { const m = cam.matrixWorld.elements, there = seat(act, W / H, Math.atan2(m[2], m[0])); far.dark = k; hang(far, cam, { x: lerp(disc.x, there.x, k), y: lerp(disc.y, there.y, k), r: disc.r * (there.r / disc.r) ** k }) }
  /** The eye on its way between the whole map and her, close, as a fight shows her: k 0 to 1. She is on the page where that has her, the world of the act goes to its place behind the board (worlds.js), he goes to where he will lie, and what is only drawn on the map is gone. */
  function comes(k, left = 0) {
    const { at: [x, z], near, page } = dive
    if (near.low) { const she = { x, z, turn: near.turn }; sees(on(beside(stands(map), she), from(near.low(left), she), she, k, 0)) } // where somebody comes before her it goes on down to her bow (entrance.js)
    else { const off = eye.far * (near.far / eye.far) ** k, half = H / 2 / Math.tan(cam.fov * Math.PI / 360), n = Math.sin(PITCH), c = Math.cos(PITCH), Y = lerp(page[1], near.y, k) - (box[1] + box[3]) / 2, back = Y * off / (half * n + Y * c), aside = (lerp(page[0], near.x, k) - (box[0] + box[2]) / 2) * (off - back * c) / half; stand({ x: x - aside, z: z - back, far: off }) }
    seats(k)
    const dim = 1 - smooth(0, 0.55, k), he = near.him && dive.he, his = he && (near.low ? near.him(left) : near.him); net.u.uSeen.value = dim; dims = 1 - smooth(0.30, 0.86, k) /* the ice stays longer than the marks: one sees it open at her bow */; fades(dims); const [a, b, turn] = he ? rest(he) : [], q = he?.last && he.end ? k * k : k /* whoever is parted there is out of the way before the wall behind him is seen */; waits(he && { of: he, k: q, x: lerp(a, x + his.x, q), z: lerp(b, z + his.z, q), turn: turn + wrap(his.turn - turn) * q }, dim); aim(x, z, 1500 * (520 / 1500) ** k)
  }
  /** The world lies on the page where it does, but far away: whoever passes before it is seen, and not cut off at its edge. */
  function behind() { far.dark = 0; hang(far, map, disc) }
  /** Where a stop is on the page when the eye has all of it. */
  function dives(stop, near) { lands(); const [x, z] = place(...stop); dive = { stop, near, at: [x, z], page: px([x, z]), he: who.find((q) => q.at === stop[0] && q.lane === stop[1]), k: 0 } }
  /** The eye has the whole map, and everything lies where it lies there. */
  function lands() { const there = dive?.back?.there; dive = null; planet.position.copy(ground); planet.scale.setScalar(1); planet.updateMatrixWorld(true); net.u.uSeen.value = dims = 1; fades(1); stand(eye); map.copy(cam); disc = discOf(far, cam); behind(); waits(); aim(); there?.() }
  let moor = null // the wreck that lies alongside her, and what hangs over it: alongside.js
  /** What a stop has beyond her, made and put there. comes: where he lay from her in the fight, whose wreck it is. */
  function makes(key, at, lane, what, comes) {
    const [x, z] = place(at, lane), [a, b] = flow(at, lane), turn = Math.atan2(b, a), she = { x, z, turn }, side = (what.place ? there : alongside)({ ship, scene }, { ...what, calm }), [u, v, w] = rest({ at, lane, end: true }), c = Math.cos(turn), n = Math.sin(turn); for (const o of side.objects) hers.add(o)
    side.lies(she, { comes, goes: { x: (u - x) * c + (v - z) * n, z: (v - z) * c - (u - x) * n, turn: w - turn } }); moor = { key, side, she, stop: [at, lane], k: 1, to: 1, opens: null }; return side
  }
  let play = null // something of the page that goes by the clock of the space: { seconds, each, end, t0 }
  const rests = () => !stale && !moves()
  const self = {
    /** For a check: gap.js. */ tells: () => ice.tells(),
    fit, px: (at, lane, x = 0) => { const [a, z] = place(at, lane); return px([a + x, z], 0, map) }, /** Where on the page so many freighters sit fast. */ fast: (at, lane, n) => px(ice.fast(at, lane, n), 0, map), /** Where on the page the last one lies, who is far off, and how long he is. */ get last() { const [x, z] = ice.last, r = HALF * ice.him.scale.x, [a, y] = px([x - r, z], 0, map), [b] = px([x + r, z], 0, map); return [(a + b) / 2, y, b - a] }, /** How long a captain's ship is on the page. */ get him() { const x = HALF * small, z = place(1, 0); return px([z[0] + x, z[1]], 0, map)[0] - px([z[0] - x, z[1]], 0, map)[0] }, get gone() { return gone }, get still() { return rests() && !play },
    /** A picture for a card is taken meanwhile: everybody who is put away for the chart is there again as long as that takes. */
    apart(f) { for (const o of away) o.visible = true; try { return f() } finally { for (const o of away) o.visible = false; stale = true } },
    /** The course between two stops on the page, in pixels. bow: only from there on, for she lies over the beginning of it. */
    way: (from, to, bow = false) => between(line(from, to), to[0] > rows ? 1.7 * CLEAR : CLEAR, bow ? HALF : CLEAR).map((p) => px(p, 0, map)),
    /** ways: [{ from: [at, lane], to: [at, lane], plain: 0 to 1 }]. been: every stop she has been to, in order, and the way she came by before the first. ships: where a captain waits: [{ at, lane, plain, last, ship, end }], end: where he was struck when she broke him, and he lies there. stuck, free, laid: the freighters at the stops, and the plates in the last gap, as gap.js has them. */
    paint(ways, been, ships, { stuck = [], free = [], laid = 0 } = {}) {
      const is = JSON.stringify([ways, been, ships, stuck, free, laid]); if (is === painted) return; painted = is; stale = true
      const gone = (l) => been.some(([at, lane], i) => at === l.from[0] && lane === l.from[1] && been[i + 1]?.[1] === l.to[1] && been[i + 1]?.[0] === l.to[0]); net.draw(ways.filter((l) => !gone(l)).map((l) => ({ way: between(line(l.from, l.to), l.to[0] > rows ? 1.7 * CLEAR : CLEAR), ink: INK.hersToo, plain: 0.16 + 0.50 * l.plain, wide: phone ? 1.1 : 1.5 })))
      for (const q of ships) if (!fleet.has(kind(q))) { const h = captains(q.ship, q.end ? 1 : most, q.end, villain ? undefined : ASIDE); fleet.set(kind(q), h); all.add(h.m) }
      who = ships; if (!dive) waits(); ice.shows({ ways: ways.map((l) => [l.from, l.to]), way: been, stuck, free, laid })
    },
    /** She lies at this stop, her bow the way everything goes there: every course begins so. */
    /** What is bolted to her: on the map she has it as she has it in a match. */
    wears(list, hull = null, of = 0) { if (ship.fit(her, list)) stale = true; if (hull !== null && ship.marks(her, hull, of)) stale = true }, // and what is left of her: her lamps, and how she hangs (../her/lives.js)
    lies(at, lane) { const [x, z] = place(at, lane), [a, b] = flow(at, lane); if (goes || dive) return; if (Math.hypot(her.at0.x - x, her.at0.z - z, wrap(Math.atan2(b, a) - her.at0.turn)) > 0.001) { stale = true; put(x, z, Math.atan2(b, a)) } },
    /** She goes there in so many seconds, and the ice opens before her (gap.js). near: how the fight that waits there will show her, { x, y, far, turn, him } (scene.js, seen and lies): then the eye comes down on her while she goes. what: or what the stop has that she goes to, as `moors` has it, with its key: the eye comes down to that, and it is given back. */
    sails(from, to, seconds, near = null, what = null) { self.now(); self.moors(null); const side = what && makes(what.key, ...to, what); if (side) near = { turn: moor.she.turn, low: () => side.spec }; goes = { f: course(from, to), seconds, t0: null, end: to, near }; if (near) dives(to[0] > rows ? [rows + 1, null] : to, near); ice.goes({ from, to, heard }); return side },
    /** He who held the gap of this act is broken, and those who have followed her go out through it (gap.js). all: it was the last one. */
    leaves: (all) => ice.leaves(all),
    /** The eye is close to her, as a fight has shown her or as an act begins, and draws back to the whole map in so many seconds. there: called when it has all of it, however it came to that. */
    draws(at, lane, seconds, near, there) { self.now(); if (flies()) return there?.() /* the eye is on its way here already, from another page (flight.js) */; dives([at, lane], near); dive.back = { t0: null, seconds, turn: her.at0.turn, there } },
    /** The eye has all of the map. */
    get whole() { return !dive },
    /** How she is seen now, for the fight that comes next. */
    get near() { const [x, y] = px([her.at0.x, her.at0.z]); return { x, y, far: Math.hypot(cam.position.y, Math.cos(PITCH) * cam.position.y / Math.sin(PITCH)), pitch: PITCH } }, shot() { ship.frame(cam, clock); space.render(cam); },
    /** each is told the seconds that have gone by, picture for picture; after so many of them, end. One at a time. */
    plays(seconds, each, end) { play = { seconds, each, end, t0: null } }, stops() { play = null },
    /** What this stop has is seen beyond her, and the eye is there with her: whom she has just beaten (alongside.js), or the place she has come to (there.js). key: which one, what: as those have it. from: how the fight has shown both, for the eye that comes from there; or 'map', and it comes down from the whole of that; or null, and it is there. Null for a key, and all of it is gone. Gives alongside() back. */
    moors(key, at, lane, what, from = null) {
      if (moor && moor.key !== key) { for (const o of moor.side.objects) hers.delete(o); moor.side.leave(); moor = null } stale = true; her.near = !!key /* one looks at her from close by, and her wounds are drawn fine (../her/scars.js) */; if (!key) return null; if (moor) return moor.side; const near = from === 'map' ? null : from, high = from === 'map' && !calm
      self.now(); const side = makes(key, at, lane, what, near?.him), { x, z, turn } = moor.she; moor.k = high ? 0 : 1
      dives([at, lane], near ?? { turn, low: () => side.spec }); if (near && !calm) { put(x, z, near.turn ?? turn); comes(1); moor.opens = { t0: null, turn: near.turn ?? turn, own: beside(stands(cam), { x, z, turn: near.turn ?? turn }) } } else put(x, z, turn); dive.near = { turn, low: () => side.spec }; return side
    },
    /** The eye goes up from there to the whole map, or down to it again. there: called when it is there, however it came to that. */
    rises(up, there) { if (!moor) return there?.(); if (!dive) { if (up) return there?.(); down() } moor.opens = null; moor.to = up ? 0 : 1; moor.there = there; if (calm) self.now() },
    get moored() { return moor?.side ?? null }, /** The eye is there, and not on its way. */ get by() { return !!moor && !!dive && moor.to === 1 },
    /** Whatever goes on is over. */
    now() { ice.now(); if (moor && goes) goes = null; if (moor && dive && !goes) { const { there, she } = moor; put(she.x, she.z, she.turn); moor.opens = moor.there = null; moor.k = moor.to; moor.side.ends(); stale = true; if (moor.to) { there?.(); return } lands(); moor.side.frame(0, clock, 1, 1); return there?.() } if (goes) { const [x, z] = goes.f(1); put(x, z, wayOf(goes.f, 1)); goes = null } else if (dive?.back) put(...dive.at, dive.back.turn); lands(); stale = true },
    frame(dt, time) {
      if (play) { const { seconds, each, end } = play, t = time - (play.t0 ??= time); each?.(Math.min(t, seconds)); if (t >= seconds) { play = null; return end() } }
      if (calm && rests() && !flies()) return; stale = moves() || flies() // and the picture after that way is one more. Else it goes on for as long as somebody looks: everything there is a little alive (pulse.js spares a slow machine)
      clock = time; let way = null
      if (goes) {
        const q = clamp((clock - (goes.t0 ??= clock)) / goes.seconds), k = lerp(q, smooth(0, 1, q), 0.62), [x, z] = goes.f(k), a = wayOf(goes.f, k), { near } = goes; if (near && dive) { const on = slowly(clamp((q - 0.12) / 0.88)); comes(on, (1 - q) * goes.seconds); moor?.side.frame(dt, clock, 1, 1 - on) } // she is under way from the first moment
        put(x, z, near ? a + wrap(near.turn - a) * smooth(0.55, 1, q) : a, smooth(0, 0.22, q) * (near ? 1 : 1 - smooth(0.62, 0.95, q))) /* her engines swell, and are down again before she is there */; way = k; if (q >= 1) goes = null // where it has led to a fight the eye stays with her, until somebody else has the stage
      } else if (dive?.back) { const { t0, seconds, turn } = dive.back, q = clamp((clock - (dive.back.t0 ??= clock)) / seconds), k = 1 - slowly(q); put(...dive.at, turn + wrap((dive.near.turn ?? turn) - turn) * k); comes(k); if (q >= 1) lands() } else if (moor && dive) {
        const { opens, she } = moor; let near = 1; moor.k = clamp(moor.k + (moor.to ? dt : -dt) / RISES)
        if (opens) { const q = clamp((clock - (opens.t0 ??= clock)) / OPENS), now = { ...she, turn: opens.turn + wrap(she.turn - opens.turn) * slowly(q) }; near = slowly(q); put(now.x, now.z, now.turn); sees(on(opens.own, from(moor.side.spec, she), now, near, 0.06)); seats(1); aim(she.x, she.z, 620); if (q >= 1) moor.opens = null } else { put(she.x, she.z, she.turn); comes(slowly(moor.k)) }
        moor.side.frame(dt, clock, near, 1 - moor.k); if (!moor.to && moor.k <= 0) { const { there } = moor; moor.there = null; lands(); there?.() } else if (moor.to && moor.k >= 1 && moor.there) { const { there } = moor; moor.there = null; there() }
      }
      ice.frame(dt, clock, { k: way, dim: dims }); if (!villain && !dive && (swung || ice.him.position.x || ice.opens !== yields)) { swung = ice.him.position.x; waits() } if (!moves() && !calm) her.at0.burn = by() ? 0 : 0.10 + 0.07 * Math.sin(clock * 1.25) // from so high one does not see into her engines: what burns there while she waits comes a little out of them
      for (const o of scene.children) if (o.visible && !o.isLight && !hers.has(o)) { o.visible = false; away.add(o) }
      ship.frame(cam, clock); space.render(cam); if (!self.seen) { self.seen = true; shows() } // the marks wait for the space they stand in
    },
    leave() { gone = true; self.moors(null); for (const o of away) o.visible = true; all.removeFromParent(); all.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); scene.background = was.back; put(was.x, was.z, was.turn); cam.near = was.near; cam.far = was.far },
  }
  return self
}
