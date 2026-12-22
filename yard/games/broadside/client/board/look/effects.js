// effects.js: everything that happens. Each effect is a plain function of its own time, drawn again each frame:
//   const fx = new Fx(); scene.add(fx)
//   each frame:  clearFlashes(); fx.begin(camera); honk(fx, ship, 'right', t - start); struck(fx, foe, 'left', t - start - 0.5); smoke(fx, ship, t); fx.end()
// so a frozen picture, a rewind and a replay all look the same. Times are in seconds; a heavy ship's lean takes about three.
import * as T from 'three'
import { U, GLSL, HUE, col, rng, clamp, smooth, lerp, many, Geo, flash } from './kit.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const quad = () => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g }
class Batch {
  constructor(n, names, mat, order) { this.n = n; this.k = 0; this.g = quad(); this.a = {}; for (const q of names) { const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); this.g.setAttribute(q, a); this.a[q] = a } this.mesh = new T.Mesh(this.g, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = order }
  put(o) { if (this.k >= this.n) return; for (const q in o) this.a[q].array.set(o[q], this.k * 4); this.k++ }
  done() { this.g.instanceCount = this.k; for (const q in this.a) this.a[q].needsUpdate = true; this.mesh.visible = this.k > 0 }
}
const add = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: U }
// cotton: round puffs lit by the sun, eaten away by noise as they age
const PUFF = () => new T.ShaderMaterial({ ...add, vertexShader: 'attribute vec4 aP, aC, aX; varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vUp; void main(){ v = position.xy; vC = aC; vX = aX; vR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vec3 w = aP.xyz + (vR*v.x + vUp*v.y)*aP.w; vW = w; gl_Position = projectionMatrix*viewMatrix*vec4(w, 1.0); }',
  fragmentShader: `varying vec2 v; varying vec4 vC, vX; varying vec3 vW, vR, vUp; ${GLSL.head}
    void main(){ float r = length(v); float n = texture2D(uNoise, v*0.13 + vX.x).r*0.6 + texture2D(uNoise, v*0.34 + vX.x*1.7).g*0.4; float e = 1.0 - r + (n-0.5)*0.95; float a = smoothstep(vX.y*0.75, vX.y*0.75+0.30, e)*vC.a; if(a < 0.01) discard;
      vec3 N = normalize(vR*(v.x + (n-0.5)*0.9) + vUp*(v.y + (n-0.5)*0.9) + cross(vR, vUp)*sqrt(max(0.05, 1.0-r*r))); float s = smoothstep(-0.35, 0.95, dot(N, uSunDir)); vec3 c = vC.rgb*(mix(uGroundC, uSkyC, 0.5+0.5*N.y)*1.25 + uSunC*s*0.55); c += vC.rgb*flashes(vW, N)*0.9; c += vX.z*vec3(1.0,0.62,0.30)*smoothstep(0.3,0.9,e); gl_FragColor = vec4(haze(c, vW)*a, a); }` })
// a flash: a star with a hot heart, looking at the camera
const FLARE = () => new T.ShaderMaterial({ ...add, vertexShader: 'attribute vec4 aP, aC, aX; varying vec2 v; varying vec4 vC, vX; void main(){ v = position.xy; vC = aC; vX = aX; vec4 m = viewMatrix*vec4(aP.xyz, 1.0); m.xyz += normalize(-m.xyz)*0.7; m.xy += v*aP.w; gl_Position = projectionMatrix*m; }',
  fragmentShader: 'varying vec2 v; varying vec4 vC, vX; void main(){ float r = length(v), a = atan(v.y, v.x) + vX.x; float s = pow(abs(cos(a*vX.y*0.5)), 5.0); float q = mix(0.24, 0.96, s); float e = 1.0 - smoothstep(q*0.35, q, r); float h = exp(-r*r*7.0); vec3 c = vC.rgb*(e*2.4 + h*0.9) + vec3(1.0,0.98,0.9)*smoothstep(0.30,0.04,r)*3.0*vC.a; float o = clamp(e*1.2, 0.0, 1.0)*vC.a; gl_FragColor = vec4(c*vC.a, o*0.85); }' })
// rings of sound: thick bands like the marks beside a loudspeaker, lying flat at the height of the guns
const RING = () => new T.ShaderMaterial({ ...add, side: T.DoubleSide, depthTest: false, vertexShader: 'attribute vec4 aP, aC, aX; varying vec2 v; varying vec4 vC, vX; varying float vR; void main(){ v = position.xy; vC = aC; vX = aX; vR = aP.w; gl_Position = projectionMatrix*viewMatrix*vec4(aP.xyz + vec3(v.x, 0.0, v.y)*aP.w, 1.0); }',
  fragmentShader: 'varying vec2 v; varying vec4 vC, vX; varying float vR; void main(){ float r = length(v)*vR, a = atan(v.y, v.x) - vX.x; a = abs(atan(sin(a), cos(a))); float w = vX.z, f = fwidth(r); float d = abs(r - (vR - w - 0.2)) - w*(1.0 - 0.55*smoothstep(0.0, vX.y, a)); float s = 1.0 - smoothstep(vX.y - 0.10, vX.y, a); float k = (1.0 - smoothstep(-f, f, d))*s; float h = exp(-max(d, 0.0)*2.6)*s*0.35; gl_FragColor = vec4(vC.rgb*(k + h)*vC.a, (k*0.72 + h*0.25)*vC.a); }' })
// a bar of light between two places: slugs, sparks
const STREAK = () => new T.ShaderMaterial({ ...add, vertexShader: 'attribute vec4 aP, aC, aX; varying vec2 v; varying vec4 vC; void main(){ v = position.xy; vC = aC; vec4 a = viewMatrix*vec4(aP.xyz, 1.0), b = viewMatrix*vec4(aX.xyz, 1.0); vec2 d = normalize(b.xy - a.xy + 1e-5); vec4 m = mix(a, b, v.x*0.5+0.5); m.xy += d*v.x*aP.w + vec2(-d.y, d.x)*v.y*aP.w; m.xyz += normalize(-m.xyz)*0.25; gl_Position = projectionMatrix*m; }',
  fragmentShader: 'varying vec2 v; varying vec4 vC; void main(){ float e = 1.0 - abs(v.y); float t = smoothstep(-1.0, 0.8, v.x)*(1.0 - smoothstep(0.86, 1.0, v.x)); float c = smoothstep(0.0, 0.55, e)*t; gl_FragColor = vec4((vC.rgb*c + vec3(1.0)*smoothstep(0.55,0.95,e)*t*1.4)*vC.a, c*0.7*vC.a); }' })

export class Fx extends T.Group {
  constructor({ puffs = 420, flares = 90, rings = 60, streaks = 260, shards = 150 } = {}) {
    super(); this.b = { puff: new Batch(puffs, ['aP', 'aC', 'aX'], PUFF(), 10), ring: new Batch(rings, ['aP', 'aC', 'aX'], RING(), 11), streak: new Batch(streaks, ['aP', 'aC', 'aX'], STREAK(), 12), flare: new Batch(flares, ['aP', 'aC', 'aX'], FLARE(), 13) }; for (const k in this.b) this.add(this.b[k].mesh)
    const g = new Geo().ink('#ffffff', { t: 1, d: 0, r: 0.45 }); g.box(0, -0.5, 0, 1, 1, 1, { bev: 0.12, bb: 0.12 }); this.shards = many(g.bake({ ao: false }), shards); this.max = shards; this.add(this.shards)
    const s = new Geo().ink('#ffffff', { t: 1, d: 0, r: 0.6 }); s.lathe([[0, -1], [0.5, -0.87], [0.87, -0.5], [1, 0], [0.87, 0.5], [0.5, 0.87], [0, 1]], 14); this.balls = many(s.bake({ ao: false }), 40); this.add(this.balls); this.q = []; this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.E = new T.Euler()
  }
  begin(camera) { this.cam = camera; for (const k in this.b) this.b[k].k = 0; this.q.length = 0; this.ns = 0; this.nb = 0 }
  /** a puff of cotton. age 0..1 eats it away; hot 0..1 glows from inside */
  puff(p, size, color = '#ffffff', { alpha = 1, age = 0, hot = 0, seed = 0 } = {}) { this.q.push([p.x, p.y, p.z, size, col(color), alpha, age, hot, seed]) }
  flare(p, size, color = HUE.brass, { k = 1, turn = 0, points = 8 } = {}) { const c = col(color); this.b.flare.put({ aP: [p.x, p.y, p.z, size], aC: [c.r * 3, c.g * 3, c.b * 3, k], aX: [turn, points, 0, 0] }) }
  /** an arc of sound of radius r round p, looking along angle a, open by half-angle wide */
  sound(p, r, a, wide = 1, { w = 0.3, color = '#fff2b8', k = 1 } = {}) { const c = col(color); this.b.ring.put({ aP: [p.x, p.y, p.z, r + w + 0.4], aC: [c.r * 1.25, c.g * 1.25, c.b * 1.25, k], aX: [a, wide, w, 0] }) }
  streak(a, b, w, color = '#ffe07a', k = 1) { const c = col(color); this.b.streak.put({ aP: [a.x, a.y, a.z, w], aC: [c.r * 3, c.g * 3, c.b * 3, k], aX: [b.x, b.y, b.z, 0] }) }
  shard(p, e, s, color) { if (this.ns >= this.max) return; this.M.compose(p, this.Q.setFromEuler(this.E.set(...e)), s); this.shards.setMatrixAt(this.ns, this.M); this.shards.setColorAt(this.ns++, col(color)) }
  ball(p, s, color = '#ffffff') { if (this.nb >= 40) return; this.M.compose(p, this.Q.identity(), s); this.balls.setMatrixAt(this.nb, this.M); this.balls.setColorAt(this.nb++, col(color)) }
  end() {
    const f = V(); this.cam.getWorldDirection(f); this.q.sort((a, b) => (b[0] * f.x + b[1] * f.y + b[2] * f.z) - (a[0] * f.x + a[1] * f.y + a[2] * f.z)); for (const q of this.q) this.b.puff.put({ aP: q.slice(0, 4), aC: [q[4].r, q[4].g, q[4].b, q[5]], aX: [q[8], q[6], q[7], 0] }); for (const k in this.b) this.b[k].done()
    for (const [m, n] of [[this.shards, this.ns], [this.balls, this.nb]]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
  }
}
const P = V(), D = V()

/** seconds between one gun and the next, how long a side takes, and when its slugs arrive */
export const RIPPLE = 0.075, FLIGHT = 0.42
export const honkTime = (ship, side) => ship.count[side] * RIPPLE + FLIGHT
/** a broadside: an enormous HONK. t < 0: the guns glow as they fill (from -1); t >= 0 they go one after another, bow to stern.
 *  dist: how far away what it hits is. The lean of the ship is returned as roll; honk applies it unless lean is false */
export function honk(fx, ship, side, t, { dist = 7, lean = true, power = 1, smoke = true } = {}) {
  const n = ship.count[side], s = side === 'left' ? -1 : 1
  if (t < 0) { for (let i = 0; i < n; i++) { ship.gun(side, i, 0, smooth(-1, 0, t) * (0.75 + 0.25 * Math.sin(t * 40 + i))); if (t > -0.35 && i % 2 === 0) { ship.muzzle(side, i, P, D); flash(P, '#ffcf8a', 0.35 * smooth(-0.35, 0, t), 1.4) } } return 0 }
  const total = n * RIPPLE
  for (let i = 0; i < n; i++) {
    const a = t - i * RIPPLE, rc = a < 0 ? 0 : a < 0.05 ? a / 0.05 : Math.exp(-(a - 0.05) * 2.6), r = rng(i * 31 + 7)
    ship.gun(side, i, rc, a < 0 ? 1 : Math.exp(-a * 2.2)); if (a < 0 || a > 3.4) continue
    ship.muzzle(side, i, P, D); const m = P.clone(), d = D.clone()
    if (a < 0.24) { const k = 1 - a / 0.24; fx.flare(m.clone().addScaledVector(d, 0.45 + a * 3), (1.25 + a * 5) * ship.guns[0].s * power, '#ffcf6a', { k: k * 1.15, turn: i * 1.7, points: 10 }); fx.flare(m.clone().addScaledVector(d, 0.1), 0.75 * power, '#fff3cf', { k, turn: i, points: 6 }) }
    if (a < 0.42) flash(m.clone().addScaledVector(d, 0.7), '#ffc98a', 3.2 * power * Math.pow(1 - a / 0.42, 1.5), 2.6)
    if (a < FLIGHT) { const k = a / FLIGHT, q = (z) => m.clone().addScaledVector(d, dist * clamp(z)).add(V(0, -0.25 * k, 0)); fx.streak(q(k - 0.22), q(k), 0.17 * power, '#ffd76a', 1) }
    if (smoke) for (let j = 0; j < 3; j++) { const g = clamp(a / (1.5 + j * 0.5)); if (g >= 1) continue; const q = m.clone().addScaledVector(d, 0.35 + (1 - Math.exp(-a * 3)) * (0.7 + j * 0.75)).add(V((r() - 0.5) * 0.5 * a, 0.12 + a * (0.35 + 0.12 * j), (r() - 0.5) * 0.5 * a)); fx.puff(q, (0.30 + 0.55 * Math.sqrt(a)) * (1 - j * 0.12) * power, '#fff4f2', { alpha: 0.92 * (1 - g * g), age: g, hot: Math.max(0, 1 - a * 4.5) * 1.6, seed: i * 0.37 + j * 0.13 }) }
  }
  // the sound of it: five bands from the whole side, growing past the target
  ship.muzzle(side, Math.floor((n - 1) / 2), P, D); const ang = Math.atan2(D.z, D.x), len = Math.abs((ship.find(side, 0)?.p.x ?? 0) - (ship.find(side, n - 1)?.p.x ?? 0)), back = len * 0.55, c = P.clone().addScaledVector(D, -back); c.y = 1.15
  for (let j = 0; j < 5; j++) { const a = t - 0.04 - j * 0.115; if (a < 0) continue; const R = back + 1.5 + (dist * 2.1) * (1 - Math.exp(-a * 2.4)), k = clamp(1 - a / 1.25); if (k > 0) fx.sound(c, R, ang, 1.06 - j * 0.03, { w: (0.60 - j * 0.06) * (0.45 + 0.55 * k) * power, k: k * (1 - j * 0.09), color: j % 2 ? '#ffffff' : '#ffdf6a' }) }
  const roll = side === 'front' || side === 'back' ? 0 : heave(t, total) * -s * 0.23 * power; if (lean) ship.lean(roll, 0); return roll
}
/** how a hull as heavy as a town answers a blow: over slowly, back past upright, and still. 0..1..0 */
export const heave = (t, over = 0.4) => t < 0 ? 0 : t < over + 0.35 ? smooth(0, over + 0.35, t) : Math.exp(-(t - over - 0.35) * 0.95) * Math.cos((t - over - 0.35) * 2.3)

/** a side is hit: a flash, plates off, sparks, smoke, and the whole hull heels away. hurt: how bare the side is afterwards */
export function struck(fx, ship, side, t, { hits = 5, hurt, lean = true, power = 1, seed = 1, before = 0 } = {}) {
  if (t < 0) return 0
  const s = side === 'left' ? -1 : 1, r = rng(seed * 99), M = ship.matrixWorld; ship.updateWorldMatrix(true, false)
  const span = hits * RIPPLE; if (hurt !== undefined) ship.damage({ [side]: lerp(before, hurt, clamp(t / (span + 0.1))) }); ship.blink(t < span + 0.1 ? 0.5 * Math.pow(Math.abs(Math.sin(t * 26)), 6) : 0)
  const L = ship.len * 0.62, W = ship.wid / 2, out = V(0, 0, s).transformDirection(M), fw = V(1, 0, 0).transformDirection(M)
  for (let i = 0; i < hits; i++) {
    const a = t - i * RIPPLE, x = ship.mid + lerp(L / 2, -L / 2, (i + 0.5) / hits) + (r() - 0.5) * 0.4, y = 0.8 + r() * 0.5, p = V(x, y, s * W).applyMatrix4(M), g = [r(), r(), r(), r(), r(), r()]; if (a < 0) continue
    if (a < 0.3) { fx.flare(p, (1.0 + a * 5) * power, i % 2 ? '#ff8aa0' : '#ffd76a', { k: 1 - a / 0.3, turn: g[0] * 6, points: 7 }); flash(p.clone().addScaledVector(out, 0.5), '#ffb48a', 2.6 * (1 - a / 0.3), 2.4) }
    for (let j = 0; j < 5; j++) { const v = out.clone().multiplyScalar(2.2 + g[j] * 3).addScaledVector(fw, (g[(j + 2) % 6] - 0.5) * 4).add(V(0, 2 + g[(j + 1) % 6] * 3, 0)), b = a - 0.03; if (b > 0 && b < 0.55) { const q = (z) => p.clone().addScaledVector(v, z).add(V(0, -5 * z * z, 0)); fx.streak(q(Math.max(0, b - 0.07)), q(b), 0.055, '#ffd76a', 1 - b / 0.55) } }
    const b = a, v = out.clone().multiplyScalar(1.3 + g[0] * 1.4).addScaledVector(fw, (g[1] - 0.5) * 1.6), q = p.clone().addScaledVector(v, Math.min(b, 1.15)); q.y = Math.max(0.09, y + 2.3 * b - 3.2 * b * b); const land = Math.min(b, 0.95); if (b < 6) fx.shard(q, [land * (3 + g[2] * 4), g[3] * 6, land * (2 + g[4] * 3)], V(0.72, 0.42, 0.11), ship.plates[i]?.c ?? ship.hue)
    for (let j = 0; j < 3; j++) { const k = clamp(a / (1.6 + j * 0.6)); if (k < 1) fx.puff(p.clone().addScaledVector(out, 0.2 + a * 0.5).add(V((g[j] - 0.5) * 0.8, 0.2 + a * (0.6 + 0.3 * j), 0)), (0.3 + 0.7 * Math.sqrt(a)) * power, ['#e9d8ff', '#c9b2ea', '#ffe3e6'][j], { alpha: 0.85 * (1 - k * k), age: k, hot: Math.max(0, 1 - a * 3.5), seed: i * 0.21 + j * 0.4 }) }
  }
  const roll = lean ? heave(t, span) * -s * 0.13 * power : 0; if (lean) ship.lean(roll, 0); return roll
}
/** two hulls rub along each other: a: from, b: to (world), k 0..1 how far along they are; t for the flicker */
export function scrape(fx, a, b, k, t, { power = 1, colors = ['#ffe07a', '#ffffff', '#ff9dbd'] } = {}) {
  const p = a.clone().lerp(b, k), d = b.clone().sub(a).normalize(), n = V(-d.z, 0, d.x), f = Math.floor(t * 30), r = rng(f * 13 + 5)
  fx.flare(p, (0.9 + 0.35 * r()) * power, '#ffe9b0', { k: 1, turn: r() * 6, points: 9 }); flash(p, '#ffc27a', 3 * power, 2.6); fx.streak(a.clone().lerp(p, Math.max(0, 1 - 2.4 / Math.max(0.01, k * a.distanceTo(b)))), p, 0.13, '#ffb48a', 0.9)
  for (let i = 0; i < 46; i++) { const q = rng(i * 77 + 3), age = (t * 1.6 + q()) % 1, side = q() < 0.5 ? -1 : 1, v = d.clone().multiplyScalar(-(1.5 + q() * 5)).addScaledVector(n, side * (0.6 + q() * 2.6)).add(V(0, 1.5 + q() * 4.2, 0)), o = p.clone().addScaledVector(d, -age * 0.9), g = (z) => o.clone().addScaledVector(v, z).add(V(0, -5.5 * z * z, 0)), z = age * 0.75; if (g(z).y < 0.03) continue; fx.streak(g(Math.max(0, z - 0.09)), g(z), 0.05 + q() * 0.035, colors[i % 3], 1 - age) }
  for (let i = 0; i < 7; i++) { const age = (t * 0.7 + i / 7) % 1; fx.puff(p.clone().addScaledVector(d, -age * 3.4).add(V(0, 0.2 + age * 1.1, 0)), 0.25 + age * 0.75, '#f1e4ff', { alpha: 0.7 * (1 - age), age, seed: i * 0.3 }) }
}
/** nose into something: a ring of dust on the road, bits of bumper, one hub cap that rolls away and takes its time to lie down */
export function crash(fx, p, dir, t, { power = 1, color = '#e4ebf6' } = {}) {
  if (t < 0 || t > 5) return
  const d = V(Math.cos(dir), 0, Math.sin(dir)), n = V(-d.z, 0, d.x), r = rng(17)
  if (t < 0.34) { fx.flare(p, (2.2 + t * 7) * power, '#fff0b8', { k: 1 - t / 0.34, turn: 0.4, points: 12 }); fx.flare(p, (1.4 + t * 4) * power, '#ff8aa0', { k: 1 - t / 0.34, turn: 1, points: 7 }); flash(p, '#ffd0a0', 6 * (1 - t / 0.34), 4) }
  for (let j = 0; j < 2; j++) { const a = t - j * 0.12, k = clamp(1 - a / 0.8); if (a > 0 && k > 0) fx.sound(V(p.x, 0.3, p.z), 0.8 + (1 - Math.exp(-a * 3)) * 6 * power, 0, 3.3, { w: 0.22 * k, k: k * 0.9, color: j ? '#ffffff' : '#ffd9e6' }) }
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832 + r() * 0.3, k = clamp(t / (1.4 + r() * 0.8)), g = (1 - Math.exp(-t * 2.6)) * (2.2 + r() * 1.8) * power; if (k < 1) fx.puff(V(p.x + Math.cos(a) * g, 0.35 + t * 0.35, p.z + Math.sin(a) * g), (0.45 + 0.6 * Math.sqrt(t)) * power, i % 3 ? '#f4e8ff' : '#ffe6ec', { alpha: 0.85 * (1 - k * k), age: k, seed: i * 0.17 }) }
  for (let i = 0; i < 12; i++) { const v = n.clone().multiplyScalar((r() - 0.5) * 6).addScaledVector(d, -1 - r() * 2.4), h = 2.5 + r() * 3, q = p.clone().addScaledVector(v, Math.min(t, h / 4.6)); q.y = Math.max(0.08, p.y + h * t - 4.6 * t * t); fx.shard(q, [Math.min(t, 0.9) * (3 + r() * 5), r() * 6, Math.min(t, 0.9) * 4], V(0.2 + r() * 0.5, 0.12 + r() * 0.2, 0.1), i % 2 ? color : '#fff4e2') }
  const u = Math.min(t, 3.2), q = p.clone().addScaledVector(n, 1 + u * 1.9 - u * u * 0.18).addScaledVector(d, -u * 0.7), fall = smooth(2.6, 3.4, t) * 1.45; fx.ball(V(q.x, 0.42 * Math.cos(fall) + 0.08, q.z), V(0.42, lerp(0.42, 0.08, smooth(2.6, 3.4, t)), 0.12), '#eef2fb')
}
/** a ship dies: the horn sticks, the lights go floor by floor, she heels over, and every airbag she has comes out at once */
export function dying(fx, ship, t, { side = 'right' } = {}) {
  if (t < 0) return
  const s = side === 'left' ? -1 : 1, M = ship.sway.matrixWorld, r = rng(23), L = ship.len, W = ship.wid; const bl = Math.floor(t * 2.6) % 2 ? 0 : 1
  ship.damage({ left: s < 0 ? 1 : 0.5 + 0.4 * smooth(0, 1, t), right: s > 0 ? 1 : 0.5 + 0.4 * smooth(0, 1, t), bow: smooth(0, 0.5, t), power: clamp(smooth(0.1, 1.2, t) - (t < 1.2 && Math.sin(t * 60) > 0.4 ? 0.5 : 0)) }); ship.lamps({ head: t < 0.9 ? (Math.sin(t * 47) > 0 ? 1 : 0.2) : 0, brake: 0, left: bl, right: bl, engine: 0 }); ship.lean(s * 0.24 * smooth(0.1, 2.2, t) + s * 0.03 * Math.sin(t * 2) * Math.exp(-t), -0.05 * smooth(0.4, 2.4, t)); ship.sway.position.y -= 0.35 * smooth(0.5, 2.6, t); ship.updateWorldMatrix(true, true)
  for (let i = 0; i < 9; i++) { const a = t - i * 0.13, x = (r() - 0.5) * L * 0.8, p = V(x, 0.8 + r() * 1.4, (r() - 0.5) * W).applyMatrix4(M); if (a > 0 && a < 0.36) { fx.flare(p, (1.2 + r() + a * 6), i % 2 ? '#ff8aa0' : '#ffdf8a', { k: 1 - a / 0.36, turn: i, points: 9 }); flash(p, '#ffb0a0', 4 * (1 - a / 0.36), 3.2) } }
  const n = Math.round(clamp(L * 1.5, 8, 20)); for (let i = 0; i < n; i++) { const e = i / n, q = i % 2 ? 1 : -1, t0 = 0.55 + r() * 0.55, a = t - t0, z = r(), y = r(); if (a <= 0) continue; const k = 1 - Math.exp(-a * 9) * Math.cos(a * 22), R = (0.55 + z * 0.42) * (1 - 0.14 * smooth(2, 6, a)); fx.ball(V(lerp(-L * 0.42, L * 0.42, e), 0.85 + y * 0.7 + R * 0.25, q * (W * 0.42 + R * 0.35)).applyMatrix4(M), V(R * k, R * k * 0.92, R * k), i % 5 === 2 ? '#ffe6ef' : '#ffffff') }
  for (let i = 0; i < 14; i++) { const g = r(), v = V((r() - 0.5) * 6, 0, (r() - 0.5) * 7), h = 3 + r() * 2.5, q = V((r() - 0.5) * L * 0.8, 1, (r() < 0.5 ? -1 : 1) * W * 0.4).applyMatrix4(M).addScaledVector(v, Math.min(t, h / 4.6)); q.y = Math.max(0.08, 1 + h * t - 4.6 * t * t); fx.shard(q, [Math.min(t, 1.1) * 4, g * 6, Math.min(t, 1.1) * 3], V(0.5 + g * 0.4, 0.3, 0.1), i % 3 ? ship.hue : '#fff4e2') }
  for (let i = 0; i < 26; i++) { const c = 3.4, a = (t + r() * c), k = (a % c) / c, x = (r() - 0.5) * L * 0.7; if (a - (a % c) <= 0 && t < 0.2) continue; if (a % c > t) continue; fx.puff(V(x, 1.4 + k * 4.6, (r() - 0.5) * W * 0.6).applyMatrix4(M).add(V(k * 1.8, 0, -k * 0.6)), 0.45 + k * 1.5, ['#8d74c4', '#b79fe0', '#e7d3f4'][i % 3], { alpha: 0.86 * (1 - k * k), age: k, hot: Math.max(0, 0.7 - k * 4), seed: i * 0.19 }) }
}
/** what comes out of the funnels all day. vel: how fast she goes (units a second), so it trails; hurt 0..1 makes it dark and thick */
export function smoke(fx, ship, t, { vel = 0, hurt = 0, k = 1, wind = [0.35, -0.15] } = {}) {
  ship.updateWorldMatrix(true, true); const fw = V(1, 0, 0).transformDirection(ship.matrixWorld)
  ship.funnels.forEach((f, j) => { const p = f.clone().applyMatrix4(ship.sway.matrixWorld), n = 7; for (let i = 0; i < n; i++) { const life = 3.4, a = ((t * 0.55 + i * life / n + j * 0.31) % life), q = a / life, r = rng(i * 7 + j * 3)(); fx.puff(p.clone().addScaledVector(fw, -vel * a * 0.5).add(V(wind[0] * a * a * 0.4, a * 0.62, wind[1] * a)), (0.17 + q * 0.62) * k, hurt > 0.3 ? '#7a62ae' : '#fffaf6', { alpha: (0.88 - 0.3 * q) * smooth(1, 0.55, q) * smooth(0, 0.06, q), age: q * 0.85, seed: r }) } })
}
/** black smoke from a side that has lost its plates */
export function burning(fx, ship, side, t, { k = 1 } = {}) { ship.updateWorldMatrix(true, true); const s = side === 'left' ? -1 : 1; for (let i = 0; i < 12; i++) { const r = rng(i * 5 + 2), life = 2.6, a = (t * 0.8 + r() * life) % life, q = a / life, x = (r() - 0.5) * ship.len * 0.4; fx.puff(V(x, 1.2 + a * 0.95, s * (ship.wid * 0.46)).applyMatrix4(ship.sway.matrixWorld).add(V(a * 0.4, 0, -a * 0.2)), (0.2 + q * 0.75) * k, i % 3 ? '#6e569f' : '#9b82c9', { alpha: 0.9 * smooth(1, 0.4, q), age: q, hot: Math.max(0, 0.8 - q * 4), seed: r() }) } }
/** engines at work: k 0..1 */
export function thrust(fx, ship, t, k = 1) { ship.lamps({ engine: 0.25 + 0.75 * k }); if (k < 0.05) return; const fw = V(1, 0, 0).transformDirection(ship.matrixWorld); for (const p of ship.lampAt('engine')) { const q = p.clone().addScaledVector(fw, -(0.7 + 1.5 * k) * (1 + 0.1 * Math.sin(t * 31 + p.z))); fx.streak(q, p, 0.2 + 0.08 * k, '#8fc8ff', 0.5 * k) } }
