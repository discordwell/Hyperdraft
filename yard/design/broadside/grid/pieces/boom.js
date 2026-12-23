// boom.js: the chain across the mouth of a harbor. It lies on the ice from one shore to the other, and in the middle a raft holds it up. Each link is as long as a street; a winter has gone over it, and it is half sunk.
// When it breaks it breaks at one link. Everything on either side of that has pulled at it for years, and runs out to its shore: slowly at first, and the end last, throwing itself about.
// One link, many times over. Where each of them is follows from its number and from the seconds since the break; nothing is remembered from picture to picture.
import * as T from 'three'
import { Many, spray } from './blows.js'
import { clamp, COLD, lerp, rnd, smooth, SUN } from './hulls.js'
import { Quads } from './light.js'
import { sound } from './sound.js'

const TAU = Math.PI * 2, STRAIGHT = 4.2, ROUND = 3.2, THICK = 1.15, STEP = 2 * (STRAIGHT + ROUND - THICK) // one link, before it is made as large as it is
const FAR = 860, RAFT = 12 // units: how far it is drawn each way, always out of the picture, and where it goes over the edge of the raft
/** seconds: it is drawn tight, the link goes, and by then the last of it is out of the picture */
const GOES = 0.42, OVER = 6.5

/** a link with a bar across its middle, long to x, standing on its edge */
function link() {
  const P = [], N = [], I = [], n = 20, m = 8
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, c = Math.cos(a), s = Math.sin(a), x = c * ROUND + Math.sign(c) * STRAIGHT, y = s * ROUND; for (let j = 0; j < m; j++) { const b = j / m * TAU, q = Math.cos(b), w = Math.sin(b); P.push(x + c * q * THICK, y + s * q * THICK, w * THICK); N.push(c * q, s * q, w); const i1 = (i + 1) % n, j1 = (j + 1) % m, A = i * m + j, B = i1 * m + j, C = i1 * m + j1, D = i * m + j1; I.push(A, B, C, A, C, D) } }
  const o = P.length / 3, r = THICK * 0.85; for (const y of [-ROUND, ROUND]) for (let j = 0; j < m; j++) { const b = j / m * TAU; P.push(Math.cos(b) * r * (1 + 0.25 * Math.abs(y) / ROUND), y, Math.sin(b) * r); N.push(Math.cos(b), 0, Math.sin(b)) } for (let j = 0; j < m; j++) { const k = (j + 1) % m; I.push(o + j, o + m + j, o + m + k, o + j, o + m + k, o + k) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}
const NOISE = 'float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); } float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }'
/** Dark iron, frost where the sky sees it, snow where it goes into the ice. aC.x: how much of the frost has been shaken off */
const iron = () => new T.ShaderMaterial({ toneMapped: false, uniforms: { uSun: SUN }, vertexShader: 'attribute vec3 aC; varying vec3 vN, vC, vP; void main(){ vC = aC; vN = normalize(mat3(instanceMatrix)*normal); vec4 w = instanceMatrix*vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: /* glsl */`varying vec3 vN, vC, vP; uniform vec3 uSun; ${NOISE}
    void main(){ if(vP.y < 0.0) discard; vec3 N = normalize(vN), E = normalize(cameraPosition - vP); float n = soft(vP.xz*0.42 + vP.y*0.3), fine = soft(vP.xz*1.9 + vP.y), l = max(dot(N, uSun), 0.0), s = pow(max(dot(N, normalize(uSun + E)), 0.0), 18.0);
      float much = soft(vP.xz*0.035 + 9.0), frost = smoothstep(0.62, 1.05, N.y + 0.9*(much - 0.55) + 0.5*(n - 0.5) + 0.3*(fine - 0.5))*(1.0 - 0.75*vC.x), drift = smoothstep(2.6, 0.4, vP.y + 2.6*(n - 0.5))*(1.0 - vC.x);
      vec3 al = mix(vec3(0.030, 0.033, 0.042)*(0.6 + 0.8*fine), vec3(0.52, 0.64, 0.80), max(frost*0.85, drift*0.75)), c = al*(vec3(1.0, 0.90, 0.80)*1.5*l + vec3(0.20, 0.28, 0.44)*(0.55 + 0.55*N.y)) + vec3(1.0, 0.88, 0.76)*s*0.16*(1.0 - frost) + vec3(0.10, 0.16, 0.28)*0.35*pow(1.0 - max(dot(N, E), 0.0), 3.0);
      c = 1.0 - exp(-c*1.35); gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0/2.2)), 1.0); }` })
/** What it throws on the ice: the same links laid flat away from the sun. The first one there is the only one, so two of them are not darker than one */
export const shade = () => new T.ShaderMaterial({ transparent: true, toneMapped: false, depthFunc: T.LessDepth, uniforms: { uSun: SUN }, vertexShader: 'uniform vec3 uSun; attribute vec3 aC; void main(){ vec4 w = instanceMatrix*vec4(position, 1.0); float h = max(w.y, 0.0); w.xz -= uSun.xz/max(uSun.y, 0.2)*h; w.y = 0.06; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.004, 0.012, 0.045, 0.58); }' })
/** The bed it lies in: black water along the iron, the ice broken small on both sides, and snow blown against it. put([x, z, half length, half width], [turn, seed, how far it is torn open, from where], [the sun along it, the sun across it, 0, 0]) */
const bed = () => new Quads(1, `vec2 q = v*aA.zw; float c = cos(aB.x), s = sin(aB.x); vB = aB; vC = vec4(q, aC.xy); gl_Position = projectionMatrix*viewMatrix*vec4(aA.x + q.x*c - q.y*s, 0.03, aA.y + q.x*s + q.y*c, 1.0);`, /* glsl */`${NOISE}
  vec2 plates(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0, id = 0.0; for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 g = vec2(x, y); float h = hash(i + g); vec2 q = g + 0.12 + 0.76*vec2(h, fract(h*57.31)) - f; float d = dot(q, q); if(d < a){ b = a; a = d; id = h; } else if(d < b) b = d; } return vec2(sqrt(b) - sqrt(a), fract(id*91.7)); }
  void main(){ float x = vC.x, seed = vB.y, y = vC.y - ${WANDER('x', 'seed')}, torn = vB.z*smoothstep(0.0, 60.0, vB.w - abs(x)), n = soft(vec2(x, y)/13.0 + seed), under = (1.0 - torn)*(${SUNK('x', 'seed')}), m = soft(vec2(x, y)/4.0 + seed*3.0), wide = 6.2 + 5.0*n - 9.5*under + torn*(6.0 + 9.0*n), e = abs(y) - wide - 2.0*(m - 0.5); if(e > 16.0) discard;
    vec2 k = plates(vec2(x, y)/mix(6.5, 9.0, torn) + seed); float in1 = smoothstep(0.8, -0.8, e), floe = smoothstep(0.10, 0.20, k.x)*step(0.40 + 0.25*torn, k.y)*smoothstep(-0.2, -2.0, e), dark = in1*0.95;
    float far = abs(vC.x)/${FAR}.0, bank = smoothstep(4.0 + 10.0*n + 3.0*under, 0.0, e)*(1.0 - in1)*(0.45 + 0.55*m), side = 0.5 - 0.5*sign(y)*vC.w; // the bank on the side away from the sun is dark, the other one is lit
    vec3 snow = mix(vec3(0.20, 0.29, 0.44), vec3(0.66, 0.77, 0.90), clamp(side*0.9 + 0.4*(m - 0.5), 0.0, 1.0)); float a = bank*0.80; vec3 c = snow*a; c = mix(c, mix(vec3(0.006, 0.014, 0.034), vec3(0.24, 0.32, 0.46)*(0.55 + 0.5*k.y)*(0.8 + 0.4*m), floe), dark); a = max(a, dark); gl_FragColor = vec4(c, a)*smoothstep(1.0, 0.94, far); }`, -9.4)
/** no chain lies along a ruler, and here and there the ice has closed over it: 0 it lies free, 1 it is under */
const wander = (s, seed) => 2.6 * Math.sin(s * 0.013 + seed) + 1.1 * Math.sin(s * 0.041 + seed * 2)
const sunk = (s, seed) => smooth(0.05, 0.95, Math.sin(s * 0.023 + seed * 4) * 0.7 + Math.sin(s * 0.009 + seed) * 0.5)
function SUNK(s, seed) { return `smoothstep(0.05, 0.95, sin(${s}*0.023 + ${seed}*4.0)*0.7 + sin(${s}*0.009 + ${seed})*0.5)*smoothstep(20.0, 60.0, abs(${s}))` }
function WANDER(s, seed) { return `(2.6*sin(${s}*0.013 + ${seed}) + 1.1*sin(${s}*0.041 + ${seed}*2.0))` }

let links, shades, beds, sprays, e = null, clock = 0, still = false, k = 2
const M = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), SC = new T.Vector3()
export function begin(space, { phone = false, calm = false } = {}) { still = calm; k = phone ? 2.4 : 2; e = null; const g = link(), n = 2 * Math.ceil(FAR / (STEP * k)) + 4; links = new Many(g, iron(), n, -3); shades = new T.InstancedMesh(g, shade(), n); shades.instanceMatrix = links.instanceMatrix; shades.frustumCulled = false; shades.renderOrder = -4; beds = bed(); sprays = spray(90); space.scene.add(beds, shades, links, sprays) }

/** Where it lies: { id, x, z, turn } the middle of it and the way it runs; null: there is none. One that has broken runs out all the same */
export function lies(q) {
  if (!q) { if (e?.hit === undefined) e = null; return }
  if (e?.id === q.id && e.hit === undefined && Math.hypot(e.x - q.x, e.z - q.z) < 1 && Math.abs(Math.sin(e.turn - q.turn)) < 0.01) return
  e = { ...q, t0: clock, seed: rnd(q.x * 0.013, q.z * 0.007) * 6 }
}
/** Whoever holds it is gone */
export function breaks(id) { if (!e || e.id !== id || e.hit !== undefined) return; e.hit = clock; sound('chain') }
export const clear = () => { e = null }
/** somebody wanted to see the end */
export const done = () => { if (e?.hit !== undefined) e.hit = -99 }
export const held = () => (e?.hit === undefined ? e?.id : undefined) // by whom
/** seconds until most of it has gone by: so long nobody lays a page over it */
export const left = () => (e?.hit === undefined || still ? 0 : Math.max(0, e.hit + 4.3 - clock))
export const busy = () => !!e && (e.hit === undefined ? clock - e.t0 < 0.3 : clock - e.hit < OVER)

export function frame(seconds, { light }) {
  clock = seconds; links.count = 0; beds.k = sprays.k = 0
  if (e) {
    const T0 = e.hit === undefined ? -1 : still ? 99 : clock - e.hit, t = Math.max(0, T0 - GOES), step = STEP * k, c = Math.cos(e.turn), n = Math.sin(e.turn), cut = 3 * step // the link that goes
    const run = 30 * t ** 1.9, tight = T0 < 0 ? 0 : smooth(0, GOES * 0.8, T0) * (1 - smooth(0, 0.25, t)), at = (s, w) => [e.x + s * c - w * n, e.z + s * n + w * c]
    const place = (s0) => { // s0: how far from the raft a point of it lay. Where it is now
      const way = Math.sign(s0 - cut) || 1, d = Math.abs(s0 - cut), s = t > 0 ? s0 + way * run : s0, lash = t > 0 ? Math.exp(-d / 46) * smooth(0, 0.5, t) * 15 : 0, bump = 1.2 * Math.sin(s0 * 0.19 + e.seed * 9) - 1.0 - 6.6 * sunk(s0, e.seed) * smooth(20, 60, Math.abs(s0))
      const hung = 8 * Math.exp(-Math.max(0, Math.abs(s0) - RAFT) / 20) * (1 - smooth(0.2, 1.6, t)), sing = tight * 1.6 * Math.sin(T0 * 60) * Math.sin(s0 / 31), pulled = t > 0 ? 2.6 * smooth(0, 0.8, t) : 0
      return [s, wander(s, e.seed) * (1 - 0.9 * tight) + lash * Math.sin(t * 6.5 * way - d / 17), Math.max(-6, bump * (1 - tight) + 4.5 * tight * Math.exp(-d / 150) + sing + hung + pulled + lash * 0.35 * Math.max(0, Math.sin(t * 8 - d / 13)))]
    }
    for (let i = -Math.floor(FAR / step); i * step < FAR; i++) {
      const s0 = i * step, way = Math.sign(s0 - cut) || 1, d = Math.abs(s0 - cut); if (t > 0 ? d < 1 : i === 0) continue // the one under the raft is seen when the raft is gone
      const a = place(s0 - 2), b = place(s0 + 2); if (Math.abs(a[0]) > FAR) continue
      const [ax, az] = at(a[0], a[1]), [bx, bz] = at(b[0], b[1]); X.set(bx - ax, b[2] - a[2], bz - az).normalize(); Z.set(-X.z, 0, X.x).normalize(); Y.crossVectors(Z, X)
      const roll = (i & 1 ? Math.PI / 2 : 0) + 0.34 * Math.sin(i * 2.4 + e.seed * 5 + way) + (t > 0 ? Math.exp(-d / 60) * t * 3 * way : 0), cr = Math.cos(roll), sr = Math.sin(roll); A.copy(Y).multiplyScalar(cr).addScaledVector(Z, sr); B.crossVectors(X, A)
      M.makeBasis(X, A, B).scale(SC.setScalar(k)).setPosition((ax + bx) / 2, (a[2] + b[2]) / 2, (az + bz) / 2); links.add(M, T0 < 0 ? 0 : smooth(0.1, 1.2, T0 - d / 900), 0, 1)
      if (T0 > 0 && T0 < OVER && i % 2 === 0) { const r = rnd(i, way), w = clamp(T0 / 0.3) * Math.exp(-Math.max(0, t - 0.3 - d / 420) * 1.5) * smooth(0, 0.2, T0 - d / 1400); if (w > 0.02) sprays.put([(ax + bx) / 2, 1, (az + bz) / 2, 20 + 20 * r], [(12 + 40 * r * r) * Math.min(1, t + 0.35), 0.62 * w, r, T0 + r * 3], [0, 0, 0, 0]) }
    }
    const sun = SUN.value, across = -sun.x * n + sun.z * c; beds.put([e.x, e.z, FAR, 44], [e.turn, e.seed, T0 < 0 ? 0 : smooth(0, 1.2, t), T0 < 0 ? 0 : 80 + run * 1.6], [0, clamp(across * 1.6, -1, 1), 0, 0])
    if (T0 > 0 && t < 1.5) { // the link that goes
      const [x, z] = at(cut, 0), q = t > 0 ? Math.exp(-t * 3.4) : 0.35 * tight; A.set(x, 7, z); light.glow(A, 16 + 26 * q, COLD.lamp, 1.5 * q); light.glow(A, 9, '#ffffff', 1.8 * q)
      if (t > 0) for (let i = 0; i < 34; i++) { const u = clamp(t / (0.7 + 0.8 * rnd(i, 2))), w = rnd(i, 1) * TAU, r = (30 + 95 * rnd(i, 3)) * u, up = (28 + 60 * rnd(i, 4)) * u * (1 - u), v = Math.max(0, u - 0.09), r0 = (30 + 95 * rnd(i, 3)) * v; if (u < 1) light.streak(X.set(x + Math.cos(w) * r0, 6 + (28 + 60 * rnd(i, 4)) * v * (1 - v), z + Math.sin(w) * r0), Y.set(x + Math.cos(w) * r, 6 + up, z + Math.sin(w) * r), 1.3, COLD.lamp, 1 - u, 0.25) }
      if (t > 0) for (let i = 0; i < 7; i++) sprays.put([x + 22 * (rnd(i, 8) - 0.5), 1, z + 22 * (rnd(i, 9) - 0.5), 20 + 12 * rnd(i, 5)], [(60 + 70 * rnd(i, 6)) * (1 - (1 - clamp(t / 0.7)) ** 3), 0.9 * (1 - smooth(0.5, 1.5, t)), rnd(i, 7), t], [0, 0, 0, 0])
    }
  }
  links.end(); shades.count = links.count; shades.visible = links.visible; beds.end(clock); sprays.end(clock)
}
