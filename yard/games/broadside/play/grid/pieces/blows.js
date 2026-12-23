// blows.js: what is on its way to her, from the turn in which it is told until it strikes. A toy says what it is, on which cells and in how many turns (../board/README.md: `falls`); how it comes nearer is here, for every toy alike.
//   chain  two chains lie under the ice across her way. A turn later they stand out of it in arches, and in the last one they hang over broken ice from one end of the band to the other. Then they are hauled tight: she
//          holds them, or they come up out of the ice all along with nobody in them
//   ice    a berg, thrown: it stands higher and nearer over its place each turn, and its shadow under it. It breaks on her, or goes through the ice, comes up again and lies there
//   slab   loose ice, which nobody sends: slabs of the ring that stand up and go over, topple.js
//   shell  a gun ahead of her is run up, turn by turn brighter; what it fires goes over her from end to end
// near: 0 told, 1 a turn later, 2 it is there. All of it is a function of that, of the seconds since it struck, and of a seed; nothing is remembered from picture to picture.
import * as T from 'three'
import { BLOT, clamp, COLD, CRACK, lerp, POOL, rnd, smooth, SUN } from './hulls.js'
import { Quads } from './light.js'
import { sound } from './sound.js'
import * as topple from './topple.js'

/** who sends it -> what it is. A toy may also name the blow itself */
const OF = { ferry: 'chain', depot: 'ice', laden: 'ice', ice: 'slab', gunbarge: 'shell' }
export const PITCH = 11.4
const TAU = Math.PI * 2, APART = 27, REACH = 250, UP = 26 // units: from link to link, how far each chain lies from the middle of its band, how far from her it comes out of the ice, how high it lies on her
/** seconds from the word until it strikes, and how long the turn waits after that */
export const LEAD = 0.6, REST = { chain: 1.0, ice: 0.9, shell: 0.5, slab: 0.6 }, FALLS = 0.9 // a slab of a mile takes longer to fall, and the turn waits so much less when it has
const quick = (q) => 1 - (1 - clamp(q)) ** 3, bump = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI)), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)

// ---------------------------------------------------------------- what they are made of
/** Iron with frost on it, or ice. aC: how deep it lies under the ice, how cold a light runs along it, how much of it is there */
export const stuff = (frag) => new T.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { uSun: SUN }, vertexShader: 'attribute vec3 aC; varying vec3 vN, vC, vP, vE; void main(){ vC = aC; vP = position; vN = normalize(mat3(instanceMatrix)*normal); vec4 w = instanceMatrix*vec4(position, 1.0); vE = cameraPosition - w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 vN, vC, vP, vE; uniform vec3 uSun; void main(){ if(vC.z < 0.01) discard; vec3 N = normalize(vN), E = normalize(vE), c; float l = max(dot(N, uSun), 0.0), s = pow(max(dot(N, normalize(uSun + E)), 0.0), 24.0); ${frag} c = mix(c, vec3(0.10, 0.20, 0.42), 0.72*vC.x); c = 1.0 - exp(-c*1.35); gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0/2.2)), vC.z*(1.0 - 0.55*vC.x)); }` })
export const IRON = 'vec3 al = mix(vec3(0.13, 0.16, 0.23), vec3(0.80, 0.87, 0.95), smoothstep(0.45, 0.95, N.y)*0.55); c = al*(vec3(1.0, 0.90, 0.80)*1.5*l + vec3(0.20, 0.28, 0.44)*(0.7 + 0.4*N.y)) + vec3(1.0, 0.86, 0.74)*s*0.9 + vec3(0.30, 0.66, 1.0)*vC.y;'
export const BERG = 'float snow = smoothstep(0.35, 0.75, N.y), e = pow(1.0 - max(dot(N, E), 0.0), 2.0); vec3 al = mix(vec3(0.24, 0.42, 0.66), vec3(0.86, 0.92, 1.0), snow); c = al*(vec3(1.0, 0.86, 0.74)*1.25*l + vec3(0.22, 0.32, 0.52)*(0.8 + 0.4*N.y)) + vec3(0.10, 0.30, 0.56)*(0.35 + 0.9*e)*(1.0 - snow) + vec3(1.0, 0.86, 0.74)*s*0.35 + vec3(0.30, 0.66, 1.0)*vC.y;'
export function linkGeo() { // a ring drawn out to a link, long to x, open to z
  const P = [], N = [], I = [], n = 10, m = 4, half = 3.6, R = 3.3, r = 1.35
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, c = Math.cos(a), s = Math.sin(a), x = c * R + Math.sign(c) * half, y = s * R; for (let j = 0; j < m; j++) { const b = (j + 0.5) / m * TAU, q = Math.cos(b), w = Math.sin(b); P.push(x + c * q * r, y + s * q * r, w * r); N.push(c * q, s * q, w); const i1 = (i + 1) % n, j1 = (j + 1) % m, A = i * m + j, B = i1 * m + j, C = i1 * m + j1, D = i * m + j1; I.push(A, B, C, A, C, D) } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}
export function bergGeo() { // one unit across its half: broken faces, flat on top
  const g = new T.IcosahedronGeometry(1, 2).toNonIndexed(), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.80 + 0.34 * rnd(Math.round(v.x * 3.1) + 7 * Math.round(v.y * 3.1), Math.round(v.z * 3.1)); v.multiplyScalar(k); v.y = Math.min(v.y, 0.46 + 0.08 * v.x); v.x *= 1.12; p.setXYZ(i, v.x, v.y, v.z) } g.computeVertexNormals(); return g
}
export class Many extends T.InstancedMesh {
  constructor(geo, mat, n, order) { super(geo, mat, n); geo.setAttribute('aC', this.own = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)); this.own.setUsage(T.DynamicDrawUsage); this.instanceMatrix.setUsage(T.DynamicDrawUsage); this.most = n; this.count = 0; this.frustumCulled = false; this.renderOrder = order }
  add(m, a, b, c) { if (this.count >= this.most || c < 0.01) return; this.setMatrixAt(this.count, m); this.own.setXYZ(this.count++, a, b, c) }
  end() { this.visible = this.count > 0; this.instanceMatrix.needsUpdate = this.own.needsUpdate = true }
}
/** Ice and water that stand up for a moment, across the picture: put([x, y, z, half width], [height, how much, seed, age]) */
export const spray = (n) => new Quads(n, 'vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vec4 w = vec4(aA.xyz + r*(v.x*aA.w + (aB.z - 0.5)*aB.x*0.35*(v.y*0.5 + 0.5)) + vec3(0.0, (v.y*0.5 + 0.5)*aB.x, 0.0), 1.0); gl_Position = projectionMatrix*viewMatrix*w;', `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); } float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  void main(){ float x = v.x, y = v.y*0.5 + 0.5, S = vB.z*97.0, n = soft(vec2(x*1.6 + S, y*1.1 + vB.w*0.9)), fold = soft(vec2(x*5.0 + n*2.0 + S, y*1.6 + vB.w*1.7)), fine = soft(vec2(x*17.0 + S, y*5.0 + vB.w*3.0)), top = 0.45 + 0.75*soft(vec2(x*2.6 + S, 3.0)); float a = (1.0 - x*x)*smoothstep(top, top - 0.55, y)*smoothstep(0.0, 0.10, y)*vB.y*clamp(0.30 + 1.5*(fold - 0.30) + 0.5*(fine - 0.5), 0.0, 1.0); if(a < 0.005) discard;
    gl_FragColor = vec4((mix(vec3(0.34, 0.50, 0.82), vec3(0.90, 0.94, 1.0), smoothstep(0.25, 0.75, fold))*(0.75 + 0.35*y) + vC.rgb*(1.0 - y))*a, a*0.80); }`, 6)
/** The ice along a chain, broken as far as the chain is out of it: put([x, z, half length, half width], [angle, near, seed, how much], [how far the light on it, from where]) */
const seams = (n) => new Quads(n, 'vec2 q = v*aA.zw; float c = cos(aB.x), s = sin(aB.x); vB = vec4(aB.yzw, 0.0); vC = vec4(q, aA.zw); gl_Position = projectionMatrix*viewMatrix*vec4(aA.x + q.x*c - q.y*s, 0.04, aA.y + q.x*s + q.y*c, 1.0);', `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); } float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec2 plates(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0, id = 0.0; for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 g = vec2(x, y); float h = hash(i + g); vec2 q = g + 0.12 + 0.76*vec2(h, fract(h*57.31)) - f; float d = dot(q, q); if(d < a){ b = a; a = d; id = h; } else if(d < b) b = d; } return vec2(sqrt(b) - sqrt(a), fract(id*91.7)); }
  void main(){ float near = vB.x, y = abs(vC.y), ends = smoothstep(vC.z, vC.z*0.72, abs(vC.x)), n = soft(vC.xy/19.0 + vB.y), wide = mix(1.5, 16.0, smoothstep(0.3, 2.0, near))*(0.45 + 0.9*n), e = y - wide; if(e > 9.0) discard;
    vec2 k = plates(vC.xy/9.5 + vB.y); float gap = 0.04 + 0.26*smoothstep(0.4, 2.0, near), ice = smoothstep(gap, gap + 0.09, k.x)*step(0.10 + 0.22*smoothstep(1.0, 2.0, near), k.y), in1 = smoothstep(3.0, -2.0, e), dark = in1*(1.0 - ice)*smoothstep(0.0, 0.5, near + 0.25), rim = in1*ice*smoothstep(gap + 0.26, gap + 0.08, k.x)*0.34 + in1*ice*(0.05 + 0.10*k.y)*smoothstep(0.3, 1.4, near) + exp(-abs(e)*0.42)*0.16;
    float a = rim*ends*vB.z; dark *= ends*vB.z; if(a + dark < 0.005) discard; gl_FragColor = vec4(vec3(0.70, 0.84, 1.0)*a + vec3(0.004, 0.012, 0.036)*dark, clamp(dark*0.90 + a*0.3, 0.0, 1.0)); }`, -9.5)

let links, bergs, sprays, cracks, still = false, k = 1, all = new Map(), clock = 0, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = V(), X = V(), Y = V(), Z = V(), SC = V()
export function begin(space, { phone = false, calm = false } = {}) { still = calm; k = phone ? 1.35 : 1; all = new Map(); links = new Many(linkGeo(), stuff(IRON), 260, -4); bergs = new Many(bergGeo(), stuff(BERG), 90, 1); sprays = spray(140); cracks = seams(8); space.scene.add(cracks, links, bergs, sprays); topple.begin(space, { calm }) }

// ---------------------------------------------------------------- what the board tells
/** list: [{ id, by, kind, in: turns, 1 is this one, at: [x, z], pts: [[x, z]] the middles of its cells, from: [x, z] whoever sent it, or null }]. What is not in it any more has not struck: it sinks back. */
export function coming(list) {
  const told = new Set(list.map((q) => q.id)); for (const e of all.values()) if (e.hit === undefined && !told.has(e.id)) lost(e)
  for (const q of list) {
    const kind = OF[q.kind] ?? q.kind; if (!DRAW[kind]) continue
    const near = clamp(3 - q.in, 0, 2), old = all.get(q.id), had = old && old.hit === undefined && !old.off ? old : null, back = had && near < had.to
    if (had) had.from = q.from // whoever sent it may not have stood there yet, or has gone on
    if (had && had.to === near) continue
    const e = had ?? { id: q.id, by: q.by, kind, seed: rnd(q.at[0] * 0.13, q.at[1] * 0.07) * 40, from: q.from, to: near, was: near, ...band(q) }
    e.was = still || back ? near : had ? real(e) : near - 0.75; e.to = near; e.t0 = clock; all.set(q.id, e); if (had && !back) sound(kind === 'chain' ? 'chain' : 'deep')
  }
}
/** the middle of its cells, the way they run, and how far */
function band({ pts, at }) {
  let x = 0, z = 0, a = 0, b = 0, c = 0; for (const p of pts) { x += p[0] / pts.length; z += p[1] / pts.length } for (const p of pts) { a += (p[0] - x) ** 2; b += (p[1] - z) ** 2; c += (p[0] - x) * (p[1] - z) }
  const w = 0.5 * Math.atan2(2 * c, a - b), u = [Math.cos(w), Math.sin(w)], far = pts.map((p) => (p[0] - x) * u[0] + (p[1] - z) * u[1]); return { x, z, u, pts, half: Math.max(...far.map(Math.abs), 25) + 25, at, wide: Math.sqrt(pts.length) * 25 }
}
/** how near it is by now: it takes two seconds to come a turn nearer */
const real = (e) => lerp(e.was, e.to, still ? 1 : smooth(0, 1, (clock - e.t0) / 2.2))
/** Whoever sent it is gone: it falls slack and sinks back, or falls short. */
const lost = (e) => { if (!e.off && e.hit === undefined) e.off = clock }
/** by: whose they are */
export const cut = (by) => { for (const e of all.values()) if (e.by === by) lost(e) }
/** It strikes. on: she lies there. Gives the seconds until it does, how long to wait after that, and where it meets her, when that is one place (a shell meets her cell after cell: `over`) */
export function strike(id, { on, at, she = null } = {}) { const e = all.get(id); if (!e) return null; e.hit = clock; e.on = on; e.she = she
  if (on && she) { const c = Math.cos(she.rotation.y), n = Math.sin(she.rotation.y), lies = e.pts.filter(([x, z]) => { const a = x - she.position.x, b = z - she.position.z; return Math.abs(a * c - b * n) < 176 && Math.abs(a * n + b * c) < 76 && (e.kind !== 'slab' || !at || Math.hypot(x - at[0], z - at[1]) < 120) /* it comes down on both her ends, and is felt at one */ }); if (lies.length) at = [0, 1].map((i) => lies.reduce((q, p) => q + p[i], 0) / lies.length) } // the middle of what of it she lies on
  if (at) e.at = at; if (e.kind === 'chain') sound('chain'); return { lead: e.kind === 'slab' ? FALLS : LEAD, rest: REST[e.kind], met: on && e.kind !== 'shell' ? e.at : null } }
export const has = (id) => all.has(id) && all.get(id).hit === undefined
export const clear = () => all.clear()
/** somebody wanted to see the end: what has struck is over */
export const done = () => { for (const e of all.values()) { if (e.hit !== undefined) e.hit = Math.min(e.hit, clock - (e.kind === 'ice' && !e.on ? 4.5 : 20)); if (e.off) e.off = -99 } }
export const busy = () => [...all.values()].some((e) => (e.hit !== undefined && clock - e.hit < 4) || clock - e.t0 < 2.4 || (e.off && clock - e.off < 2))

// ---------------------------------------------------------------- one picture
/** stage: { light, mark, plumes, flank, she } of boats.js, which draws all that floats and flies */
export function frame(seconds, stage) {
  clock = seconds; links.count = bergs.count = sprays.k = cracks.k = 0; topple.start()
  for (const e of all.values()) { const gone = e.off ? smooth(0, 1.8, clock - e.off) : 0, T = e.hit === undefined ? -1 : clock - e.hit; if (gone >= 1 || T > LAST) { all.delete(e.id); continue } DRAW[e.kind](e, real(e), 1 - gone, still && T >= 0 ? (T < 1.6 ? 1.2 : 5) : T, stage) }
  topple.end(); links.end(); bergs.end(); sprays.end(clock); cracks.end(clock)
}
const LAST = 11
const set = (many, x, y, z, rx, ry, rz, s, a, b, c) => many.add(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), SC.setScalar(s)), a, b, c)
const puff = (x, y, z, wide, high, seed, age, much = 1, glow = [0, 0, 0]) => { if (age > 0 && !still) { const a = much * smooth(0, 0.08, age) * (1 - smooth(0.7, 1.7 + 0.8 * rnd(seed, 3), age)); if (a > 0.01) sprays.put([x, y + age * 2, z, wide * (0.6 + 0.5 * quick(age / 0.8))], [high * quick(age / 0.6) * (1 - 0.35 * smooth(0.8, 2.4, age)), a, rnd(seed, 1), age], [...glow, 0]) } }
const DRAW = {
  slab: (e, near, there, T, stage) => topple.draw(e, near, there, T, FALLS, stage, puff, clock),
  chain(e, near, there, T, { light, flank, she }) {
    const [ux, uz] = e.u, nx = -uz, nz = ux, hers = she ?? { position: e }, turn = Math.atan2(uz, ux), long = e.half + 40
    // where she lies on it, in units along it
    const mid = (hers.position.x - e.x) * ux + (hers.position.z - e.z) * uz, over = T >= 0 && e.on && she
    const up = T < 0 ? 0 : smooth(0.36, 0.60, T) * (1 + (T > 0.6 ? 0.22 * Math.exp((0.6 - T) * 4.5) * Math.cos((T - 0.6) * 26) : 0)), parts = over ? smooth(1.7, 2.7, T) : smooth(2.0, 3.3, T), fade = there * (T < 0 ? smooth(-0.75, -0.2, near) : 1 - (over ? smooth(2.3, 3.1, T) : smooth(3.0, 3.7, T)))
    for (const side of [-1, 1]) {
      const shut = lerp(APART, over ? 17 : 5.5, Math.min(1, up)) * side, cx = e.x + nx * shut, cz = e.z + nz * shut, haul = side * (near * 42 + (T < 0 && !still ? clock * 1.6 : 0)), n = Math.ceil(long / PITCH), first = Math.round(-haul / PITCH), w = e.seed + side * 1.3
      const edge = over ? (() => { const c = Math.cos(she.rotation.y), s = Math.sin(she.rotation.y), a = cx + ux * mid - she.position.x, b = cz + uz * mid - she.position.z; return Math.max(18, flank(a * c - b * s)) })() : 0
      const high = (s) => {
        const arch = Math.max(0, Math.sin(s / 27 + w)) ** 1.4, low = lerp(-6, -4 + 13 * arch, clamp(near)), lies = lerp(low, 6.5 + 2.2 * Math.sin(s / 23 + w) + (still ? 0 : 0.7 * Math.sin(clock * 1.2 + s * 0.04)), clamp(near - 1)); if (T < 0) return lerp(-7, lies, there)
        const d = Math.abs(s - mid), taut = over ? UP * clamp(1 - Math.max(0, d - edge) / REACH) : 36 * (1 - 0.45 * (s / long) ** 2), sing = still ? 0 : (over ? 1.6 : 3.4) * Math.exp(-Math.max(0, T - 0.5) * 2.0) * Math.sin(s / 38) * Math.sin(T * 44)
        return lerp(lerp(lies - 4 * bump(T / 0.4), Math.max(taut, over ? 1 : 0) + sing, up), -7, parts)
      }
      for (let i = first - n; i <= first + n; i++) {
        let s = i * PITCH + haul; if (Math.abs(s) > long) continue; const s0 = s; if (over && parts) s += Math.sign(s - mid) * 90 * parts
        if (Math.abs(s - mid) > 520) continue; if (over && parts && Math.abs(s0 - mid) < 30 * parts * 4) continue // it has parted over her
        const y = high(s0), dy = high(s0 + 3) - y, sunk = clamp(-y / 4), run = T < 0 ? ((clock * 90 + side * 200) % (long * 2)) - long : 0, cold = still ? 0.15 : T < 0 ? (0.9 - 0.25 * near) * Math.exp(-(((s - run) / 22) ** 2)) : 1.1 * Math.exp(-(((Math.abs(s - mid) - long * (1 - T / 0.42)) / 40) ** 2)) * (T < 0.5 ? 1 : 0) + 0.7 * Math.exp((0.55 - Math.max(T, 0.55)) * 3) * (T > 0.4 ? 1 : 0)
        X.set(ux * 3, dy, uz * 3).normalize(); const roll = (i & 1 ? Math.PI / 2 : 0) + 0.16 * Math.sin(i * 2.4 + w); Z.set(nx, 0, nz); Y.crossVectors(Z, X); const cr = Math.cos(roll), sr = Math.sin(roll), a = V().copy(Y).multiplyScalar(cr).addScaledVector(Z, sr), b = V().crossVectors(X, a)
        M.makeBasis(X, a, b).scale(SC.setScalar(k > 1 ? 1.2 : 1)).setPosition(cx + ux * s, Math.max(y, 0.6) + 0.4, cz + uz * s); links.add(M, sunk, cold, fade * (1 - smooth(long - 60, long, Math.abs(s0))))
      }
      cracks.put([cx, cz, long, T < 0 ? 9 + 11 * clamp(near) : 20], [turn, T < 0 ? near + 0.02 : 2, e.seed + side * 7, there * (T < 0 ? smooth(-0.75, 0, near) : 1 - smooth(5, LAST, T))], [0, 0, 0, 0])
      if (T > 0.3) for (let i = 0; i < 26; i++) { const s = mid + (i + rnd(i, side)) / 26 * 800 - 400, d = Math.abs(s - mid); if (Math.abs(s) > long || (over && d < edge)) continue; puff(cx + ux * s, 1, cz + uz * s, 15 + 13 * rnd(i, 5), over ? 34 + 80 * rnd(i, 6) * (1 - d / 500) : 44 + 74 * rnd(i, 6), i + side * 31, T - 0.42 - d / (over ? 1500 : 1100) - 0.10 * rnd(i, 7)) }
      if (over && T > 0.5 && !still) for (const q of [-1, 1]) { // where it lies on her rail
        const s = mid + q * edge, t = T - 0.55; if (t > 1.6 || t < 0) continue; const w0 = V(cx + ux * s, UP, cz + uz * s); light.glow(w0, 20 * Math.exp(-t * 2.2) + 5, COLD.lamp, 1.1 * Math.exp(-t * 1.8)); for (let i = 0; i < 7; i++) { const g = (t * 1.7 + rnd(i, q)) % 1, a = rnd(i, q + 2) * TAU, r = 26 * g; light.streak(V(w0.x + Math.cos(a) * r * 0.7, w0.y + 16 * g - 26 * g * g, w0.z + Math.sin(a) * r * 0.7), V(w0.x + Math.cos(a) * r, w0.y + 20 * g - 30 * g * g, w0.z + Math.sin(a) * r), 0.9, COLD.lamp, (1 - g) * Math.exp(-t * 1.3), 0.3) } }
    }
  },
  ice(e, near, there, T, { mark, plumes }) {
    const [tx, tz] = e.at, [fx, fz] = e.from ?? [tx, tz - 420], q = near < 1 ? lerp(0.30, 0.62, near) : lerp(0.62, 0.90, near - 1), d = Math.hypot(tx - fx, tz - fz) || 1, dx = (tx - fx) / d, dz = (tz - fz) / d, r = 25 * k
    const p = clamp(T / LEAD) ** 2, x = lerp(lerp(fx, tx, q), tx, p), z = lerp(lerp(fz, tz, q), tz, p), high = near < 1 ? lerp(62, 112, near) : lerp(112, 78, near - 1), ground = e.on ? UP : 0, turn = still ? e.seed : clock * 0.10 + e.seed, t = T - LEAD
    if (t < 0) {
      const y = T < 0 ? lerp(-30, high, there) : lerp(high, ground + 6, clamp(T / LEAD) ** 2.4); mark(x, z, r * (1.9 - 0.45 * near), r * (1.5 - 0.35 * near), 0, BLOT, 0, 0, '#000000', (0.42 + 0.22 * near) * there)
      set(bergs, x, y, z, turn * 0.7, turn, 0.4, r, 0, 0.05, there); for (let i = 0; i < 9; i++) { const back = 20 + 9 * i * (0.6 + 0.6 * rnd(i, 1)), a = (rnd(i, 2) - 0.5) * 34, s = (3.5 + 6.5 * rnd(i, 3) ** 2) * k; set(bergs, x - dx * back - dz * a, y - back * 0.10 + (rnd(i, 4) - 0.4) * 20, z - dz * back + dx * a, turn * (1 + rnd(i, 5)), turn * 1.7 + i, i, s, 0, 0.03, there) }
      return
    }
    if (e.on) {
      if (!still) plumes.stand([tx, UP - 8, tz], 112 * k, t + 0.05, 0.45, e.seed, false)
      for (let i = 0; i < 26; i++) { const a = rnd(i, e.seed) * TAU, big = i < 6, v = (big ? 34 : 60) + 60 * rnd(i, 1), s = (big ? 7 + 4 * rnd(i, 2) : 2 + 3 * rnd(i, 2)) * k, go = still ? 3 : t, fly = 1 - Math.exp(-go * 1.5), y = Math.max(0.5, UP + (26 + 60 * rnd(i, 3)) * go - 62 * go * go); set(bergs, tx + Math.cos(a) * v * fly, y, tz + Math.sin(a) * v * fly, i + 3 * fly, i * 2 + 4 * fly, i, s * (1 - smooth(6, 9, t)), 0, 0.5 * Math.exp(-t * 3), 1) }
      for (let i = 0; i < 12; i++) puff(tx + (rnd(i, 8) - 0.5) * 110, 6, tz + (rnd(i, 9) - 0.5) * 90, 20, 46 + 50 * rnd(i, 6), i + 60, t - 0.04 * i)
      return
    }
    // through the ice, and up again
    if (!still) plumes.stand([tx, 0, tz], 150 * k, t + 0.05, 1, e.seed, false); mark(tx, tz, 210, 210, e.seed, CRACK, clamp(t / 10), e.seed, '#a9c4e6', 1)
    for (let i = 0; i < 18; i++) { const a = rnd(i, e.seed) * TAU, v = 40 + 70 * rnd(i, 1), s = (2.5 + 5 * rnd(i, 2) ** 2) * k, go = still ? 3 : t, fly = 1 - Math.exp(-go * 1.2), y = Math.max(0.4, (50 + 60 * rnd(i, 3)) * go - 50 * go * go); set(bergs, tx + Math.cos(a) * v * fly, y, tz + Math.sin(a) * v * fly, i + 2.4 * fly, i * 2 + 3 * fly, i, s * (1 - smooth(6, 9, t)), 0, 0, 1) }
    const rise = smooth(1.3, 2.9, t), bob = (t > 2.9 && !still ? 5 * Math.exp((2.9 - t) * 0.7) * Math.cos((t - 2.9) * 2.2) : 5 * rise) - 3; if (t < 0.3 || rise > 0) set(bergs, tx, t < 0.3 ? 6 - 130 * t : lerp(-26, bob, rise) - 26 * smooth(7.5, 10, t), tz, 0.25 * Math.sin(t * 0.9) * rise, e.seed + 0.1 * t, 0.5 * (1 - rise) + 0.12 * Math.sin(t * 1.3), r * 1.05, 0, 0, 1)
  },
  shell(e, near, there, T, { light, mark }) {
    const [fx, fz] = e.from ?? [e.x - e.u[0] * e.half, e.z - e.u[1] * e.half], way = Math.sign((e.x - fx) * e.u[0] + (e.z - fz) * e.u[1]) || 1, dx = e.u[0] * way, dz = e.u[1] * way, hot = clamp((near + 1) / 3), p = clamp((T - 0.25) / 0.95), beat = still ? 1 : 0.88 + 0.12 * Math.sin(clock * (2 + 3 * near)), full = 2 * e.half
    if (T < 0.3) { const w = V(fx + dx * 20, 11, fz + dz * 20), s = (7 + 13 * hot * hot + (T > 0 ? 30 * T : 0)) * k; light.glow(w, s * beat, COLD.lamp, there * (0.35 + 0.65 * hot)); light.glow(w, s * 2.8 * beat, COLD.drive, there * 0.75 * hot, { core: 0 }); mark(w.x + dx * 26, w.z + dz * 26, 34 + 40 * hot, 14 + 22 * hot, Math.atan2(dz, dx), POOL, 0, 0, COLD.ice, (0.55 + 0.75 * hot) * there); light.streak(V(w.x + dx * (24 + 46 * hot), 4, w.z + dz * (24 + 46 * hot)), w, 1.6 + 3 * hot, COLD.drive, there * (0.3 + 0.6 * hot) * beat, 0.15)
      for (let i = 0; i < 4 && !still; i++) { const g = (clock * 0.55 + i / 4) % 1, a = i * 2.4 + e.seed, r = 34 * (1 - g); light.streak(V(w.x + Math.cos(a) * r, w.y + 14 * (1 - g), w.z + Math.sin(a) * r), V(w.x + Math.cos(a) * r * 0.8, w.y + 11 * (1 - g), w.z + Math.sin(a) * r * 0.8), 0.8, COLD.lamp, hot * there * bump(g) * 0.7, 0.4) } }
    if (T >= 0) cracks.put([e.x, e.z, e.half, 12], [Math.atan2(dz, dx), 1.2, e.seed, smooth(0.25, 1.0, T) * (1 - smooth(4, 8, T))], [0, 0, 0, 0]); if (T < 0.25 || p >= 1 || still) return
    const at = (q) => V(fx + dx * (20 + full * q), 34 + 10 * Math.sin(q * Math.PI), fz + dz * (20 + full * q)); for (let i = 0; i < 8; i++) { const a = p - i * 0.035, b = a - 0.035; if (a <= 0) break; light.streak(at(Math.max(0, b)), at(a), (7 - i * 0.6) * k, COLD.drive, 1 - i / 8, 0.85) } const w = at(p); light.glow(w, 24 * k, COLD.lamp, 1.2); light.glow(w, 70 * k, COLD.drive, 0.8, { core: 0 }); mark(w.x, w.z, 90, 90, 0, POOL, 0, 0, COLD.ice, 1.2)
  },
}
/** how far through its blow a shell is over a place, 0 to 1 */
export const over = (id, x, z) => { const e = all.get(id); if (e?.kind !== 'shell' || !e.from) return 0; return clamp(Math.hypot(x - e.from[0], z - e.from[1]) / (2 * e.half)) }
