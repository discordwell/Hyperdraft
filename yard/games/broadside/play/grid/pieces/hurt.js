// hurt.js: a hit on a great ship. The ship herself says what it cost (`struck` in ../her/ship.js: where, and which of its twelve parts burn out when); what flies there is here.
//   IT GOES IN: a burst where it lands, plates of the ship thrown out into space, and from there its parts burst one after another, STEP apart: six are three times as long and as far as two.
//   A BAY GOES UP: three hard flashes in it, a tongue out of its mouth, and what lay in there comes out in pieces that one still knows: the barrels of a gun, the halves of a torpedo, the wings of a ship.
//   ITS ARMOR HOLDS: for a moment all of its side there is bright, and the shells glance off and go on into space, whole. No plate flies.
// All of it is a function of the seconds since it struck and of a seed.
import * as T from 'three'
import { clamp, rnd, smooth } from './hulls.js'
import { INK, FLAT } from './palette.js'
import { shape } from './shape.js'
import { U } from '../her/look.js'

/** seconds until the first part goes, and from one to the next */
export const FIRST = 0.10, STEP = 0.21, after = (j, step = STEP) => FIRST + step * j
/** What becomes of a part that a blow burns out: it stands until its turn comes, and is gone. u: seconds since its turn */
export const fails = (u) => (u < 0 ? 1 : Math.max(0, 1 - u / 0.25))
const TAU = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), LAST = 4, LONG = 7
let all = [], clock = 0, still = false, k = 1, n0 = 0, plates
const chip = new T.Object3D(), MOST = 420

export function begin(space, { phone = false, calm = false } = {}) {
  all = []; still = calm; k = phone ? 1.4 : 1 // a plate, torn off: it has a body, and flashes as it turns
  plates = new T.InstancedMesh(shape('torn', (g) => g.prism([[-1, -0.6], [0.3, -0.85], [0.95, -0.2], [0.55, 0.9], [-0.3, 0.55], [-0.85, 0.6]], -0.14, 0.14, { bev: 0, both: true })), new T.ShaderMaterial({ toneMapped: false, uniforms: { uSun: U.uSun }, vertexShader: 'varying vec3 vN, vC; void main(){ mat3 m = mat3(instanceMatrix); vN = normalize(m*(normal/vec3(dot(m[0], m[0]), dot(m[1], m[1]), dot(m[2], m[2])))); vC = instanceColor; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vN, vC; uniform vec3 uSun; ${FLAT} void main(){ gl_FragColor = vec4(tone(back(vC), normalize(vN), uSun, 1.0), 1.0); }` }), MOST)
  plates.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MOST * 3), 3); plates.frustumCulled = false; plates.count = 0; space.scene.add(plates)
}
/** p: the ship. x, y, z: where, in its own frame. out: [{ x, y, z }] the parts it burns out, in the order in which they go. n: how much it costs. held: armor, a gun or a Tug took it, or a part of it; lost: and that was its last. step: seconds from one part to the next; breaks: { x: [where along it], at: seconds } a great ship that is lost breaks there (../her/wreck.js); burst: { what, lost, s } the bay that goes up, what lay in it, and to which side it is open; armor: she threw all of it off; between: it goes off between two bows */
export function take(p, { x, y = 24, z, out = [], step = STEP, breaks = null, burst = null, armor = false, between = false }, { n = 0, held = false, lost = false } = {}) { all.push({ p, x, y, z, out, step, breaks, burst, armor, between, n: Math.max(n, out.length), held, lost, t0: clock, seed: n0++ % 97 }) }
export const clear = () => { all = [] }
export const busy = () => all.some((e) => clock - e.t0 < 1 + e.out.length * STEP)

const paint = new T.Color(), PLATES = { you: [INK.her, INK.herToo, INK.herEdge], them: [INK.him, INK.himToo, INK.himEdge] }
/** n plates thrown from w: mostly along d, each on its own straight way, turning, and not one of them comes back */
function thrown(w, d, one, n, far, t, seed, colors) {
  if (still || t < 0) return; for (let i = 0; i < n && plates.count < MOST; i++) {
    const life = LAST * (0.45 + 0.55 * rnd(i, seed + 3)), g = t / life; if (g >= 1) continue; const a = rnd(i, seed) * TAU, v = far * (0.25 + 0.75 * rnd(i, seed + 1) ** 1.6), dx = Math.cos(a) * (1 - one) + d[0] * one, dz = Math.sin(a) * (1 - one) + d[1] * one, go = t + 0.5 * (1 - Math.exp(-t * 4))
    chip.position.set(w.x + dx * v * go, w.y + (rnd(i, seed + 2) - 0.25) * v * 0.7 * go, w.z + dz * v * go); chip.rotation.set(i + t * 3 * (rnd(i, 4) - 0.5), i * 2 + t * 4 * (rnd(i, 5) - 0.5), t * 3 * rnd(i, 6)); chip.scale.setScalar(k * (1.2 + 3.4 * rnd(i, seed + 4) ** 2) * (1 - smooth(0.6, 1, g))); chip.updateMatrix()
    plates.setMatrixAt(plates.count, chip.matrix); plates.setColorAt(plates.count++, paint.set(t < 0.16 ? INK.fire : colors[i % 3]))
  }
}
/** short lines thrown from w along d: they go straight and are soon out */
function sparks(light, w, d, one, n, far, t, seed, color, wide) {
  if (still || t < 0) return; for (let i = 0; i < n; i++) { const life = 0.22 + 0.30 * rnd(i, seed + 3), g = t / life; if (g >= 1) continue; const a = rnd(i, seed) * TAU, v = far * (0.5 + 0.8 * rnd(i, seed + 1)), dx = Math.cos(a) * (1 - one) + d[0] * one, dz = Math.sin(a) * (1 - one) + d[1] * one, up = 0.6 * (rnd(i, seed + 2) - 0.2), at = (s) => V(w.x + dx * v * s, w.y + up * v * s, w.z + dz * v * s), q = 1 - (1 - g) ** 2; light.streak(at(q * 0.55 * life * 2), at(q * life * 2), wide * k, color, 1 - g * 0.7, 0.2) }
}
export function frame(seconds, { light }) {
  clock = seconds; plates.count = 0; all = all.filter((e) => clock - e.t0 < (e.burst ? LONG : LAST + e.out.length * STEP) && e.p.parent)
  for (const e of all) {
    const t = clock - e.t0, at = (x, y, z) => e.p.sway.localToWorld(V(x, y, z)), w = at(e.x, e.y, e.z), a = -e.p.rotation.y, s = Math.sign(e.z) || 1, end = Math.abs(e.x) > 140 && Math.abs(e.z) < 26, c = Math.cos(a), q = Math.sin(a), d = end ? [c * Math.sign(e.x), q * Math.sign(e.x)] : [-q * s, c * s] // away from the ship there
    if (e.between) squeezed(e, t, w, d, light)
    if (e.armor) throwsOff(e, t, w, d, light); else if (e.burst) { bursts(e, t, w, d, light, at); goes(e, t, d, light, at) } else { if (e.held) held(e, t, w, d, light); if (!e.held || e.n > 0) lands(e, t, w, d, light, at) }
  }
  plates.visible = plates.count > 0; plates.instanceMatrix.needsUpdate = plates.instanceColor.needsUpdate = true
}
function lands(e, t, w, d, light, at) {
  const big = Math.sqrt(Math.max(1, e.n)), colors = PLATES[e.p.side] ?? PLATES.you, shot = e.p.side === 'you' ? INK.foeShot : INK.hersShot, f = Math.max(0, 1 - t / 0.42), size = (30 + 16 * big) * k
  light.glow(w, size, shot, f); light.glow(V(w.x, w.y + 2, w.z), size * 0.62, INK.fire, f * f * 1.2); sparks(light, w, d, 0.55, 8 + 3 * e.n, 90 + 24 * big, t, e.seed, INK.fire, 3); thrown(w, d, 0.6, 8 + 6 * e.n, 26 + 8 * big, t, e.seed, colors)
  goes(e, t, d, light, at)
}
/** It goes off between two bows that touch: a hard white seam between them, and all of it comes out to both sides */
function squeezed(e, t, w, d, light) {
  const f = flash(t, 0.10, 0.20), far = 60 + 95 * smooth(0, 0.14, t), shot = e.p.side === 'you' ? INK.foeShot : INK.hersShot, o = V(w.x + d[0] * 16, w.y + 6, w.z + d[1] * 16), out = (s, a, r) => V(o.x + (-d[1] * s * Math.cos(a) + d[0] * Math.sin(a)) * r, o.y, o.z + (d[0] * s * Math.cos(a) + d[1] * Math.sin(a)) * r)
  if (f > 0) for (const s of [-1, 1]) { light.streak(out(s, 0, far), o, 46 * k * f, shot, 1, 0.02); light.streak(out(s, 0, far * 0.86), o, 28 * k * f, INK.fire, 1, 0.02); for (const a of [-0.3, 0.3]) light.streak(out(s, a, far * 0.6), o, 15 * k * f, INK.fire, 1, 0.02) }
  for (const s of [-1, 1]) { const side = [-d[1] * s, d[0] * s]; sparks(light, o, side, 0.35, 9, 260, t, e.seed + s, INK.fire, 3); thrown(o, side, 0.4, 9, 46, t, e.seed + 5 * s, PLATES[e.p.side] ?? PLATES.you) }
}
/** its parts burn out one after another, outward from where it struck */
function goes(e, t, d, light, at) {
  const colors = PLATES[e.p.side] ?? PLATES.you; e.out.forEach((o, j) => { const u = t - after(j, e.step); if (u < 0) return; const m = at(o.x, o.y, o.z), g = Math.max(0, 1 - u / 0.38) * (still ? 0.5 : 1); light.glow(m, 44 * k, INK.fire, g); thrown(m, d, 0.25, 9, 24, u, e.seed + 11 * j + 5, colors) })
  e.breaks?.x.forEach((x, j) => { for (let i = -2; i <= 2; i++) thrown(at(x, 20, i * 20), d, 0.15, 9, 40, t - e.breaks.at[j], e.seed + 31 * j + 7 * i + 20, colors) })
}
/** what came out of a bay, by what lay in it: how many pieces, how long, how thick and how wide each is */
const PIECES = { gun: [7, 13, 9, 2.6], torpedo: [5, 9, 10, 3.6], mine: [5, 5, 14, 4.5], out: [6, 9, 5, 6.5], home: [6, 9, 5, 6.5] }, OF = { you: { gun: [INK.herToo, INK.hersToo, INK.herSide], ship: [INK.hers, INK.hersToo, INK.hersSide] }, them: { gun: [INK.himToo, INK.him, INK.himEdge], ship: [INK.foe, INK.foeToo, INK.himEdge] } }
/** hold for a moment, and then gone: a hard flash and no glow */
const flash = (t, on = 0.07, off = 0.16) => (t < 0 ? 0 : t < on ? 1 : 1 - smooth(on, on + off, t))
function bursts(e, t, w, d, light, at) {
  const { what, lost } = e.burst, big = (lost || !what ? 1 : 0.62) * (1 + 0.06 * e.n), shot = e.p.side === 'you' ? INK.foeShot : INK.hersShot, colors = PLATES[e.p.side] ?? PLATES.you, out = (m, a, r) => { const c = Math.cos(a), s = Math.sin(a); return V(m.x + (d[0] * c - d[1] * s) * r, m.y, m.z + (d[1] * c + d[0] * s) * r) }
  for (const [from, x, z, size] of [[0, 0, 0, 1], [0.13, -13, -10, 0.66], [0.27, 12, -4, 0.54]].slice(0, lost || !what ? 3 : 1)) { const f = flash(t - from); if (f <= 0) continue; const m = at(e.x + x, e.y, e.z + z * e.burst.s); light.glow(m, 52 * size * big * k, shot, f); light.glow(V(m.x, m.y + 2, m.z), 34 * size * big * k, INK.fire, f) }
  const f = flash(t, 0.10, 0.22), long = 60 + 90 * smooth(0, 0.12, t); if (f > 0) { light.streak(out(w, 0, long * big), w, 40 * big * f, shot, 1, 0.02); light.streak(out(w, 0, long * 0.8 * big), w, 24 * big * f, INK.fire, 1, 0.02); for (const s of [-1, 1]) light.streak(out(w, s * 0.62, long * 0.55 * big), w, 16 * big * f, INK.fire, 1, 0.02) }
  sparks(light, w, d, 0.6, 14, 190 * big, t, e.seed, INK.fire, 3); thrown(w, d, 0.62, Math.round((lost ? 22 : 12) * big), 44 * big, t, e.seed, colors); if (lost && PIECES[what]) whole(e, t, w, d, what)
}
/** The pieces of what lay in the bay: larger than plates, slower, and longer to be seen */
function whole(e, t, w, d, what) {
  const [n, long, , wide] = PIECES[what], colors = OF[e.p.side]?.[what === 'gun' ? 'gun' : 'ship'] ?? OF.you.ship, g = t / LONG; if (still || g >= 1) return
  for (let i = 0; i < n && plates.count < MOST; i++) {
    const r = (j) => rnd(i, e.seed + 40 + j), a = (r(0) - 0.5) * 1.7, v = 15 + 24 * r(1), c = Math.cos(a), s = Math.sin(a), go = t + 0.9 * (1 - Math.exp(-t * 5)), off = (i / (n - 1) - 0.5) * 30, turn = 0.4 + 1.5 * (r(4) - 0.5)
    chip.position.set(w.x + (d[0] * c - d[1] * s) * v * go - d[1] * off, w.y + (r(2) - 0.2) * 12 * go, w.z + (d[1] * c + d[0] * s) * v * go + d[0] * off); chip.rotation.set(t * turn * 0.7 + r(5), Math.atan2(-d[1], d[0]) + (r(6) - 0.5) * 0.8 + t * turn, t * (r(3) - 0.5) * 1.4); const q = k * (1 - smooth(0.7, 1, g)); chip.scale.set(long * (0.6 + 0.5 * r(7)) * q, wide * (what === 'gun' ? 7 : 5) * q, wide * (0.75 + 0.5 * r(8)) * q); chip.updateMatrix()
    plates.setMatrixAt(plates.count, chip.matrix); plates.setColorAt(plates.count++, paint.set(t < 0.10 ? INK.fire : colors[i % 3]))
  }
}
/** Armor that holds: what struck goes off again to both sides, as whole as it came, and a flat fan of sparks runs along the plate */
function throwsOff(e, t, w, d, light) {
  const f = flash(t, 0.05, 0.10), shot = e.p.side === 'you' ? INK.foeShot : INK.hersShot, wide = Math.atan2(d[1], d[0]); if (f > 0) light.glow(w, 24 * k * f, INK.fire, 1)
  if (still) return; for (const [i, s] of [-1, 1].entries()) for (let j = 0; j < 2; j++) { const u = t - 0.03 * j - 0.06 * i, life = 0.75; if (u < 0 || u > life) continue; const a = wide + s * (0.62 + 0.34 * rnd(j, e.seed + i)), v = 330, at = (q) => V(w.x - d[1] * s * 9 + Math.cos(a) * v * Math.max(0, q), w.y + (30 + 40 * j) * Math.max(0, q), w.z + d[0] * s * 9 + Math.sin(a) * v * Math.max(0, q)), thin = (1 - smooth(0.5, 1, u / life)) * k; light.streak(at(u - 0.12), at(u - 0.02), 8 * thin, shot, 1, 0.02); light.streak(at(u), at(u - 0.02), 8 * thin, shot, 1, 0.02); light.streak(at(u - 0.07), at(u - 0.02), 4 * thin, INK.fire, 1, 0.02) }
  for (let i = 0; i < 16; i++) { const life = 0.16 + 0.22 * rnd(i, e.seed + 3), g = t / life; if (g >= 1) continue; const s = i % 2 ? 1 : -1, a = wide + s * (1.05 + 0.45 * rnd(i, e.seed)), v = 150 + 170 * rnd(i, e.seed + 1), at = (q) => V(w.x + Math.cos(a) * v * q, w.y + 14 * q, w.z + Math.sin(a) * v * q), q = 1 - (1 - g) ** 2; light.streak(at(q * 0.5 * life), at(q * life), 2.6 * k, INK.fire, 1 - g * 0.7, 0.1) }
}
function held(e, t, w, d, light) {
  const f = Math.max(0, 1 - t / 0.22), o = V(w.x + d[0] * 9, w.y, w.z + d[1] * 9), side = e.p.side === 'you' ? INK.herEdge : INK.himEdge, shot = e.p.side === 'you' ? INK.foeShot : INK.hersShot, on = t < 0.55 ? 1 : 1 - smooth(0.55, 0.8, t), wide = Math.atan2(d[1], d[0])
  light.glow(o, 20 * k, INK.fire, f); sparks(light, o, d, 0.4, 10, 120, t, e.seed, shot, 2.2)
  if (on > 0) for (const [r, thick] of [[17, 5], [26, 2.4]]) for (let i = -3; i < 3; i++) { const p = (j) => V(o.x - d[0] * 16 + Math.cos(wide + j * 0.27) * r * 1.5, o.y, o.z - d[1] * 16 + Math.sin(wide + j * 0.27) * r * 1.5); light.streak(p(i), p(i + 1), thick * k, side, on, 1) } // it stands: a hard bow over the place
  if (!still && t < 0.7) { const a = wide + (rnd(e.seed, 8) - 0.5) * 1.5, u = 1 - (1 - t / 0.7) ** 2, p = (s) => V(o.x + Math.cos(a) * 190 * s, o.y + 60 * s, o.z + Math.sin(a) * 190 * s); light.streak(p(Math.max(0, u - 0.22)), p(u), 3 * k, shot, 1 - t / 0.8, 0.1) } // what struck goes on into space
  if (e.lost) thrown(w, d, 0.5, 14, 30, t - 0.05, e.seed, [INK.hersSide, INK.herDark, INK.hers])
}
