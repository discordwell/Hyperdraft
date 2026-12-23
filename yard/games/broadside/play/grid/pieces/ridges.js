// ridges.js: ice pressed up. Where two plates of the ring have gone against each other they broke, and what broke was heaped as high as her hull: slabs that lean on slabs, rubble at the foot, snow on whatever lies level.
// A toy says on which cells it stands. Cells that touch are one wall and not so many heaps. Nobody else gets through; she does, and then the slabs go over to both sides of her and under.
// A slab is one of three broken plates, laid down many times. It knows where it stands and when it was broken; where it is now follows from that.
import * as T from 'three'
import { spray } from './blows.js'
import { shade } from './boom.js'
import { clamp, lerp, rnd, smooth, SUN } from './hulls.js'
import { sound } from './sound.js'

const HIGH = 33, WIDE = 24, SLABS = 24, SMALL = 14, BENT = 7, MOST = 1600 // units: how high it stands and how far it goes out on each side; how many slabs on a cell, how many small pieces, and how many plates beside it that it has bent up; how many there can be of each shape
const LONG = 178, HALF = 66 // she, a little more than she is: what comes in there is broken
const GONE = 5.5 // seconds until the last of it is under

/** a plate one unit across its half, a corner or two broken off, lying level */
export function slab(seed) {
  const n = 5 + Math.floor(rnd(seed, 1) * 3), P = [], N = [], thick = 0.17, a = Array.from({ length: n }, (_, i) => { const w = (i + 0.7 * rnd(i, seed)) / n * Math.PI * 2, r = 0.74 + 0.34 * rnd(i, seed + 3); return [Math.cos(w) * r * 1.15, Math.sin(w) * r * 0.9] })
  const tri = (p, q, r) => { const u = new T.Vector3().subVectors(q, p), v = new T.Vector3().subVectors(r, p), m = u.cross(v).normalize(); for (const c of [p, q, r]) { P.push(c.x, c.y, c.z); N.push(m.x, m.y, m.z) } }, at = ([x, z], y, k = 1) => new T.Vector3(x * k, y, z * k)
  for (let i = 0; i < n; i++) { const p = a[i], q = a[(i + 1) % n]; tri(at([0, 0], thick), at(q, thick, 0.95), at(p, thick, 0.95)); tri(at([0, 0], -thick), at(p, -thick, 0.9), at(q, -thick, 0.9)); tri(at(p, thick, 0.95), at(q, thick, 0.95), at(q, -thick, 0.9)); tri(at(p, thick, 0.95), at(q, -thick, 0.9), at(p, -thick, 0.9)) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g
}
/** The ice of ../her/ring.js, broken: what was the top of a plate is as grey and blue as the plate it came from, where it broke it is clear and blue in layers, and snow lies where it can. aT: which plate it was; below 0 it lies beside the ridge still, bent up, and the wind has kept it bare; from 1 on it is one of the great slabs of topple.js, a mile long, and has cracks, layers and snow of that size */
export const iceface = () => new T.ShaderMaterial({ toneMapped: false, uniforms: { uSun: SUN }, vertexShader: 'attribute float aT; varying vec3 vN, vL, vP, vO; varying float vT; void main(){ vT = aT; vL = normal; vO = position; vN = normalize(mat3(instanceMatrix)*normal); vec4 w = instanceMatrix*vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: /* glsl */`varying vec3 vN, vL, vP, vO; varying float vT; uniform vec3 uSun;
    float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); } float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main(){ if(vP.y < 0.0) discard; vec3 N = normalize(vN), E = normalize(cameraPosition - vP); float n = soft(vP.xz*0.30 + vP.y*0.21), big = step(1.0, vT), fine = soft(vP.xz*1.3 + vP.y*0.7), l = max(dot(N, uSun), 0.0), was = step(0.5, vL.y);
      vec3 plate = mix(vec3(0.150, 0.236, 0.360), vec3(0.300, 0.356, 0.424), clamp(fract(abs(vT))*1.3 - 0.15 + 0.3*(n - 0.5), 0.0, 1.0)), broken = mix(vec3(0.085, 0.190, 0.330), vec3(0.190, 0.330, 0.470), clamp(soft(vec2(vO.y*26.0, vT*40.0 + vO.x*0.7)) + 0.3*(fine - 0.5), 0.0, 1.0)), al = mix(broken, plate, was);
      float snow = smoothstep(0.62, 0.90, N.y + 0.34*(n - 0.5) + 0.16*(fine - 0.5)), foot = smoothstep(3.4, 0.2, vP.y + 3.0*(n - 0.5)); if(vT < 0.0){ snow *= 0.05; foot *= 0.10; al *= vec3(0.155, 0.215, 0.365); } if(big > 0.5){ vec2 q = vO.xz*vec2(5.0, 9.0) + vT*31.0; float a = soft(q), b = soft(q*2.7 + 4.0), c1 = soft(q*0.55 + 11.0), line = smoothstep(0.045, 0.0, abs(a - 0.5))*0.7 + smoothstep(0.05, 0.0, abs(b - 0.5))*0.35, seam = abs(fract(vO.y*9.0 + 0.4*a) - 0.5); // cracks across it, and in its broken edge a layer for every winter
        if(abs(vL.y) > 0.5){ al = vL.y > 0.0 ? mix(vec3(0.105, 0.165, 0.270), vec3(0.230, 0.300, 0.400), 0.6*c1 + 0.4*b)*(1.0 - 0.55*line) : mix(vec3(0.050, 0.125, 0.235), vec3(0.120, 0.270, 0.420), 0.35*a + 0.65*soft(vec2(vO.x*34.0, vO.z*3.0 + vT)))*(1.0 - 0.30*line); snow *= (vL.y > 0.0 ? 0.95 : 0.25)*smoothstep(0.46, 0.72, 0.7*c1 + 0.3*b); }
        else { al = mix(vec3(0.200, 0.400, 0.560), vec3(0.560, 0.730, 0.850), smoothstep(0.10, 0.40, seam))*(0.75 + 0.4*b); snow *= 0.6; } foot *= 0.7; }
      al = mix(al, vec3(0.68, 0.75, 0.83), max(snow*0.88, foot*0.55));
      float deep = vT < 0.0 ? 1.0 : mix(0.30, 1.0, smoothstep(-3.0, 17.0, vP.y + 7.0*(n - 0.5))); // little of the sky comes down between them
      vec3 c = al*(vec3(1.0, 0.87, 0.77)*1.55*l + vec3(0.12, 0.18, 0.31)*(0.75 + 0.55*N.y))*deep + vec3(0.03, 0.09, 0.17)*(1.0 - was)*(1.0 - snow)*pow(1.0 - max(dot(N, E), 0.0), 2.0);
      c = 1.0 - exp(-c*1.35); gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0/2.2)), 1.0); }` })

let shapes = [], shades = [], sprays, cells = new Map(), doomed = new Set(), clock = 0, still = false, last = -99, stale = true, puffs = []
const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), Q1 = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0), AX = new T.Vector3()
const name = ([x, z]) => `${Math.round(x)},${Math.round(z)}`
export function begin(space, { calm = false } = {}) {
  still = calm; cells = new Map(); doomed = new Set(); puffs = []; const m = iceface(), d = shade()
  shapes = [11, 23, 37].map((s) => { const o = new T.InstancedMesh(slab(s), m, MOST), t = new T.InstancedBufferAttribute(new Float32Array(MOST), 1); o.geometry.setAttribute('aT', t); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.tone = t; o.count = 0; o.frustumCulled = false; o.renderOrder = -3; return o })
  shades = shapes.map((o) => { const q = new T.InstancedMesh(o.geometry, d, MOST); q.instanceMatrix = o.instanceMatrix; q.count = 0; q.frustumCulled = false; q.renderOrder = -4; return q }); sprays = spray(120); space.scene.add(...shades, ...shapes, sprays)
}

/** What stands on one cell. It runs towards every neighbour that has some too, and where it has none it comes to an end */
function heap([x, z], all, C) {
  const has = (i, j) => all.has(name([x + i * C, z + j * C])), arms = [], r = (n) => rnd(x * 0.0137 + n * 1.7, z * 0.0211 + n * 0.31)
  for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (has(i, j)) arms.push([i, j, 0.5, 1])
  for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) if (has(i, j) && !has(i, 0) && !has(0, j)) arms.push([i * 0.71, j * 0.71, 0.71, 1])
  if (!arms.length) { const a = r(1) * Math.PI; arms.push([Math.cos(a), Math.sin(a), 0.42, 0], [-Math.cos(a), -Math.sin(a), 0.42, 0]) } else if (arms.length === 1) arms.push([-arms[0][0], -arms[0][1], 0.62, 0])
  const list = []; for (let i = 0; i < SLABS + SMALL + BENT; i++) {
    const [ax, az, long, on] = arms[i % arms.length], small = i >= SLABS, bent = i >= SLABS + SMALL, u = small ? r(i + 50) : (Math.floor(i / arms.length) + r(i + 50)) / Math.ceil(SLABS / arms.length), ends = on ? 1 : 1 - 0.8 * u, far = (small ? ((bent ? 0.86 : 0.62) + 0.55 * r(i + 90)) * (r(i + 130) < 0.5 ? -1 : 1) : r(i + 90) - r(i + 130)) * WIDE * (0.6 + 0.4 * ends), px = x + ax * u * long * C - az * far, pz = z + az * u * long * C + ax * far, sx = px + 4 * Math.sin(pz * 0.047 + 2), sz = pz + 5 * Math.sin(px * 0.041) // no ridge runs along a ruler
    const crest = HIGH * ends * (0.68 + 0.25 * Math.sin(px * 0.071 + pz * 0.083 + 1.3) + 0.22 * Math.sin(px * 0.029 - pz * 0.037)) * Math.max(0, 1 - (Math.abs(far) / (WIDE * 1.02)) ** 1.25), up = small ? 0 : r(i + 170) ** 0.7, big = bent ? 9 + 9 * r(i + 210) : small ? 1.6 + 2.6 * r(i + 210) ** 2 : lerp(14, 10.5, up) * (0.72 + 0.6 * r(i + 210) ** 1.5) * (0.7 + 0.3 * ends)
    // they lean on what lies behind them: most of them across the ridge, away from its middle, and the higher the steeper
    const tilt = bent ? 0.09 + 0.16 * r(i + 250) : small ? r(i + 250) * 0.9 : (0.18 + 0.50 * r(i + 250) + 0.72 * up) * (r(i + 290) < 0.24 ? -1 : 1), a = Math.atan2(az, ax) + (r(i + 330) - 0.5) * 1.5; Q.setFromAxisAngle(AX.set(Math.cos(a), 0, Math.sin(a)), tilt * (Math.sign(far) || 1)).multiply(Q1.setFromAxisAngle(UP, r(i + 370) * 6.28))
    list.push({ x: sx, z: sz, y: bent ? 0.2 - big * 0.07 : small ? big * 0.12 : crest * up * 0.80 - big * 0.08, q: Q.clone(), s: big, t: bent ? -r(i + 410) : r(i + 410), k: i % 3, seed: r(i + 450), hit: null })
  }
  return { at: [x, z], list, hit: null }
}
/** pts: the middles of the cells on which it stands; left: those of them on which it still stands when this turn is over. C: how wide a cell is. What is not named any more, and has not been broken, breaks now */
export function stand(pts, left, C) {
  const all = new Set(pts.map(name)), stay = new Set((left ?? pts).map(name)); doomed = new Set([...all].filter((k) => !stay.has(k)))
  for (const [k, c] of cells) if (!all.has(k)) { if (c.hit === null) shatter(c, null) } else if (c.hit !== null && clock - c.hit > 0.2 && !doomed.has(k)) { cells.delete(k); stale = true } // it stands after all: an order was taken back
  for (const p of pts) if (!cells.has(name(p))) { cells.set(name(p), heap(p, all, C)); stale = true }
}
/** a cell of it is broken from `from`, or by nobody in particular: [x, z] */
function shatter(c, from, late = 0) {
  if (still) { cells.delete(name(c.at)); stale = true; return } c.hit = last = clock + late; stale = true
  for (const s of c.list) if (!s.hit) { const [fx, fz] = from ?? c.at, d = Math.hypot(s.x - fx, s.z - fz) || 1; s.hit = { t0: clock + late + 0.35 * s.seed, dx: (s.x - fx) / d, dz: (s.z - fz) / d, far: 12 + 30 * s.seed } }
  for (let i = 0; i < 4; i++) puffs.push([c.at[0] + 40 * (rnd(i, c.at[0]) - 0.5), c.at[1] + 40 * (rnd(i, c.at[1]) - 0.5), clock + late + 0.12 * i, rnd(i, c.at[0] + c.at[1])]); sound('chain')
}
/** Her whole side goes over these cells. from: where she lies */
export function shot(pts, from) { for (const p of pts) { const c = cells.get(name(p)); if (c && c.hit === null && doomed.has(name(p))) shatter(c, from, Math.hypot(p[0] - from[0], p[1] - from[1]) / 1100) } }
export const clear = () => { cells = new Map(); doomed = new Set(); puffs = []; stale = true }
export const done = () => { for (const [k, c] of cells) if (c.hit !== null) cells.delete(k); puffs = []; last = -99; stale = true }
export const busy = () => stale || clock - last < GONE

/** What her hull has come to: slab by slab, so the ice goes when her stem is there and not before */
function met(she) {
  const c = Math.cos(she.rotation.y), n = Math.sin(she.rotation.y)
  for (const k of doomed) { const h = cells.get(k); if (!h) continue; const X = h.at[0] - she.position.x, Z = h.at[1] - she.position.z; if (Math.hypot(X, Z) > LONG + 70) continue
    for (const s of h.list) { if (s.hit) continue; const x = s.x - she.position.x, z = s.z - she.position.z, a = x * c - z * n, b = x * n + z * c, wide = HALF * Math.min(1, Math.sqrt(Math.max(0, (LONG - a) / 90))); if (Math.abs(a) > LONG || Math.abs(b) > wide + 4) continue
      const o = Math.sign(b) || 1, on = 0.25 + 0.5 * s.seed; s.hit = { t0: clock, dx: n * o + c * on, dz: c * o - n * on, far: Math.max(10, wide + 16 + 26 * s.seed - Math.abs(b)) }; last = clock; stale = true
      if (h.hit === null) { h.hit = clock; sound('deep') } if (s.k === 0) puffs.push([s.x, s.z, clock, s.seed]) } }
}
export function frame(seconds, { she }) {
  clock = seconds; if (cells.size && doomed.size && she && !still) met(she); if (!stale && clock - last > GONE + 0.5 && !puffs.length) return
  for (const [k, c] of cells) if (c.hit !== null && c.list.every((s) => s.hit && clock - s.hit.t0 > GONE)) cells.delete(k)
  const n = [0, 0, 0]
  for (const c of cells.values()) for (const s of c.list) {
    const o = shapes[s.k]; if (n[s.k] >= MOST) continue; const t = s.hit ? Math.max(0, clock - s.hit.t0) : 0; if (t > GONE) continue
    if (t > 0) { // thrown up a little, over, and flat on the water. Then it goes under
      const go = 1 - Math.exp(-t * 1.9), flat = smooth(0, 1.5, t), up = 5 * s.seed * Math.sin(clamp(t / 0.8) * Math.PI); P.set(s.x + s.hit.dx * s.hit.far * go, lerp(s.y, 0.4, smooth(0.05, 0.9, t)) + up - (s.s * 0.5 + 3) * smooth(2.2 + 1.6 * s.seed, GONE, t), s.z + s.hit.dz * s.hit.far * go)
      Q.copy(s.q).slerp(Q1.setFromEuler(E.set(0.10 * Math.sin(clock * 1.3 + s.seed * 9) * (1 - 0.6 * flat), s.seed * 6 + 0.7 * go, 0.08 * Math.sin(clock * 1.1 + s.seed * 20))), flat); S.setScalar(s.s * (1 - 0.25 * flat))
    } else { P.set(s.x, s.y, s.z); Q.copy(s.q); S.setScalar(s.s) }
    o.setMatrixAt(n[s.k], M.compose(P, Q, S)); o.tone.setX(n[s.k]++, s.t)
  }
  shapes.forEach((o, i) => { shades[i].count = o.count = n[i]; shades[i].visible = o.visible = n[i] > 0; o.instanceMatrix.needsUpdate = o.tone.needsUpdate = true })
  sprays.k = 0; puffs = puffs.filter(([, , t0]) => clock - t0 < 2.2); for (const [x, z, t0, r] of puffs) { const t = clock - t0; if (t > 0) sprays.put([x, 1, z, 14 + 12 * r], [(26 + 44 * r) * (1 - (1 - clamp(t / 0.6)) ** 3), 0.7 * (1 - smooth(0.4, 2.1, t)), r, t], [0, 0, 0, 0]) } sprays.end(clock); stale = false
}
