// tube.js: the mouth in the middle of a bow, hers and his. A Torpedo that is laid there leaves straight ahead when the turn ends. (The lead, 2026-12-23: for the hour when both lie bow to bow and every Torpedo in the hand is dead.)
// It is a short thick tube on the hull itself: two cheeks, a ring in front, and between them two leaves. So it stays when the plates of the bow are torn off, and with a Ram it goes through the wall. The leaves fold out to both sides, and then one looks into it from above, which is how a match is seen.
// Where it lies, it finds out from the hull: at the front of the middle line, as high as what is there.
import { INK } from '../pieces/palette.js'
import { bake, hue, KIND, plate, rect } from './build.js'

/** how long it is, how far it stands out in front, how deep, and how thick its cheeks are; wide: from the middle to a cheek */
const LONG = 54, OUT = 4, DEEP = 8, THICK = 6.5
/** half of all of it: a plate of the bow begins beside it (bow.js) */
export const half = (wide) => wide + THICK
/** high(x, z): how high the hull is there. Gives { x: its front, y: its floor, wide } */
export function placed(high, wide, from = 130) {
  let x = 204; while (x > from && Math.max(high(x, 0.4), high(x, -5), high(x, 5)) < -10) x -= 0.5
  const l = []; for (let a = 2; a < LONG; a += 6) for (const z of [-0.9, -0.45, 0.03, 0.45, 0.9]) { const y = high(x - a, z * half(wide)); if (y > -10) l.push(y) } l.sort((a, b) => a - b)
  return { x: x + OUT, y: l[Math.floor(l.length * 0.8)] ?? 8, wide }
}
/** the tube, in the frame of the ship. ink: { cheek, ring, edge, dark } */
export function tube(g, { x, y, wide: b }, ink) {
  const a = x - LONG, w = half(b), top = y + DEEP
  hue(g, ink.dark, KIND.hollow).prism(rect(a, x - 3, -b, b), y - 7, y, { bev: 0 })
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) hue(g, INK.lamp, KIND.lamp).box(x - 10 - i * 11, y, s * (b - 1.6), 6, 0.7, 1.8, { bev: 0 })
  hue(g, ink.cheek).prism([[a - 22, -w * 0.3], [a - 4, -w], [a, -w], [a, w], [a - 4, w], [a - 22, w * 0.3]], y - 14, top + 1.5, { bev: 0.9 })
  g.sides((s) => {
    const o = (l) => (s > 0 ? l : l.slice().reverse()).map(([q, z]) => [q, z * s])
    hue(g, ink.cheek).prism(o([[a, b], [x - 2, b], [x - 2, w], [a, w]]), y - 14, top, { bev: 0.8 }); plate(g, o([[a - 1, b], [x - 9, b], [x - 9, b + 1.8], [a - 1, b + 1.8]]), () => top + 0.7, ink.edge, { thick: 2, seam: 0, edge: 0.3, kind: KIND.rim })
    hue(g, ink.cheek).prism(o([[x - 12, b - 0.6], [x, b - 0.6], [x, w - 2], [x - 5, w + 2.6], [x - 12, w + 2.6]]), y - 10, top + 1.6, { bev: 0.8 }); plate(g, o([[x - 12, b - 0.6], [x, b - 0.6], [x, w - 2], [x - 5, w + 2.6], [x - 12, w + 2.6]]), () => top + 4.4, ink.ring, { thick: 4, seam: 0.4, edge: 1.2 })
  })
  hue(g, ink.cheek).prism(rect(x - 8, x, -b, b), y - 10, y - 0.6, { bev: 0.8 }) // under what comes out of it
}
/** one leaf: its hinge at 0, from there inward to -z. In front the tube is always open, and dark */
export function leaf(g, wide, ink) {
  hue(g, ink.leaf).prism(rect(-LONG / 2 + 1, LONG / 2 - 1.4, -wide + 0.3, -0.4), -1.6, 1.4, { bev: 0.6 }); hue(g, ink.ring).prism(rect(-LONG / 2 + 7, LONG / 2 - 16, -wide + 2.6, -3), 1.2, 2.6, { bev: 0.5 })
}
export const shapes = (at, ink) => ({ leaf0: bake((g) => leaf(g, at.wide, ink), 8, 1), leaf1: bake((g) => leaf(g, at.wide, ink), 8, 1) })
/** where a leaf's hinge is, s: its side; how far it folds out; and where a torpedo of this length lies in it, k: 0 under the floor, 1 ready, its nose out */
export const hinge = ({ x, y, wide }, s) => [x - LONG / 2, y + DEEP - 0.4, s * wide], FOLDS = 2.9
export const lies = ({ x, y }, long, k) => [x + 9 - long / 2 - 12 * (1 - k), y + 5.4 - 15 * (1 - k)]
