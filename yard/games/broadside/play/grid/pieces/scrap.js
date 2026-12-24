// scrap.js: what she throws overboard (the card Jettison): a plate of her side, a launch cradle, a crane arm, a length of truss, one after another out of the end she is told, each as long as a small ship and turning over as it goes.
// Four shapes, made once; a piece is a copy of one of them, and where it is hangs on nothing but the seconds since it left. The rule is `scraps` in ../shadow/ships.mjs. (The order of 2026-12-24.)
import * as T from 'three'
import { bake, hue, KIND, rect } from '../her/build.js'
import { ownU } from '../her/look.js'
import { slabs } from '../her/slabs.js'
import { steel } from '../her/steel.js'
import { rnd, smooth } from './hulls.js'
import { INK } from './palette.js'

const A = INK.her, B = INK.herToo, C = INK.herSide, D = INK.herDark
/** a bar from one point to another, w thick */
const bar = (g, [x, y, z], [u, v, w], thick, c) => { const l = Math.hypot(u - x, v - y, w - z); g.at((x + u) / 2, (y + v) / 2, (z + w) / 2, [0, -Math.atan2(w - z, u - x), Math.asin((v - y) / l)], () => hue(g, c).box(0, -thick / 2, 0, l, thick, thick, { bev: 0.25 })) }
/** Each about its own middle, along x. */
export const SHAPES = [
  // a plate of her side, bent, with the ribs it was held by
  (g) => { for (const [x, a, c] of [[-10, 0.13, A], [10, -0.2, A]]) g.at(x, x * -a * 0.5, 0, [0, 0, a], () => { hue(g, c).prism(x < 0 ? [[-11, -12], [10, -14], [10, 13], [-7, 14], [-13, 4]] : [[-10, -14], [8, -11], [13, 2], [6, 13], [-10, 13]], -1.4, 1.4, { bev: 0.5 }); for (const z of [-7, 5]) hue(g, B).box(0, -4.2, z, 19, 3, 2.2, { bev: 0.3 }) }) },
  // a launch cradle: two rails, what held the ship, and its feet
  (g) => { for (const z of [-7, 7]) { hue(g, A).box(0, 0, z, 44, 3.6, 3.2, { bev: 0.5 }); for (const x of [-15, 1, 16]) hue(g, C).box(x, -6, z, 3, 6, 3, { bev: 0.3 }) } for (const x of [-18, -6, 6, 18]) hue(g, B).box(x, 0.4, 0, 3, 2.4, 12, { bev: 0.3 }); for (const x of [-9, 12]) for (const s of [-1, 1]) g.at(x, 3.4, s * 5.4, [s * 0.6, 0, 0], () => hue(g, B).box(0, 0, 0, 4.4, 7, 1.8, { bev: 0.3 })) },
  // a crane arm: its foot, two booms with a knee between them, the hook
  (g) => { hue(g, C).box(-22, -6, 0, 11, 12, 12, { bev: 0.8 }); hue(g, D, KIND.hollow).box(-28.2, -3, 0, 1, 6, 7, { bev: 0 }); for (const z of [-3.2, 3.2]) { bar(g, [-20, 2, z], [6, 13, z], 3, A); bar(g, [6, 13, z], [27, 3, z], 2.4, A) } for (const [x, y] of [[-10, 6.2], [-1, 10], [13, 9.7], [20, 6.3]]) hue(g, B).box(x, y - 1, 0, 1.8, 1.8, 6, { bev: 0.2 }); hue(g, B).box(6, 9.6, 0, 6, 6, 9, { bev: 0.6 }); bar(g, [27, 3, 0], [27, -9, 0], 1.1, B); hue(g, B).box(27, -13, 0, 5, 4.4, 3, { bev: 0.4 }) },
  // a length of truss, torn off at one end
  (g) => { const y = (s) => s * 4.4, end = [[24, 19], [15, 25]]; for (const [i, s] of [-1, 1].entries()) for (const [j, z] of [-5, 5].entries()) bar(g, [-23, y(s), z], [end[i][j], y(s), z], 2.4, i ? A : B); for (let x = -20, k = 1; x < 14; x += 9, k = -k) for (const z of [-5, 5]) bar(g, [x, y(-k), z], [x + 9, y(k), z], 1.5, C); for (const x of [-22, -4, 13]) for (const s of [-1, 1]) hue(g, B).box(x, y(s) - 0.9, 0, 1.8, 1.8, 10, { bev: 0.2 }); hue(g, C).prism(rect(-25, -22, -7, 7), -7, 7, { bev: 0.6 }) },
]
const MOST = 6, TAU = Math.PI * 2, O = new T.Object3D()
/** Seconds: from one piece to the next, and how long one flies over so many spaces. */
export const NEXT = 0.2, flies = (spaces) => 0.26 + 0.12 * spaces
let meshes = [], all = [], clock = 0, still = false

export function begin({ scene }, { calm = false } = {}) {
  all = []; still = calm; const paint = steel(ownU(), slabs, 'PART')
  meshes = SHAPES.map((f) => { const m = new T.InstancedMesh(bake(f, 6, 1.2), paint, MOST), now = new Float32Array(MOST * 4); for (let i = 0; i < MOST; i++) now[i * 4 + 1] = -1; m.geometry.setAttribute('now', new T.InstancedBufferAttribute(now, 4)); m.frustumCulled = false; m.receiveShadow = true /* it throws none: the shadows are painted anew only when a great ship moves */; m.count = 0; m.visible = false; scene.add(m); return m })
}
export const clear = () => { all = [] }
/** The nth piece leaves [x, z] for [x, z]; met: somebody is there, or something: it glances off and is soon gone. Gives the seconds until it is there. */
export function throws(from, to, { n = 0, spaces = 3, met = false } = {}) { const span = flies(spaces); all.push({ from, to, n, met, span, t0: clock }); return span }
/** In step with the clock of the board. Gives whether anything of it is to be seen. */
export function frame(seconds) {
  clock = seconds; all = all.filter((q) => clock - q.t0 < q.span + (q.met ? 1.3 : 2.4)); for (const m of meshes) m.count = 0
  for (const { from: [x, z], to: [u, v], n, met, span, t0 } of all) {
    const m = meshes[n % meshes.length]; if (m.count >= MOST) continue
    const t = clock - t0, after = Math.max(0, t - span), r = (k) => rnd(n + 1, 50 + k), side = (r(0) < 0.5 ? -1 : 1) * (0.5 + 0.5 * r(1)), dx = (u - x) / span, dz = (v - z) / span, go = Math.min(t, span) / span, slow = 0.7 * (1 - Math.exp(-after / 0.7)) // it goes on slower from there, and to where its blow sends it
    const on = met ? -0.16 : 1, off = met ? 0.42 * side : 0.3 * side, apart = (met ? 1 - go : 1) * (n % 2 ? 1 : -1) * (6 + 12 * r(6)) / Math.hypot(dx, dz) // they leave her side by side, and come together only where there is somebody to hit
    O.position.set(x + dx * span * go + (dx * on - dz * off) * slow - dz * apart, 12 + 14 * Math.sin(go * Math.PI * 0.5) + (met ? 46 : 8) * slow, z + dz * span * go + (dz * on + dx * off) * slow + dx * apart)
    const a = t * (1.1 + 0.9 * r(2)) + after * (met ? 1.6 : 0); O.rotation.set(r(3) * TAU + (still ? 0 : a * 0.7), Math.atan2(-dz, dx) + (r(4) - 0.5) * 1.2 + (still ? 0 : a * side), (r(5) - 0.5) * 0.9 + (still ? 0 : a * 0.45))
    O.scale.setScalar(1.5 * (met ? 1 - smooth(0.45, 1.3, after) : 1 - smooth(0.9, 2.4, after))); O.updateMatrix(); m.setMatrixAt(m.count++, O.matrix)
  }
  for (const m of meshes) { m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = true }
  return all.length > 0
}
