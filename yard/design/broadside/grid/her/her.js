// her.js: her, as the table asks for a ship: begin, make, pose, play, struck, drop, frame. README.md says what each is.
import * as T from 'three'
import { U, cellOf, districtOf } from './skin.js'
import { body } from './body.js'
import { ice, ICE } from './around.js'
const all = new Set(); let space, below, phone = false, clock = 0, H = 1
const put = (p, o = {}) => { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.visible = !a.sunk }
export function begin(s, o = {}) { space = s; phone = !!o.phone; space.dir.set(-0.86, 0.27, -0.40).normalize(); space.scene.add(below = ice()) }
export function make(kind, { square = 50 } = {}) {
  const p = new T.Group(), sway = new T.Group(), b = body({ small: phone }); b.scale.setScalar(1 / 20); sway.add(b); p.add(sway)
  Object.assign(p, { kind: 'her', side: 'you', sway, body: b, square, u: square / 50, act: null, queue: Promise.resolve(), at0: { x: 0, z: 0, turn: 0, hurt: 0, sunk: false } }); p.scale.setScalar(p.u); all.add(p); put(p); arm(p, { starboard: ['ready', 'ready', 'loaded', 'open', 'shut'], port: ['ready'], bow: ['ready'], stern: ['shut'] }); globalThis.HER = { p, U, arm: (s) => arm(p, s) }; return p
}
export function pose(p, o = {}) { Object.assign(p.at0, o); put(p); return p }
export function play(p, motion, o = {}) { return Promise.resolve() }
export function drop(p) { all.delete(p); p.removeFromParent() }
/** everything as it is at this second, before every picture */
export function frame(camera, seconds) {
  clock = seconds; U.uTime.value = seconds; U.uSun.value.copy(space.sun.position).sub(space.sun.target.position).normalize(); below.position.set(camera.position.x, ICE, camera.position.z - 1100); U.uPx.value = camera.projectionMatrix.elements[5] * (globalThis.innerHeight ?? 934) * Math.min(globalThis.devicePixelRatio || 1, phone ? 2 : 1.5) / 2
  for (const p of all) { const a = p.rotation.y; U.uHer.value.set(p.position.x, p.position.z, Math.cos(a), -Math.sin(a)); const c = U.uClear.value; c.fill(0); for (const q of p.sway.children) if (q.part) c[cellOf(q.at0.x * 20, q.at0.z * 20)] = 1 }
}
/** what her guns are: { starboard: ['shut', 'open', 'loaded', 'ready', ...], port, bow, stern }, each from the bow. A side with five is five groups of three */
const LOOKS = { shut: [0, 0], open: [1, 0], loaded: [1, 0.5], ready: [1, 1] }
export function arm(p, sides) { p.body.guns.forEach((g, i) => { const l = sides[g.side]; if (!l?.length) return; const n = g.side === 'bow' || g.side === 'stern' ? 3 : p.body.guns.filter((q) => q.side === g.side).length, s = LOOKS[l[Math.min(l.length - 1, Math.floor(g.k / n * l.length))]] ?? LOOKS.shut; U.uGun.value[i].set(s[0], s[1], 0, 0) }) }
