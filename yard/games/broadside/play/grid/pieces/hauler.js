// hauler.js: how a Hauler takes a thing along: it comes up to it, its two arms close on it, both go as one, heavy to begin and heavy to stop, and it lets go and backs off to its own space.
// The same hold while one points at where it could be set down and when it has been ordered: what was shown is what stands there then.
import { clamp, lerp } from './hulls.js'

const S = 50, OPEN = 0.3, PIN = 5.8, REACH = 15.4 // how far its arms stand open, where on each side they turn, and how far before that they hold (fleet.js, haulerArm)
const PULL = 13, SHUTS = 0.14, LETS = 0.16 // how hard it is drawn to where it goes, in one over seconds; the seconds in which its arms close, and open
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/** Its arms are pieces of their own, for they move. made: ./boats.js; part(name): one of its shapes */
export function made(p, part) { p.talons = [1, -1].map((s) => { const m = part(s > 0 ? 'haulerArm' : 'haulerArmToo'); m.position.z = s * PIN; p.sway.add(m); return m }); shut(p, 0) }
/** k: how far they have closed, half: on how much to each side */
function shut(p, k, half = 8) { const a = lerp(OPEN, clamp(Math.asin(clamp((half / p.k - PIN + 0.8) / REACH, -1, 1)), -0.32, OPEN), k); p.talons.forEach((m, i) => { m.rotation.y = i ? a : -a }) }

/** Everything that is held or on its way back: p: the Hauler (none where the thing goes back by itself); t: what it takes, { at: [x, z], put(x, z), done(), half(way): how much of it lies along that way }; x, z, u, v: where it is and how fast; a, w: on which side of it the Hauler is, r, q: how far off */
const all = new Set()
export const busy = () => all.size > 0
/** Hauler p goes to thing t and takes hold of it. from: where the thing lies, [x, z] */
export function takes(p, t, from) {
  const dx = p ? p.at0.x - from[0] : 0, dz = p ? p.at0.z - from[1] : 0, h = { p, t, x: from[0], z: from[1], u: 0, v: 0, a: Math.atan2(dz, dx), w: 0, r: Math.hypot(dx, dz), q: 0, turn: p?.at0.turn, hold: p ? 0 : 1, had: !p, to: from, side: null, lets: false }
  h.gone = new Promise((is) => { h.is = is }); all.add(h); return h
}
/** Where the thing goes and on which side of it the Hauler lies then; lets: it lets go there, and the promise is kept when it has backed off */
export function goes(h, to, by = null, lets = false) { h.to = to; h.side = by && Math.atan2(by[1] - to[1], by[0] - to[0]); if (lets) h.lets = true; return h.gone }
export const has = (p) => [...all].some((h) => h.p === p)
/** Hauler p is wanted for something else: what it has lies at once where it was to go. */
export function ends(p) { for (const h of all) if (h.p === p) { h.t.put(...h.to); h.t.done(); shut(p, 0); all.delete(h); h.is() } }
/** Cut short: whoever sets the board puts everybody where they belong. */
export function cut() { for (const h of all) { if (h.p) shut(h.p, 0); h.is() } all.clear() }

/** drawn to `to` without going past it; [where, how fast] */
const pull = (x, u, to, dt, k = PULL) => { const e = Math.exp(-k * dt), d = x - to, b = u + k * d; return [to + (d + b * dt) * e, (u - k * b * dt) * e] }
/** pose(p, o): puts it there; bites(p, x, z): it has it */
export function frame(dt, { pose, bites }) {
  for (const h of all) {
    const { p, t } = h, [X, Z] = h.to
    if (h.had && (h.hold > 0 || !p)) { [h.x, h.u] = pull(h.x, h.u, X, dt); [h.z, h.v] = pull(h.z, h.v, Z, dt); if (h.side !== null) { const d = wrap(h.a - h.side); [h.a, h.w] = pull(h.side + d, h.w, h.side, dt) } }
    const there = Math.hypot(h.x - X, h.z - Z) < 0.8 && Math.hypot(h.u, h.v) < 8 && (h.side === null || Math.abs(wrap(h.a - h.side)) < 0.03), c = Math.cos(h.a), n = Math.sin(h.a), half = t.half(h.a), near = Math.max(17, 7 + half)
    t.put(there && h.lets ? X : h.x, there && h.lets ? Z : h.z); if (!p) { if (there) { all.delete(h); t.done(); h.is() } continue }
    const off = h.lets && h.had && there; if (!h.had) { if (h.r - near < 3) { h.hold = Math.min(1, h.hold + dt / SHUTS); if (h.hold === 1) { h.had = true; bites(p, h.x + c * near * 0.4, h.z + n * near * 0.4) } } } else if (off) h.hold = Math.max(0, h.hold - dt / LETS)
    ;[h.r, h.q] = pull(h.r, h.q, off && h.hold < 0.4 ? S : near, dt, h.had ? PULL : 9); h.turn += wrap(h.a + Math.PI - h.turn) * (1 - Math.exp(-dt * (h.had ? 30 : 10))); shut(p, h.hold, t.half(h.a + Math.PI / 2)); pose(p, { x: h.x + c * h.r, z: h.z + n * h.r, turn: h.turn })
    if (off && !h.hold && Math.abs(h.r - S) < 0.6) { all.delete(h); t.done(); h.is() }
  }
}
