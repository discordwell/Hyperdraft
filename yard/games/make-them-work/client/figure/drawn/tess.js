// Tess: she drives the night bus. What she does by herself, and what she does beside him in a fight.
import { SITS, POSES, env, stand } from './pose.js'; import { add, sub, mul, norm, apply, mix, smooth, clamp, hash } from './math.js'; import { slab } from './things.js'
const bv = (B, x, y, z) => apply(B.base, [x, y, z]), part = (f, n, m, o) => f.r.addPart(n, { mat: f.mat(m), group: n, line: 0.3, ...o })
// her hands live in the pockets of her jacket
const pockets = (c, w = 1, who = [0, 1]) => { for (const i of who) { const s = i ? 1 : -1; c.arm[i] = { w, at: (B, N) => ({ p: add(B.at(1).o, bv(B, s * (N.hipsW + 1.4), -1, 4.4)), d: norm(bv(B, -s * 0.5, -0.8, 0.35)), n: norm(bv(B, -s, 0, -0.4)), pole: bv(B, s, 0, -0.8), curl: 60, thumb: 0.1 }) } } }
export const TESS = {
  shrug: { says: 'shrugs: one shoulder, hands in her pockets', T: 1.8, run(c, t, T) { const w = env(t, T, 0.22, 0.4); pockets(c); c.sh[0].up += 4.2 * w; c.headRoll += 10 * w; c.face.brow += 1.2 * w; c.face.lid -= 0.3 * w; c.face.mouth = w > 0.4 ? { l: -0.5, r: 0.7 } : {} } },
  horn: { says: "leans on the horn, from the bus's open door", T: 3.2, run(c, t, T) { // the other side forgets what it was about to do
    const on = t > 0.55 && t < 2.5, k = on ? Math.floor(t * 12) % 2 : 0; c.yaw -= 8; c.headYaw += on ? 26 : 8; c.bend += on ? 4 : 0; c.dip = 9 + k * 0.5; c.foot[0].lift = c.foot[1].lift = 9
    c.arm[1] = { w: 1, at: (B) => ({ p: add(B.sh[1], bv(B, 7, on ? -12 : -6, 15)), d: norm(bv(B, 0.1, on ? -0.5 : 0.1, 1)), n: [0, -1, 0], pole: bv(B, 0.8, -0.5, -0.5), curl: 10 }) }
    c.arm[0] = { w: 1, at: (B, N) => ({ p: add(B.at(2).o, bv(B, -(N.hipsW + 2.6), 0, 1)), d: norm(bv(B, 0.5, -0.5, 0.5)), n: bv(B, 1, 0, 0), pole: bv(B, -1, 0, -0.3), curl: 70 }) }
    c.face.mouth = on ? { open: 2.6 + k, teeth: true, w: 0.95 } : { r: 0.8, l: 0.4 }; c.face.browA = on ? 2 : 0; c.face.lid += on ? -0.2 : 0
    c.hold = (f, N, B) => { const o = [B.pelvis.o[0], k * 0.6, B.pelvis.o[2]], q = (x, y, z) => add(o, [x, y, z]), X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], b = (n, m, x, y, z, w, h, d, l) => slab(f, part(f, n, m, { noShadow: true, tones: [-0.4, 0.8, 2], ...l }), q(x, y, z), X, Y, Z, w, h, d)
      b('bus back', 'busIn', 4, 62, -22, 62, 108, 3, { tones: [-9, 9, 10] }); b('bus left', 'busSide', -39, 60, -9, 24, 116, 26); b('bus right', 'busSide', 42, 60, -13, 18, 116, 18); b('bus top', 'busSide', 0, 121, -7, 102, 8, 30); b('stripe l', 'busStripe', -39, 41, 4.4, 24, 5, 1, { noLine: true }); b('stripe r', 'busStripe', 42, 41, -3.6, 18, 5, 1, { noLine: true })
      b('pane', 'busGlass', -39, 84, 4.4, 17, 38, 1); b('step', 'steelSeat', 2, 4.2, -4, 60, 8, 30); b('door edge', 'steelSeat', -25.4, 60, 3, 2.4, 108, 3)
      const w = add(B.arm[1].wrist, bv(B, 1, on ? -4 : -9, 6)), n = norm([-0.5, 0.75, 0.4]), u = norm([0.8, 0.55, 0]), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; f.tube(part(f, 'wheel', 'dark', { thick: 1.5 }), Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [add(w, add(mul(u, Math.cos(a) * 9), mul(v, Math.sin(a) * 9))), 1] }), n, { cols: 6, start: false, end: false }); f.tube(part(f, 'horn', 'busSeat'), [[add(w, mul(n, -0.4)), 3], [add(w, mul(n, 1.2)), 2.6]], [0, 0, 1], { cols: 10 }); f.tube(part(f, 'column', 'dark', { thick: 1.4 }), [[w, 1.1], [q(34, 22, -14), 1.3]], [0, 0, 1], { cols: 6 }) } } },
  flop: { says: 'lands on a seat, dead tired', T: 5, run(c, t, T) { const f = clamp(t / 0.55), w = smooth(f) , hit = t > 0.5 && t < 0.72 ? 1 : 0, gone = smooth((t - 0.8) / 0.8); rests(c, w, gone, hit, t) } },
  sleep: { says: 'asleep on the seat', T: Infinity, run(c, t) { rests(c, 1, 1, 0, t) } },
}
function rests(c, w, gone, hit, t) {
  SITS(c, w); c.chair = 'bus'; c.hipZ += 6 * w; c.bend -= 13 * w; c.dip -= hit * 2; c.headPitch += -6 * w - 16 * gone + (hit ? 10 : 0); c.headRoll += 13 * gone; c.neckF -= 6 * gone; c.breath = Math.sin(t * 1.9) > 0 ? 1 : 0; c.headYaw += 10 * gone
  for (const i of [0, 1]) { const s = i ? 1 : -1; c.foot[i].z += (i ? 24 : 19) * w; c.foot[i].x += s * 3.5 * w; c.foot[i].pitch -= 34 * w; c.foot[i].lift += 1.6 * w; c.foot[i].yaw += s * 12 * w; c.sh[i].up -= 2 * gone; c.arm[i] = { w, at: (B) => ({ p: add(B.sh[i], bv(B, s * 9, -24, 4)), d: norm(bv(B, s * 0.1, -1, 0.3)), n: bv(B, -s, 0, 0), pole: bv(B, s, 0, -1), curl: 24 }) } }
  c.face.lid = gone > 0.3 ? -1 : 0.6; c.face.mouth = gone > 0.6 ? { open: 0.9, w: 0.6 } : { open: 1, w: 0.7 }; c.face.brow += 0.4
}
// standing beside him, she has her own way of doing nothing
const DOES = ['fold', 'yawn', 'neck', 'look', 'tap', 'about', 'knuckles', 'fold'], STRETCH = 8.2
export function tessIdle(c, t, seed = 0) { stand(c, t + 7, 0.55, seed + 0.8); pockets(c); const n = Math.floor(t / STRETCH), p = POSES[DOES[Math.floor(hash(n, 41 + seed) * DOES.length)]], at = t - n * STRETCH - 1.4; if (at > 0 && at < p.T) { const was = [...c.arm]; p.run(c, at, p.T); for (const i of [0, 1]) if (c.arm[i] !== was[i]) { const w = c.arm[i].w, a = c.arm[i].at, b = was[i].at; c.arm[i] = { w: 1, at: (B, N, f) => { const x = a(B, N, f), y = b(B, N, f), m = (p, q) => p.map((v, k) => v + (q[k] - v) * w); return { ...y, ...(w > 0.5 ? x : {}), p: m(y.p, x.p), d: norm(m(norm(y.d), norm(x.d))), n: norm(m(norm(y.n), norm(x.n))), pole: norm(m(norm(y.pole), norm(x.pole))), curl: mix(y.curl, x.curl ?? 30, w) } } } } } }
