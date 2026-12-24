// gap.js: what the game is about, seen on its map by somebody who reads nothing: she opens the ice. (The owner, 2026-12-23: what lies under a game is worked out and then seen.)
// Plates of ice lie between the stops, and the ways are the cracks in them. Where she has gone the crack is a black lane as wide as she is, and it stays. Freighters sit fast in the ice at the stops ahead; those she has come to follow her in the lane, bow to the planet. A wall of ice shuts the act, and whoever holds its end lies in the one opening of it.
// All of it is made from how the run stands (road.js says it, `shows`), and nothing of it is kept anywhere. It belongs to the map (chart.js), which puts `g` into its own group and tells it the time.
import * as T from 'three'
import { clamp, lerp, rnd, smooth } from '../pieces/hulls.js'
import { INK, vec } from '../pieces/palette.js'
import { flat } from '../pieces/worlds.js'

const OPEN = 158, THICK = 66 // half of the opening in the wall; one layer of the wall
const LANE = 68, CRACK = 15 // half as wide as the lane behind her is, for she is that wide; half of a way nobody has gone
/** Act by act: how large a plate is, how much longer along the orbit than across it, how near two seeds may lie and how many are thrown (few: slabs with open space between them), how much space lies round one, how many of a hundred are missing, and how much it moves:
 *  loose plates; a dense field, ridge beside ridge; plates like towns, which grind on each other. */
const ICE = [{ size: 172, thin: 1, apart: 0.56, thrown: 1.5, space: 7, gone: 16, moves: 1 }, { size: 142, thin: 1.9, apart: 0.5, thrown: 4, space: 3, gone: 2, moves: 0.4 }, { size: 236, thin: 1.15, apart: 0.6, thrown: 4, space: 8, gone: 5, moves: 2.4 }]
const FILE = 128, SLOW = 8, LAG = 230 // the freighters behind her: from one to the next; how fast they come on while she lies still, in units a second; how far one lies behind its place when the map is opened
const SEEN = `uniform float uSeen; vec3 seen(vec3 c){ return mix(${vec(INK.space)}, c, uSeen); }`

/** Boxes in one geometry, each with its tone: [x, y, z, long, high, wide, tone]. */
function boxes(list) {
  const P = [], N = [], K = []; for (const [x, y, z, l, h, w, tone] of list) { const b = new T.BoxGeometry(l, h, w).toNonIndexed(), p = b.attributes.position, n = b.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(tone) } b.dispose() }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('tone', new T.Float32BufferAttribute(K, 1)); return g
}
/** One freighter, as long as 1, bow to +x: blunt, a spine and what it carries, and the bridge behind. tone 2: what its engine gives. */
const FREIGHTER = [[0.40, 0, 0, 0.18, 0.20, 0.34, 1], [0, 0, 0, 0.84, 0.10, 0.10, 0.4], [0.21, 0.04, 0, 0.15, 0.22, 0.42, 0.72], [0.03, 0.04, 0, 0.13, 0.22, 0.42, 0.92], [-0.14, 0.04, 0, 0.15, 0.22, 0.42, 0.72], [-0.36, 0.06, 0, 0.20, 0.30, 0.36, 1], [-0.60, 0, 0, 0.30, 0.02, 0.13, 2]]

/** The point of a line that lies nearest: how far away, where, by how much of the line, and which way the line goes there. */
function nearest(line, x, z) {
  let best = 1e9, a = 0, b = 0, k = 0, u = 1, v = 0; const n = line.length - 1
  for (let i = 0; i < n; i++) { const [px, pz] = line[i], dx = line[i + 1][0] - px, dz = line[i + 1][1] - pz, l = dx * dx + dz * dz || 1, t = clamp(((x - px) * dx + (z - pz) * dz) / l), qx = px + dx * t, qz = pz + dz * t, d = (x - qx) ** 2 + (z - qz) ** 2; if (d < best) { best = d; a = qx; b = qz; k = (i + t) / n; const m = Math.sqrt(l); u = dx / m; v = dz / m } }
  return { far: Math.sqrt(best), x: a, z: b, k, u, v }
}
/** Points that are asked for by their place. free: whether none lies nearer than that, which is at most G. */
function spots(G) { const at = new Map(), cell = (x, z) => Math.floor(x / G) * 8192 + Math.floor(z / G); return { put(x, z) { const k = cell(x, z); at.has(k) ? at.get(k).push([x, z]) : at.set(k, [[x, z]]) }, free(x, z, far) { const k = cell(x, z); for (let i = -8192; i < 8193; i += 8192) for (let j = -1; j < 2; j++) for (const [a, b] of at.get(k + i + j) ?? []) if ((a - x) ** 2 + (b - z) ** 2 < far * far) return false; return true } } }
/** The plates as they broke: around each seed all that is nearer to it than to any other. Seeds that lie in pairs, one on each side of a way, have their crack on the way itself. Gives [{ x, z, at: [[x, z]] }]. */
function plates(seeds, size) {
  const S = size * 1.6, box = new Map(), key = (i, j) => i * 4096 + j, put = seeds.map(([x, z], i) => { const k = key(Math.floor(x / S) + 900, Math.floor(z / S) + 900); box.has(k) ? box.get(k).push(i) : box.set(k, [i]); return k })
  return seeds.map(([x, z], me) => {
    const r = size * 0.74, round = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const o of box.get(put[me] + key(i, j)) ?? []) { const d = (seeds[o][0] - x) ** 2 + (seeds[o][1] - z) ** 2; if (o !== me && d < 4.6 * r * r) round.push([d, seeds[o]]) } round.sort((a, b) => a[0] - b[0])
    let at = [[-r, -r * 0.8], [r * 0.9, -r], [r, r * 0.85], [-r * 0.85, r]].map(([a, b]) => [x + a, z + b])
    let most = 9 * r * r; for (const [d, [a, b]] of round) { if (d > 4 * most) break; const mx = (a + x) / 2, mz = (b + z) / 2, nx = a - x, nz = b - z, side = ([p, q]) => (p - mx) * nx + (q - mz) * nz, out = []; at.forEach((p, i) => { const q = at[(i + 1) % at.length], s = side(p), t = side(q); if (s <= 0) out.push(p); if ((s < 0) !== (t < 0)) { const k = s / (s - t); out.push([lerp(p[0], q[0], k), lerp(p[1], q[1], k)]) } }); if (out.length < 3) { at = out; break } if (out.length !== at.length || out.some((p, i) => p !== at[i])) { at = out; most = 0; for (const p of at) most = Math.max(most, (p[0] - x) ** 2 + (p[1] - z) ** 2) } }
    return { x, z, at }
  }).filter((q) => q.at.length > 2)
}

/** Out of the way of a line, to that side of it where the middle of the plate lies. */
const parts = (p, q, line, wide) => { const o = nearest(line, p[0], p[1]); if (o.far >= wide) return p; const s = (q.x - o.x) * -o.v + (q.z - o.z) * o.u < 0 ? -1 : 1, m = s * wide - (p[0] - o.x) * -o.v - (p[1] - o.z) * o.u; return [p[0] - o.v * m, p[1] + o.u * m] }
const ragged = (p, wide) => wide * (0.90 + 0.34 * rnd(Math.round(p[0] * 0.21) * 31 + Math.round(p[1] * 0.21), 84))
/** The ice of an act as it lies there before she comes: [{ x, z, i, at: [[x, z]] }]. ways: every way there is, each as a line; holes: where nothing may lie, [x, z, r]; inside(x, z, i): whether there is ice at all. */
function lies({ ways, holes, inside, box, act }) {
  const { size, thin, apart, thrown, space, gone } = ICE[act], half = size * 0.40, drawn = ways.map((w) => w.map(([x, z]) => [x * thin, z])), seeds = [], taken = spots(size * 0.62), goes = spots(half * 0.8), free = taken.free
  const put = (x, z) => { seeds.push([x, z]); taken.put(x, z) }; for (const w of drawn) for (let i = 1; i < w.length; i++) for (const k of [0, 0.5]) goes.put(lerp(w[i - 1][0], w[i][0], k), lerp(w[i - 1][1], w[i][1], k))
  for (const w of drawn) { let run = size * 0.4; for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], [bx, bz] = w[i], l = Math.hypot(bx - ax, bz - az); run += l; if (run < size * 0.74) continue; run = 0; const u = (bx - ax) / l, v = (bz - az) / l, two = [[bx - v * half, bz + u * half], [bx + v * half, bz - u * half]]; if (two.every(([x, z]) => free(x, z, size * 0.5))) for (const [x, z] of two) put(x, z) } }
  const [x0, x1, z0, z1] = [box[0] * thin, box[1] * thin, box[2], box[3]], many = Math.floor((x1 - x0) * (z1 - z0) / (size * size) * thrown); for (let i = 0; i < many; i++) { const x = lerp(x0, x1, rnd(i, act + 81)), z = lerp(z0, z1, rnd(i, act + 82)); if (free(x, z, size * apart) && goes.free(x, z, half * 0.8)) put(x, z) }
  const all = plates(seeds, size).map((q) => ({ x: q.x / thin, z: q.z, at: q.at.map(([x, z]) => [x / thin, z]) })).filter(({ x, z }, i) => inside(x, z, i) && rnd(i, 83) * 100 > gone)
  // each a little smaller than its place, broken roughly along every way there is, and away from what stands on the map
  const sides = ways.map((w) => [0, 1].flatMap((i) => [Math.min(...w.map((p) => p[i])), Math.max(...w.map((p) => p[i]))])), near = (q, reach) => ways.filter((w, i) => { const [a, b, c, d] = sides[i]; return q.x > a - reach && q.x < b + reach && q.z > c - reach && q.z < d + reach && nearest(w, q.x, q.z).far < reach })
  for (const [i, q] of all.entries()) {
    const mine = near(q, size * 1.5), here = holes.filter(([x, z, r]) => Math.hypot(q.x - x, q.z - z) < r + size), out = []; q.at.forEach((p, k) => { const o = q.at[(k + 1) % q.at.length], l = Math.hypot(o[0] - p[0], o[1] - p[1]), by = mine.length && mine.some((w) => nearest(w, (p[0] + o[0]) / 2, (p[1] + o[1]) / 2).far < 60), n = by ? Math.max(1, Math.round(l / 32)) : 1; for (let j = 0; j < n; j++) out.push([lerp(p[0], o[0], j / n), lerp(p[1], o[1], j / n)]) })
    q.i = i; q.at = out.map((p) => { const l = Math.hypot(p[0] - q.x, p[1] - q.z) || 1, k = Math.max(0.2, 1 - space / l); let o = [q.x + (p[0] - q.x) * k, q.z + (p[1] - q.z) * k]; for (const w of mine) o = parts(o, q, w, ragged(p, CRACK)); for (const [x, z, r] of here) { const d = Math.hypot(o[0] - x, o[1] - z), far = r * (0.92 + 0.22 * rnd(Math.round(p[0] * 0.2) + Math.round(p[1] * 0.2) * 17, 85)); if (d < far) o = d < 1 ? [x + far, z] : [x + (o[0] - x) * far / d, z + (o[1] - z) * far / d] } return o })
  }
  return all
}
let kept = { key: '' } // the ice that was broken last: the map is made anew after every fight, and it is the same ice
/** The field on the map. lane(past, now): where she has gone, and where she goes just now. */
function field(key, how, uSeen) {
  if (kept.key !== key) kept = { key, all: lies(how) }
  const { size, moves } = ICE[how.act], { all } = kept, edges = all.reduce((n, q) => n + q.at.length, 0), V = edges * 9, P = new Float32Array(V * 3), O = new Float32Array(V * 3), A = new Float32Array(V * 4), B = new Float32Array(V * 3), g = new T.BufferGeometry(), HIGH = -44, DEEP = 30
  for (const [k, a, n] of [['position', P, 3], ['opens', O, 3], ['how', A, 4], ['own', B, 3]]) g.setAttribute(k, new T.BufferAttribute(a, n)) // opens: how far it still gives way, and when, by how much of her way; how: how far from the edge, how the edge lies to the sun, the tone of its plate, 1 for its side; own: its plate's middle and number
  const uGone = { value: 9 }, stuff = flat('ice', `attribute vec3 opens, own; attribute vec4 how; varying vec4 vHow; varying float vGlint; uniform float uT, uGone;
    void main(){ float on = smoothstep(0.0, 0.10, uGone - opens.z), n = own.z, w = ${(0.055 * moves).toFixed(4)}; vHow = how; vec3 p = position; p.xz += opens.xy*on; vec2 o = p.xz - own.xy; float a = 0.010*${moves.toFixed(2)}*sin(uT*0.11 + n*2.4), tip = w*sin(uT*0.23 + n*1.7), tilt = w*cos(uT*0.19 + n*2.9);
      p.xz = own.xy + vec2(o.x - o.y*a, o.y + o.x*a) + 2.4*${moves.toFixed(2)}*vec2(sin(uT*0.17 + n), cos(uT*0.14 + n*1.3)); p.y += o.x*tip + o.y*tilt; vGlint = (tilt - tip)/${(0.11 * Math.max(moves, 0.1)).toFixed(4)}; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); }`,
  `varying vec4 vHow; varying float vGlint; ${SEEN} void main(){ float line = 1.0 - smoothstep(3.6, 3.6 + fwidth(vHow.x), vHow.x); vec3 c = mix(${vec(INK.night)}, ${vec(INK.ice)}, vHow.w > 0.5 ? 0.02 : mix(0.12 + 0.10*vHow.z + 0.03*vGlint, 0.22 + 0.36*max(vHow.y, 0.0), line)); gl_FragColor = vec4(seen(c), 1.0); }`, { uniforms: { uSeen, uGone }, with: { side: T.DoubleSide } }), m = new T.Mesh(g, stuff); m.frustumCulled = false; m.renderOrder = -39
  /** past: the lines she has gone; now: the one she goes along now, with how much of it lies before her bow. */
  function lane(past, now = null) {
    let v = 0; const put = (p, y, o, e, sun, tone, side, q) => { P[v * 3] = p[0]; P[v * 3 + 1] = y; P[v * 3 + 2] = p[1]; O[v * 3] = o[0]; O[v * 3 + 1] = o[1]; O[v * 3 + 2] = o[2]; A[v * 4] = e; A[v * 4 + 1] = sun; A[v * 4 + 2] = tone; A[v * 4 + 3] = side; B[v * 3] = q.x; B[v * 3 + 1] = q.z; B[v * 3 + 2] = q.i; v++ }, none = [0, 0, -9]
    for (const q of all) {
      const mine = past.filter((l) => nearest(l, q.x, q.z).far < size * 1.5), next = now && nearest(now.line, q.x, q.z).far < size * 1.5, at = q.at.map((p) => { let o = p; for (const l of mine) o = parts(o, q, l, ragged(p, LANE)); return o }), goes = at.map((p, i) => { if (!next) return none; const o = parts(p, q, now.line, ragged(q.at[i], LANE)); return o === p ? none : [o[0] - p[0], o[1] - p[1], nearest(now.line, p[0], p[1]).k * now.long - now.ahead] })
      const n = at.length, mx = at.reduce((s, p) => s + p[0], 0) / n, mz = at.reduce((s, p) => s + p[1], 0) / n, mid = [mx, mz], tone = rnd(q.i, 86), shift = next ? [goes.reduce((s, o) => s + o[0], 0) / n, goes.reduce((s, o) => s + o[1], 0) / n, Math.min(...goes.map((o) => (o === none ? 9 : o[2])), 9)] : none
      for (let i = 0; i < n; i++) { const a = at[i], b = at[(i + 1) % n], oa = goes[i], ob = goes[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, far = Math.abs((mx - a[0]) * dz - (mz - a[1]) * dx) / l, s = ((a[0] + b[0]) / 2 - mx) * dz - ((a[1] + b[1]) / 2 - mz) * dx < 0 ? -1 : 1, sun = (dz * -0.68 - dx * -0.73) * s / l
        put(mid, HIGH, shift, far, sun, tone, 0, q); put(a, HIGH, oa, 0, sun, tone, 0, q); put(b, HIGH, ob, 0, sun, tone, 0, q); put(a, HIGH, oa, 0, sun, tone, 1, q); put(b, HIGH, ob, 0, sun, tone, 1, q); put(a, HIGH - DEEP, oa, 0, sun, tone, 1, q); put(b, HIGH, ob, 0, sun, tone, 1, q); put(b, HIGH - DEEP, ob, 0, sun, tone, 1, q); put(a, HIGH - DEEP, oa, 0, sun, tone, 1, q) }
    }
    for (const k of ['position', 'opens', 'how', 'own']) g.attributes[k].needsUpdate = true
  }
  return { m, lane, uGone, count: all.length }
}

export function gap({ act, rows, abreast, STEP, WIDE, HALF, place, course, mid, phone, calm }) {
  const g = new T.Group(), uSeen = { value: 1 }, uDots = { value: 1 }, uHigh = { value: 400 }, r0 = mid - (rows + 1) * STEP, LONG = phone ? 104 : 62, M = new T.Object3D() // r0: the orbit the wall stands on; LONG: of a freighter. On a phone it is larger, or it would be dust there

  // ---- the wall: blocks in two layers, all the way across the picture. vNear: under his name it is dark, for that is read
  const blocks = []; for (const layer of [0, 1]) { const r = r0 + (layer - 0.5) * THICK, most = Math.asin(Math.min(0.96, 3.1 * WIDE / r)), first = Math.asin(OPEN / r); for (const side of [-1, 1]) for (let a = first, i = layer * 100 + (side > 0 ? 50 : 0); a < most; i++) { const long = 74 + 58 * rnd(i, act + 21), w = long / r; blocks.push({ r, a: side * (a + w / 2), long: long - 7, i, high: (a === first ? 150 : 84) + 60 * rnd(i, 31) }); a += w } }
  const wall = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), flat('wall', `varying vec3 vP; varying float vI, vNear; float h(float n){ return fract(sin(n*12.9898)*43758.5453); } void main(){ float i = float(gl_InstanceID); vec3 c = sign(position), j = vec3(h(i + c.x*3.1 + c.z*7.7), h(i*1.7 + c.x*5.3 + c.z*2.9), h(i*2.3 + c.z*4.1 + c.x*1.3)) - 0.5; vec4 p = modelMatrix*instanceMatrix*vec4(position + j*vec3(0.16, 0.22, 0.12), 1.0); vP = p.xyz; vI = h(i + 0.5); vNear = instanceMatrix[3].z > 0.0 && instanceMatrix[3].z < ${phone ? '470.0' : '390.0'} ? 0.42 : 1.0; gl_Position = projectionMatrix*viewMatrix*p; }`,
    `varying vec3 vP; varying float vI, vNear; uniform vec3 uSun; ${SEEN} void main(){ vec3 N = normalize(cross(dFdx(vP), dFdy(vP))); if(dot(N, cameraPosition - vP) < 0.0) N = -N; float l = dot(N, uSun); gl_FragColor = vec4(seen(${vec(INK.ice)}*(N.y > 0.7 ? 0.46 + 0.20*vI : l > 0.25 ? 0.78 : 0.18)*vNear), 1.0); }`, { uniforms: { uSeen } }), blocks.length)
  blocks.forEach(({ r, a, long, high }, n) => { M.position.set(mid - r * Math.cos(a), high / 2 - 100, r * Math.sin(a)); M.rotation.set(0, a, 0); M.scale.set(THICK - 7, high, long); M.updateMatrix(); wall.setMatrixAt(n, M.matrix) }); wall.frustumCulled = false; wall.renderOrder = -38

  // ---- the freighters, and the lamp of each
  const MOST = rows * abreast * 3 + 8, ships = new T.InstancedMesh(boxes(FREIGHTER), flat('freighter', `attribute float tone; attribute vec2 how; varying vec3 vN; varying float vTone, vPlain; void main(){ vec3 p = position; vTone = tone; vPlain = how.y; if(tone > 1.5) p.x = -0.45 + (p.x + 0.45)*how.x; vN = normalize(mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p, 1.0); }`,
    `varying vec3 vN; varying float vTone, vPlain; uniform vec3 uSun; ${SEEN} void main(){ gl_FragColor = vec4(seen(mix(${vec(INK.space)}, vTone > 1.5 ? ${vec(INK.fire)} : ${vec(INK.star)}*vTone*(vN.y > 0.7 ? 1.0 : dot(normalize(vN), uSun) > 0.25 ? 0.8 : 0.42), vPlain)), 1.0); }`, { uniforms: { uSeen } }), MOST), how = new T.InstancedBufferAttribute(new Float32Array(MOST * 2), 2) // how: how much its engine gives, and how plainly it is seen
  ships.geometry.setAttribute('how', how); ships.frustumCulled = false; ships.renderOrder = -14; ships.count = 0
  const lampAt = new T.BufferAttribute(new Float32Array(MOST * 3), 3), lampIs = new T.BufferAttribute(new Float32Array(MOST), 1), lampOf = new T.BufferGeometry(); lampOf.setAttribute('position', lampAt); lampOf.setAttribute('plain', lampIs)
  const lamps = new T.Points(lampOf, flat('lamp', `attribute float plain; varying float vPlain; uniform float uDots, uHigh; void main(){ vPlain = plain; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); gl_PointSize = max(${phone ? '7.0' : '9.0'}*uDots, ${(LONG * 0.22).toFixed(1)}*projectionMatrix[1][1]*uHigh/gl_Position.w); }`, `varying float vPlain; ${SEEN} void main(){ float d = length(gl_PointCoord*2.0 - 1.0), a = d < 0.44 ? 1.0 : 0.26*(1.0 - d)/0.56; if(a <= 0.0) discard; gl_FragColor = vec4(${vec(INK.haul)}, a*uSeen*vPlain); }`, { uniforms: { uSeen, uDots, uHigh }, with: { transparent: true, depthTest: false, depthWrite: false } })); lamps.frustumCulled = false; lamps.renderOrder = -13
  lamps.onBeforeRender = (R) => { uDots.value = R.getPixelRatio(); uHigh.value = R.domElement.height / 2 }
  // ---- what crumbles off as the ice gives way: it flies apart at her bow and comes to rest in the lane
  const BITS = 90, bits = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), flat('bits', 'varying vec3 vN; void main(){ vN = normalize(mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position, 1.0); }', `varying vec3 vN; uniform vec3 uSun; ${SEEN} void main(){ gl_FragColor = vec4(seen(mix(${vec(INK.night)}, ${vec(INK.ice)}, vN.y > 0.6 ? 0.62 : dot(normalize(vN), uSun) > 0.2 ? 0.9 : 0.16)), 1.0); }`, { uniforms: { uSeen } }), BITS); bits.frustumCulled = false; bits.renderOrder = -37; bits.count = 0
  g.add(wall, ships, lamps, bits)

  // ---- where she has gone, as one long line
  const POINTS = 24, run = (from, to) => { if (from[0] < 0) return [[-2.2 * STEP, 0], place(0)]; const f = course(from, to); return Array.from({ length: POINTS + 1 }, (_, i) => f(i / POINTS)) }
  const on = (l, by) => { const [a, b] = l.at(-2), [x, z] = l.at(-1), d = Math.hypot(x - a, z - b) || 1; return [...l, [x + (x - a) / d * by, z + (z - b) / d * by]] }, long = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0)
  let trail = [], sums = [0], ice = null, ways = '', is = { way: [], stuck: [], free: [] }, trip = null, file = [], shown = false // trail: the points of her lane, sums: how far each lies along it; file: the freighters behind her, the nearest first; trip: she is on her way now
  const measure = () => { sums = [0]; for (let i = 1; i < trail.length; i++) sums.push(sums[i - 1] + Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1])) }
  /** Where one lies who has come so far along the lane, and how. */
  const along = (s) => { let i = sums.length - 1; while (i > 1 && sums[i - 1] > s) i--; const a = trail[i - 1], b = trail[i], k = (s - sums[i - 1]) / (sums[i] - sums[i - 1] || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])] }
  /** Where a freighter sits fast at a stop: beyond the mark of it and clear of its ways. On a phone nearer to it and at its side, for there the names of the next lane stand close above. */
  const berth = (at, lane, i) => { const [x, z] = place(at, lane); const q = rnd(at * 7 + (lane ?? 0), act + 75); return phone ? [x + 150 + 22 * q + i * 24, z - 84 - 24 * q - i * 52] : [x + 120 * q - 50 + i * 86, z - 134 - 30 * rnd(at * 7 + (lane ?? 0) + i, 76)] }
  /** They press on and are held: one after another gives a push, goes a little forward, and slides slowly back. */
  const press = (i, t) => { if (calm) return [0, 0.5]; const f = (t / 6.4 + rnd(i, 72)) % 1; return [13 * (smooth(0, 0.22, f) - smooth(0.36, 1, f)), smooth(0, 0.07, f) * (1 - smooth(0.16, 0.34, f))] }
  const goal = (j, head) => head - HALF - 0.5 * LONG - 60 - j * (FILE + (LONG - 62) * 0.8)
  function stand(clock) {
    let n = 0; const put = (x, z, turn, burn, plain) => { if (n >= MOST) return; M.position.set(x, 6, z); M.rotation.set(0, -turn, 0); M.scale.setScalar(LONG); M.updateMatrix(); ships.setMatrixAt(n, M.matrix); how.setXY(n, burn, plain); lampAt.setXYZ(n, x + LONG * 0.12, 22, z); lampIs.setX(n, plain); n++ }
    const past = is.way.length ? is.way.at(-1)[0] : 0
    for (const [at, lane, count] of is.stuck) for (let i = 0; i < count; i++) { const [x, z] = berth(at, lane, i), [on, burn] = press(at * 7 + lane * 3 + i, clock); put(x + on, z, 0, 0.2 + burn, at > past ? 1 : 0.42) }
    for (const q of file) { const [x, z, turn] = along(Math.max(q.s, 0)), b = smooth(0, 1, q.b); put(lerp(q.from?.[0] ?? x, x, b), lerp(q.from?.[1] ?? z, z, b), turn * b, 0.35 + clamp(q.v / 150, 0, 1.2), clamp((q.s + 40) / 40)) }
    ships.count = n; lampOf.setDrawRange(0, n); ships.instanceMatrix.needsUpdate = how.needsUpdate = lampAt.needsUpdate = lampIs.needsUpdate = true
  }
  /** f: the course she is on; k: how much of it she has gone; ahead: how much of it lies under her bow. */
  function crumbs(k) {
    const { f, ahead } = trip; bits.count = BITS
    for (let i = 0; i < BITS; i++) { const at = (i + rnd(i, 91)) / BITS * 1.06, t = (k + ahead - at) / 0.42, [x, z] = f(clamp(at)), [a, b] = f(clamp(at + 0.01)), [c, d] = f(clamp(at - 0.01)), l = Math.hypot(a - c, b - d) || 1, side = i % 2 ? 1 : -1, go = 1 - Math.exp(-3 * Math.max(t, 0)), off = side * (18 + go * (30 + 60 * rnd(i, 92))), on = go * 50 * rnd(i, 93)
      M.position.set(x + (a - c) / l * on - (b - d) / l * off, -30 + 90 * rnd(i, 94) * go * (1 - go), z + (b - d) / l * on + (a - c) / l * off); M.rotation.set(rnd(i, 95) * 6 + 5 * go, rnd(i, 96) * 6 + 4 * go, 0); M.scale.setScalar(t <= 0 ? 0 : (3 + 11 * rnd(i, 97) ** 2) * (1 - smooth(0.7, 1.7, t))); M.updateMatrix(); bits.setMatrixAt(i, M.matrix) } bits.instanceMatrix.needsUpdate = true
  }
  const lines = () => is.way.slice(1).map((to, i) => on(run(is.way[i], to), HALF + 26))
  return {
    g,
    /** For a check: how many follow her, how many sit fast, and how near to the middle of her lane the ice comes, in units. */
    tells() { const p = ice.m.geometry.attributes.position; let clear = 1e9; const way = lines(); for (let i = 0; i < p.count; i += 9) for (const l of way) clear = Math.min(clear, nearest(l, p.getX(i + 1), p.getZ(i + 1)).far); return { file: file.length, fast: is.stuck.reduce((n, q) => n + q[2], 0), clear: Math.round(clear) } },
    /** How it stands, whatever came before. ways: every way there is, [[from, to]]; way: every stop she has been to, in order, and whence she came; stuck: the freighters that still sit fast, [[at, lane, how many]]; free: those of the stops she has cleared, the same way. */
    shows(now) {
      const same = JSON.stringify(now); if (same === shown) return; const first = !shown; shown = same; is = now; trip = null; bits.count = 0
      if (JSON.stringify(now.ways) !== ways) { ways = JSON.stringify(now.ways); ice?.m.removeFromParent(); ice?.m.geometry.dispose(); const x0 = act ? -1.7 * STEP : 0.36 * STEP, sit = [...now.stuck, ...now.free ?? []].flatMap(([at, lane, n]) => Array.from({ length: n }, (_, i) => [...berth(at, lane, i), LONG * 0.62])), stops = [...new Set(now.ways.flat().map((q) => q.join()))].map((q) => q.split(',')).map(([at, lane]) => [...place(+at, lane === '' ? null : +lane), +at > rows ? OPEN : phone ? 118 : 86])
        ice = field(`${act} ${phone} ${ways} ${sit}`, { ways: now.ways.map(([a, b]) => run(a, b)), holes: [...stops, ...sit], act, box: [x0, (rows + 1.6) * STEP, -1440, 1500], inside: (x, z, i) => mid - Math.hypot(mid - x, z) > x0 + 0.5 * STEP * rnd(i, 87) && Math.hypot(mid - x, z) > r0 + THICK + 30 && Math.abs(z) < 1130 + 330 * rnd(i, 88) }, uSeen); g.add(ice.m) }
      ice.lane(lines()); ice.uGone.value = 9; trail = is.way.slice(1).flatMap((to, i) => run(is.way[i], to).slice(i ? 1 : 0)); if (trail.length < 2) trail = [[-2.2 * STEP, 0], place(0)]; measure(); const head = sums.at(-1)
      const old = new Map(file.map((q) => [q.key, q])); file = [...is.free ?? []].reverse().flatMap(([at, lane, n]) => Array.from({ length: n }, (_, i) => ({ key: `${at}.${lane}.${i}`, at, lane, i }))).map((q, j) => old.get(q.key) ?? { ...q, s: goal(j, head) - (calm ? 0 : first ? LAG * (0.7 + 0.5 * rnd(j, 74)) : 60), v: 0, b: first || calm ? 1 : 0, from: berth(q.at, q.lane, q.i) }); stand(0)
    },
    /** She goes from one stop to the next now. */
    goes({ from, to }) { const l = run(from, to), whole = on(l, HALF + 26), n = long(l); trip = { base: sums.at(-1), long: n, f: course(from, to), ahead: (HALF + 20) / n }; ice?.lane(lines(), { line: whole, long: long(whole) / n, ahead: trip.ahead }); if (ice) ice.uGone.value = 0; trail = [...trail, ...l.slice(1)]; measure() },
    /** Whatever goes on is over. */
    now() { if (!trip) return; trip = null; if (ice) ice.uGone.value = 9; bits.count = 0 },
    /** k: how much of her way she has gone, null while she lies still; dim: 1 on the map, 0 where the eye is down with her. */
    frame(dt, clock, { k = null, dim = 1 } = {}) {
      uSeen.value = dim; g.visible = dim > 0.004; if (ice) ice.uGone.value = k ?? 9; if (trip && k !== null) crumbs(k)
      const head = trip ? trip.base + trip.long * (k ?? 1) : sums.at(-1); if (!calm) file.forEach((q, j) => { const left = goal(j, head) - q.s; q.v = left <= 0 ? 0 : left > LAG ? SLOW + (left - LAG) * 2.2 : SLOW * left / LAG; q.s += Math.min(q.v * dt, Math.max(left, 0)); q.b = Math.min(1, q.b + dt / 1.6) }); stand(clock)
    },
  }
}
