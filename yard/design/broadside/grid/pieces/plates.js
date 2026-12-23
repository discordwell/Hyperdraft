// plates.js: the ice that goes under her. Wherever her hull comes the ring breaks into plates, some hundred meters each. Those before her stem tip up, and slide along her side or go under it; those a swing of hers comes to are shoved before her flank and heaped there; and where she has been some come up again behind her, and rock, and freeze in.
// Nothing here is told what she does: it sees where her hull is and how it moves, so it is the same for a run ahead, a swing, and whatever a toy thinks of next. She does not feel any of it.
// While she lies still they lie against her, and that costs nothing but their picture; now and then one more gives way under her weight.
import * as T from 'three'
import { LIT_F, LIT_V, U } from '../organ/look.js'
import { clamp, lerp, rnd, smooth } from './hulls.js'
import { slab } from './ridges.js'
import { RING } from '../her/ring.js'

const HOLDS = 92 // units from her side to where the ice bears her
const LAND = 30, STAYS = 9, FREEZES = 14 // units from her side beyond which a plate is no longer hers; seconds it still floats there; seconds until what she has opened is ice again
let G = 5.2, MOST = 1400, shapes = [], group, light, all = [], broken = new Map(), was = null, clock = 0, last = -99, next = 6, still = false, water = null, roams = false, still1 = false, fog = null, count = 0, press = null

const ice = () => new T.ShaderMaterial({ lights: true, toneMapped: false, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), uFloor: { value: 0 }, uSun: { value: new T.Vector3(0, 1, 0) }, uWarm: { value: 1 }, uCast: { value: 1 } },
  vertexShader: `attribute vec3 aT; varying vec3 vN, vO, vP, vL, vT; ${LIT_V} void main(){ vT = aT; vL = normal; vO = position; vN = normalize(mat3(instanceMatrix)*normal); vec4 worldPosition = instanceMatrix*vec4(position, 1.0); vP = worldPosition.xyz; vec3 transformedNormal = normalize(mat3(viewMatrix)*vN);
    #include <shadowmap_vertex>
    gl_Position = projectionMatrix*viewMatrix*worldPosition; }`,
  // aT: which plate of the ring it was, how much of her own light it has, and how much of the light of a side
  fragmentShader: /* glsl */`varying vec3 vN, vO, vP, vL, vT; uniform vec3 uSun; uniform float uFloor, uWarm, uCast; ${LIT_F}
    float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); } float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main(){ float up = vP.y - uFloor; if(up < 0.0) discard; vec3 N = normalize(vN), E = normalize(cameraPosition - vP); float n = soft(vP.xz*0.55 + vT.x*40.0), was = step(0.5, vL.y), nl = max(dot(N, uSun), 0.0), sun = nl > 0.0 ? mix(1.0, sunOn(0), uCast) : 0.0;
      vec3 plate = mix(vec3(0.040, 0.068, 0.140), vec3(0.092, 0.118, 0.176), clamp(vT.x*1.2 - 0.1 + 0.4*(n - 0.5), 0.0, 1.0)), torn = mix(vec3(0.050, 0.120, 0.225), vec3(0.150, 0.250, 0.360), soft(vec2(vO.y*22.0, vT.x*40.0 + vO.x))), al = mix(torn, plate, was);
      al = mix(al, vec3(0.30, 0.36, 0.44), 0.75*was*smoothstep(0.80, 1.05, length(vO.xz) + 0.35*(n - 0.5))); // where it broke off its edge is white
      al *= mix(0.42, 1.0, smoothstep(0.0, 2.2, up)); // and wet at the foot
      vec3 c = al*(vec3(1.0, 0.86, 0.74)*2.3*nl*sun + vec3(0.62, 0.80, 1.18)*(0.62 + 0.38*N.y) + vec3(1.0, 0.72, 0.42)*(vT.y*uWarm*1.5 + vT.z*3.0)*(0.55 + 0.45*N.y)); c += vec3(0.04, 0.09, 0.15)*(1.0 - was)*pow(1.0 - max(dot(N, E), 0.0), 2.0);
      c = 1.0 - exp(-c*1.55); gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0/2.2)), 1.0); }` })

/** The frost smoke that stands on open water in such cold: a low bank of it all round her foot, thinner outwards. It goes with the wind and she comes out of the top of it, so one sees how high she stands. d: how far from her side */
function smoke() {
  const N = 72, R = [-3, 9, 26, 58], P = [], I = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a); for (const r of R) { let k = 0; for (let m = 0, w = 128; m < 9; m++, w /= 2) if (beside((k + w) * cx, (k + w) * cz) < r) k += w; P.push(k * cx, r, k * cz) } }
  for (let i = 0; i < N; i++) for (let j = 0; j < R.length - 1; j++) { const a = i * R.length + j, b = (i + 1) % N * R.length + j; I.push(a, a + 1, b + 1, a, b + 1, b) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I)
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uSoft: U.uSoft, uT: { value: 0 }, uHigh: { value: 0 }, uWarm: { value: 1 } }, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, vertexShader: 'varying float vD; varying vec3 vW; uniform float uHigh; void main(){ vD = position.y; vec4 w = modelMatrix*vec4(position.x, 0.0, position.z, 1.0); w.y = uHigh; vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying float vD; varying vec3 vW; uniform sampler2D uSoft; uniform float uT, uWarm; void main(){ vec2 p = vW.xz + vec2(0.62, 0.30)*uT; float n = texture2D(uSoft, p/330.0).r*0.50 + texture2D(uSoft, (p + vec2(0.5, -0.2)*uT)/120.0 + 0.4).g*0.32 + texture2D(uSoft, (p*vec2(1.0, 1.7) + vec2(1.1, 0.7)*uT)/47.0).r*0.18, a = smoothstep(0.26, 0.66, n)*smoothstep(5.0, 19.0, vD)*pow(smoothstep(58.0, 4.0, vD), 1.1)*0.72; if(a < 0.004) discard; gl_FragColor = vec4(mix(vec3(0.47, 0.56, 0.72), vec3(0.92, 0.80, 0.70), exp(-max(vD, 0.0)/9.0)*0.6*uWarm), a); }` })); m.renderOrder = 1.2; m.frustumCulled = false; return m
}
/** the small stuff, of which there is most: five corners, a top and an edge, and nothing under it */
function crumb() {
  const P = [], N = [], c = Array.from({ length: 5 }, (_, i) => { const w = (i + 0.8 * rnd(i, 7)) / 5 * Math.PI * 2, r = 0.72 + 0.4 * rnd(i, 9); return [Math.cos(w) * r, Math.sin(w) * r] }), put = (l, n) => { for (const p of l) { P.push(...p); N.push(...n) } }
  for (let i = 0; i < 5; i++) { const [a, b] = [c[i], c[(i + 1) % 5]], q = Math.hypot(b[1] - a[1], a[0] - b[0]), n = [(b[1] - a[1]) / q, 0.1, (a[0] - b[0]) / q], A = [a[0], 0.2, a[1]], B = [b[0], 0.2, b[1]], A1 = [a[0], -0.25, a[1]], B1 = [b[0], -0.25, b[1]]; put([[0, 0.2, 0], B, A], [0, 1, 0]); put([A, B, B1, A, B1, A1], n) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g
}
export function begin(scene, { phone = false, calm = false, sun } = {}) {
  still = calm; still1 = phone; G = phone ? 9.5 : 5.2; MOST = phone ? 340 : 1400; light = sun; const m = ice(); group = new T.Group() /* off the board a group is not in the picture: cards.js, wall.js */
  shapes = [5, 19, 41].map((s, i) => { const o = new T.InstancedMesh(i < 2 ? slab(s) : crumb(), m, MOST), t = new T.InstancedBufferAttribute(new Float32Array(MOST * 3), 3); o.geometry.setAttribute('aT', t); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.told = t; o.count = 0; o.frustumCulled = o.castShadow = false; o.receiveShadow = true; o.renderOrder = -5; group.add(o); return o }); scene.add(group); fog = phone ? null : smoke(); if (fog) group.add(fog); clear()
}
/** a new board. travels: her lane grows behind her and stays open */
export function clear(travels = false) { all = []; broken = new Map(); was = water = press = null; roams = travels; last = -99; draw() }
/** a toy in which open water is a rule says where it is: there is no ice there to break */
export function opens(cells, S) { water = { cells, S } }
/** somebody wanted to see the end */
export function done() { was = null }

/** how far from her side a place is, x along her and z across, as ../organ/look.js has it, and which way is out */
function beside(x, z) { const bx = Math.abs(x + 54) - 82, bz = Math.abs(z) - 24, body = Math.hypot(Math.max(bx, 0), Math.max(bz, 0)) + Math.min(Math.max(bx, bz), 0) - 32, t = clamp((x - 40) / 126), bow = Math.hypot(x - 40 - 126 * t, z) - lerp(54, 5, t ** 1.7), h = clamp(0.5 + 0.5 * (bow - body) / 40); return bow + (body - bow) * h - 40 * h * (1 - h) }
let foot = null; const off = (x, z) => beside(x, z) - (foot?.(x) ?? 0) // from the foot of the wall under her quay, where she has one: organ/body.js
const out = (x, z) => { const d = beside(x, z), a = beside(x + 1.5, z) - d, b = beside(x, z + 1.5) - d, l = Math.hypot(a, b) || 1; return [d - (foot?.(x) ?? 0), a / l, b / l] }
const key = (i, j) => i * 40000 + j, chance = (x, z, n) => rnd(x * 0.137 + n * 1.7, z * 0.211 + n * 0.31)
const wet = (x, z) => !!water?.cells.some(([a, b]) => Math.abs(x - a) < water.S / 2 && Math.abs(z - b) < water.S / 2)

/** how: 'lies' was there before the fight, 'met' her hull has just come to it, 'rises' comes up where she has been, 'gives' breaks under her weight while she lies still */
function plate(x, z, how, late = 0, big = 1) {
  if (all.length >= MOST) return; const r = (n) => chance(x, z, n), of = r(1), size = big > 1 || of > (still1 ? 0.95 : 0.925) ? 2 : of > (still1 ? 0.30 : 0.72) ? 1 : 0, s = (size === 2 ? 6.5 + 9 * r(16) ** 1.6 : size ? 2.7 + 2.6 * r(16) : 1.1 + 1.3 * r(16)) * (still1 && !size ? 2 : 1) * Math.sqrt(big)
  const p = { x, z, vx: 0, vz: 0, s, k: size ? Math.floor(r(2) * 2) : 2, tone: r(3), turn: r(4) * 6.28, spin: 0, lay: r(5), high: r(6), way: r(7) < 0.72 ? 1 : -1, load: 0, work: 0, nx: 1, nz: 0, how, t0: clock + late, under: r(8) < 0.42 ? 5 + 26 * r(9) : 1e9, dives: null, far: 0, warm: 0, lit: 0 }
  if (how === 'lies') p.load = size === 2 ? 0.45 + 0.5 * r(10) : r(10) ** 1.5 * 0.85; all.push(p); return p
}
/** every place on the ice near her, on a net that lies still */
function* near(at, reach) { const c = Math.cos(at.a), n = Math.sin(at.a), w = (178 + reach) * Math.abs(c) + (66 + reach) * Math.abs(n), h = (178 + reach) * Math.abs(n) + (66 + reach) * Math.abs(c); for (let i = Math.floor((at.x - w) / G); i <= (at.x + w) / G; i++) for (let j = Math.floor((at.z - h) / G); j <= (at.z + h) / G; j++) { const x = (i + 0.15 + 0.7 * chance(i, j, 11)) * G, z = (j + 0.15 + 0.7 * chance(i, j, 12)) * G, dx = x - at.x, dz = z - at.z, u = dx * c + dz * n, v = -dx * n + dz * c; if (Math.abs(u) < 178 + reach && Math.abs(v) < 66 + reach) yield [key(i, j), x, z, u, v] } }

/** where she lies when a fight begins, or is put: what she broke on her way here lies round her */
function fresh(at) {
  all = []; broken = new Map(); was = at
  for (const [k, x, z, u, v] of near(at, 16)) { const d = off(u, v); if (d < 4) broken.set(k, { t: clock, in: d < -4 }); if (d > 0 && d < 24 && chance(x, z, 13) < (d < 11 ? 0.86 : 0.40) && !wet(x, z)) { lean(plate(x, z, 'lies'), u, v, Math.cos(at.a), Math.sin(at.a)) } }
}
/** she has moved: what does her hull come to, and what has it left */
function goes(at) {
  for (const [k, x, z, u, v] of near(at, 12)) {
    const b = broken.get(k), d = off(u, v)
    if (b) { if (d < -4) { b.in = true; b.t = clock } else if (b.in && d > 6) { b.in = false; b.t = clock; if (chance(x, z, 14 + (clock | 0)) < 0.34) plate(x, z, 'rises', 2.6 * chance(x, z, 15), 1.15) } else if (roams || clock - b.t < FREEZES) continue; else broken.delete(k); continue }
    if (d > 6 + 9 * chance(x, z, 16)) continue; broken.set(k, { t: clock, in: d < -4 }); if (!wet(x, z)) plate(x, z, 'met')
  }
}
/** Something goes off in the ice: what lies there is thrown outwards. Says how high the ice lies on which she leaves her mark */
let level = 0; export function bursts(x, z, r) { for (const p of all) { const X = p.x - x, Z = p.z - z, d = Math.hypot(X, Z) || 1; if (d > r * 1.3 || clock < p.t0) continue; const f = (r * 1.5 - d) * (1.1 + 0.8 * p.tone); p.vx = X / d * f; p.vz = Z / d * f; p.spin += (p.high - 0.5) * 0.6; p.load *= 0.4; p.blown = 0; p.how = 'blown' } last = Math.max(last, clock); return level }
/** A whole side: she leans away from it, and the ice under her other flank takes it. side: 1 when starboard has fired, -1 port; k: how much of a whole side it is; wait: seconds until the first gun */
export function leans(side, k, wait) {
  if (still || !was) return; last = clock + wait + 3; press = { t0: clock + wait + 0.5, side, k }; const c = Math.cos(was.a), n = Math.sin(was.a)
  for (const p of all) { const X = p.x - was.x, Z = p.z - was.z, u = X * c + Z * n, v = -X * n + Z * c; if (v * side > 0 && Math.abs(u) < 130 + 40 * p.high && p.how !== 'gives') p.blown = clock + wait + (150 - u) / 300 * 2 } // what lay before the guns goes out with the side
  for (let i = 0; i < 26 * k; i++) { const u = -140 + 250 * rnd(i, clock), d = 5 + 30 * rnd(i + 40, clock) ** 1.4; let v = -side * 58; for (let m = 0; m < 6; m++) v -= side * (d - off(u, v)); lean(plate(was.x + u * c - v * n, was.z + u * n + v * c, 'gives', wait + 0.7 + 2.4 * rnd(i + 80, clock), 1.3), u, v, c, n) }
}

const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), Q1 = new T.Quaternion(), S = new T.Vector3(), UP = new T.Vector3(0, 1, 0), AX = new T.Vector3()
/** she: where she is. floor: how high the ice lies on which she leaves her mark. feel: what goes through the ice there (../board/sea.js) */
export function frame(seconds, { she, floor = 0, feel }) {
  const dt = clamp(seconds - clock, 0, 0.1); clock = seconds; level = floor; group.visible = !!she; if (!she) return; foot = she.foot
  const at = { x: she.position.x, z: she.position.z, a: -she.rotation.y }, by = was ? Math.atan2(Math.sin(at.a - was.a), Math.cos(at.a - was.a)) : 9, far = was ? Math.hypot(at.x - was.x, at.z - was.z) : 999, moved = far > 1e-3 || Math.abs(by) > 1e-5
  const u = shapes[0].material.uniforms; u.uFloor.value = floor; if (light) u.uSun.value.copy(light.position).sub(light.target.position).normalize(); u.uWarm.value = she.house ? 0.5 * (she.house[0] + she.house[1]) : 1; if (fog) { const v = fog.material.uniforms; fog.position.set(at.x, 0, at.z); fog.rotation.y = -at.a; v.uT.value = still ? 40 : clock + 40; v.uHigh.value = floor + 7; v.uWarm.value = u.uWarm.value }
  if (still || far > 60 || Math.abs(by) > 0.5) { if (moved || !was) { fresh(at); settle(at, 9, 0, 0, 0); draw(floor) } was = at; return }
  if (moved) { goes(at); last = Math.max(last, clock) }
  const w = press ? clock - press.t0 : 99, more = w > 0 && w < 16 ? 74 * press.k * smooth(0, 2.6, w) * (1 - smooth(6, 16, w)) : 0; RING.uPress.value.set(HOLDS + (press?.side < 0 ? more : 0), HOLDS + (press?.side > 0 ? more : 0)); if (w >= 16) press = null; else last = Math.max(last, clock - 14)
  if (clock > next) { next = clock + 4 + 6 * rnd(clock | 0, 3); if (clock - last > 3) gives(at) }
  const awake = clock - last < 26; if (awake) { settle(at, dt, moved ? (at.x - was.x) : 0, moved ? (at.z - was.z) : 0, moved ? by : 0, feel); draw(floor) } was = at
}
/** beside her a plate has carried her long enough, and takes its neighbours with it */
function gives(at) {
  const i = clock * 10 | 0, u = -150 + 290 * rnd(i, 5), side = rnd(i, 6) < 0.8 ? 1 : -1, c = Math.cos(at.a), n = Math.sin(at.a); last = Math.max(last, clock - 14)
  for (const [du, dd, late, big] of [[0, 0, 0, 2.1], [11, 4, 0.8, 1.3], [-10, 7, 1.3, 1.1]]) { const d = 8 + 9 * rnd(i, 7) + dd; let v = side * 58; for (let m = 0; m < 6; m++) v += side * (d - off(u + du, v)); lean(plate(at.x + (u + du) * c - v * n, at.z + (u + du) * n + v * c, 'gives', late, big), u + du, v, c, n) }
}
/** it goes down on the side where she is */
const lean = (p, u, v, c, n) => { if (!p) return; const [, a, b] = out(u, v); p.nx = a * c - b * n; p.nz = a * n + b * c }

function settle(at, dt, dx, dz, by, feel) {
  const c = Math.cos(at.a), n = Math.sin(at.a), slow = Math.exp(-dt * 1.3), rest = Math.exp(-dt * 0.16)
  for (const p of all) {
    if (clock < p.t0) continue; const X = p.x - at.x, Z = p.z - at.z, [d, a, b] = out(X * c + Z * n, -X * n + Z * c), nx = a * c - b * n, nz = a * n + b * c, on = p.load * p.lay ** 1.3, C = 1.5 + (p.s > 6 ? 0.8 : 0.35) * p.s + 19 * on
    if (p.blown && clock > p.blown) { p.blown = 0; const f = 16 + 60 * p.tone ** 2; p.vx = nx * f; p.vz = nz * f; p.load *= 0.3; p.spin += (p.high - 0.5) * 0.5; p.how = 'blown' }
    if (p.how !== 'gives' && d < C && p.dives === null) {
      const by1 = C - d, hx = dx - Z * by, hz = dz + X * by; p.x += nx * by1 + 0.30 * hx; p.z += nz * by1 + 0.30 * hz; p.work += by1; const turn = Math.min(1, by1 * 0.10); p.nx += (nx - p.nx) * turn; p.nz += (nz - p.nz) * turn; p.load += (1 - p.load) * (1 - Math.exp(-by1 * 0.030)); if (dt > 0) { p.vx = clamp(nx * by1 / dt * 0.25, -14, 14); p.vz = clamp(nz * by1 / dt * 0.25, -14, 14) } p.spin += (p.high - 0.5) * by1 * 0.02
      if (p.work > p.under) p.dives = clock
    } else { p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= slow; p.vz *= slow; if (d > LAND || p.how === 'rises') p.load *= rest }
    p.spin *= slow; p.turn += p.spin * dt * 8; p.far = d > LAND || p.how === 'rises' || (p.how === 'blown' && d > 6) || (p.how === 'gives' && d > 4) ? p.far + dt : 0; p.warm = Math.exp(-Math.max(d, 0) / 13); const f = feel?.(p.x, p.z); p.lit = f?.lit ?? 0; p.rock = f ? (f.dx * p.nx + f.dz * p.nz) * 0.9 : 0
  }
  all = all.filter((p) => (p.dives === null || clock - p.dives < 1.8) && p.far < STAYS * (1 + 1.2 * p.high) + 5)
}
function draw(floor = 0) {
  const n = [0, 0, 0], quiet = Math.exp(-Math.max(0, clock - last) / 7)
  for (const p of all) {
    const t = clock - p.t0; if (t < 0 && !still) continue; const o = shapes[p.k], i = n[p.k]; if (i >= MOST) continue
    const thick = p.s * 0.17, ends = smooth(STAYS * (1 + 1.2 * p.high), STAYS * (1 + 1.2 * p.high) + 5, p.far), bob = Math.sin(clock * (0.55 + 0.3 * p.tone) + p.tone * 40) * quiet; let tilt, y, s = p.s
    if (p.how === 'rises') { const k = smooth(0, 2.4, t); tilt = lerp(1.25, 0.05 + 0.10 * p.high, k ** 0.6) + 0.10 * bob; y = lerp(-s * 1.2, -thick * 0.35, smooth(0, 1.3, t)) + 1.4 * Math.sin(clamp(t / 2.6) * Math.PI) + 0.7 * bob }
    else if (p.how === 'gives') { const k = smooth(0, 2.8, t); tilt = -(0.14 + 0.30 * p.high) * k * (1 - 0.35 * smooth(3, 9, t)); y = lerp(-thick * 1.02, -thick * 0.2 + 0.24 * s * Math.sin(-tilt), k) }
    else { tilt = (0.05 + 0.10 * p.tone + (0.35 + 0.90 * p.high) * p.load) * p.way; y = -thick * 0.45 + p.load * (1 - 0.8 * p.lay) * (4 + 15 * p.high) + 0.30 * s * Math.abs(Math.sin(tilt)) * p.load + 0.35 * bob * (1 - p.load); if (p.how === 'met') y -= thick * (1 - smooth(0, 0.35, t)) * 0.6 }
    if (p.dives !== null) { const k = clock - p.dives; tilt = lerp(tilt, 1.35, smooth(0, 0.7, k)); y += 0.35 * s * Math.sin(clamp(k / 0.7) * Math.PI) - (s * 1.3 + y) * smooth(0.45, 1.7, k) }
    tilt += p.rock ?? 0; y -= ends * (s + 3); Q.setFromAxisAngle(AX.set(p.nz, 0, -p.nx), tilt).multiply(Q1.setFromAxisAngle(UP, p.turn))
    o.setMatrixAt(i, M.compose(P.set(p.x, floor + y, p.z), Q, S.set(s, s * 0.8, s))); o.told.setXYZ(i, p.tone, p.warm, p.lit); n[p.k]++
  }
  shapes.forEach((o, i) => { o.count = n[i]; o.visible = n[i] > 0; o.instanceMatrix.needsUpdate = o.told.needsUpdate = true }); count = all.length
}
export const lies = () => count
