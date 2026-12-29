// Channels of one moment, and what fills them: standing, walking, and the poses by name.
import { add, mul, mix, norm, clamp, smooth, apply, sub } from './math.js'
export const blank = () => ({
  x: 0, yaw: 0, dip: 0, hipX: 0, hipZ: 0, hipYaw: 0, hipRoll: 0, pel: 0, bend: 0, side: 0, twist: 0, breath: 0, neckF: 0, headYaw: 0, headPitch: 0, headRoll: 0, sway: [0, 0, 0],
  sh: [{ up: 0, fwd: 0, out: 0, swing: 0 }, { up: 0, fwd: 0, out: 0, swing: 0 }], arm: [null, null], foot: [{ x: 0, z: 0, lift: 0, yaw: 0, pitch: 0 }, { x: 0, z: 0, lift: 0, yaw: 0, pitch: 0 }],
  face: { lid: 1, wink: 0, gx: 0, gy: 0, fury: 0, laugh: 0, brow: 0, browL: 0, browR: 0, browA: 0, mouth: {} }, coin: null, lie: 0, seat: 0, hold: null, chair: null,
})
// in over a, hold, out over b
export const env = (t, T, a = 0.35, b = 0.4) => smooth(t / a) * smooth((T - t) / b)
const osc = (t, hz) => Math.sin(t * hz * 2 * Math.PI)
const sq = (t, hz) => (osc(t, hz) >= 0 ? 1 : -1)
// a direction in the chest's own frame
const dir = (B, x, y, z) => apply(B.chest.m, [x, y, z])
// a hand whose palm lies at a place: the wrist is a little behind it
const palm = (N, p, d, back = 3.6) => sub(p, mul(norm(d), back * N.handS))
const hand = (c, i, w, at) => { c.arm[i] = { w, at } }

export const POSES = {
  // ---- the old ones
  belly: { kind: 'loser', say: 'scratches his belly', T: 3.4, run(c, t, T) {
    const w = env(t, T, 0.45, 0.45), s = w > 0.95 ? sq(t, 3) * 1.1 : 0
    hand(c, 0, w, (B, N) => { const d = dir(B, 0.95, -0.25 + s * 0.1, 0.1); return { p: palm(N, B.surface(N.bellyH + s, 8, 1.6), d), d, n: dir(B, 0, 0, -1), pole: dir(B, -1, -0.5, -0.2), curl: 42, thumb: 0.9 } })
    c.headPitch += 10 * w; c.face.lid -= 0.2 * w; c.face.mouth = w > 0.6 ? { l: -0.5, r: 0.5, w: 0.9 } : {}; c.bend += 3 * w; c.headRoll -= 4 * w } },
  sniff: { kind: 'loser', say: 'sniffs his sleeve', T: 3.6, run(c, t, T) {
    const w = env(t, T, 0.5, 0.45), s = t > 0.7 && t < 1.9 ? Math.max(0, osc(t, 2)) : 0, after = t > 2.0 && t < 3.3
    hand(c, 0, w, (B, N) => { const m = B.head.at([0.5, 4.6, 9.6]), d = apply(B.head.m, [1, 0.25, 0.1]); return { p: add(m, apply(B.head.m, [4.4, -0.4, 0.4])), d, n: apply(B.head.m, [0, 0, -1]), pole: dir(B, -0.7, -1, 0.5), curl: 60 } })
    c.headPitch += (8 - s * 4 - (after ? 10 : 0)) * w; c.headYaw += (after ? 12 : -8) * w; c.face.lid -= (after ? 0.35 : 0.45) * w; c.face.brow += after ? -0.4 : 0.6 * w; c.face.browA += after ? 1.2 : 0
    c.sh[0].up += 1 * w; if (after) c.face.mouth = { l: -1.2, r: -1.2, arch: 0 } } },
  hitch: { kind: 'loser', say: 'hitches up his pants', T: 2.8, run(c, t, T) {
    const w = env(t, T, 0.4, 0.4), pull = t > 0.8 && t < 1.9 ? Math.abs(osc(t - 0.8, 0.9)) : 0
    for (const i of [0, 1]) { const s = i ? 1 : -1; hand(c, i, w, (B, N) => { const d = dir(B, -s * 0.25, -1, 0.35); return { p: palm(N, B.surface(-2.5 + pull * 3, s * 52, 1.8), d, 2.4), d, n: dir(B, -s * 0.7, 0, -0.7), pole: dir(B, s, 0, -0.9), curl: 85, thumb: 0.1 } }); c.sh[i].up += (0.6 + pull * 1.6) * w }
    c.dip -= 0; c.hipX += sq(t, 1.8) * (pull > 0.2 ? 1 : 0); c.headPitch += 12 * w; c.bend += (5 - pull * 5) * w; c.face.lid -= 0.2 * w } },
  phone: { kind: 'loser', say: 'stares at a phone', T: 6.5, run(c, t, T) {
    const w = env(t, T, 0.6, 0.5), tap = w > 0.9 && osc(t, 1.7) > 0.75
    hand(c, 0, w, (B, N) => { const d = dir(B, 0.3, 0.8, 0.45); return { p: add(B.surface(N.waistH + 3, 22, 7.5), [0, 0, 0]), d, n: dir(B, -0.35, 0.45, -0.8), pole: dir(B, -0.6, -1, -0.3), curl: 26, thumb: tap ? 0 : 0.8, prop: 'phone', propFrom: 0.3 } })
    c.headPitch += 18 * w; c.neckF += 8 * w; c.bend += 5 * w; c.headYaw -= 6 * w; c.face.lid -= 0.12 * w; c.face.gx += 0; if (t > 3 && t < 4.2) { c.face.brow += 0.8; c.face.mouth = { l: 0.6, r: -0.2 } } } },
  yawn: { kind: 'loser', say: 'yawns', T: 3.6, run(c, t, T) {
    const o = env(t - 0.3, 2.5, 0.7, 0.6), w = env(t, T, 0.7, 0.6)
    c.headPitch -= 16 * o; c.face.lid -= 1.1 * smooth(o * 1.6); c.face.brow += 1.3 * o; c.face.browA -= 1 * o
    if (o > 0.25) c.face.mouth = { open: 1 + 3 * o, w: 0.75, teeth: o > 0.7 }
    c.sh[0].up += 1.5 * o; c.sh[1].up += 1.5 * o; c.bend -= 6 * o
    hand(c, 1, w * smooth((t - 0.5) / 0.4), (B, N) => { const d = apply(B.head.m, [-0.6, 0.75, 0.1]); return { p: B.head.at([5.6, -2.4, 9.0]), d, n: apply(B.head.m, [0, 0, -1]), pole: dir(B, 1, -0.8, 0.2), curl: 25 } }) } },
  slump: { kind: 'loser', say: 'slouches lower', T: 4.6, run(c, t, T) {
    const w = env(t, T, 1.0, 0.7); c.bend += 15 * w; c.neckF += 10 * w; c.headPitch += 8 * w; c.dip -= 1.2 * w; c.hipZ += 1.5 * w; c.face.lid -= 0.3 * w; c.face.mouth = w > 0.5 ? { l: -0.8, r: -0.8 } : {}
    for (const i of [0, 1]) { c.sh[i].up -= 1.4 * w; c.sh[i].fwd += 1.2 * w; c.sh[i].swing += 0.1 * w } } },
  sigh: { kind: 'loser', say: 'a small sigh', T: 2.8, run(c, t, T) {
    const a = env(t, 1.2, 0.8, 0.3), b = env(t - 1.0, 1.7, 0.3, 0.7)
    for (const i of [0, 1]) c.sh[i].up += 2 * a - 1.2 * b
    c.bend += -4 * a + 7 * b; c.headPitch += -5 * a + 9 * b; c.face.brow += 0.8 * a; c.face.browA -= 0.9 * b; c.face.lid -= 0.35 * b; if (b > 0.2) c.face.mouth = { open: 1, w: 0.45 } } },
  nose: { kind: 'loser', say: 'wipes his nose', T: 2.4, run(c, t, T) {
    const w = env(t, T, 0.35, 0.4), k = clamp((t - 0.5) / 0.9), across = mix(-2, 5, smooth(k))
    hand(c, 0, w, (B, N) => { const d = apply(B.head.m, [0.9, 0.5, 0]); return { p: B.head.at([across + 1.5, 4.8, 9.2]), d, n: apply(B.head.m, [0, -0.6, 0.8]), pole: dir(B, -0.9, -0.6, 0.3), curl: 95 } })
    c.headPitch += (-3 + k * 3) * w; c.headYaw += (k * 10 - 5) * w; c.face.lid -= 0.6 * w; c.face.browA += 0.6 * w; c.sh[0].up += 1 * w } },
  neck: { kind: 'loser', say: 'scratches the back of his neck', T: 3.2, run(c, t, T) {
    const w = env(t, T, 0.5, 0.45), s = w > 0.95 ? sq(t, 3) * 0.7 : 0
    hand(c, 0, w, (B, N) => { const d = apply(B.head.m, [0.45, 0.55, -0.9]); return { p: B.head.at([-8.2, 1.2 + s, -1.6]), d, n: apply(B.head.m, [0.9, 0, 0.2]), pole: dir(B, -1, 0.25, 0.5), curl: 40 } })
    c.headPitch += 7 * w; c.headRoll += 8 * w; c.face.gx += w > 0.5 ? 1 : 0; c.face.brow += 0.7 * w; c.face.browA -= 0.7 * w; c.face.mouth = w > 0.6 ? { l: 0.7, r: -0.3 } : {}; c.sh[0].up += 1.5 * w } },
  // ---- the new ones
  leanBack: { kind: 'cool', say: 'leans back', T: 4.6, run(c, t, T) {
    const w = env(t, T, 0.6, 0.6); c.bend -= 10 * w; c.pel += -4 * w; c.hipZ += 2.4 * w; c.headPitch -= 2 * w; c.neckF += 6 * w; c.face.lid -= 0.14 * w; c.face.mouth = w > 0.5 ? { r: 0.8 } : {}; c.hipX -= 1.6 * w; c.hipRoll += 3 * w
    for (const i of [0, 1]) { const s = i ? 1 : -1; hand(c, i, w, (B, N) => { const d = dir(B, -s * 0.35, -0.9, 0.3); return { p: palm(N, add(B.at(0).o, dir(B, s * (N.hipsW + 1.2), -1, 4)), d, 2.6), d, n: dir(B, -s * 0.7, 0, -0.5), pole: dir(B, s, 0, -0.8), curl: 75, thumb: 0.1 } }) } } },
  fold: { kind: 'cool', say: 'folds his arms', T: 5.4, run(c, t, T) {
    const w = env(t, T, 0.55, 0.5)
    hand(c, 1, w, (B, N) => { const d = dir(B, -0.96, 0.12, 0.1); return { p: palm(N, B.surface(N.chestH - 1.2, -38, 1.5), d, 3.0), d, n: dir(B, 0.2, 0, -1), pole: dir(B, 0.8, -1, 0.5), curl: 40 } })
    hand(c, 0, smooth((w - 0.1) / 0.9), (B, N) => { const d = dir(B, 0.95, 0.3, -0.12); return { p: palm(N, B.surface(N.chestH + 0.4, 40, 3.2), d, 3.4), d, n: dir(B, -0.2, 0, -1), pole: dir(B, -0.8, -1, 0.5), curl: 30 } })
    c.bend -= 4 * w; c.headPitch -= 3 * w; c.hipX += 1.4 * w; c.hipRoll -= 3 * w; c.face.lid -= 0.1 * w; c.face.browA += 0.4 * w } },
  knuckles: { kind: 'cool', say: 'cracks his knuckles', T: 3.4, run(c, t, T) {
    const w = env(t, T, 0.5, 0.45), k = (t > 1.0 && t < 1.25) || (t > 1.8 && t < 2.05) ? 1 : 0
    hand(c, 0, w, (B, N) => ({ p: add(B.surface(N.chestH - 3.5, -10, 6.5), dir(B, -2.2 + k * 0.8, 0, 0)), d: dir(B, 0.9, 0.3, 0.35), n: dir(B, 0.2, -0.3, -1), pole: dir(B, -1, -0.5, -0.1), curl: 105 }))
    hand(c, 1, w, (B, N) => ({ p: add(B.surface(N.chestH - 3.5, 10, 6.5), dir(B, 3.2 - k * 0.8, -0.6, 0.6)), d: dir(B, -0.9, 0.45, 0.25), n: dir(B, -0.5, 0, -0.8), pole: dir(B, 1, -0.5, -0.1), curl: 60 }))
    c.headRoll += (t > 1.5 ? -10 : 8) * w; c.headPitch += 3 * w; c.face.lid -= 0.15 * w; c.face.mouth = { r: 0.9 }; for (const i of [0, 1]) c.sh[i].up += k * 1.2; c.face.browA += 0.5 * w } },
  shoulder: { kind: 'cool', say: 'looks over his shoulder', T: 3.4, run(c, t, T) {
    const w = env(t, T, 0.45, 0.5); c.headYaw -= 95 * w; c.twist -= 24 * w; c.headPitch -= 1 * w; c.face.lid -= 0.12 * w; c.face.gx -= w > 0.5 ? 1 : 0; c.face.browA += 0.4 * w } },
  collar: { kind: 'cool', say: 'straightens his collar', T: 3.0, run(c, t, T) {
    const w = env(t, T, 0.5, 0.45), k = (t > 0.9 && t < 1.2) || (t > 1.5 && t < 1.8) ? 1 : 0
    for (const i of [0, 1]) { const s = i ? 1 : -1; hand(c, i, w, (B, N) => { const d = dir(B, -s * 0.45, 0.9, -0.1); return { p: palm(N, B.surface(N.shoulderH - 2.5 - k * 1.4, s * 26, 1.6), d, 3.4), d, n: dir(B, -s * 0.5, 0, -0.8), pole: dir(B, s, -0.7, 0.1), curl: 85, thumb: 0.1 } }) }
    c.headPitch -= 7 * w; c.headRoll += k * 4; c.face.lid -= 0.2 * w; c.bend -= 3 * w } },
  nod: { kind: 'cool', say: 'a slow nod', T: 2.6, run(c, t, T) {
    const k = env(t - 0.3, 1.5, 0.6, 0.7); c.headPitch += 13 * k; c.face.lid -= 0.18 * env(t, T); c.face.browA += 0.4; c.face.mouth = { r: 0.8, l: 0.2 } } },
  coin: { kind: 'cool', say: 'flips a coin', T: 3.6, run(c, t, T) {
    const w = env(t, T, 0.5, 0.45), up = clamp((t - 1.0) / 1.1), fly = t > 1.0 && t < 2.1, y = fly ? 4 * up * (1 - up) : 0
    hand(c, 0, w, (B, N) => ({ p: add(B.surface(N.waistH + 2, -14, 6.8), [0, fly ? 0 : t > 2.1 && t < 2.3 ? -1.2 : t > 0.85 && t <= 1 ? -1 : 0, 0]), d: dir(B, 0.35, 0.25, 0.9), n: dir(B, 0.2, 1, 0), pole: dir(B, -0.6, -1, -0.4), curl: t > 2.1 ? 95 : 65, thumb: fly && t < 1.3 ? 1 : 0.2 }))
    c.coin = w > 0.8 && t < 2.25 ? { y: y * 27, spin: fly ? Math.floor(t * 12) % 4 : 0 } : null
    c.headPitch += (6 - 16 * y) * w; c.headYaw -= 8 * w; c.face.mouth = t > 2.1 ? { r: 1, l: 0.3 } : {}; c.face.lid -= 0.05 } },
  look: { kind: 'cool', say: 'stands still and looks at you', T: 4.4, run(c, t, T) {
    const w = env(t, T, 0.5, 0.6); c.headYaw -= 26 * w; c.headPitch += 3 * w; c.face.lid -= 0.08 * w; c.face.browA += 0.5 * w; c.face.mouth = t > 1.8 && t < 3.8 ? { r: 0.9 } : {} } },
  // ---- those of any day
  about: { kind: 'plain', say: 'looks about', T: 4.0, run(c, t, T) {
    const a = env(t, 1.9, 0.4, 0.4), b = env(t - 1.9, 2.0, 0.45, 0.4); c.headYaw += -48 * a + 30 * b; c.twist += -8 * a + 5 * b; c.face.gx += a > 0.5 ? -1 : b > 0.5 ? 1 : 0; c.headPitch -= 3 * b } },
  up: { kind: 'plain', say: 'looks up at the houses', T: 3.4, run(c, t, T) { const w = env(t, T, 0.5, 0.5); c.headPitch -= 18 * w; c.headYaw += 14 * w; c.face.brow += 0.6 * w; c.bend -= 3 * w } },
  tap: { kind: 'plain', say: 'taps his foot', T: 3.2, run(c, t, T) { const w = env(t, T, 0.3, 0.3); c.hipX -= 1.6 * w; c.foot[1].pitch -= w * (osc(t, 1.6) > 0 ? 14 : 0); c.headYaw += 8 * w } },
  gape: { kind: 'end', say: 'sees who he became', T: 5.0, run(c, t, T) { const w = env(t, T, 0.5, 0.6); c.headYaw += 34 * w; c.headPitch -= 11 * w; c.face.brow += 1.2 * w; c.face.lid += 0.35 * w; c.bend -= 5 * w; if (t > 0.7 && t < 4) c.face.mouth = { open: 1, w: 0.6 } } },
  wrist: { kind: 'plain', say: 'rubs his hands', T: 3.0, run(c, t, T) {
    const w = env(t, T, 0.45, 0.45), s = w > 0.9 ? osc(t, 2) * 1.2 : 0
    hand(c, 0, w, (B, N) => ({ p: add(B.surface(N.waistH + 3, -14, 5.5), dir(B, -1.6 + s * 0.4, s * 0.5, 0)), d: dir(B, 0.85, 0.35, 0.3), n: dir(B, 0.3, 0, -1), pole: dir(B, -1, -0.7, -0.3), curl: 30 }))
    hand(c, 1, w, (B, N) => ({ p: add(B.surface(N.waistH + 3, 14, 5.5), dir(B, 2.4 + s * 0.4, -s * 0.5, 0.9)), d: dir(B, -0.85, 0.35, 0.3), n: dir(B, -0.3, 0, -1), pole: dir(B, 1, -0.7, -0.3), curl: 35 }))
    c.headPitch += 5 * w } },
}
// ---- the fight. d is how far he has come, 0 to 1: the same act early and late. They are told to, never drawn by lot.
const early = (d) => 1 - smooth(clamp((d - 0.25) / 0.4))
// down on a chair; the chair comes with it
export const SITS = (c, w) => { c.seat = w; c.hipZ -= 5 * w; c.chair = w > 0.05; c.noSign = true }
export const ACTS = {
  shrug: { say: 'shrugs', T: 1.9, run(c, t, T, d) { // "I don't know" at first, "so what" at the end
    const e = early(d), w = env(t, T, 0.28, 0.45)
    for (const i of [0, 1]) { c.sh[i].up += w * mix(2.8, 3.6, e); c.sh[i].fwd += w * 0.8 * e }
    if (e > 0.5) for (const i of [0, 1]) { const s = i ? 1 : -1; hand(c, i, w, (B, N) => ({ p: add(B.surface(N.waistH + 4, s * 62, 5.5), dir(B, s * 4, 2, 2)), d: dir(B, s * 0.85, 0.35, 0.5), n: dir(B, 0, 1, 0.15), pole: dir(B, s * 0.4, -1, -0.5), curl: 8, thumb: 1 })) }
    else hand(c, 0, w, (B, N) => ({ p: add(B.sh[0], dir(B, -12, -13, 8)), d: dir(B, -0.9, 0.35, 0.35), n: dir(B, 0.2, 1, 0.1), pole: dir(B, -0.2, -1, -0.5), curl: 10, thumb: 1 }))
    c.headRoll += w * mix(-9, 13, e); c.face.brow += w * mix(0.5, 1.6, e); c.face.browA -= w * 1.4 * e; c.face.lid -= w * mix(0.35, 0, e); c.face.mouth = w > 0.4 ? (e > 0.5 ? { l: -1, r: -1, w: 0.9 } : { l: -0.4, r: -0.5 }) : {}; c.headPitch -= w * mix(4, 0, e); c.bend += w * 3 * e } },
  offer: { say: 'holds out a hand, palm up', T: 3, run(c, t, T, d) { // early he asks, late he invites; the hand without the sign
    const e = early(d), w = env(t, T, 0.4, 0.5), i = c.noSign ? 1 : 0, beat = Math.sin((t - 0.6) * 5) * (t > 0.6 && t < 1.8 ? 1 : 0)
    if (i) hand(c, 1, w, (B, N) => ({ p: add(B.sh[1], dir(B, mix(13, 7, e), mix(-3, -11, e) + beat * 0.8, mix(11, 9, e))), d: dir(B, 0.75, mix(0.5, 0.1, e), 0.5), n: dir(B, -0.3, 1, 0.25), pole: dir(B, 0.3, -1, -0.4), curl: mix(8, 24, e), thumb: 1 }))
    else { c.yaw += 34 * w; hand(c, 0, w, (B, N) => ({ p: add(B.sh[0], apply(B.base, [3, mix(-6, -12, e) + beat * 0.8, mix(20, 14, e)])), d: apply(B.base, [0.15, mix(0.4, 0.1, e), 1]), n: apply(B.base, [0.1, 1, -0.2]), pole: dir(B, -0.4, -1, -0.5), curl: mix(8, 24, e), thumb: 1 })) }
    c.headYaw += i ? 10 * w : -16 * w; c.headPitch += w * mix(-3, 3, e); c.face.brow += w * mix(0.3, 1.2, e); c.face.browA -= w * e; c.bend += w * mix(-1, 3, e); c.face.mouth = t > 0.5 && t < 1.9 && Math.sin(t * 13) > 0 ? { open: 0.8 } : w > 0.5 ? { l: mix(0.5, 0.1, e), r: mix(0.7, 0.1, e) } : {} } },
  give: { say: 'hands over a pile of work', T: 2.8, run(c, t, T, d) {
    const e = early(d), w = env(t, T, 0.45, 0.5), out = smooth((t - 0.55) / 0.5) * smooth((T - t) / 0.45), gone = t > 1.9, bow = Math.max(0, Math.sin((t - 0.9) * 7)) * (t > 0.9 && t < 1.9 ? 1 : 0)
    c.yaw += 34 * w
    if (e > 0.5) { // both hands, bent, sorry
      for (const i of [0, 1]) { const s = i ? 1 : -1; hand(c, i, w, (B, N) => ({ p: add(B.surface(N.waistH + 3, 0, 4 + out * 8), apply(B.base, [s * 5.2, 0, 0])), d: apply(B.base, [-s * 0.2, 0.05, 1]), n: [0, 1, 0], pole: dir(B, s * 0.8, -1, -0.4), curl: 12, thumb: 0.8 })) }
      if (w > 0.6 && !gone) c.hold = ['pile', 3]; c.bend += w * 9 + bow * 7; c.headPitch += bow * 8 - w * 2; c.face.brow += w * 1.4; c.face.browA -= w * 1.5; c.face.mouth = w > 0.5 ? { l: 0.7, r: 0.7, w: 0.9 } : {}; for (const i of [0, 1]) c.sh[i].up += w * 1.4
    } else { // one hand, and he looks elsewhere
      hand(c, 0, w, (B, N) => ({ p: add(B.sh[0], apply(B.base, [2, -13, 10 + out * 13])), d: apply(B.base, [0.1, 0.05, 1]), n: [0, 1, 0], pole: dir(B, -0.5, -1, -0.5), curl: 10, thumb: 0.8 }))
      if (w > 0.6 && !gone) c.hold = ['pile', 6, 0]; c.headYaw -= 88 * w; c.headPitch -= 2 * w; c.face.lid -= 0.3 * w; c.bend -= 3 * w } } },
  fed: { say: 'loses his patience', T: 2.6, run(c, t, T, d) { // it hits him: early he folds, late he shuts his eyes for a moment
    const e = early(d), hit = t < 0.22 ? 1 : 0, w = env(t, T, 0.12, 0.6), rub = t > 0.5 && t < 2.0
    c.bend += w * mix(1, 9, e) - hit * 8; c.headPitch += w * mix(5, 12, e) - hit * 10; c.hipX -= hit * 2; c.face.lid = rub || hit ? 0 : c.face.lid; c.face.fury = w; c.face.browA += w * 1.6; c.face.mouth = hit ? { open: 1.4, w: 0.8 } : { l: -1.1, r: -1.1 }
    if (!hit) hand(c, 0, smooth((t - 0.2) / 0.25) * smooth((T - t) / 0.45), (B, N) => { const q = apply(B.head.m, [0.45, 0.8, -0.15]); return { p: B.head.at([-2.6, 4.4, 9.6]), d: q, n: apply(B.head.m, [0.3, 0, -1]), pole: dir(B, -0.8, -1, 0.3), curl: 45, thumb: 0.7 } })
    for (const i of [0, 1]) c.sh[i].up += w * mix(0.4, 1.8, e) } },
  hide: { say: 'hides behind the sign', T: 3.6, run(c, t, T) { const w = env(t, T, 0.35, 0.4), peek = t > 1.6 && t < 2.6 ? 1 : 0; c.hide = w; c.bend += 6 * w; c.dip -= 3 * w; c.headPitch += (peek ? -4 : 10) * w; c.face.lid += peek * 0.4; c.face.brow += w; c.face.browA -= w; c.face.gx = peek ? (Math.floor(t * 3) % 2 ? 1 : -1) : 0; for (const i of [0, 1]) c.sh[i].up += 1.6 * w } },
  sit: { say: 'sits, and is very good at it', T: 7, run(c, t, T, d) {
    const w = env(t, T, 0.7, 0.7), nap = t > 2.6 && t < 5.8; SITS(c, w); c.bend -= mix(-4, 8, d) * w; c.hipZ += 3 * w * d; for (const i of [0, 1]) c.foot[i].z += (i ? 13 : 9) * w * mix(0.3, 1, d); c.foot[1].x += 2 * w; c.foot[0].pitch -= 14 * w * d; c.foot[1].pitch -= 16 * w * d
    for (const i of [0, 1]) { const s = i ? 1 : -1; hand(c, i, w, (B, N) => ({ p: add(B.surface(N.bellyH + 1, s * 24, 1.6), [0, i * 0.6, 0]), d: dir(B, -s, -0.1, 0.05), n: dir(B, 0, 0, -1), pole: dir(B, s, -0.6, -0.4), curl: 30, thumb: 0.6 })) }
    c.headPitch -= 4 * w * d; if (c.face.lid > 0) c.face.lid = mix(c.face.lid, nap ? 0 : 0.5, w); c.face.mouth = w > 0.6 ? { l: 0.7, r: 0.7 } : {}; c.headRoll += nap ? 9 : 0 } },
  lie: { say: 'lies down', T: 8, run(c, t, T, d) {
    const w = smooth(t / 0.4) * smooth((T - t) / 0.4), k = smooth((t - 0.25) / 0.8) * smooth((T - 0.25 - t) / 0.8); c.yaw += 60 * w; c.lie = 90 * k; c.noSign = true; c.neckF -= 6 * k; c.bend -= 3 * k
    for (const i of [0, 1]) { const s = i ? 1 : -1; hand(c, i, w * k, (B, N) => ({ p: B.head.at([s * 6.5, 7, -8.5]), d: apply(B.head.m, [-s * 0.8, 0.2, 0]), n: apply(B.head.m, [0, 0, 1]), pole: dir(B, s * 0.6, 0.9, 0.25), curl: 12 })) }
    c.foot[0].z += 6 * k; c.foot[0].lift += 12 * k; c.foot[1].z += 14 * k; c.foot[1].lift += 23 * k; c.foot[1].x -= 7 * k; c.foot[1].pitch -= (20 + (Math.sin(t * 5) > 0 ? 10 : 0)) * k
    c.headPitch += 10 * k; if (t > 1.6 && t < T - 1) c.face.lid = 0; c.face.mouth = k > 0.6 ? { l: 0.8, r: 0.8 } : {} } },
  thumb: { say: 'thumbs up', T: 2.4, run(c, t, T) { const w = env(t, T, 0.35, 0.4); hand(c, 0, w, (B, N) => ({ p: add(B.sh[0], apply(B.base, [3, -9, 20])), d: apply(B.base, [0.25, 0.1, 1]), n: apply(B.base, [1, 0, -0.2]), pole: dir(B, -0.4, -1, -0.4), curl: 130, thumb: 2.8 })); c.yaw += 22 * w; c.headYaw -= 16 * w; c.face.mouth = { l: 0.9, r: 0.9, teeth: true } } },
  point: { say: 'points', T: 2.2, run(c, t, T) { const w = env(t, T, 0.3, 0.4); hand(c, 0, w, (B, N) => ({ p: add(B.sh[0], dir(B, 6, -2, 22)), d: dir(B, 0.15, 0.02, 1), n: dir(B, 0.2, -1, 0), pole: dir(B, -0.6, -1, -0.2), curl: 110, thumb: 0.2, point: true })); c.yaw += 30 * w } },
}
export const NAMES = Object.keys(POSES)

// How he stands when nothing happens. style 0: weight nowhere, shuffles; 1: on one leg, still.
export function stand(c, time, style, seed = 0) {
  const beat = 3.9, p = (time + seed) % beat; c.breath = p > 1.5 && p < 3.2 ? 1 : 0
  const per = mix(5.2, 9, style), k = Math.floor((time + seed) / per), into = ((time + seed) % per) / 0.7, side = (n) => ((n * 7 + 3) % 5 < 2 + style * 2 ? -1 : 1), s = mix(side(k - 1), side(k), smooth(into))
  c.hipX += s * mix(1.1, 1.5, style); c.hipRoll -= s * mix(1.2, 3, style); c.side += s * mix(1.5, 3, style)
  const q = (time + seed * 1.7) % 4.3, b = (time * 1.0 + seed) % 11.0; if (q < 0.17 || (b > 5 && b < 5.17)) c.face.lid = -1
}
// p: how far in the round of two steps. Bent forward, elbows at right angles, the heel up behind, and for a moment no foot on the ground.
export function run(c, p) {
  const S = 13; c.yaw += 38; c.headYaw -= 6; c.bend += 13; c.headPitch -= 12; c.noSign = true
  for (const i of [0, 1]) {
    const q = (p + i * 0.5) % 1, f = c.foot[i], s = i ? 1 : -1, on = q < 0.36, k = on ? q / 0.36 : (q - 0.36) / 0.64, z = on ? mix(S * 0.8, -S, k) : mix(-S, S * 0.8, smooth(k)), a = -z / S
    f.z += z; f.x -= s * 3; f.lift += on ? Math.max(0, k - 0.7) * 6 : Math.sin(Math.PI * k ** 0.8) * 11; f.pitch += on ? (k < 0.2 ? -8 : Math.max(0, k - 0.6) * 70) : mix(55, -8, k)
    hand(c, i, 1, (B) => ({ p: add(B.sh[i], dir(B, -s * 1.5, -10 + Math.max(0, a) * 5, 4 + a * 9)), d: dir(B, -s * 0.2, 0.75, 0.7), n: dir(B, -s, 0, 0), pole: dir(B, s * 0.3, -0.7, -1), curl: 110, thumb: 0.3 }))
  }
  c.dip += Math.abs(Math.sin(p * 2 * Math.PI)) * 2.4; c.twist += Math.sin(p * 2 * Math.PI) * 10
}
// p: how far in the round of two steps. Returns how far he comes in one round.
export function walk(c, p, style, w = 1) {
  const S = mix(5.6, 11.5, style), lift = mix(1.6, 3.8, style)
  c.yaw += mix(40, 38, style) * w; c.headYaw += mix(2, -10, style) * w
  for (const i of [0, 1]) {
    const q = (p + i * 0.5) % 1, f = c.foot[i], s = i ? 1 : -1
    let z, up = 0, pitch = 0
    if (q < 0.6) { const k = q / 0.6; z = mix(S, -S, k); pitch = k < 0.15 ? -12 * (1 - k / 0.15) : k > 0.75 ? (k - 0.75) * 4 * 26 : 0; up = k > 0.75 ? (k - 0.75) * 4 * 1.8 : k < 0.15 ? 0.6 * (1 - k / 0.15) : 0 }
    else { const k = (q - 0.6) / 0.4; z = mix(-S, S, smooth(k)); up = Math.sin(Math.PI * Math.min(1, k * 1.05)) * lift + 1.4 * (1 - k); pitch = mix(28, -14, k) }
    f.z += z * w; f.lift += up * w; f.pitch += pitch * w; f.x -= s * 3 * w; f.yaw -= s * 10 * w
    c.sh[i].swing -= (z / S) * mix(0.16, 0.42, style) * w
  }
  c.dip += (Math.abs(Math.sin(p * 2 * Math.PI)) * mix(1.0, 1.6, style) - mix(1.6, 2.2, style)) * w
  c.twist += Math.sin(p * 2 * Math.PI) * mix(3, 9, style) * w; c.hipYaw -= Math.sin(p * 2 * Math.PI) * mix(2, 7, style) * w
  c.bend += mix(3, 1, style) * w; c.sway = [0, 0, -2.5 * w]
  return S * 2 / 0.6
}
