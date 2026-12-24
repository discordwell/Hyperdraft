// claw.js: the hook that holds a great ship. It is thrown from the side of whoever holds, its cable running out behind it; it bites into the plates of the other one, the cable is drawn in until it is as straight as a rod, and so it stays.
// (The lead, 2026-12-23: "one sees at a glance who is held and by whom and what must be hit to be free".) What is to be hit is the claw: it is as large as its cell. The cable is only steel and carries no light.
// boats.js moves it as it moves every small ship; the rules lay it (`grapple`) and call it `claw`. It hangs on the held ship and goes where that goes, leaning and heaving with it.
import * as T from 'three'
import { there } from '../her/ship.js'
import { body, bars, chips, clamp, lerp, rnd, smooth } from './hulls.js'
import { INK } from './palette.js'
import { sound } from './sound.js'

/** its seconds: it draws back, it is on its way, and after it has bitten the cable is drawn in */
const WINDS = 0.1, FLIES = 0.36, TIGHT = 0.24
/** how large it is, how far its middle stays off the plates, where its cable is made fast to it, and its three points, in its own units */
const K = 1.5, OFF = 42, TAIL = [-14, 1, 0], KNEE = [3.5, 0, 7.5], TIPS = [[32, 0], [31, 4], [31, -4]]
const SHUT = 0.16 /* so far open its arms stay when they have the hull */, N = 22, HIGH = 9 /* it hangs low against the hull, and `above` draws it over the barrels about it: as high as her deck it was seen over the next space, and the Fighters there that could break it were not seen and could not be taken up (2026-12-23, letter 46) */, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), quick = (q) => 1 - (1 - clamp(q)) ** 3
const PAINT = { you: { dark: INK.space, steel: INK.hersSide, lit: INK.hers, band: INK.hersToo }, them: { dark: INK.space, steel: INK.foeToo, lit: INK.himEdge, band: INK.foe } }, HURT = { you: [INK.herDark, INK.herToo, INK.herEdge], them: [INK.himDark, INK.himToo, INK.himEdge] }
let space, steel, torn, calm = false, big = 1, clock = 0, ropes = [], tools
/** It lies on top of what stands about it on a hull, plates of a bow and barrels of guns: what is to be hit is seen whole */
export const above = (m) => { m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -5000 }
const box = new T.Object3D(), ink = new T.Color()
const bar = (x, y, z, turn, l, h, w, c) => { if (steel.count >= 900) return; box.position.set(x, y, z); box.rotation.set(0, turn, 0); box.scale.set(l, h, w); box.updateMatrix(); steel.setMatrixAt(steel.count, box.matrix); steel.setColorAt(steel.count++, ink.set(c)) }
const chip = (v, turn, tilt, l, w, c) => { if (torn.count >= 200) return; box.position.copy(v); box.rotation.set(tilt, turn, 0); box.scale.set(l, 3, w); box.updateMatrix(); torn.setMatrixAt(torn.count, box.matrix); torn.setColorAt(torn.count++, ink.set(c)) }

/** t: { prick(w, light, k), thrown(p, n, x, z, ux, uz, fast), plate(...) } of boats.js */
export function begin(s, { phone = false, still = false, ...t }) { space = s; calm = still; big = phone ? 1.25 : 1; tools = t; ropes = []; steel = bars(900); above(steel.material); torn = chips(200); torn.material.depthTest = false; torn.renderOrder = 0.5; space.scene.add(steel, torn) }
const local = (g, w) => { const v = g.sway.worldToLocal(w.clone()); return [v.x, v.z] }
const held = (p) => there().find((g) => g.side !== p.side), holder = (p) => there().find((g) => g.side === p.side)

/** It is where it belongs, at once */
export const rests = (p) => Object.assign(p.claw, { fly: 1, open: SHUT, tight: 1, winds: 0, taut: true, free: false, back: false, pulls: null })
export function made(p) { p.k = K * big; p.claw = {}; rests(p); p.talons = [1, -1].map((s) => { const m = body(s > 0 ? 'talon' : 'talonToo', p.it); m.position.set(KNEE[0], KNEE[1], s * KNEE[2]); p.sway.add(m); return m }); for (const m of [p.hull, ...p.talons]) m.skins.forEach(above) }

/** Where on the hull of g it bites: the middle of the claw and the way it looks, in the frame of that hull. It keeps to its cell as far as its arms reach */
function bite(p, g) {
  const c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), a = p.at0.x - g.position.x, b = p.at0.z - g.position.z, u = a * c - b * n, v = a * n + b * c, off = OFF * big
  if (Math.abs(v) > 60) { const x = clamp(u, -160, 138), s = Math.sign(v); return { x, z: s * (Math.max(20, g.build.side(x)) + off), turn: -s * Math.PI / 2 } }
  const z = clamp(v, -47, 47) /* at a corner of a bow too it stays on its own space */, s = Math.sign(u) || 1; let x = 176; while (x > 120 && g.build.side(s * x) < Math.abs(z) + 4) x -= 4; return { x: s * Math.max(x + off, 192) /* a corner lies further back, and it hangs before that and not on it */, z, turn: s > 0 ? Math.PI : 0 }
}
/** The place on the hull of g that is nearest to there, a little in from its edge: the drum of the cable stands on it */
function edge(g, w) { const [u, v] = local(g, w); let best = null, far = 1e9; for (let x = -164; x <= 164; x += 4) { const r = Math.max(2, g.build.side(x) - 9), z = clamp(v, -r, r), d = Math.hypot(u - x, v - z); if (d < far) { far = d; best = [x, z] } } return best }

// ---------------------------------------------------------------- its motions, as boats.js has them: { len, f(t), end }
export const launch = (p) => {
  const c = p.claw, len = WINDS + FLIES + TIGHT + 0.1; Object.assign(c, { fly: 0, open: 1, tight: 0, taut: false }); let bit = false; sound('thrown', p, WINDS)
  return { len, end: {}, f: (t) => {
    const q = calm ? 1 : clamp((t - WINDS) / FLIES); c.fly = q * (1.25 - 0.25 * q); c.open = t < WINDS ? 1 : 1 - 0.25 * q; c.tight = calm ? 1 : clamp((t - WINDS - FLIES) / TIGHT); c.winds = t < WINDS ? t / WINDS : 0
    if (q >= 1) c.open = SHUT + (0.75 - SHUT) * (1 - quick((t - WINDS - FLIES) / 0.09)); if (q >= 1 && !bit) { bit = true; put(p); bites(p) } if (c.tight >= 1 && !c.taut) c.taut = tugs(p, 1); return put(p)
  } }
}
/** It is broken: what it was made of flies apart as with every small ship, its points stay in the plates, and the cable goes back where it came from */
export const taken = (p, { from }, ends) => { const w = V(...TAIL).setX(6), m = (p.updateMatrixWorld(true), p.sway.localToWorld(w)), turn = p.claw.turn ?? p.at0.turn, r = rope(p); Object.assign(p.at0, { x: m.x, y: m.y, z: m.z, turn }); p.claw.free = true; const g = held(p), d = g?.dents?.find((e) => e.seed === p.seed); if (d) d.stays = true; if (r && !calm) whips(r); sound('parted', p); const e = ends(p, { from }); return { ...e, f: (t) => { p.at0.y = m.y; e.f(t) } } /* it breaks where it was, on top of the plates */ }
/** Its time is over: it opens, and is drawn in */
export const spent = (p) => { const c = p.claw, len = calm ? 0.05 : 0.95; sound('drawnIn', p, 0.1); const g = held(p), d = g?.dents?.find((e) => e.seed === p.seed); if (d) d.stays = d.empty = true; return { len, end: { sunk: true }, f: (t) => { c.open = quick(t / 0.16); const q = smooth(0.14, len, t); c.fly = 1 - q; c.tight = 1 - 0.7 * smooth(0, 0.1, t) + 0.7 * smooth(0.4, 0.9, t); c.back = true; put(p) } } }
const put = (p) => { const a = p.at0; p.position.set(a.x, a.y ?? 0, a.z); p.rotation.y = -a.turn; p.visible = !a.sunk; p.sway.rotation.set(0, 0, 0); p.sway.position.set(0, 0, 0); return p }

/** Contact: a hard point where each of its points goes in, plates that buckle and stay so, plates that fly, and the hull gives way from it */
function bites(p) {
  const g = held(p); if (!g) return; lies(p, 0); p.updateMatrixWorld(true); const w = p.sway.localToWorld(V(26, 3, 0)), o = holder(p), d = o ? V(g.position.x - o.position.x, 0, g.position.z - o.position.z).normalize() : V(1); dents(p, g)
  tools.prick(w, p.it.light, 1.5); tools.thrown(g, 12, w.x, w.z, -Math.cos(p.claw.turn), -Math.sin(p.claw.turn), 60); shoves(g, d, 15); sound('bites', g)
}
/** The hull gives way to a pull or a push from there: as far as it can, to its side */
const shoves = (g, d, k) => { if (calm) return; const a = -g.rotation.y, side = -Math.sin(a) * d.x + Math.cos(a) * d.z; g.slideV += side * k; g.heelV += side * k * 0.0011; g.heave = { t0: clock, k: (Math.cos(a) * d.x + Math.sin(a) * d.z) * k * 0.3 } }
/** The cable comes tight with a blow: both hulls feel it, each is drawn to the other, and it rings */
function tugs(p, k) { const g = held(p), o = holder(p), r = rope(p); if (r) r.rings = { t0: clock, k }; if (!g || !o) return true; const d = V(o.position.x - g.position.x, 0, o.position.z - g.position.z).normalize(); shoves(g, d, 22 * k); shoves(o, d.clone().negate(), 13 * k); sound('taut', g, 0, k); return true }
function dents(p, g) { g.dents = (g.dents ?? []).filter((e) => e.seed !== p.seed); p.updateMatrixWorld(true); g.dents.push({ seed: p.seed, turn: p.claw.turn + g.rotation.y, side: p.side, at: TIPS.map(([x, z]) => local(g, p.sway.localToWorld(V(x, 0, z)))) }) }

/** Whoever is held would go now, and cannot: its engines burn, it heaves ahead twice until the cable stops it, and each time both feel it */
export function strains(go = []) { if (calm) return; for (const r of ropes) if (r.p && !r.p.claw.free && r.p.claw.fly >= 1 && !go.includes(r.p.side === 'you' ? 'him' : 'me') /* in the turn in which it closes that ship still goes */) r.p.claw.pulls = { t0: clock, n: 0 } }
const HEAVES = [[0.1, 0.42], [0.66, 0.34]], LASTS = 1.5
function pulls(p) {
  const c = p.claw, g = held(p); if (!c.pulls || !g) return; const t = clock - c.pulls.t0; g.at0.burn = 0.8 * smooth(0, 0.18, t) * (1 - smooth(1.05, LASTS, t)); let x = 0
  HEAVES.forEach(([t0, long], i) => { const u = t - t0; if (u < 0) return; const far = [13, 9][i]; x += u < long ? far * (u / long) ** 1.6 : far * Math.exp(-(u - long) * 5) * Math.cos((u - long) * 8); if (u >= long && c.pulls.n === i) { c.pulls.n++; tugs(p, 0.8 - 0.2 * i); g.heave = null } }); g.strain = x
  if (t > LASTS || c.free) { c.pulls = null; g.strain = 0; delete g.at0.burn }
}

// ---------------------------------------------------------------- the cable
const rope = (p) => ropes.find((r) => r.p === p)
function spool(p, W) { const o = holder(p); const drum = body('spool', p.it); drum.scale.setScalar(K * big); drum.skins.forEach(above); o.sway.add(drum); const r = { p, o, drum, side: p.side, way: p.seed > 25 ? 1 : -1, at: edge(o, W), pts: null, rings: null }; ropes.push(r); return r }
function stops(r) { r.drum.removeFromParent(); r.gone = true }
/** It parts at the claw: all of it is thrown back along itself, the free end the fastest, and it is wound in while it still lashes */
function whips(r) { r.p = null; r.t0 = clock; r.len = r.long; const [a, b] = [r.pts[0], r.pts.at(-1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, d = [(a.x - b.x) / l, (a.z - b.z) / l], s = r.way; r.pts.forEach((q, i) => { const e = i / (N - 1); q.vx = d[0] * 330 * e - d[1] * s * 250 * Math.sin(e * 4.2) * e; q.vz = d[1] * 330 * e + d[0] * s * 250 * Math.sin(e * 4.2) * e }) }
/** A rope of N points, held at one end or at both, that can be bent and not stretched */
function hangs(r, dt, from, to, len) {
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, one = len / (N - 1), P = r.pts; for (let k = 0; k < n; k++) {
    for (const q of P) { q.ox = q.x; q.oz = q.z; q.x += q.vx * h; q.z += q.vz * h }
    for (let j = 0; j < 7; j++) { P[0].x = from.x; P[0].z = from.z; if (to) { P[N - 1].x = to.x; P[N - 1].z = to.z } for (let i = 1; i < N; i++) { const a = P[i - 1], b = P[i], x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z); if (l <= one || l < 1e-6) continue; const e = (l - one) / l, wa = i === 1 ? 0 : 0.5, wb = 1 - wa; a.x += x * e * wa; a.z += z * e * wa; b.x -= x * e * wb; b.z -= z * e * wb } }
    for (const q of P) { q.vx = (q.x - q.ox) / h * (1 - 1.1 * h); q.vz = (q.z - q.oz) / h * (1 - 1.1 * h) }
  }
}
function runs(r, dt) {
  const { o, p } = r; if (!o.parent || (p && (!p.parent || !p.visible && p.claw.back))) return stops(r); const t = p ? 0 : clock - r.t0; if (!p && t > 1.1) return stops(r)
  if (p) { const to = edge(o, p.claw.at), k = 1 - Math.exp(-dt * 3); r.at = [lerp(r.at[0], to[0], k), lerp(r.at[1], to[1], k)] }
  const high = o.build.deck + 5; r.drum.position.set(r.at[0], high, r.at[1]); o.sway.updateMatrixWorld(true); const from = o.sway.localToWorld(V(r.at[0], high + 3, r.at[1])); let to = null; if (p) { p.updateMatrixWorld(true); to = p.sway.localToWorld(V(...TAIL)) }
  r.pts ??= Array.from({ length: N }, (_, i) => ({ x: lerp(from.x, to.x, i / (N - 1)), z: lerp(from.z, to.z, i / (N - 1)), vx: 0, vz: 0 }))
  if (p) { const c = p.claw, l = Math.hypot(to.x - from.x, to.z - from.z), whole = c.at ? Math.hypot(c.at.x - from.x, c.at.z - from.z) : l; r.long = l; r.y1 = to.y
    if (c.fly >= 1 && (c.tight ?? 1) >= 1) r.pts.forEach((q, i) => { const e = i / (N - 1); q.x = lerp(from.x, to.x, e); q.z = lerp(from.z, to.z, e); q.vx = q.vz = 0 })
    else { if (!r.out && c.fly < 1 && !c.back) { r.out = true; r.pts.forEach((q, i) => { q.x = from.x; q.z = from.z; const s = Math.sin(i * 1.05) * 150 * r.way, d = [to.x - from.x, to.z - from.z], m = Math.hypot(...d) || 1; q.vx = -d[1] / m * s; q.vz = d[0] / m * s }) } hangs(r, dt, from, to, lerp(whole * 1.14 + 6, l * 0.99, c.tight ?? 0)) } }
  else hangs(r, dt, from, null, Math.max(4, r.len * (1 - smooth(0.14, 1.05, t))))
  draws(r, from, t)
  const q = r.pts[2], a = Math.atan2(q.z - from.z, q.x - from.x) + o.rotation.y; r.drum.rotation.y = -(r.turn = r.turn === undefined || p ? a : r.turn + wrap(a - r.turn) * (1 - Math.exp(-dt * 5))); r.drum.scale.setScalar(K * big * (p ? 1 : 1 - smooth(0.9, 1.1, t)))
}
/** What is seen of it: a dark strand with a lit one on it, and a band of steel round it every so far, so that one sees it run and stand still */
function draws(r, from, t) {
  const c = PAINT[r.side], w = 1.25 * big, ring = r.rings ? (clock - r.rings.t0) : 9, shakes = r.p && ring < 1 ? 5.5 * r.rings.k * Math.exp(-ring * 5.5) * Math.cos(ring * 46) : 0, P = r.pts, y1 = r.y1 ?? from.y, X = P[N - 1].x - P[0].x, Z = P[N - 1].z - P[0].z, L = Math.hypot(X, Z) || 1
  const at = P.map((q, i) => { const e = i / (N - 1), s = shakes * Math.sin(Math.PI * e); return [q.x - Z / L * s, lerp(from.y, y1, e) + (r.p ? 0 : 4 * Math.sin(3 * e)), q.z + X / L * s] }); let run = 0, total = 0; for (let i = 1; i < N; i++) total += Math.hypot(at[i][0] - at[i - 1][0], at[i][2] - at[i - 1][2]); let next = 15 - (total % 15) // counted from the claw: they run out of the drum with it
  for (let i = 1; i < N; i++) {
    const [ax, ay, az] = at[i - 1], [bx, by, bz] = at[i], x = bx - ax, z = bz - az, l = Math.hypot(x, z); if (l < 0.05) continue; const turn = -Math.atan2(z, x), [mx, my, mz] = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2], n = [-z / l, x / l], sun = n[0] * -0.46 + n[1] * -0.49 > 0 ? 1 : -1
    bar(mx, my - 1, mz, turn, l + 1.6, 0.6, 4.6 * w, c.dark); bar(mx, my, mz, turn, l + 0.9, 0.8, 3 * w, c.steel); bar(mx + n[0] * sun * 0.72 * w, my + 0.6, mz + n[1] * sun * 0.72 * w, turn, l + 0.7, 0.5, 1.2 * w, c.lit)
    for (; next < run + l; next += 15) { const e = (next - run) / l; bar(ax + x * e, lerp(ay, by, e) + 0.9, az + z * e, turn, 3 * w, 1, 5 * w, c.band) } run += l
  }
}
/** Plates it has buckled: a dark gash round each of its points and the plates that stand up beside it. They stay when it is gone; and when it was broken off, its points stay as well */
function buckled(g) {
  if (!g.dents) return; const colors = HURT[g.side], a = -g.rotation.y; g.sway.updateMatrixWorld(true)
  for (const e of g.dents) e.at.forEach(([x, z], i) => { const on = (dx, dz, y) => g.sway.localToWorld(V(x + dx, g.build.deck + y, z + dz)), c = Math.cos(e.turn), n = Math.sin(e.turn), out = (l, w) => [c * l - n * w, n * l + c * w], face = -(a + e.turn), k = big * (i ? 0.8 : 1)
    chip(on(...out(-4, 0), 10), face + 0.3 * (i - 1), 0, 26 * k, 15 * k, colors[0]); for (const s of [1, -1]) chip(on(...out(-5 + 5 * s, s * 7 * k), 12), face + s * 0.5 + i, s * 0.6, 15 * k, 8 * k, s > 0 ? colors[2] : colors[1]) // a gash, and what stands up on both sides of it
    if (e.stays && !e.empty) { const way = [0, -0.5, 0.5][i], q = on(...out(-7, 0), 14); chip(q, face + way, 0, 19 * k, 8 * k, PAINT[e.side].band); chip(q, face + way, 0, 15 * k, 3 * k, PAINT[e.side].lit) } })
}

/** It hangs on the hull it holds, or is on its way there or back */
export function lies(p) {
  const c = p.claw, g = held(p), o = holder(p); if (c.free || !g || !o || !g.build) return; const b = bite(p, g), W = (g.sway.updateMatrixWorld(true), g.sway.localToWorld(V(b.x, HIGH, b.z))), turn = -g.rotation.y + b.turn; c.at = W; const r = rope(p) ?? spool(p, W)
  let to = W, face = turn; if (c.fly < 1) { const from = o.sway.localToWorld(V(r.at[0], o.build.deck + 9, r.at[1])), d = Math.atan2(W.z - from.z, W.x - from.x); to = from.lerp(W, c.fly); to.y += 26 * Math.sin(Math.PI * c.fly); if (c.winds) { to.x -= Math.cos(d) * 6 * Math.sin(Math.PI * c.winds); to.z -= Math.sin(d) * 6 * Math.sin(Math.PI * c.winds) } face = d + wrap(turn - d) * smooth(0.45, 1, c.fly) }
  c.turn = face; const dx = to.x - p.position.x, dz = to.z - p.position.z, cs = Math.cos(p.rotation.y), n = Math.sin(p.rotation.y), k = p.k * (c.fly < 0.2 ? 0.55 + 2.25 * c.fly : 1); p.scale.setScalar(k)
  p.sway.position.x += (dx * cs - dz * n) / k; p.sway.position.z += (dx * n + dz * cs) / k; p.sway.position.y = (to.y - p.position.y) / k; p.sway.rotation.y += -wrap(face + p.rotation.y); p.talons.forEach((m, i) => { m.rotation.y = (i ? 1 : -1) * 0.62 * c.open }); if (c.fly < 1 || c.back) return; const e = g.dents?.find((q) => q.seed === p.seed); if (!e) dents(p, g); else e.stays = e.empty = false
}
export function frame(seconds, dt) { clock = seconds; steel.count = torn.count = 0; const on = there(); for (const g of on) if (g.dents) { g.dents = g.dents.filter((e) => e.stays || ropes.some((r) => r.p?.seed === e.seed)); buckled(g) } for (const r of ropes) { if (r.p) pulls(r.p); runs(r, dt) } ropes = ropes.filter((r) => !r.gone); steel.instanceMatrix.needsUpdate = steel.instanceColor.needsUpdate = true; steel.visible = steel.count > 0; torn.instanceMatrix.needsUpdate = torn.instanceColor.needsUpdate = true; torn.visible = torn.count > 0 }
