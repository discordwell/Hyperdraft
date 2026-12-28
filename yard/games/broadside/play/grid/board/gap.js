// gap.js: what the game is about, seen on its map by somebody who reads nothing: she opens the ice. (The owner, 2026-12-23: what lies under a game is worked out and then seen.)
// Plates of ice lie between the stops, and the ways are the cracks in them. Where she has gone the crack is a black lane as wide as she is, and it stays. Freighters sit fast in the ice at the stops ahead; those she has come to follow her in the lane, bow to the planet. A wall of ice shuts the act, and whoever holds its end lies in the one opening of it.
// All of it is made from how the run stands (road.js says it, `shows`), and nothing of it is kept anywhere. It belongs to the map (chart.js), which puts `g` into its own group and tells it the time.
import * as T from 'three'
import { clamp, lerp, rnd, smooth } from '../pieces/hulls.js'
import { INK, vec } from '../pieces/palette.js'
import { U } from '../her/look.js'
import { ACTS } from '../../run/table.mjs'
import { flat } from '../pieces/worlds.js'

const OPEN = 158, THICK = 66 // half of the opening in the wall; one layer of the wall
const OF = ACTS.reduce((n, a) => n + a.rows, 0), PLATE = (i) => 38 + 68 * Math.max(0, 1 - Math.floor(i / 2) / 3) // how many plates he pushes into the last gap in a run: one for every stop (../../run/table.mjs, ACTS); how wide one of them is: the first are the widest, so that whoever has just begun sees that it closes (the lead, 2026-12-24)
const LANE = 68, CRACK = 15 // half as wide as the lane behind her is, for she is that wide; half of a way nobody has gone
/** Act by act: how large a plate is, how much longer along the orbit than across it, how near two seeds may lie and how many are thrown (few: slabs with open space between them), how much space lies round one and how many of a hundred are missing, at the left end of the act and before its wall, how many are large, how much it moves, and how thick it is:
 *  loose plates; a dense field of thick ones (dense by that, and not by smaller pieces: the lead, 2026-12-24); plates like towns, which grind on each other. */
const ICE = [{ size: 132, thin: 1, apart: 0.56, thrown: 2.4, space: [15, 2], gone: [26, 0], large: 13, moves: 1 }, { size: 205, thin: 1.3, apart: 0.5, thrown: 4, space: [7, 3], gone: [4, 0], large: 12, moves: 0.4, deep: 62 }, { size: 184, thin: 1.15, apart: 0.6, thrown: 4, space: [11, 5], gone: [8, 2], large: 10, moves: 2.4 }]
const FILE = 128, SLOW = 8, LAG = 230, ALL = 430 // the freighters behind her: from one to the next; how fast they come on while she lies still, in units a second; how far one lies behind its place when the map is opened; how fast all of them go when the last way is open
const SEEN = `uniform float uSeen; vec3 seen(vec3 c){ return mix(${vec(INK.space)}, c, uSeen); }`

/** Boxes in one geometry, each with its tone: [x, y, z, long, high, wide, tone], and at its front end so much narrower: thin. */
function boxes(list) {
  const P = [], N = [], K = []; for (const [x, y, z, l, h, w, tone, thin = 1] of list) { const b = new T.BoxGeometry(l, h, w).toNonIndexed(), p = b.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) > 0) p.setZ(i, p.getZ(i) * thin); b.computeVertexNormals(); const n = b.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(tone) } b.dispose() }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('tone', new T.Float32BufferAttribute(K, 1)); return g
}
/** One freighter, as long as 1, bow to +x, as it is in the pictures (../pieces/places.js, freighter): pale, and drawn so that one knows a ship by it where it is no longer than a word: a bow that narrows, two dark holds, and behind them its bridge with the lamp on it. tone 2: what its engine gives. */
const FREIGHTER = [[0.38, 0, 0, 0.24, 0.20, 0.44, 1, 0.3], [0, -0.03, 0, 0.58, 0.14, 0.44, 1], [0.15, 0.06, 0, 0.17, 0.08, 0.22, 0.5], [-0.07, 0.06, 0, 0.17, 0.08, 0.22, 0.5], [-0.32, 0.08, 0, 0.22, 0.32, 0.44, 1], [-0.45, 0, 0, 0.08, 0.14, 0.24, 0.45], [-0.64, 0, 0, 0.30, 0.02, 0.13, 2]], LAMP = -0.31

/** The point of a line that lies nearest: how far away, where, by how much of the line, and which way the line goes there. */
function nearest(line, x, z) {
  let best = 1e9, a = 0, b = 0, k = 0, u = 1, v = 0; const n = line.length - 1
  for (let i = 0; i < n; i++) { const [px, pz] = line[i], dx = line[i + 1][0] - px, dz = line[i + 1][1] - pz, l = dx * dx + dz * dz || 1, t = clamp(((x - px) * dx + (z - pz) * dz) / l), qx = px + dx * t, qz = pz + dz * t, d = (x - qx) ** 2 + (z - qz) ** 2; if (d < best) { best = d; a = qx; b = qz; k = (i + t) / n; const m = Math.sqrt(l); u = dx / m; v = dz / m } }
  return { far: Math.sqrt(best), x: a, z: b, k, u, v }
}
/** Points that are asked for by their place. free: whether none lies nearer than that, which is at most G. */
function spots(G) { const at = new Map(), cell = (x, z) => Math.floor(x / G) * 8192 + Math.floor(z / G); return { put(x, z) { const k = cell(x, z); at.has(k) ? at.get(k).push([x, z]) : at.set(k, [[x, z]]) }, free(x, z, far) { const k = cell(x, z); for (let i = -8192; i < 8193; i += 8192) for (let j = -1; j < 2; j++) for (const [a, b] of at.get(k + i + j) ?? []) if ((a - x) ** 2 + (b - z) ** 2 < far * far) return false; return true } } }
/** The plates as they broke: around each seed all that is nearer to it than to any other. Seeds that lie in pairs, one on each side of a way, have their crack on the way itself. Gives [{ me, at: [[x, z, who]] }]: me, who: which seed it is, and which lies beyond the edge that begins there. */
function plates(seeds, size) {
  const S = size * 1.6, box = new Map(), key = (i, j) => i * 4096 + j, put = seeds.map(([x, z], i) => { const k = key(Math.floor(x / S) + 900, Math.floor(z / S) + 900); box.has(k) ? box.get(k).push(i) : box.set(k, [i]); return k })
  return seeds.map(([x, z], me) => {
    const r = size * 0.74, round = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const o of box.get(put[me] + key(i, j)) ?? []) { const d = (seeds[o][0] - x) ** 2 + (seeds[o][1] - z) ** 2; if (o !== me && d < 4.6 * r * r) round.push([d, seeds[o], o]) } round.sort((a, b) => a[0] - b[0])
    let at = [[-r, -r * 0.8], [r * 0.9, -r], [r, r * 0.85], [-r * 0.85, r]].map(([a, b]) => [x + a, z + b, -1])
    let most = 9 * r * r; for (const [d, [a, b], who] of round) { if (d > 4 * most) break; const mx = (a + x) / 2, mz = (b + z) / 2, nx = a - x, nz = b - z, side = ([p, q]) => (p - mx) * nx + (q - mz) * nz, out = []; at.forEach((p, i) => { const q = at[(i + 1) % at.length], s = side(p), t = side(q); if (s <= 0) out.push(p); if ((s < 0) !== (t < 0)) { const k = s / (s - t); out.push([lerp(p[0], q[0], k), lerp(p[1], q[1], k), s <= 0 ? who : p[2]]) } }); if (out.length < 3) { at = out; break } if (out.length !== at.length || out.some((p, i) => p !== at[i])) { at = out; most = 0; for (const p of at) most = Math.max(most, (p[0] - x) ** 2 + (p[1] - z) ** 2) } }
    return { me, at }
  }).filter((q) => q.at.length > 2)
}

/** Whether a line lies between two points. */
const between = (line, a, b) => { const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0; for (let i = 1; i < line.length; i++) if (side(a, b, line[i - 1]) !== side(a, b, line[i]) && side(line[i - 1], line[i], a) !== side(line[i - 1], line[i], b)) return true; return false }
/** Out of the way of a line, to that side of it where the middle of the plate lies. thin: the line ends in a point, over so many units. */
const parts = (p, q, line, wide, thin) => { const o = nearest(line, p[0], p[1]); if (thin) wide *= 0.08 + 0.92 * smooth(0.10, 0.85, (1 - o.k) * (line[1][0] - line[0][0]) / thin); const s = (q.x - o.x) * -o.v + (q.z - o.z) * o.u < 0 ? -1 : 1, d = (p[0] - o.x) * -o.v + (p[1] - o.z) * o.u, m = s * wide - d; if (o.far >= wide && (d * s >= 0 || !between(line, [q.x, q.z], p))) return p; /* and no plate lies across it */ return [p[0] - o.v * m, p[1] + o.u * m] }
const ragged = (p, wide) => wide * (0.90 + 0.34 * rnd(Math.round(p[0] * 0.21) * 31 + Math.round(p[1] * 0.21), 84))
/** The ice of an act as it lies there before she comes: [{ x, z, i, mx, mz, at: [[x, z, crack]] }]. x, z, i: the middle and the number of the plate it is part of: a large plate is several that hold together, and between two of them runs a hairline (crack 1) or nothing (2). mx, mz: its own middle.
 *  ways: every way there is, each as a line; slits: the cracks in which freighters sit fast, each as a line to where it ends before a bow, for freighters so `long`; holes: where nothing may lie, [x, z, r]; inside(x, z, i): whether there is ice at all. */
function lies({ ways = [], slits = [], long = 0, holes = [], inside, box, act, ice = ICE[act] }) {
  const wide = 0.44 * long, { size, thin, apart, thrown, space, gone, large } = ice, half = size * 0.40, drawn = [...ways, ...slits].map((w) => w.map(([x, z]) => [x * thin, z])), seeds = holes.map(([x, z]) => [x * thin, z]) /* what would lie in a hole is left out */, taken = spots(size * 0.62), goes = spots(half * 0.8), free = taken.free, on = (pair, x) => lerp(pair[0], pair[1], clamp((x - box[0]) / (box[1] - box[0])))
  const put = (x, z) => { if (holes.some(([a, b, r]) => Math.hypot(a - x / thin, b - z) < r)) return; seeds.push([x, z]); taken.put(x, z) }; for (const w of drawn) for (let i = 1; i < w.length; i++) for (const k of [0, 0.5]) goes.put(lerp(w[i - 1][0], w[i][0], k), lerp(w[i - 1][1], w[i][1], k))
  for (const w of slits) for (const k of [0.2, 0.52, 0.84]) for (const s of [-1, 1]) put(lerp(w[0][0], w[1][0], k) * thin, w[0][1] + s * Math.min(half * 0.8, wide * 2.4))
  for (const w of drawn.slice(0, ways.length)) { let run = size * 0.4; for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], [bx, bz] = w[i], l = Math.hypot(bx - ax, bz - az); run += l; if (run < size * 0.74) continue; run = 0; const u = (bx - ax) / l, v = (bz - az) / l, two = [[bx - v * half, bz + u * half], [bx + v * half, bz - u * half]]; if (two.every(([x, z]) => free(x, z, size * 0.5))) for (const [x, z] of two) put(x, z) } }
  const [x0, x1, z0, z1] = [box[0] * thin, box[1] * thin, box[2], box[3]], many = Math.floor((x1 - x0) * (z1 - z0) / (size * size) * thrown)
  // a few large ones, wherever no way runs through them, and round each of them what broke off
  const big = [], held = []; for (let i = 0; i < many; i++) { const x = lerp(x0, x1, rnd(i, act + 71)), z = lerp(z0, z1, rnd(i, act + 72)), r = size * (0.84 + 0.40 * rnd(i, 73)); if (rnd(i, 70) * 100 < large && big.every(([a, b, q]) => Math.hypot(a - x, b - z) > r + q + size * 0.7) && goes.free(x, z, half * 0.8) && !drawn.some((w) => nearest(w, x, z).far < size * 0.5)) big.push([x, z, r]) }
  for (const [n, [x, z, r]] of big.entries()) for (let i = 0; i < 9; i++) { const a = rnd(n * 9 + Math.floor(i / 3), 77) * 6.283 + (i % 3) * 0.19, q = r + size * (0.22 + 0.20 * rnd(n * 9 + i, 78)), u = x + q * Math.cos(a), v = z + q * Math.sin(a); if (free(u, v, size * 0.17) && goes.free(u, v, half * 0.8)) put(u, v) }
  for (let i = 0; i < many; i++) { const x = lerp(x0, x1, rnd(i, act + 81)), z = lerp(z0, z1, rnd(i, act + 82)); if (free(x, z, size * apart * (0.8 + 0.5 * rnd(i, 79))) && goes.free(x, z, half * 0.8)) put(x, z) }
  for (const [x, z, r] of big) held.push([x, z, r]); const hold = seeds.map(([x, z]) => held.findIndex(([a, b, r]) => Math.hypot(a - x, b - z) < r && !drawn.some((w) => between(w, [a, b], [x, z]))))
  const all = plates(seeds, size).filter(({ me }) => me >= holes.length).map(({ me, at }) => { const [mx, mz] = seeds[me], h = hold[me], [x, z] = h < 0 ? [mx, mz] : held[h]; return { x: x / thin, z, i: h < 0 ? me : 5000 + h, h, mx: mx / thin, mz, at: at.map(([a, b, who]) => [a / thin, b, h >= 0 && who >= 0 && hold[who] === h ? (rnd(Math.min(me, who) * 7 + Math.max(me, who), 69) < 0.4 ? 1 : 2) : 0]) } })
    .filter((q) => inside(q.x, q.z, q.i) && (q.h >= 0 || rnd(q.i, 83) * 100 > on(gone, q.x) || ways.some((w) => nearest(w, q.x, q.z).far < size * 0.7)))
  // each a little smaller than its place, broken roughly along every way there is, and away from what stands on the map
  const sides = ways.map((w) => [0, 1].flatMap((i) => [Math.min(...w.map((p) => p[i])), Math.max(...w.map((p) => p[i]))])), near = (q, reach) => ways.filter((w, i) => { const [a, b, c, d] = sides[i]; return q.mx > a - reach && q.mx < b + reach && q.mz > c - reach && q.mz < d + reach && nearest(w, q.mx, q.mz).far < reach })
  for (const q of all) {
    const mine = near(q, size * 1.6), tight = slits.filter((w) => nearest(w, q.mx, q.mz).far < size * 1.6), here = holes.filter(([x, z, r]) => Math.hypot(q.mx - x, q.mz - z) < r + size), out = []; q.at.forEach((p, k) => { const o = q.at[(k + 1) % q.at.length], l = Math.hypot(o[0] - p[0], o[1] - p[1]), mid = [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2], by = mine.some((w) => nearest(w, ...mid).far < 60) || tight.some((w) => nearest(w, ...mid).far < wide + 24) || here.some(([x, z, r]) => Math.hypot(mid[0] - x, mid[1] - z) < r + 0.5 * l), n = by ? Math.max(1, Math.round(l / (tight.length ? 20 : 32))) : 1; for (let j = 0; j < n; j++) out.push([lerp(p[0], o[0], j / n), lerp(p[1], o[1], j / n), p[2]]) })
    q.at = out.map((p) => { const l = Math.hypot(p[0] - q.x, p[1] - q.z) || 1, k = Math.max(0.2, 1 - on(space, q.x) / l); let o = [q.x + (p[0] - q.x) * k, q.z + (p[1] - q.z) * k]; for (const w of mine) o = parts(o, q, w, ragged(p, CRACK)); for (const w of tight) o = parts(o, q, w, ragged(p, wide), long); for (const [x, z, r] of here) { const d = Math.hypot(o[0] - x, o[1] - z), far = r * (0.92 + 0.22 * rnd(Math.round(p[0] * 0.2) + Math.round(p[1] * 0.2) * 17, 85)); if (d < far) o = d < 1 ? [x + far, z] : [x + (o[0] - x) * far / d, z + (o[1] - z) * far / d] } return [o[0], o[1], p[2]] })
  }
  return all
}
let kept = { key: '' } // the ice that was broken last: the map is made anew after every fight, and it is the same ice
/** The field on the map. lane(past, now): where she has gone, and where she goes just now.
 *  Or a wall of the same plates, as the first page has it (titleGap.js), how.stands: the light comes from above, so that one sees how thick it is; how.ice: of its own kind; how.light: so much paler; how.all: these plates, and none that are thrown. */
export function field(key, how, uSeen) {
  if (!how.all && kept.key !== key) kept = { key, all: lies(how) }
  const { size, moves, deep: DEEP = 30 } = how.ice ?? ICE[how.act], all = how.all ?? kept.all, edges = all.reduce((n, q) => n + q.at.length, 0), V = edges * 9, P = new Float32Array(V * 3), O = new Float32Array(V * 3), A = new Float32Array(V * 4), B = new Float32Array(V * 3), g = new T.BufferGeometry(), HIGH = -44
  for (const [k, a, n] of [['position', P, 3], ['opens', O, 3], ['how', A, 4], ['own', B, 3]]) g.setAttribute(k, new T.BufferAttribute(a, n)) // opens: how far it still gives way, and when, by how much of her way; how: how far from the edge, how the edge lies to the sun (-9: a hairline in a plate, -5: no edge at all), the tone of its plate, 1 for its side and -1 where the break is fresh, along her lane; own: its plate's middle and number
  const uGone = { value: 9 }, stuff = flat('ice', `attribute vec3 opens, own; attribute vec4 how; varying vec4 vHow; varying float vGlint; uniform float uT, uGone;
    void main(){ float on = smoothstep(0.0, 0.10, uGone - opens.z), n = own.z, w = ${(0.055 * moves).toFixed(4)}; vHow = how; if(how.w < 0.5) vHow.w = min(how.w, -on*step(1.0, abs(opens.x) + abs(opens.y))*step(how.x, 0.0)); vec3 p = position; p.xz += opens.xy*on; vec2 o = p.xz - own.xy; float a = 0.010*${moves.toFixed(2)}*sin(uT*0.11 + n*2.4), tip = w*sin(uT*0.23 + n*1.7), tilt = w*cos(uT*0.19 + n*2.9);
      p.xz = own.xy + vec2(o.x - o.y*a, o.y + o.x*a) + 2.4*${moves.toFixed(2)}*vec2(sin(uT*0.17 + n), cos(uT*0.14 + n*1.3)); p.y += o.x*tip + o.y*tilt; vGlint = (tilt - tip)/${(0.11 * Math.max(moves, 0.1)).toFixed(4)}; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.0); }`,
  `varying vec4 vHow; varying float vGlint; ${SEEN} void main(){ float fresh = clamp(-vHow.w, 0.0, 1.0), wide = vHow.y < -8.0 ? ${how.stands ? '0.7' : '1.1'} : ${how.stands ? '1.2' : '2.4'} + 2.6*fresh, line = 1.0 - smoothstep(wide, wide + fwidth(vHow.x), vHow.x), lit = smoothstep(0.05, 0.75, vHow.y); /* a thin pale edge only where the light strikes, brightest where she broke it: ice, and no stone (the lead, 2026-12-24) */
    vec3 c = mix(${vec(INK.night)}, ${vec(INK.ice)}, vHow.w > 0.5 ? ${how.stands ? 'mix(0.05, 0.62, smoothstep(0.30, 0.34, vHow.y))' : how.act === 1 ? '0.055' : '0.02'} : vHow.y < -8.0 && line > 0.0 ? mix(0.15, 0.0, line) : ${(0.12 + (how.light ?? 0)).toFixed(2)} + 0.10*vHow.z + 0.03*vGlint); if(vHow.w <= 0.5) c = mix(c, mix(${vec(INK.ice)}, ${vec(INK.star)}, 0.6), line*lit*(${how.act === 1 ? '0.50' : '0.42'} + 0.50*fresh)); gl_FragColor = vec4(seen(c), 1.0); }`, { uniforms: { uSeen, uGone }, with: { side: T.DoubleSide } }), m = new T.Mesh(g, stuff); m.frustumCulled = false; m.renderOrder = -39
  /** past: the lines she has gone; now: the one she goes along now, with how much of it lies before her bow; or every: all there are, which give way one after another, `when` a place does. */
  function lane(past, now = null, every = null, when = null) {
    let v = 0; const put = (p, y, o, e, sun, tone, side, q) => { P[v * 3] = p[0]; P[v * 3 + 1] = y; P[v * 3 + 2] = p[1]; O[v * 3] = o[0]; O[v * 3 + 1] = o[1]; O[v * 3 + 2] = o[2]; A[v * 4] = e; A[v * 4 + 1] = sun; A[v * 4 + 2] = tone; A[v * 4 + 3] = side; B[v * 3] = q.x; B[v * 3 + 1] = q.z; B[v * 3 + 2] = q.i; v++ }, none = [0, 0, -9]
    for (const q of all) {
      const mine = past.filter((l) => nearest(l, q.mx, q.mz).far < size * 1.6), opens = (now ? [now.line] : every ?? []).filter((l) => nearest(l, q.mx, q.mz).far < size * 1.6), next = opens.length, at = q.at.map((p) => { let o = p; for (const l of mine.length > 1 ? [...mine, ...mine] : mine) o = parts(o, q, l, ragged(p, LANE)); return o }), fresh = at.map((p, i) => (p === q.at[i] ? 0 : -1)), goes = at.map((p, i) => { if (!next) return none; let o = p; for (const l of next > 1 ? [...opens, ...opens] : opens) o = parts(o, q, l, ragged(q.at[i], LANE)); return o === p ? none : [o[0] - p[0], o[1] - p[1], every ? when(p[0]) : nearest(now.line, p[0], p[1]).k * now.long - now.ahead] })
      if (mine.length > 1 && at.some((p) => mine.some((l) => nearest(l, p[0], p[1]).far < LANE * 0.6))) continue // between two lanes nothing is left of it
      const n = at.length, mx = at.reduce((s, p) => s + p[0], 0) / n, mz = at.reduce((s, p) => s + p[1], 0) / n, mid = [mx, mz], tone = rnd(q.i, 86), shift = next ? [goes.reduce((s, o) => s + o[0], 0) / n, goes.reduce((s, o) => s + o[1], 0) / n, Math.min(...goes.map((o) => (o === none ? 9 : o[2])), 9)] : none
      for (let i = 0; i < n; i++) { const a = at[i], b = at[(i + 1) % n], oa = goes[i], ob = goes[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, far = Math.abs((mx - a[0]) * dz - (mz - a[1]) * dx) / l, s = ((a[0] + b[0]) / 2 - mx) * dz - ((a[1] + b[1]) / 2 - mz) * dx < 0 ? -1 : 1, sun = q.at[i][2] ? (q.at[i][2] === 1 ? -9 : -5) : (dz * -0.68 - dx * -0.73) * s / l
        put(mid, HIGH, shift, far, sun, tone, 0, q); put(a, HIGH, oa, 0, sun, tone, fresh[i], q); put(b, HIGH, ob, 0, sun, tone, fresh[(i + 1) % n], q); put(a, HIGH, oa, 0, sun, tone, 1, q); put(b, HIGH, ob, 0, sun, tone, 1, q); put(a, HIGH - DEEP, oa, 0, sun, tone, 1, q); put(b, HIGH, ob, 0, sun, tone, 1, q); put(b, HIGH - DEEP, ob, 0, sun, tone, 1, q); put(a, HIGH - DEEP, oa, 0, sun, tone, 1, q) }
    }
    g.setDrawRange(0, v); for (const k of ['position', 'opens', 'how', 'own']) g.attributes[k].needsUpdate = true
  }
  return { m, lane, uGone, count: all.length }
}

/** So many crumbs of ice, in one draw. */
export function crumbled(n, uSeen) { const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), flat('bits', 'varying vec3 vN; void main(){ vN = normalize(mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position, 1.0); }', `varying vec3 vN; uniform vec3 uSun; ${SEEN} void main(){ gl_FragColor = vec4(seen(mix(${vec(INK.night)}, ${vec(INK.ice)}, vN.y > 0.6 ? 0.62 : dot(normalize(vN), uSun) > 0.2 ? 0.9 : 0.16)), 1.0); }`, { uniforms: { uSeen } }), n); m.frustumCulled = false; m.renderOrder = -37; return m }
/** A wall out of blocks of ice, all in one draw: [{ on: the middle of the round it stands on, [x, 0, z], r, a: where on it, low, long, thick, high, tone }]. */
function wallOf(blocks, uSeen) {
  const M = new T.Object3D(), wall = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), flat('wall', `attribute float tone; varying vec3 vP; varying float vI, vTone; float h(float n){ return fract(sin(n*12.9898)*43758.5453); } void main(){ float i = float(gl_InstanceID); vec3 c = sign(position), j = vec3(h(i + c.x*3.1 + c.z*7.7), h(i*1.7 + c.x*5.3 + c.z*2.9), h(i*2.3 + c.z*4.1 + c.x*1.3)) - 0.5; mat4 M = modelMatrix*instanceMatrix; vec4 p = M*vec4(position + j*vec3(0.16, 0.22, 0.12), 1.0); vP = p.xyz - M[3].xyz; vI = h(i + 0.5); vTone = tone; gl_Position = projectionMatrix*viewMatrix*p; }`,
    `varying vec3 vP; varying float vI, vTone; uniform vec3 uSun; ${SEEN} void main(){ vec3 N = normalize(cross(dFdx(vP), dFdy(vP))); /* vP: from the middle of its block, for far out in the world the step from one point to the next is too coarse, and a face that lies near an edge of a tone came out in black specks */ gl_FragColor = vec4(seen(${vec(INK.ice)}*mix(mix(0.18, 0.78, smoothstep(0.23, 0.27, dot(N, uSun))), 0.46 + 0.20*vI, smoothstep(0.68, 0.72, N.y))*vTone), 1.0); }`, { uniforms: { uSeen } }), blocks.length), tones = new T.InstancedBufferAttribute(new Float32Array(blocks.length), 1)
  /** back: so far toward the planet from where it belongs; shown: how large it is of what it will be; tumbles: how far it has turned over. */
  const lay = (n, back = 0, shown = 1, tone = blocks[n].tone, tumbles = 0) => { const { on, r, a, low, long, thick, high } = blocks[n], q = r - back; M.position.set(on[0] - q * Math.cos(a), high / 2 - low, on[1] + q * Math.sin(a)); M.rotation.set(tumbles * (rnd(n, 63) - 0.5), a + tumbles * (rnd(n, 64) - 0.5), tumbles * (rnd(n, 65) - 0.5)); M.scale.set(thick, high, long).multiplyScalar(shown); M.updateMatrix(); wall.setMatrixAt(n, M.matrix); tones.setX(n, tone); wall.instanceMatrix.needsUpdate = tones.needsUpdate = true }
  wall.geometry.setAttribute('tone', tones); wall.frustumCulled = false; wall.renderOrder = -38; blocks.forEach((_, n) => lay(n)); return { wall, lay }
}
/** The two arms of a wall round an opening half as wide as `open`, in two layers. most: how far they go, as an angle; tone(z): how light a block is there. */
function layers(blocks, on, open, size, tone, most, from, act = 0) {
  for (const layer of [0, 1]) { const q = on[2] + (layer - 0.5) * THICK * size, first = open / q; for (const side of [-1, 1]) for (let a = first, i = from + layer * 100 + (side > 0 ? 50 : 0); a < most; i++) { const long = (74 + 58 * rnd(i, act + 21)) * size, w = long / q; const at = side * (a + w / 2); blocks.push({ on, r: q, a: at, low: 100 * size, long: long - 7 * size, thick: (THICK - 7) * size, high: ((a === first ? 150 : 84) + 60 * rnd(i, 31)) * size, tone: tone(q * Math.sin(at)), i }); a += w } }
}
/** The freighters, so many at most, and the lamp of each. puts(list): [[x, y, z, which way, how much its engine gives, how plainly it is seen]]. */
export function haulers(MOST, LONG, uSeen, phone) {
  const uDots = { value: 1 }, uHigh = { value: 400 }, M = new T.Object3D(), ships = new T.InstancedMesh(boxes(FREIGHTER), flat('freighter', `attribute float tone; attribute vec2 how; varying vec3 vN; varying float vTone, vPlain; void main(){ vec3 p = position; vTone = tone; vPlain = how.y; if(tone > 1.5) p.x = -0.49 + (p.x + 0.49)*how.x; vN = normalize(mat3(instanceMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p, 1.0); }`,
    `varying vec3 vN; varying float vTone, vPlain; uniform vec3 uSun; ${SEEN} void main(){ gl_FragColor = vec4(seen(mix(${vec(INK.space)}, vTone > 1.5 ? ${vec(INK.fire)} : ${vec(INK.hers)}*vTone*(vN.y > 0.7 ? 1.0 : dot(normalize(vN), uSun) > 0.25 ? 0.8 : 0.42), vPlain)), 1.0); }`, { uniforms: { uSeen } }), MOST), how = new T.InstancedBufferAttribute(new Float32Array(MOST * 2), 2) // how: how much its engine gives, and how plainly it is seen
  ships.geometry.setAttribute('how', how); ships.frustumCulled = false; ships.renderOrder = -14; ships.count = 0
  const lampAt = new T.BufferAttribute(new Float32Array(MOST * 3), 3), lampIs = new T.BufferAttribute(new Float32Array(MOST), 1), lampOf = new T.BufferGeometry(); lampOf.setAttribute('position', lampAt); lampOf.setAttribute('plain', lampIs)
  const lamps = new T.Points(lampOf, flat('lamp', `attribute float plain; varying float vPlain; uniform float uDots, uHigh; void main(){ vPlain = plain; vec4 q = modelViewMatrix*vec4(position, 1.0); q.xyz *= 1.0 - ${(LONG * 0.16).toFixed(1)}*length(modelMatrix[0].xyz)/length(q.xyz); /* as near as the top of its bridge: over its own ship, and under a hull it passes below */ gl_Position = projectionMatrix*q; gl_PointSize = max(${phone ? '7.0' : '9.0'}*uDots, ${(LONG * 0.22).toFixed(1)}*length(modelMatrix[0].xyz)*projectionMatrix[1][1]*uHigh/gl_Position.w); }`, `varying float vPlain; ${SEEN} void main(){ float d = length(gl_PointCoord*2.0 - 1.0), a = d < 0.50 ? 1.0 : d < 0.68 ? 0.85 : 0.26*(1.0 - d)/0.32; if(a <= 0.0) discard; gl_FragColor = vec4(d > 0.50 && d < 0.68 ? ${vec(INK.space)} : ${vec(INK.haul)}, a*uSeen*vPlain); } /* a dark ring, for what it stands on is pale */`, { uniforms: { uSeen, uDots, uHigh }, with: { transparent: true, depthWrite: false } })); lamps.frustumCulled = false; lamps.renderOrder = -13
  lamps.onBeforeRender = (R) => { uDots.value = R.getPixelRatio(); uHigh.value = R.domElement.height / 2 }
  return { ships, lamps, puts(list) {
    const n = Math.min(list.length, MOST); for (let i = 0; i < n; i++) { const [x, y, z, turn, burn, plain] = list[i]; M.position.set(x, y, z); M.rotation.set(0, -turn, 0); M.scale.setScalar(LONG); M.updateMatrix(); ships.setMatrixAt(i, M.matrix); how.setXY(i, burn, plain); lampAt.setXYZ(i, x + LONG * LAMP * Math.cos(turn), y + LONG * 0.22, z + LONG * LAMP * Math.sin(turn)); lampIs.setX(i, plain) }
    ships.count = n; lampOf.setDrawRange(0, n); ships.instanceMatrix.needsUpdate = how.needsUpdate = lampAt.needsUpdate = lampIs.needsUpdate = true
  } }
}

/** other: whose ship the last one has, which says how he fights (../shadow/captains.mjs). 'fall': he lies still behind the gap and everything falls toward him, the plates that close it too. (The lead, 2026-12-24: "each needs his own picture far off".) */
export function gap({ act, rows, abreast, STEP, WIDE, HALF, place, course, mid, phone, calm, other }) {
  const g = new T.Group(), uSeen = { value: 1 }, r0 = mid - (rows + 1) * STEP, LONG = phone ? 106 : 83, M = new T.Object3D(), end = place(rows + 1, null) // r0: the orbit the wall stands on; LONG: of a freighter, for they are what it is about (the lead, 2026-12-24). On a phone it is larger, or it would be dust there

  // ---- the wall, and beyond it the last gap of the run, which the other ship shuts. On the maps of the first acts it is far off before the planet, nearer in the second; in the third it is the end of the map. All of it blocks of ice in one draw
  const far = [{ size: 0.52, x: 372, z: -470, r: 3000 }, { size: 0.64, x: 330, z: -470, r: 3400 }][act], S = far?.size ?? 1, HER = [mid, 0, r0], HIS = far ? [end[0] + far.x + far.r, far.z, far.r] : HER, wide1 = (n) => { let w = OPEN; for (let i = n; i < OF; i++) w += PLATE(i) / 2; return w * S } // HER, HIS: the rounds on which the two walls stand, x, z and how wide: his lies where the page has room for it, above whoever holds this act's gap; S: how large everything is there; wide1: half of what is open when so many plates stand in it
  const named = (z) => (z > 0 && z < (phone ? 470 : 390) ? 0.42 : 1) /* under the name of him who holds this act's gap it is dark, for that is read */, blocks = []
  layers(blocks, HER, far ? OPEN : wide1(0), 1, named, Math.asin(Math.min(0.96, 3.1 * WIDE / r0)), 0, act); if (far) layers(blocks, HIS, wide1(0), S, () => 0.8, 0.36, 400, act)
  const FIRST = blocks.length, side = (i) => (i % 2 ? -1 : 1), seat = (i) => { let q = wide1(0) - PLATE(i) * S / 2; for (let j = i - 2; j >= 0; j -= 2) q -= PLATE(j) * S; return side(i) * q / HIS[2] }; for (let i = 0; i < OF; i++) blocks.push({ on: HIS, r: HIS[2], a: seat(i), low: 100 * S, long: (PLATE(i) - 5) * S, thick: THICK * 1.9 * S, high: (128 + 40 * rnd(i, 33)) * S, tone: far ? 1.7 : 1.25 * named(HIS[2] * Math.sin(seat(i))), i: 800 + i }) // the plates he pushes into it, one from each side in turn
  const { wall, lay } = wallOf(blocks, uSeen)

  // ---- the other ship: of her own build, as large as she is, and small because he is far. chart.js puts him into `him`. He lies behind the gap with the next plate at his bow, and each time she goes on he pushes it in
  const him = new T.Group(), falls = other === 'fall', PUSH = 0.46, BACK = (falls ? (far ? -200 : -170) : far ? 170 : 74) * S, laid = { n: 0, now: null } // seconds until a plate is in its place; how far it lies from there before; n: how many stand there; now: { t, heard } while he pushes one
  him.scale.setScalar(S);
  /** Everything of the last gap as it stands. u: how far he has pushed the next plate, 0 to 1; v: how far he has come from there to the one after it. */
  function shut(u = 0, v = 0, aside = 0) {
    if (aside) { for (let i = 0; i < OF; i++) { const q = blocks[FIRST + i], a = q.a; q.a += side(i) * aside * (110 + 330 * rnd(i, 61)) / q.r; lay(FIRST + i, aside * (70 + 420 * rnd(i, 62)), i < laid.n ? 1 - 0.3 * Math.min(1, aside) : 0, q.tone, aside * 3); q.a = a } return } // the last gap is open: she has burst through what stood in it, and it tumbles away beyond, to both sides
    const n = laid.n, sway = Math.sin(U.uT.value * 0.4) * 3 * S * (calm ? 0 : 1); for (let i = 0; i < OF; i++) lay(FIRST + i, i < n ? 0 : i === n ? BACK * (1 - u) : i === n + 1 ? BACK * (1 + 0.6 * (1 - v)) : 0, i < n || i === n ? 1 : i === n + 1 ? v : 0, blocks[FIRST + i].tone * (i === n || i === n + 1 ? 1.35 - 0.35 * v * (i === n) + (i === n && u >= 1 ? 0.5 * (1 - v) : 0) : 1))
    if (falls) { if (far) { him.position.set(HIS[0] - HIS[2] + THICK * 0.95 * S + (HALF + 20) * S, 0, HIS[1]); him.rotation.set(0, Math.PI, 0) } return } // he holds on
    if (!far) { const to = n < OF ? u * (1 - v) : 0; him.position.set(16 * to, 0, side(n) * 12 * to); him.rotation.set(0, -side(n) * 0.13 * to, 0); return } // on the last map he lies in what is left of it, and swings toward the plate that he shuts
    const at = Math.min(n, OF - 1), to = Math.min(n + 1, OF - 1), off = Math.sin(Math.PI * v) * 90 * S, a = lerp(seat(at), seat(to), v), q = HIS[2] - THICK * 0.95 * S - (HALF + 6) * S - BACK * (1 - u * (1 - v)) - off + sway; him.position.set(HIS[0] - q * Math.cos(a), 0, HIS[1] + q * Math.sin(a)); him.rotation.set(0, a + Math.PI, 0)
  }

  const MOST = rows * abreast * 3 + 48, { ships, lamps, puts } = haulers(MOST, LONG, uSeen, phone)
  // ---- what crumbles off as the ice gives way: it flies apart at her bow and comes to rest in the lane
  const BITS = 90, BURST = 18, bits = crumbled(BITS + BURST, uSeen); bits.count = 0
  /** What is open of the last gap is black, whatever lies behind it: one sees it grow narrower. (The lead, 2026-12-24.) */
  const dark = far && new T.Mesh(new T.BufferGeometry(), flat('dark', 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }', `void main(){ gl_FragColor = vec4(${vec(INK.space)}, 1.0); }`, { with: { side: T.DoubleSide } })); if (dark) { const N = 40, P = [], out = wide1(0) / HIS[2] + 0.012; for (let i = 0; i < N; i++) { const at = (k, q) => { const a = lerp(-out, out, k / N); return [HIS[0] - q * Math.cos(a), -110 * S, HIS[1] + q * Math.sin(a)] }, [a, b, c, d] = [at(i, HIS[2] - THICK * 1.25 * S), at(i + 1, HIS[2] - THICK * 1.25 * S), at(i, HIS[2] + THICK * 1.25 * S), at(i + 1, HIS[2] + THICK * 1.25 * S)]; P.push(...a, ...b, ...c, ...b, ...d, ...c) } dark.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); dark.frustumCulled = false; dark.renderOrder = -39; g.add(dark) }
  g.add(wall, ships, lamps, bits, him); shut()
  /** And what is loose out there falls into the round mouth that he has for a bow, always, faster and faster. */
  const DROPS = 30, drops = falls && new T.InstancedMesh(bits.geometry, bits.material, DROPS), fall = (t) => {
    const mouth = far ? him.position.x - 146 * S : end[0] - 146, z0 = far ? him.position.z : end[1]
    for (let i = 0; i < DROPS; i++) { const f = (t / (4.5 + 3 * rnd(i, 41)) + rnd(i, 42)) % 1, a = (rnd(i, 43) - 0.5) * 2.7 + 0.5 * f, q = (far ? 330 + 420 * rnd(i, 44) : 240 + 220 * rnd(i, 44)) * S * (1 - f * f); M.position.set(mouth - q * Math.cos(a), (70 * rnd(i, 45) * (1 - f) + 12) * S, z0 + q * Math.sin(a)); M.rotation.set(rnd(i, 46) * 6 + 2 * f, rnd(i, 47) * 6 + 3 * f, 0); M.scale.setScalar((13 + 24 * rnd(i, 48) ** 2) * S * smooth(0, 0.16, f) * (1 - smooth(0.93, 1, f))); M.updateMatrix(); drops.setMatrixAt(i, M.matrix) } drops.instanceMatrix.needsUpdate = true
  }; if (drops) { drops.frustumCulled = false; drops.renderOrder = -37; g.add(drops); fall(0) }

  // ---- where she has gone, as one long line
  const POINTS = 24, run = (from, to) => { if (from[0] < 0) return [[-2.2 * STEP, 0], place(0)]; const f = course(from, to); return Array.from({ length: POINTS + 1 }, (_, i) => f(i / POINTS)) }
  const on = (l, by) => { const [a, b] = l.at(-2), [x, z] = l.at(-1), d = Math.hypot(x - a, z - b) || 1; return [...l, [x + (x - a) / d * by, z + (z - b) / d * by]] }, long = (l) => l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0)
  let trail = [], sums = [0], out = null, ice = null, ways = '', is = { way: [], stuck: [], free: [] }, trip = null, file = [], shown = false // trail: the points of her lane, sums: how far each lies along it; file: the freighters behind her, the nearest first; trip: she is on her way now
  const summed = (line) => { const far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return far }, measure = () => { sums = summed(trail) }
  /** Past her at her side, out through the gap, and gone from there. After the last one they go by her on both sides. q: { s, line, sums, side }. */
  const passes = (q) => { const by = (s) => { const [x, z] = along(s, q.line, q.sums); const at = q.side ?? 1, off = at < 0 ? 152 : 112 /* she stands high, and hides what is close beyond her */, d = at * z - off; return [x, lerp(z, at * (off + (d + Math.hypot(d, 50)) / 2), smooth(end[0] - 760, end[0] - 330, x)) + (far ? 0.16 * Math.max(0, x - end[0] - 200) : 0)] }, s = Math.max(q.s, 0), [x, z] = by(s), [a, b] = by(s + 12); return [x, z, Math.atan2(b - z, a - x), 1 - (far ? smooth(end[0] + 190, end[0] + 330, x) /* and not into the next wall */ : smooth(end[0] + 560, end[0] + 960, x))] }
  /** Where one lies who has come so far along the lane, or along another line, and how. */
  const along = (s, line = trail, far = sums) => { let i = far.length - 1; while (i > 1 && far[i - 1] > s) i--; const a = line[i - 1], b = line[i], k = (s - far[i - 1]) / (far[i] - far[i - 1] || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])] }
  /** Where a freighter sits fast at a stop: beyond the mark of it and clear of its ways. On a phone nearer to it and at its side, for there the names of the next lane stand close above. */
  const berth = (at, lane, i) => { const [x, z] = place(at, lane); const q = rnd(at * 7 + (lane ?? 0), act + 75); return phone ? [x + 156 + 22 * q + i * 24, z - 96 - 20 * q - i * 52] : [x + 120 * q - 70 + i * LONG * 1.3, z - 168 - 20 * rnd(at * 7 + (lane ?? 0), 76)] }
  /** The cracks they lie in, black and as wide as they are behind them, and before the bow the ice that stops them: one for all who lie there one after the other, or, on a phone, one for each. */
  const cracks = (at, lane, n) => { const all = Array.from({ length: n }, (_, i) => berth(at, lane, i)), one = (a, b) => [[a[0] - (phone ? 1.2 : 1.7) * LONG, a[1]], [b[0] + 0.85 * LONG, b[1]]]; return phone ? all.map((q) => one(q, q)) : n ? [one(all[0], all.at(-1))] : [] }
  const FAST = -56 // how low one lies that sits fast: in the crack, with the ice at its sides
  /** They press on and are held: one after another gives a push, goes a little forward, and slides slowly back. */
  const press = (i, t) => { if (calm) return [0, 0.5]; const f = (t / 6.4 + rnd(i, 72)) % 1; return [13 * (smooth(0, 0.22, f) - smooth(0.36, 1, f)), smooth(0, 0.07, f) * (1 - smooth(0.16, 0.34, f))] }
  const goal = (j, head) => head - HALF - 0.5 * LONG - 60 - j * (FILE + (LONG - 62) * 0.6)
  function stand(clock) {
    const all = [], put = (...one) => all.push(one)
    const past = is.way.length ? is.way.at(-1)[0] : 0
    for (const [at, lane, count] of is.stuck) for (let i = 0; i < count; i++) { const [x, z] = berth(at, lane, i), [on, burn] = press(at * 7 + lane * 3 + i, clock); put(x + on * 0.5, FAST, z, 0, 0.2 + burn, at > past ? 1 : 0.6) }
    for (const q of file) { if (q.beyond && q.s <= 0) continue; const [x, z, turn, there = 1] = out ? passes(q) : along(Math.max(q.s, 0), q.line, q.sums), b = smooth(0, 1, q.b); if (there > 0) put(lerp(q.from?.[0] ?? x, x, b), lerp(FAST, -26, b) + 50 * b * (1 - b), lerp(q.from?.[1] ?? z, z, b), turn * b, 0.35 + clamp(q.v / 150, 0, 1.2), (q.line ? 1 : clamp((q.s + 40) / 40)) * there) }
    puts(all)
  }
  /** f: the course she is on; k: how much of it she has gone; ahead: how much of it lies under her bow. */
  function crumbs(k) {
    const { f, ahead } = trip; bits.count = Math.max(bits.count, BITS)
    for (let i = 0; i < BITS; i++) { const at = (i + rnd(i, 91)) / BITS * 1.06, t = (k + ahead - at) / 0.42, [x, z] = f(clamp(at)), [a, b] = f(clamp(at + 0.01)), [c, d] = f(clamp(at - 0.01)), l = Math.hypot(a - c, b - d) || 1, side = i % 2 ? 1 : -1, go = 1 - Math.exp(-3 * Math.max(t, 0)), off = side * (18 + go * (30 + 60 * rnd(i, 92))), on = go * 50 * rnd(i, 93)
      M.position.set(x + (a - c) / l * on - (b - d) / l * off, -30 + 90 * rnd(i, 94) * go * (1 - go), z + (b - d) / l * on + (a - c) / l * off); M.rotation.set(rnd(i, 95) * 6 + 5 * go, rnd(i, 96) * 6 + 4 * go, 0); M.scale.setScalar(t <= 0 ? 0 : (3 + 11 * rnd(i, 97) ** 2) * (1 - smooth(0.7, 1.7, t))); M.updateMatrix(); bits.setMatrixAt(i, M.matrix) } bits.instanceMatrix.needsUpdate = true
  }
  /** And where his plate grinds home a little of it bursts: t: seconds since then. */
  function burst(t) {
    const b = blocks[FIRST + laid.n], go = 1 - Math.exp(-4.5 * t); for (let i = 0; i < BITS; i++) if (!trip) { M.scale.setScalar(0); M.updateMatrix(); bits.setMatrixAt(i, M.matrix) } bits.count = BITS + BURST
    for (let i = 0; i < BURST; i++) { const a = b.a + (rnd(i, 51) - 0.5) * b.long / b.r, off = (i % 3 ? 1 : -0.6) * (THICK * 0.9 + go * (50 + 170 * rnd(i, 52))) * S, q = b.r + off, z = go * 150 * (rnd(i, 53) - 0.5) * S; M.position.set(b.on[0] - q * Math.cos(a), (40 + 160 * rnd(i, 54) * go * (1.2 - go)) * S, b.on[1] + q * Math.sin(a) + z); M.rotation.set(rnd(i, 55) * 6 + 5 * go, rnd(i, 56) * 6 + 3 * go, 0); M.scale.setScalar(t < 0 ? 0 : (12 + 20 * rnd(i, 57)) * S * (1 - smooth(0.45, 1.1, t))); M.updateMatrix(); bits.setMatrixAt(BITS + i, M.matrix) } bits.instanceMatrix.needsUpdate = true
  }
  const lines = () => is.way.slice(1).map((to, i) => on(run(is.way[i], to), HALF + 26))
  return {
    g, him, lines, /** Where so many freighters sit fast at a stop, the middle of them: [x, z]. */ fast(at, lane, n) { const [a, b] = [berth(at, lane, 0), berth(at, lane, n - 1)]; return [(a[0] + b[0]) / 2, Math.min(a[1], b[1])] }, /** Where he lies at rest, for whoever points at him: [x, z]. */ get last() { return [him.position.x, him.position.z] },
    /** For a check: how many follow her, how many sit fast, and how near to the middle of her lane the ice comes, in units. */
    tells() { const p = ice.m.geometry.attributes.position; let clear = 1e9; const way = lines(); for (let i = 0; i < ice.m.geometry.drawRange.count; i += 9) for (const l of way) clear = Math.min(clear, nearest(l, p.getX(i + 1), p.getZ(i + 1)).far); const gone = out ? file.filter((q) => along(Math.max(q.s, 0), q.line, q.sums)[0] >= end[0]).length : 0; return { file: file.length - gone, gone, fast: is.stuck.reduce((n, q) => n + q[2], 0), clear: Math.round(clear), laid: laid.n, open: Math.round(2 * wide1(laid.n) / S) } },
    /** How it stands, whatever came before. ways: every way there is, [[from, to]]; way: every stop she has been to, in order, and whence she came; laid: how many plates he has pushed into the last gap; stuck: the freighters that still sit fast, [[at, lane, how many]]; free: those of the stops she has cleared, the same way. */
    shows(now) {
      const same = JSON.stringify(now); if (same === shown) return; const first = !shown; shown = same; is = now; trip = out = null; bits.count = 0; laid.n = now.laid ?? 0; laid.now = null; shut()
      if (JSON.stringify(now.ways) !== ways) { ways = JSON.stringify(now.ways); ice?.m.removeFromParent(); ice?.m.geometry.dispose(); const x0 = act ? -1.7 * STEP : 0.36 * STEP, sit = [...now.stuck, ...now.free ?? []].filter(([at]) => at).flatMap((q) => cracks(...q)), stops = [...new Set(now.ways.flat().map((q) => q.join()))].map((q) => q.split(',')).map(([at, lane]) => [...place(+at, lane === '' ? null : +lane), +at > rows ? OPEN : phone ? 118 : 86])
        ice = field(`${act} ${phone} ${ways} ${sit}`, { ways: now.ways.map(([a, b]) => run(a, b)), slits: sit, long: LONG, holes: stops, act, box: [x0, (rows + 1.6) * STEP, -1440, 1500], inside: (x, z, i) => mid - Math.hypot(mid - x, z) > x0 + 0.5 * STEP * rnd(i, 87) && Math.hypot(mid - x, z) > r0 + THICK + 30 && Math.abs(z) < 1130 + 330 * rnd(i, 88) }, uSeen); g.add(ice.m) }
      ice.lane(lines()); ice.uGone.value = 9; trail = is.way.slice(1).flatMap((to, i) => run(is.way[i], to).slice(i ? 1 : 0)); if (trail.length < 2) trail = [[-2.2 * STEP, 0], place(0)]; measure(); const head = sums.at(-1)
      const old = new Map(file.map((q) => [q.key, q])); file = [...is.free ?? []].reverse().flatMap(([at, lane, n]) => Array.from({ length: n }, (_, i) => ({ key: `${at}.${lane}.${i}`, at, lane, i }))).map((q, j) => old.get(q.key) ?? { ...q, s: goal(j, head) - (calm ? 0 : first ? LAG * (0.7 + 0.5 * rnd(j, 74)) : 60), v: 0, b: first || calm ? 1 : 0, from: berth(q.at, q.lane, q.i) }); stand(0)
    },
    /** She goes from one stop to the next now, and he pushes one plate more into the last gap: heard is called when it locks there. The end of an act is no stop. */
    goes({ from, to, heard }) { if (to[0] <= rows && laid.n < OF) laid.now = { t: 0, heard }; const l = run(from, to), whole = on(l, HALF + 26), n = long(l); trip = { base: sums.at(-1), long: n, f: course(from, to), ahead: (HALF + 20) / n }; ice?.lane(lines(), { line: whole, long: long(whole) / n, ahead: trip.ahead }); if (ice) ice.uGone.value = 0; trail = [...trail, ...l.slice(1)]; measure() },
    /** He who held this gap is broken: whoever has followed her goes by her and out through it. all: it is the last gap of the run. Then it is as wide as it was before he came, all the ice gives way, from there back to where the act begins, and those who sat fast come along the ways too, and others behind them, for as long as somebody looks. */
    leaves(all = false) {
      out = { t: 0, all }; file.forEach((q, j) => { q.b = 1; q.waits = j * 0.05 }); if (!all) return
      const x0 = -1.7 * STEP, when = (x) => 0.9 * clamp((end[0] - x) / (end[0] - x0)), every = is.ways.map(([a, b]) => run(a, b)); ice.lane(lines(), null, every, when); ice.uGone.value = 0
      const on = (at, l) => { const go = []; let q = [at, l]; while (q[0] <= rows) { const to = is.ways.filter(([a]) => a[0] === q[0] && a[1] === q[1]).map((w) => w[1]).sort((a, b) => Math.abs((a[1] ?? q[1]) - q[1]) - Math.abs((b[1] ?? q[1]) - q[1]))[0]; if (!to) break; go.push(...run(q, to).slice(go.length ? 1 : 0)); q = to } return go.length > 1 && { line: go, sums: summed(go) } }
      for (const [at, l, n] of is.stuck) { const way = on(at, l); for (let i = 0; way && i < n; i++) { const from = berth(at, l, i); file.push({ key: `${at}.${l}.${i}`, at, lane: l, i, ...way, s: -i * FILE, v: 0, b: 0, from, waits: when(from[0]) * 1.3 }) } }
      const back = Math.max(1, rows - 4) /* a column that the page does not show (road.js, through) */; for (const l of new Set(is.ways.filter(([a]) => a[0] === back).map(([a]) => a[1]))) { const way = on(back, l); for (let i = 0; way && i < 12; i++) file.push({ key: `${l}.${i}`, ...way, beyond: true, s: -60 - i * 2 * FILE, v: 0, b: 1, waits: 0.3 }) }
      const left = (q) => (q.sums ?? sums).at(-1) - q.s; file.sort((a, b) => left(a) - left(b)); let turn = 1; for (const q of file) { const l = q.line ?? trail, z = l.findLast(([x]) => x < end[0] - 700)?.[1] ?? 0; q.mid = Math.abs(z) < 90; q.side = q.mid ? (turn = -turn) : Math.sign(z) } out.left = left
      is = { ...is, stuck: [] }
    },
    /** How far the last gap has been opened, 0 to 1. */ get opens() { return out?.all ? smooth(0.1, 1.7, out.t) : 0 },
    /** Whatever goes on is over. */
    now() { if (out) { out.t = 9; if (out.all) { shut(0, 0, 1); ice.uGone.value = 9 } file = []; stand(0); return } if (laid.now) { laid.n++; laid.now = null; shut() } if (!trip) return; trip = null; if (ice) ice.uGone.value = 9; bits.count = 0 },
    /** k: how much of her way she has gone, null while she lies still; dim: 1 on the map, 0 where the eye is down with her. */
    frame(dt, clock, { k = null, dim = 1 } = {}) {
      uSeen.value = dim; g.visible = dim > 0.004; if (drops && !calm && !out) fall(clock); if (ice) ice.uGone.value = k ?? 9; if (trip && k !== null) crumbs(k)
      if (out) { out.t += dt; if (out.all) { ice.uGone.value = out.t / 1.3; shut(0, 0, 1 - Math.exp(-2.6 * out.t) + 0.03 * out.t) } const next = {}, NEXT = LONG + 34
        file.forEach((q) => { const t = out.t - q.waits, s = q.s, l = out.all ? out.left(q) - Math.max(next[q.side] ?? -1e9, (q.mid && next.mid) || -1e9) : 0 /* how far it is behind the one before it, on its side of her and in its lane: from whichever way they come, they go through one after another */
          if (t >= 0) { q.s += Math.min((out.all ? ALL * (l > 1e6 ? 1 : 1 + smooth(NEXT, 5 * NEXT, l)) : 1250) * smooth(0, 0.7, t) * dt, out.all ? Math.max(0, l - NEXT) : 1e9); q.b = Math.min(1, q.b + dt / 0.5) } if (out.all) { next[q.side] = out.left(q); if (q.mid) next.mid = next[q.side] } q.v = (q.s - s) / (dt || 1) }); return stand(clock) }
      if (laid.now) { const t = laid.now.t += dt, u = clamp(t / PUSH); if (u >= 1) { laid.now.heard?.(); laid.now.heard = null } shut(u * u, smooth(0, 1, (t - PUSH - 0.25) / 1.2)); burst(t - PUSH); if (t > PUSH + 1.45) { laid.n++; laid.now = null } } else if (!calm) shut()
      const head = trip ? trip.base + trip.long * (k ?? 1) : sums.at(-1); if (!calm) file.forEach((q, j) => { const left = goal(j, head) - q.s; q.v = left <= 0 ? 0 : left > LAG ? SLOW + (left - LAG) * 2.2 : SLOW * left / LAG; q.s += Math.min(q.v * dt, Math.max(left, 0)); q.b = Math.min(1, q.b + dt / 1.6) }); stand(clock)
    },
  }
}

/** The last gap by itself, for the page after a run (after.js), as one sees it from the map. shut: the ship in `him` pushes the plate that closes it, or it `falls` toward him, and the freighters before it lie there; else it stands open, and they go through, one after another, for as long as somebody looks. x, z: 0 in the gap. */
export function gate({ shut = false, falls = false, calm = false, phone = false, heard = () => {} }) {
  const g = new T.Group(), him = new T.Group(), uSeen = { value: 0.85 }, R = 1700, on = [R, 0, R], WIDE = shut ? 78 : 250, LONG = phone ? 132 : 83, blocks = [], WAIT = 0.9, PUSH = 1.5, FROM = falls ? -330 : 330
  layers(blocks, on, WIDE, 1, () => 1, 0.27, 0); const LAST = blocks.length; blocks.push({ on, r: R, a: 0, low: 100, long: 2 * WIDE - 6, thick: THICK * 1.9, high: 158, tone: 1.9, i: 800 })
  const { wall, lay } = wallOf(blocks, uSeen), { ships, lamps, puts } = haulers(18, LONG, uSeen, phone), GOES = 185, NEXT = FILE + LONG * 0.6, reach = 1450; g.add(wall, ships, lamps, him); blocks.forEach(({ r, a }, n) => { if (n < LAST) lay(n, 0, 1 - smooth(WIDE + 130, WIDE + 330, Math.abs(r * Math.sin(a)))) }) /* its arms end in smaller and smaller pieces */; let t = calm ? 99 : 0, told = calm || !shut
  return { g, him, /** Where a name stands under those that are seen there: [x, z]. */ names: { freighters: shut ? [-THICK - 60 - LONG * 0.5 - 1.5 * NEXT, LONG * 0.4] : [-600, 74 + LONG * 0.4], him: [THICK * 0.95 + 200, 80] }, frame(dt, clock) {
    if (!calm) t += dt; const u = clamp((t - WAIT) / PUSH), k = u * u; if (u >= 1 && !told) { told = true; heard() }
    lay(LAST, shut ? FROM * (1 - k) : 0, shut ? 1 : 0, 1.9 - 0.7 * smooth(WAIT + PUSH, WAIT + PUSH + 2, t)); him.visible = shut; him.position.set(THICK * 0.95 + 166 + (falls ? 14 : FROM * (1 - k)), 0, 0); him.rotation.y = Math.PI
    puts(shut ? Array.from({ length: 7 }, (_, j) => { const f = calm ? 0 : (clock / 6.4 + rnd(j, 72)) % 1; return [-THICK - 60 - LONG * 0.5 - j * NEXT + (falls ? FROM * (1 - k) : 0) + (calm ? 0 : 9 * (smooth(0, 0.22, f) - smooth(0.36, 1, f))), 0, 0, 0, 0.25, 1 - smooth(500, 1300, j * NEXT)] })
      : Array.from({ length: 16 }, (_, j) => { const x = (((j * NEXT + (calm ? 0 : clock * GOES)) % (16 * NEXT)) + 16 * NEXT) % (16 * NEXT) - reach; return [x, 0, 74 * (j % 2 ? 1 : -1), 0, 1.1, smooth(-reach, -reach + 500, x) * (1 - smooth(reach * 0.55, reach * 0.9, x))] }))
  } }
}
