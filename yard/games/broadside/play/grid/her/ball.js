// ball.js: the Wrecking Ball at her bow. An iron mass as large as a small ship, held in the mouth there by a short chain. When she swings she lets it out: it flies on straight ahead to the end of the chain, and drags far behind the swing.
// Then it comes round by itself, faster than she did, out to three spaces past her bow, goes a little too far, and is drawn in again while everything else goes on. The refitted one has a second at her stern. (The order of 2026-12-24.)
// The turn waits for it only while it still has somebody to hit.
import * as T from 'three'
import { boatOf, body, links } from '../pieces/hulls.js'
import { INK } from '../pieces/palette.js'
import { sound } from '../pieces/sound.js'
import { clamp, lerp, smooth } from './look.js'
import { calm } from './weight.js'

const NAME = 'wreckingBall', K = 1.85, LINK = 13, LINKS = 34, HALF = Math.PI / 2
/** its seconds from the beginning of the swing: it is let out, and from COMES on it comes round for ROUND; HOLD more, and it is drawn in for IN */
const COMES = 1.95, ROUND = 0.95, HOLD = 0.2, IN = 1.5
/** so much of the quarter it has made by then, dragging; how fast it still is when it is round, in quarters a second; how far out it comes, in spaces from her middle, while it drags and as it comes round */
const DRAGS = 0.36, FAST = 0.8, SLACK = 5.6, FAR = 5.75, CELL = 50
const box = new T.Object3D(), ink = new T.Color(), quick = (q) => 1 - (1 - clamp(q)) ** 2

/** What hangs in her mouth, as see(state) says it of a bay. Whether that is a ball: then no torpedo is drawn there. quiet: it is at rest, at once */
export function hung(p, q, quiet) {
  const is = q?.holds === 'ball' ? q.id : null; if (quiet && p.ball) p.ball.t0 = null
  if (is && p.ball?.id !== is) { drop(p); const two = /2$/.test(is), it = boatOf(NAME, p.side), g = new T.Group(), mass = (two ? [1, -1] : [1]).map(() => { const m = body(NAME, it, true); m.scale.setScalar(K); g.add(m); return m }), chain = links(LINKS * mass.length); g.add(chain); p.add(g); p.ball = { id: is, g, mass, chain, t0: null, came: quiet ? -9 : null } }
  else if (!is) drop(p)
  return !!is
}
function drop(p) { p.ball?.g.removeFromParent(); p.ball = null }

/** She begins to swing, by so much. follows: nothing happens between this and its coming round, so it does not wait to be called */
export function starts(p, by, follows, clock) { const b = p?.ball; if (!b || calm) return; Object.assign(b, { t0: clock, by, a0: p.at0.turn, tB: follows ? clock + COMES : null, u0: null }); sound('thrown', p, 0.3) }
/** It comes round now. */
export function comes(p, clock) { const b = p?.ball; if (b && b.t0 !== null && b.tB === null) b.tB = clock }

/** how much of the quarter it has made t seconds after she began, while it drags: slower and slower to come, and never still */
const drags = (t) => { const q = clamp((t - 0.5) / (COMES - 0.5 + 0.35)); return DRAGS * q * q * (1.3 - 0.3 * q) + 0.05 * (1 - Math.exp(-Math.max(0, t - COMES - 0.35))) }
const speed = (t) => (drags(t + 0.01) - drags(t - 0.01)) / 0.02
/** where it is: { u: of the quarter, r: spaces from her middle, or null where it hangs at rest, tight: how straight its chain is } */
function at(b, clock) {
  const t = clock - b.t0, c = b.tB === null ? -1 : clock - b.tB, out = smooth(0.15, 1.3, t); if (c < 0) return { u: drags(t), r: lerp(3.7, SLACK, out), tight: smooth(0.7, 1.6, t) * 0.7 }
  const u0 = drags(b.tB - b.t0), v0 = speed(b.tB - b.t0); if (c < ROUND) { const q = c / ROUND, a = q * q * q, s = q * q, u = (2 * a - 3 * s + 1) * u0 + (a - 2 * s + q) * v0 * ROUND + (3 * s - 2 * a) + (a - s) * FAST * ROUND; return { u, r: lerp(SLACK, FAR, quick(q * 1.6)), tight: 0.7 + 0.3 * quick(q * 3) } }
  const d = c - ROUND, back = smooth(HOLD, HOLD + IN, d); return { u: 1 + FAST / 4.4 * Math.exp(-2.4 * d) * Math.sin(4.4 * d), r: lerp(FAR, 3.7, back), tight: 1 - 0.5 * smooth(0, 0.5, d), back: d > HOLD + IN }
}
/** In how many seconds it meets whoever lies at [x, z], and where from: seen from her middle, by the angle it has to come and by how far out. Whom it has passed already it meets at once. */
export function meets(p, [x, z], clock) {
  const b = p?.ball; if (!b || b.t0 === null || b.tB === null) return { in: 0.1, from: [p.at0.x, p.at0.z] }
  const dx = x - p.at0.x, dz = z - p.at0.z, d = Math.hypot(dx, dz) || 1, u0 = Math.max(0.04, Math.min(...b.mass.map((_, i) => { let a = Math.sign(b.by) * (Math.atan2(dz, dx) - b.a0 - i * Math.PI); while (a < -0.6) a += 2 * Math.PI; while (a > 2 * Math.PI - 0.6) a -= 2 * Math.PI; return a })) / HALF - 24 / d / HALF)
  let t = clock; const end = b.tB + ROUND; const there = (p) => p.u >= u0 && p.r >= Math.min(SLACK, d / CELL - 0.6); while (t < end && !there(at(b, t))) t += 0.02
  const a = Math.atan2(dz, dx), s = Math.sign(b.by); return { in: t - clock, from: [x + Math.sin(a) * s * 60, z - Math.cos(a) * s * 60] }
}

/** One picture of it. mouth: { x, y } of her tube; stern: the same behind her */
export function frame(p, clock) {
  const b = p.ball; if (!b) return; b.g.visible = p.hull.visible; b.came ??= clock
  const { x: front, y } = p.tube, turn = -p.rotation.y, per = p.square / p.u, now = b.t0 === null ? null : at(b, clock); if (now?.back) b.t0 = null
  let n = 0; b.mass.forEach((m, i) => {
    const way = i ? -1 : 1, from = [way * (front - 26), 0], rest = [way * (front - (i ? 0 : 2)), y + 7], put = clamp((clock - b.came) / 0.5); let x = rest[0], z = 0, tight = 0.15
    if (now && b.t0 !== null) { const u = now.u * Math.sign(b.by) * HALF + b.a0 - turn, r = now.r * per, k = smooth(3.7, 4.1, now.r); x = lerp(rest[0], way * r * Math.cos(u), k); z = lerp(0, way * r * Math.sin(u), k); tight = now.tight }
    x -= way * 40 * (1 - quick(put)); m.position.set(x, rest[1] - 16 * (1 - quick(put)), z); const dx = x - from[0], dz = z - from[1], d = Math.hypot(dx, dz), a = Math.atan2(dz, dx); m.rotation.set(0, -a, 0)
    // the chain: from the drum in her mouth to the eye of the ball, bent the way it is dragged and straight when it pulls
    const long = Math.max(0, d - 17), count = Math.min(LINKS, Math.max(2, Math.round(long / LINK))), bend = (1 - tight) * Math.min(26, long * 0.3) * (now ? -Math.sign(b.by) * way : 0), c = Math.cos(a), s = Math.sin(a)
    for (let j = 0; j < count; j++) { const q = (j + 0.5) / count, o = bend * 4 * q * (1 - q), flat = j % 2; box.position.set(from[0] + c * long * q - s * o, y + 7 + (flat ? 0 : 0.6), s * long * q + c * o); box.rotation.set(0, -a - Math.atan2(bend * 4 * (1 - 2 * q), long || 1), 0); box.scale.set(LINK * 1.12, flat ? 2.4 : 5.4, flat ? 7.4 : 2.8); box.updateMatrix(); b.chain.setMatrixAt(n, box.matrix); b.chain.setColorAt(n++, ink.set(flat ? INK.hersToo : INK.hers)) }
  }); b.chain.count = n; b.chain.instanceMatrix.needsUpdate = true; if (b.chain.instanceColor) b.chain.instanceColor.needsUpdate = true
}
