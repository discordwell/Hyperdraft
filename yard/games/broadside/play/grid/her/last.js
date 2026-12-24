// last.js: how the captain at the end of an act goes under. He is the reason for the whole act, so his end is his own, and it comes from what he is (the lead, 2026-12-23); it takes two to three seconds: a wind-up, the break, and what comes after it.
// wreck.js breaks him as it breaks everybody. What is said here: when he breaks and how long all of it takes, how far he heels over, where he tears and in which order his pieces let go, and what is loose on him: `cargo`, small shapes in many places, that leave him by themselves.
// Everything is told by how long ago it began, so that whoever looks later, or wants to see the end at once, sees it lie there.
import * as T from 'three'
import { rnd } from '../pieces/hulls.js'
import { smooth } from './look.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), at1 = (t, k) => 1 - Math.exp(-t / k)
/** THE CARRIER: his deck is what he was. He heels over, and one flight after the other slides over his edge; then the deck breaks, and those of his that were out come home to it. The first is down when it goes from under it, the second dives through the gap, the third strikes the edge that still stands, and the last two turn away to either side until their engines are out: then they hang there too.
 *  sets: [{ shape, at: [[x, y, z, how large, turn, which of those that come home, if it is one]] }] */
const V0 = 330, LANDS = [1.32, 1.86, 2.02, 1.94, 2.2] // how fast they come in; when each is over his deck, or where that was
function comes([, , , k], n, t, o, { side, cuts, heel, level, streak, glow }) {
  const T1 = LANDS[n], u = t - T1, gap = cuts[0], P = V([gap - 46, gap, gap + 30, gap - 90, gap - 130][n], [21, 44, 26, 40, 46][n], [6, -10, 12, -22, 20][n]); o.scale.setScalar(t < T1 - 1.15 ? 0 : k); let turn = 0, nose = 0, roll = 0, runs = 1
  if (u < 0) { P.x += V0 * u; P.y -= 0.20 * V0 * u * smooth(0, -0.5, u); nose = -0.1 } // astern of him, and down to the deck
  else if (n === 0) { const w = Math.max(0, t - 1.6); P.x += 70 * at1(u, 0.2); P.y += 46 * at1(w, 0.5); P.z += side * 170 * at1(w, 1.1); roll = side * 5 * at1(w, 2); turn = 2.2 * at1(w, 1.6); runs = 0 }
  else if (n === 1) { const q = at1(u, 0.62); P.x += 60 * q; P.y -= 190 * q; P.z -= side * 60 * q; nose = -1.1 * smooth(0, 0.3, u); roll = 3 * at1(u, 1.5); runs = u < 0.5 ? 1 : 0 }
  else if (n === 2) { o.scale.setScalar(0); if (u < 0.2) glow(level(P), 74 * (1 - u / 0.2), 1 - u / 0.2); runs = 0 }
  else { const s = n === 3 ? side : -side, W = 2.4, q = Math.min(u, 0.6), a = s * W * q, l = 0.5 * V0 * at1(Math.max(0, u - 0.6), 0.5); P.x += V0 / W * Math.sin(W * q) + Math.cos(a) * l; P.z += s * V0 / W * (1 - Math.cos(W * q)) + Math.sin(a) * l; P.y += 30 * at1(u, 0.8); turn = a; roll = s * 0.9 * smooth(0, 0.25, u) * (1 - smooth(0.5, 1.2, u)) + s * 0.4 * at1(Math.max(0, u - 0.8), 4); const out = n === 3 ? 0.62 : 0.8; runs = u < out - 0.2 ? 1 : u < out ? (Math.sin(u * 70) > 0 ? 0.6 : 0) : 0 }
  if (runs && t > T1 - 1.15) { const back = V(-1, 0, 0).applyEuler(new T.Euler(0, -turn, nose)); streak(level(P.clone().addScaledVector(back, 5 + 34 * runs)), level(P.clone().addScaledVector(back, 3)), 5) }
  o.position.copy(level(P)); o.rotation.set(roll - heel, -turn, nose)
}
export const slides = (...sets) => ({ breaks: 1.6, dies: 3.0, heels: 0.6, lets: [0, 0.2, 0.2], says: 'slides', cargo: { sets, move(row, i, t, o, how) {
  const [x, y, z, k, turn, home] = row, { side } = how; if (home != null) return comes(row, home, t, o, how)
  const r = (n) => rnd(i, 30 + n), u = Math.max(0, t - 0.12 - 1.15 * r(0) - 0.25 * (1 - (side * z + 60) / 120)), far = (95 - side * z + 100 * r(1)) * (1 - Math.exp(-((u / 0.8) ** 2) * 0.9)) + 22 * at1(u, 5), off = smooth(40, 130, side * z + far), d = r(2) - 0.5
  o.position.set(x + d * 0.5 * far + 16 * (r(5) - 0.5) * off, y + 3 * smooth(0, 0.2, u) - 26 * off * r(3), z + side * far); o.rotation.set((r(4) - 0.5) * 5 * off * at1(u, 3), -turn + d * 1.6 * smooth(0, 60, far) + d * 5 * at1(u, 4) * off, (r(6) - 0.5) * 4 * off * at1(u, 3)); o.scale.setScalar(k)
} } })
/** THE SALVO: he is one rack, and all of it goes off where it lies. From where he was struck cell after cell bursts in him, and one in five gets out and flies whichever way it looks, for nobody has aimed; he breaks when the last cells go, and here and there one that was left goes off in the wreck */
export const goesOff = (...sets) => ({ breaks: 1.5, dies: 3.0, heels: 0, big: 1.2, says: 'goesOff', cargo: { sets, move([x, y, z, k], i, t, o, { met, streak, glow }) {
  const r = (n) => rnd(i, 50 + n), late = r(6) < 0.12, u = t - (late ? 1.75 + 0.9 * r(0) : 0.10 + Math.min(1.1, Math.hypot(x - met.x, z - met.z) / 190) + 0.2 * r(0)), FLY = 0.42 + 0.2 * r(1); o.position.set(x, y, z); o.rotation.set(0, 0, 0); o.scale.setScalar(k); if (u < 0) return; o.scale.setScalar(0)
  if (u < 0.13) glow(V(x, y + 5, z), (r(7) < 0.3 ? 34 : 21) * (1 - 0.5 * u / 0.13), 1); if (r(8) > 0.2) return
  const a = Math.atan2(z * 1.6 + 40 * (r(2) - 0.5), (x - met.x) * 0.5 + 70 * (r(3) - 0.5)), q = u / FLY, far = 210 + 150 * r(4), way = (s) => V(x + Math.cos(a) * far * s * s, y + 74 * Math.sin(Math.min(1, s) * 2.2), z + Math.sin(a) * far * s * s)
  if (q < 1) streak(way(Math.max(0, q - 0.34)), way(q), 8); else if (q < 1 + 0.14 / FLY) glow(way(1), 16 + 8 * r(5), 1 - (u - FLY) / 0.14)
} } })
/** THE OTHER ONE: he is what she is, and he goes the way she would. His engines fail one after the other while he still comes on; then he lets go from behind: his stern, his middle, wall after wall, and his bow goes on alone. */
export const fails = { breaks: 1.2, dies: 3.0, heels: 0, cuts: [35, -63, -139], says: 'fails', lets: [1.0, 0.65, 0.3, 0], goes: [V(96, 0, 0), V(26, 0, 0), V(-8, 0, 0), V(-54, 0, 0)], engines: (i, t) => { const u = t - 0.08 - 0.25 * i; return u < 0 ? 1 : u < 0.28 ? (Math.sin(u * 60 + i) > -0.2 ? 0.7 : 0.1) : 0 } }
/** COLD START: what woke bay by bay goes out the same way, and he breaks when he is dark. His stern lets go first, and then the middle of him from his bow. Plain for now (letter 48 of the lead, 24 December 2026: "it is made beautiful afterwards") */
export const cools = { breaks: 1.8, dies: 3.0, heels: 0.15, cuts: [35, -63], says: 'fails', lets: [0.5, 0] }
/** ONE CABLE: the load comes off all at once. He heels over to the side on which it pulled and parts right before his drum, and his bow goes first */
export const parts = { breaks: 1.4, dies: 2.8, heels: 0.5, cuts: [35, -63], says: 'fails', lets: [0, 0.4] }
/** FREE FALL: he lets go. Nothing of him is thrown anywhere: claw after claw comes loose, and he goes down in pieces to where everything went that fell toward him. */
export const sinks = { ...fails, heels: 0.4, engines: undefined, goes: [V(60, -210, 0), V(10, -230, 0), V(-20, -220, 0), V(-70, -200, 0)] }
/** THE HALVES: he has come apart before this. Each half goes down by itself, in two pieces, while the other one fights on: so it is short, and nothing of it stays in the way. `tears` is for the map, where he lies whole. */
export const tears = { breaks: 1.2, dies: 2.4, heels: 0.2, cuts: [-63], says: 'fails', lets: [0, 0] }
export const sinksFront = { breaks: 0.9, dies: 2.4, heels: 0.35, cuts: [35], says: 'fails', lets: [0, 0.25], goes: [V(40, -210, 0), V(-20, -230, 0)] }
export const sinksBack = { breaks: 0.9, dies: 2.4, heels: 0.35, cuts: [-10], says: 'fails', lets: [0.25, 0], goes: [V(20, -220, 0), V(-30, -210, 0)] }
