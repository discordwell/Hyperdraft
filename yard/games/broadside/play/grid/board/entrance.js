// entrance.js: whoever waits in a match comes before her: he who holds the end of an act in two seconds, every other captain in a little more than one. (The lead's list of 17, point 5, 2026-12-23: "He crosses before her, engines burning, and fills the picture.")
// The eye has come down from the map to her bow, low (chart.js). It stays there and looks after him while he goes by; then it rises, in one piece, to where the fight has it, and he lies where the fight has him.
// Everything here is told as it lies from her: x ahead of her, z to starboard, in units of the board; turn: how far to starboard his bow is of hers.
import * as T from 'three'
import { beside, between, slowly, stands } from './flight.js'

const BOW = 170, LONG = 178, WIDTH = 0.80, NEAR = 600, HIGH = 130, ROOM = 0.95 // how far ahead her bow is, how long half of him is with his engines, and how much of the width of the picture he takes when he is nearest; how far the eye is from him then, and how high over the board; and how far to the side of the picture an end of him may come
/** How long he goes by, when the eye leaves her bow and how long it takes to where the board has it, in seconds: for a captain on the way, and for him who holds the end of an act. (The lead, 2026-12-23: 1.2 and 2; and no name is written over him, "The coming of the body is enough", so the eye leaves as soon as he has filled the picture: the first card 1.4 and 2.15 after he begins.) */
export const PACE = [{ seconds: 1.2, rises: 0.5, rise: 0.9 }, { seconds: 2, rises: 1.1, rise: 1.05 }]
const clamp = (q) => Math.min(1, Math.max(0, q)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), smooth = (a, b, q) => { q = clamp((q - a) / (b - a)); return q * q * (3 - 2 * q) }

/** him: where he will lie: { x, z, turn }. Gives { way(q): where he is after so much of it, below 0 where he comes from, eye(cam, q): that camera put where one sees him from }. */
export function crosses(him, aspect) {
  const h = [Math.cos(him.turn), Math.sin(him.turn)], ahead = him.x > 550, over = Math.abs(h[1]) > 0.5 ? Math.sign(h[1]) : him.z < 0 ? -1 : 1
  // Who will lie ahead of her comes from the other side of her course and turns in at the end; who comes at it from the side slows down there; who will lie beside her comes up from astern.
  const side = Math.abs(h[1]) > 0.5, cross = ahead || side, from = side ? [him.x + 120, him.z - over * 760] : ahead ? [him.x - h[0] * 200, -over * (620 - Math.abs(him.z) * 0.3)] : [him.x - 780, him.z + Math.sign(him.z) * 60], off = side ? [0, over * 900] : ahead ? [h[0] > 0 ? 250 : 0, over * 900] : [900, 0], to = cross && !side ? [h[0] * 160, over * 160] : [h[0] * 420, h[1] * 420]
  const at = (t) => { if (t < 0) return from.map((v, i) => v + off[i] * t); const s = t * t, c = s * t; return [0, 1].map((i) => (2 * c - 3 * s + 1) * from[i] + (c - 2 * s + t) * off[i] + (3 * s - 2 * c) * [him.x, him.z][i] + (c - s) * to[i]) }
  const ease = (q) => (q < 0.6 ? q * 1.25 : 1 - (1 - q) ** 2 * 1.5625) // he goes steadily, and is slower only at the end
  const way = (q) => { const t = ease(Math.min(1, q)) /* before it begins he is on his way there already */, [x, z] = at(t), [a, b] = [at(t - 0.01), at(Math.min(1, t + 0.01))], turn = Math.atan2(b[1] - a[1], b[0] - a[0]); return { x, z, turn: him.turn + wrap(turn - him.turn) * (1 - smooth(0.7, 1, t)) } }
  const mid = way(0.45), d = Math.atan2(mid.z, mid.x - BOW), there = (a) => ({ x: mid.x - Math.cos(a) * NEAR, z: mid.z - Math.sin(a) * NEAR })
  const sees = (q, e = E) => { const p = way(q), a = [LONG, -LONG].map((k) => Math.atan2(p.z + Math.sin(p.turn) * k - e.z, p.x + Math.cos(p.turn) * k - e.x)), w = wrap(a[0] - a[1]); return { mid: a[1] + w / 2, wide: Math.abs(w), far: Math.hypot(p.x - e.x, p.z - e.z) } }
  // The eye stands on the line from him to her bow, or so far to one side of it that it has the length of him for the longest time.
  const E = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50].map((o) => { const e = there(d + o * Math.PI / 180); return [Array.from({ length: 11 }, (_, i) => sees(0.2 + i * 0.05, e).wide).reduce((a, b) => a + b) - Math.abs(o) * 0.01 - 1.2 * Math.max(0, Math.abs(wrap(d + o * Math.PI / 180 + Math.PI / 2)) - 1.7) /* and has not too far to come round to where the fight has it, which looks to port */, e] }).sort((a, b) => b[0] - a[0])[0][1]
  const most = Math.max(...Array.from({ length: 21 }, (_, i) => sees(0.2 + i * 0.03).wide)), half = Math.min(0.62, Math.atan(Math.tan(most / 2) / WIDTH)), fov = 2 * Math.atan(Math.tan(half) / aspect), goes = Math.sign(wrap(sees(0.7).mid - sees(0.2).mid)) || 1
  return { way, fov: fov * 180 / Math.PI, eye(cam, q) {
    const s = sees(q), room = Math.max(0, half - s.wide / 2), a = s.mid + goes * room * (0.85 - 1.0 * smooth(0, 0.7, q)) // he comes in at one side and the eye is not quite as quick as he
    cam.fov = fov * 180 / Math.PI; cam.aspect = aspect; cam.near = 10; cam.far = 9000; cam.position.set(E.x, HIGH, E.z); cam.lookAt(E.x + Math.cos(a) * s.far, 4, E.z + Math.sin(a) * s.far); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return cam
  } }
}

const P = new T.Vector3()
/** All of him is in the picture, from the end of his fire to his bow (reach): where the eye would lose an end of him it looks a little to that side, and where he is longer than the picture it sees a little more. (A film of 2026-12-23: his stern was outside for 750 ms.) k: how much of that counts. */
function holds(eye, { x, z, turn }, [stern, bow, wide], k = 1) {
  const c = Math.cos(turn), n = Math.sin(turn), at = [[stern, 0], [bow, wide], [bow, -wide]].map(([l, w]) => P.set(x + c * l - n * w, 20, z + n * l + c * w).project(eye).x), [a, b] = [Math.min(...at), Math.max(...at)], half = (b - a) / 2, mid = (a + b) / 2, less = 1 + k * (Math.min(1, ROOM / half) - 1), room = Math.max(0, ROOM - half * less), m = eye.projectionMatrix.elements
  m[0] *= less; m[5] *= less; m[8] = m[8] * less - k * (Math.min(room, Math.max(-room, mid * less)) - mid * less); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); return eye
}
/** The eye of the scene while he comes: low at her bow for `seconds`, and from `rises` on, in `rise` seconds, up to where the fight has it. him: his piece, her: hers, as they stand in the fight. moves(clock) puts him where he is by then. */
export function entrance({ him, her, aspect, reach, seconds, rises, rise, pose, lights, with: near = [], shows }) {
  const { x, z, turn } = him.at0, c = Math.cos(her.at0.turn), n = Math.sin(her.at0.turn), a = x - her.at0.x, b = z - her.at0.z, way = crosses({ x: a * c + b * n, z: b * c - a * n, turn: turn - her.at0.turn }, aspect), low = new T.PerspectiveCamera(); let t0 = null
  const world = (p) => ({ x: her.at0.x + p.x * c - p.z * n, z: her.at0.z + p.x * n + p.z * c, turn: her.at0.turn + (p.turn ?? 0) })
  const row = near.map((p) => ({ p, at: { ...p.at0 }, by: turn })), lies = () => { pose(him, { x, z, turn, burn: null }); for (const { p, at } of row) pose(p, { x: at.x, z: at.z, turn: at.turn }); shows(1) } // whoever is his goes with him, each at his place beside him
  return {
    over: (clock) => t0 !== null && clock - t0 >= rises + rise, lies,
    moves(clock) { t0 ??= clock; const t = clock - t0, q = clamp(t / seconds); if (q >= 1) return lies(); const w = world(way.way(q)), by = w.turn - turn, u = Math.cos(by), v = Math.sin(by); pose(him, { ...w, burn: 1 - 0.75 * smooth(0.7, 1, q) }); lights?.(him, q); for (const { p, at } of row) pose(p, { x: w.x + (at.x - x) * u - (at.z - z) * v, z: w.z + (at.x - x) * v + (at.z - z) * u, turn: at.turn + by }) },
    seen(cam, _, clock) {
      const t = clock - (t0 ??= clock), k = slowly((t - rises) / rise); shows(smooth(0.3, 0.9, k)); way.eye(low, clamp(t / seconds)); const at = world(low.position), to = low.getWorldDirection(new T.Vector3()); low.position.set(at.x, low.position.y, at.z); low.lookAt(at.x + to.x * c - to.z * n, low.position.y + to.y, at.z + to.x * n + to.z * c); low.updateMatrixWorld(true)
      const eye = k > 0 ? between(beside(stands(low), him.at0), stands(cam), him.at0, k, 0) : low; holds(eye, him.at0, reach, 1 - smooth(0.85, 1, k)); eye.aspect = cam.aspect; eye.low = 8 * (1 - k); eye.disc = (d) => ({ ...d, k }); return eye
    },
  }
}
/** The same for the map, from where the eye comes down (chart.js): where he is so many seconds before it begins, and how the eye stands to see him, both from her. */
export function begins(him, aspect, last, reach) { const way = crosses(him, aspect), eye = new T.PerspectiveCamera(), { seconds } = PACE[+last]; return { him: (left) => way.way(-left / seconds), low: (left) => beside(stands(holds(way.eye(eye, -left / seconds), way.way(-left / seconds), reach)), { x: 0, z: 0, turn: 0 }) } }
