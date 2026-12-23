// An arm of hers: one painted limb without a hand, and whichever painted hand the moment wants, laid over its wrist. Shoulder, elbow, wrist and every finger bend; skin near a joint turns part of the way.
import { U } from './units.js';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), ang = (a) => Math.atan2(a[1], a[0]), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const spin = (p, j, t) => { const c = Math.cos(t), s = Math.sin(t), x = p[0] - j[0], y = p[1] - j[1]; return [j[0] + c * x - s * y, j[1] + s * x + c * y]; };
const nearLine = (p, l) => { let best = 1e9; for (let i = 0; i < l.length - 1; i++) { const a = l[i], d = sub(l[i + 1], a), t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])); best = Math.min(best, Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t)); } return best; };
/** How far a place lies beyond a joint: across the line that halves the angle there. */
const past = (p, a, j, b) => { const d1 = sub(j, a), d2 = sub(b, j), l1 = len(d1) || 1, l2 = len(d2) || 1, m = [d1[0] / l1 + d2[0] / l2, d1[1] / l1 + d2[1] / l2], l = len(m) || 1; return ((p[0] - j[0]) * m[0] + (p[1] - j[1]) * m[1]) / l; };
/** What a hand does when it shuts: which way its fingers turn, and whether the first of them is a thumb. */
const HANDS = { 'hand-claw': { curl: 1, thumb: true }, 'hand-open': { curl: 1, thumb: true }, 'hand-flat': { curl: 0.12 }, 'hand-hang': { curl: -0.8 } };
const grid = (u, step) => { const nx = Math.ceil(u.w / step), ny = Math.ceil(u.h / step), pts = [], tri = []; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) pts.push({ p: [(x / nx) * u.w, (y / ny) * u.h], uv: [x / nx, y / ny] }); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x; tri.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } return { pts, tri }; };
const wideAt = (l, i, side) => { i = clamp(i, 0, l.length - 1.001); const a = Math.floor(i); return l[a][side] + (l[a + 1][side] - l[a][side]) * (i - a); };
const rigs = new Map(), rig = (name) => { let r = rigs.get(name); if (r) return r; const u = U[name], at = (p) => [p[0] - u.x, p[1] - u.y];
  if (name === 'limb') { const [S, E, W] = [u.S, u.E, u.W].map(at), g = grid(u, 13); for (const q of g.pts) q.fore = smooth(past(q.p, S, E, W) / 100 + 0.5); r = { u, S, E, W, ...g, tri: new Uint32Array(g.tri), upper: len(sub(E, S)), lower: len(sub(W, E)) }; }
  else { const W = at(u.W), up = at(u.up), f = u.fingers.map((l) => l.map(at)), how = HANDS[name], g = grid(u, 11), z = u.half / 40, dir = ang(sub(W, up));
    for (const q of g.pts) { const p = q.p; q.hand = smooth(((p[0] - W[0]) * Math.cos(dir) + (p[1] - W[1]) * Math.sin(dir)) / (64 * z) + 0.5); q.d = -((p[0] - W[0]) * Math.cos(dir) + (p[1] - W[1]) * Math.sin(dir)); q.a = -(p[0] - W[0]) * Math.sin(dir) + (p[1] - W[1]) * Math.cos(dir); q.f = -1; q.w1 = q.w2 = 0; if (q.hand < 0.98) continue; let best = 1e9; f.forEach((l, i) => { const d = nearLine(p, l); if (d < best) { best = d; q.f = i; } }); const l = f[q.f], back = [l[0][0] * 2 - l[1][0], l[0][1] * 2 - l[1][1]]; q.w1 = smooth(past(p, back, l[0], l[1]) / (30 * z) + 0.35); q.w2 = smooth(past(p, l[0], l[1], l[2]) / (22 * z) + 0.5) * q.w1; }
    r = { u, W, up, dir, f, how, long: len(sub(W, up)), ...g, tri: new Uint32Array(g.tri) }; }
  rigs.set(name, r); return r; };
/** How far an upper arm may lean away from straight out of her skin. */
const LEAN = 75 * Math.PI / 180;
/** Puts an arm on the page: root and wrist where they are asked to be, the hand turned to `aim` (radians, along the page; left out: straight on from the forearm).
 *  `grip` 0 as painted, 1 shut, below 0 spread, one number or one for each finger. `bend`: which side the elbow goes. `out`: the page angle straight out of her skin at the root; the upper arm leans no further than LEAN from it, and `missed` tells how many pixels the wrist then falls short of its place. A hand that holds is drawn twice: `part` 'behind' (the hand alone) before the thing, 'front' (arm, and hand without the thumb) after it. `over`: the hand is the other one of the pair. */
export function limb(page, { root, wrist, k = 1, bend = 1, light = 1, tint, haze, hand, out, ...o }) {
  const r = rig('limb'), native = Math.sign((r.E[0] - r.S[0]) * (r.W[1] - r.E[1]) - (r.E[1] - r.S[1]) * (r.W[0] - r.E[0])), m = bend * native > 0 ? 1 : -1; // the elbow as painted, or its mirror image
  const to = [(wrist[0] - root[0]) * m, wrist[1] - root[1]], far = len(to) / k, whole = r.upper + r.lower, long = clamp(far / whole / 0.985, 1, 1.4), up = r.upper * long, low = r.lower * long, d = clamp(far, Math.abs(up - low) + 4, up + low - 0.5);
  const inner = Math.acos(clamp((up * up + d * d - low * low) / (2 * up * d), -1, 1)), free = ang(to) - inner * native, away = out === undefined ? 0 : wrap(free - (m > 0 ? out : Math.PI - out)), aS = free - away + clamp(away, -LEAN, LEAN), elbow = [Math.cos(aS) * up, Math.sin(aS) * up], goal = [Math.cos(ang(to)) * d, Math.sin(ang(to)) * d], aE = ang(sub(goal, elbow)), reach = aS === free ? goal : [elbow[0] + Math.cos(aE) * low, elbow[1] + Math.sin(aE) * low], rS = ang(sub(r.E, r.S)), rE = ang(sub(r.W, r.E)), tS = wrap(aS - rS), tE = wrap(wrap(aE - rE) - tS), dS = [Math.cos(rS), Math.sin(rS)], dE = [Math.cos(rE), Math.sin(rE)];
  const v = new Float32Array(r.pts.length * 7); let n = 0;
  for (const q of r.pts) { let p = q.p;
    if (long > 1) { const x = (p[0] - r.E[0]) * dE[0] + (p[1] - r.E[1]) * dE[1], e = clamp(x, 0, r.lower) * (long - 1) * q.fore; p = [p[0] + dE[0] * e, p[1] + dE[1] * e]; }
    p = spin(p, r.E, tE * q.fore);
    if (long > 1) { const x = (p[0] - r.S[0]) * dS[0] + (p[1] - r.S[1]) * dS[1], e = (q.fore > 0.5 ? r.upper : clamp(x, 0, r.upper)) * (long - 1); p = [p[0] + dS[0] * e, p[1] + dS[1] * e]; }
    p = spin(p, r.S, tS); const X = root[0] + (p[0] - r.S[0]) * k * m, Y = root[1] + (p[1] - r.S[1]) * k; v.set([X / page.w * 2 - 1, 1 - Y / page.h * 2, 0, 1, q.uv[0], q.uv[1], (tS + tE * q.fore) * m], n); n += 7; }
  if (o.part !== 'behind') page.mesh(r.u, v, r.tri, { light, side: m, tint, haze }); const fore = m > 0 ? aE : wrap(Math.PI - aE), at = [root[0] + reach[0] * k * m, root[1] + reach[1] * k], told = { fore, at, swap: m < 0, k: k * r.u.half * 1.05, light, tint, haze, name: hand, ...o };
  if (hand) palm(page, told); return { ...told, missed: len(sub(at, wrist)), dir: m > 0 ? aS : wrap(Math.PI - aS), elbow: [root[0] + elbow[0] * k * m, root[1] + elbow[1] * k] };
}
/** The hand alone. `part: 'front'` leaves out what lies behind the thing it holds. `under` [x, y, angle, room]: the lower edge of that thing; finger tips turn in under it and are seen no further than `room` beyond it. */
export function palm(page, { al, name, at, fore, k, aim, grip = 0, over = false, light = 1, tint, haze, part, shade = 0, swap = false, under }) {
  if (shade) palm(page, { name, at: [at[0] + shade * 0.7, at[1] + shade], fore, k, aim, grip, over, swap, part, under, light: 0, tint: [0.03, 0.015, 0.04], al: 0.42 });
  const r = rig(name), s = k / r.u.half, m = over ? -1 : 1, turn0 = over ? wrap(Math.PI - fore - r.dir) : wrap(fore - r.dir), want = aim === undefined ? 0 : wrap(aim - fore) * m, v = new Float32Array(r.pts.length * 7); let n = 0;
  for (const q of r.pts) { let p = q.p, turn = 0;
    if (q.f >= 0) { const l = r.f[q.f], g = Array.isArray(grip) ? grip[q.f] ?? 0 : grip; if (g) { const thumb = r.how.thumb && q.f === 0, c = thumb ? -1 : r.how.curl, a2 = c * g * (thumb ? 0.4 : 0.8) * q.w2, a1 = c * g * (thumb ? 0.5 : 0.45) * q.w1, dir = ang(sub(l[2], l[0])), along = ((p[0] - l[0][0]) * Math.cos(dir) + (p[1] - l[0][1]) * Math.sin(dir)) * -(0.30 * Math.max(0, g) * q.w1); p = [p[0] + Math.cos(dir) * along, p[1] + Math.sin(dir) * along]; p = spin(spin(p, l[1], a2), l[0], a1); turn = a1 + a2; } }
    if (q.d > 0) { const e = q.d * s, w = q.a < 0 ? 0 : 1, body = wideAt(U.limb.wide, e / (k / U.limb.half) / 10, over !== swap ? 1 - w : w) * k / U.limb.half, mine = wideAt(r.u.wide, q.d / r.u.step, w) * s; if (mine > 1) { const f = 1 + (body / mine - 1) * smooth(q.d / r.long * 1.5) - 1; p = [p[0] - Math.sin(r.dir) * q.a * f, p[1] + Math.cos(r.dir) * q.a * f]; } }
    const b = want * q.hand; p = spin(p, r.W, b + turn0); turn += b + turn0; let X = at[0] + (p[0] - r.W[0]) * s * m, Y = at[1] + (p[1] - r.W[1]) * s;
    if (under && q.f >= 0 && !(r.how.thumb && q.f === 0)) { const [x0, y0, a, room] = under, d = (Y - y0) * Math.cos(a) - (X - x0) * Math.sin(a) + room; if (d > 0) { const less = d - 2 * room * (1 - Math.exp(-d / (2 * room))); X += less * Math.sin(a); Y -= less * Math.cos(a); } }
    v.set([X / page.w * 2 - 1, 1 - Y / page.h * 2, 0, 1, q.uv[0], q.uv[1], turn * m], n); n += 7; }
  page.mesh(part === 'front' ? r.u.front ?? r.u : r.u, v, r.tri, { light, side: m, tint, haze, al });
}
/** Where the finger tips of a hand lie on the page. */
export function tips({ name, at, fore, k, aim, over = false }) { const r = rig(name), s = k / r.u.half, m = over ? -1 : 1, t = (over ? wrap(Math.PI - fore - r.dir) : wrap(fore - r.dir)) + (aim === undefined ? 0 : wrap(aim - fore) * m); return r.f.map((l) => { const p = spin(l[2], r.W, t); return [at[0] + (p[0] - r.W[0]) * s * m, at[1] + (p[1] - r.W[1]) * s]; }); }
