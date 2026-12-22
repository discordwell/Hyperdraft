// hurt.js: a hit on her, for both ships alike. The ship herself says what it cost her (`struck` in ../organ/her.js and ../her/her.js: where, and which of her lights go out when); what one sees of it over her is here.
//   It comes in where it was told, and from there her lights burst one after another, STEP apart: six are three times as long and as far as two.
//   What a gun or a Tug takes breaks on it: it glances off over the ice, the sparks go back the way it came, warm, and no light goes out.
// All of it is a function of the seconds since it struck and of a seed.
import * as T from 'three'
import { clamp, COLD, POOL, rnd, smooth, WARM } from './hulls.js'
import { Quads } from './light.js'

/** seconds until the first light goes, and from one to the next */
export const FIRST = 0.10, STEP = 0.21, after = (j) => FIRST + STEP * j
/** What becomes of a light that a blow puts out: it stands until its turn comes, flares, fails, and is gone. u: seconds since its turn */
export const fails = (u, i) => (u < 0 ? 1 : still ? Math.max(0, 1 - u / 0.6) : u < 0.16 ? 1 + 5 * u : u < 0.8 ? (Math.sin(u * 43 + i) + Math.sin(u * 71) > 0.3 ? 0.8 * (1 - u) : 0.04) : 0)
const TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
let all = [], soot, clock = 0, still = false, k = 1, n0 = 0
/** Smoke that has no light of its own: put([x, y, z, size], [age 0 to 1, seed, how much, 0], [the light it still has from below]) */
const smoke = (n) => new Quads(n, 'vec4 m = viewMatrix*vec4(aA.xyz, 1.0); m.xy += v*aA.w; gl_Position = projectionMatrix*m;', `
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); } float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  void main(){ float r = dot(v, v); if(r > 1.0) discard; float n = soft(v*2.1 + vB.y*37.0 + vec2(0.0, -vB.x*1.5))*0.65 + soft(v*5.3 + vB.y*11.0)*0.35, a = clamp((1.0 - r)*1.5 - (1.0 - n)*(0.55 + 0.9*vB.x), 0.0, 1.0)*vB.z; if(a < 0.005) discard;
    gl_FragColor = vec4((mix(vec3(0.030, 0.036, 0.060), vec3(0.17, 0.19, 0.27), smoothstep(-0.5, 0.9, v.y + n - 0.5)) + vC.rgb*smoothstep(0.5, -0.8, v.y))*a, a); }`, 7)

export function begin(space, { phone = false, calm = false } = {}) { all = []; still = calm; k = phone ? 1.3 : 1; space.scene.add(soot = smoke(160)) }
/** p: she. x, y, z: where, in her own frame. out: [{ x, y, z }] the lights it puts out, in the order in which they go. n: how many it costs her. held: a gun or a Tug took it, or a part of it; lost: and that was its last */
export function take(p, { x, y = 24, z, out = [] }, { n = 0, held = false, lost = false } = {}) { all.push({ p, x, y, z, out, n: Math.max(n, out.length), held, lost, t0: clock, seed: n0++ % 97 }) }
export const clear = () => { all = [] }
export const busy = () => all.some((e) => clock - e.t0 < 1 + e.out.length * STEP)

/** sparks: n of them thrown from w, along d as far as `one` says (0: to all sides), each on its own arc */
function sparks(light, w, d, one, n, far, t, seed, color, wide = 1.1) {
  for (let i = 0; i < n; i++) {
    const life = 0.55 + 0.75 * rnd(i, seed + 3), g = t / life; if (g >= 1 || g < 0) continue
    const a = rnd(i, seed) * TAU, v = far * (0.35 + 0.65 * rnd(i, seed + 1)), dx = Math.cos(a) * (1 - one) + d[0] * one + (rnd(i, seed + 5) - 0.5) * one, dz = Math.sin(a) * (1 - one) + d[1] * one + (rnd(i, seed + 6) - 0.5) * one, up = v * (0.45 + 0.75 * rnd(i, seed + 2)) * (1 - 0.45 * one)
    const at = (s) => V(w.x + dx * v * s, Math.max(1, w.y + up * s - 95 * s * s), w.z + dz * v * s); light.streak(at(Math.max(0, t - 0.075)), at(t), wide * k, color, (1 - g) ** 1.4 * 1.2, 0.2)
  }
}
/** she.last: the few places where she still burns, when she has no lamps of her own that stand out: [{ x, y, z, k }] */
export function frame(seconds, { light, mark, she }) {
  clock = seconds; soot.k = 0; all = all.filter((e) => clock - e.t0 < 7 && e.p.parent)
  for (const e of all) {
    const t = clock - e.t0, at = (x, y, z) => e.p.sway.localToWorld(V(x, y, z)), w = at(e.x, e.y, e.z), a = -e.p.rotation.y, s = Math.sign(e.z) || 1, end = Math.abs(e.x) > 140 && Math.abs(e.z) < 26, c = Math.cos(a), q = Math.sin(a), d = end ? [c * Math.sign(e.x), q * Math.sign(e.x)] : [-q * s, c * s] // away from her there
    if (e.held) held(e, t, w, d, { light, mark }); if (!e.held || e.n > 0) lands(e, t, w, d, light, at)
  }
  for (const { x, y, z, k: on } of she?.last ?? []) { const w = she.sway.localToWorld(V(x, y, z)); light.glow(w, 13 * k, WARM.lamp, on); light.glow(w, 44 * k, WARM.drive, 0.55 * on, { core: 0 }) }
  soot.end(seconds)
}
const puff = (w, size, t, life, seed, much, warm) => { const g = t / life; if (g <= 0 || g >= 1 || still) return; const grow = 1 - Math.exp(-3 * g), f = Math.exp(-t * 2.2) * warm; soot.put([w.x + (rnd(seed, 1) - 0.5) * 24 * grow + 16 * g, w.y + (22 + 30 * rnd(seed, 2)) * grow + 10 * g, w.z + (rnd(seed, 3) - 0.5) * 24 * grow, size * (0.35 + 0.85 * grow) * k], [g, rnd(seed, 4), much * smooth(0, 0.06, g) * (1 - g) ** 1.2, 0], [1.0 * f, 0.55 * f, 0.26 * f, 0]) }
function lands(e, t, w, d, light, at) {
  const big = Math.sqrt(e.n), f = Math.max(0, 1 - t / 0.42)
  light.glow(w, (13 + 11 * big) * k, '#ffffff', 1.5 * f * f); light.glow(w, (34 + 26 * big) * k, WARM.lamp, 0.9 * f, { core: 0 })
  if (!still) sparks(light, w, d, 0.35, 8 + 5 * e.n, 70 + 26 * big, t, e.seed, WARM.lamp, 1.3)
  for (let i = 0; i < 2 + 2 * e.n; i++) puff(w, 15 + 5 * big, t - 0.05 - 0.09 * i, 3.2, e.seed + i * 7, 0.85, i < 4 ? 0.9 : 0.3)
  e.out.forEach((o, j) => { // one light after another, outward from there
    const u = t - after(j); if (u < 0 || u > 5) return; const m = at(o.x, o.y, o.z), g = Math.max(0, 1 - u / 0.34) * (still ? 0.5 : 1); light.glow(m, 25 * k, '#fff3dc', 1.4 * g * g); light.glow(m, 58 * k, WARM.lamp, 0.8 * g, { core: 0 })
    if (!still) sparks(light, m, d, 0, 9, 62, u, e.seed + 11 * j, WARM.lamp, 1.0); for (let i = 0; i < 3; i++) puff(m, 15, u - 0.05 - 0.16 * i, 3.0, e.seed + 31 * j + i, 0.7, 0.5)
  })
}
function held(e, t, w, d, { light, mark }) {
  const f = Math.max(0, 1 - t / 0.30), on = smooth(0, 0.08, t) * (1 - smooth(0.7, 1.9, t)), o = w.clone().add(V(d[0] * 10, 0, d[1] * 10))
  light.glow(o, 26 * k, '#ffffff', 1.4 * f * f); light.glow(o, 60 * k, WARM.lamp, 0.8 * on, { core: 0 }); mark(o.x + d[0] * 46, o.z + d[1] * 46, 84, 62, Math.atan2(d[1], d[0]), POOL, 0, 0, WARM.ice, 0.9 * on)
  if (!still) { sparks(light, o, d, 0.85, 34, 190, t, e.seed, WARM.lamp, 1.6)
    // what struck glances off: over the ice in one high arc, and there it goes out
    const T1 = 1.15, a = (rnd(e.seed, 8) - 0.5) * 0.9, c = Math.cos(a), q = Math.sin(a), u = [d[0] * c - d[1] * q, d[0] * q + d[1] * c], way = (s) => V(o.x + u[0] * 200 * s, Math.max(1, o.y + 118 * s * (1 - s) - o.y * s), o.z + u[1] * 200 * s), g = t / T1
    if (g < 1) { for (let i = 0; i < 6; i++) { const s = g - i * 0.045; if (s <= 0) break; light.streak(way(Math.max(0, s - 0.045)), way(s), (5 - 0.6 * i) * k, COLD.lamp, (1 - i / 6) * (1 - 0.6 * g), 0.8) } light.glow(way(g), 17 * k * (1 - 0.5 * g), COLD.lamp, 1.1 * (1 - 0.6 * g)) } else if (t < T1 + 0.5) { const s = (t - T1) / 0.5; mark(way(1).x, way(1).z, 14 + 30 * s, 14 + 30 * s, 0, POOL, 0, 0, COLD.ice, 1 - s) }
  }
  for (const late of [0, 0.16]) { const s = clamp((t - late) / 0.7), r = 26 + 62 * (1 - (1 - s) ** 2), f = (1 - s) * smooth(0, 0.1, t - late); if (f > 0) for (let i = -6, last; i <= 7; i++) { const b = i * 0.17 - 0.085, c = Math.cos(b), q = Math.sin(b), p = V(o.x + (d[0] * c - d[1] * q) * r, 12, o.z + (d[0] * q + d[1] * c) * r); if (last) light.streak(last, p, (still ? 2 : 3.4 - 2 * s) * k, WARM.lamp, f * (1 - Math.abs(b) / 1.3), 1); last = p } } // her side stands: it goes out from there in arcs
  if (e.lost) for (let i = 0; i < 5; i++) puff(w, 17, t - 0.06 - 0.10 * i, 2.8, e.seed + i * 7, 0.8, 0.5)
}
