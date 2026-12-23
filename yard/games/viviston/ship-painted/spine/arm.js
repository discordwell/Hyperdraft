// An arm cut out of a painting, that bends at shoulder, elbow, wrist and in every finger. Skin near a joint turns part of the way, so that nothing folds or tears.
import { U } from './units.js';
const F = (l) => l.map(([x, y]) => [x + 1200, y]), G = (l) => l.map(([x, y]) => [x - 320, y]);
/** Joints as they lie in the painting: root, elbow, wrist; each finger from its knuckle over its middle joint to its tip. `soft`: over how many pixels a joint bends. */
const RIG = {
  'arm-spread': { bones: F([[250, 172], [452, 188], [440, 362]]), fingers: [[[352, 408], [296, 430], [226, 464]], [[372, 478], [316, 548], [252, 606]], [[398, 496], [350, 586], [288, 634]], [[424, 505], [398, 588], [348, 634]], [[446, 505], [438, 570], [410, 612]]].map(F), soft: [60, 46, 30] },
  'arm-press': { bones: G([[975, -10], [1112, 112], [1072, 312]]), fingers: [[[1106, 366], [1124, 412], [1144, 460]], [[1012, 384], [956, 432], [922, 500]], [[986, 366], [930, 412], [900, 482]]].map(G), soft: [60, 46, 28] },
  'arm-fist': { bones: G([[1335, -10], [1432, 118], [1578, 262]]), fingers: [], soft: [60, 46, 28] },
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), ang = (a) => Math.atan2(a[1], a[0]), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const nearLine = (p, l) => { let best = 1e9; for (let i = 0; i < l.length - 1; i++) { const a = l[i], d = sub(l[i + 1], a), t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1])); best = Math.min(best, Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t)); } return best; };
const rigs = new Map();
function rig(name) {
  if (rigs.has(name)) return rigs.get(name); const u = U[name], r = RIG[name], at = (p) => [p[0] - u.x, p[1] - u.y], [S, E, W] = r.bones.map(at), fingers = r.fingers.map((f) => f.map(at)), nx = Math.ceil(u.w / 9), ny = Math.ceil(u.h / 9), pts = [], tri = [];
  // how far a place lies beyond a joint: across the line that halves the angle there
  const past = (p, a, j, b) => { const d1 = sub(j, a), d2 = sub(b, j), l1 = len(d1), l2 = len(d2), m = [d1[0] / l1 + d2[0] / l2, d1[1] / l1 + d2[1] / l2], l = len(m) || 1; return ((p[0] - j[0]) * m[0] + (p[1] - j[1]) * m[1]) / l; }, tipDir = fingers.length ? fingers[Math.min(1, fingers.length - 1)][0] : [W[0] + (W[0] - E[0]) * 0.5, W[1] + (W[1] - E[1]) * 0.5];
  for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) {
    const p = [(x / nx) * u.w, (y / ny) * u.h], hand = smooth(past(p, E, W, tipDir) / r.soft[2] / 2 + 0.5), fore = Math.max(hand, smooth(past(p, S, E, W) / r.soft[1] / 2 + 0.5)); let f = -1, w1 = 0, w2 = 0;
    if (fingers.length && hand > 0.95) { let best = 1e9; fingers.forEach((l, i) => { const d = nearLine(p, l); if (d < best) { best = d; f = i; } }); const l = fingers[f], back = [l[0][0] * 2 - l[1][0], l[0][1] * 2 - l[1][1]]; w1 = smooth(past(p, back, l[0], l[1]) / 30 + 0.35); w2 = smooth(past(p, l[0], l[1], l[2]) / 22 + 0.5) * w1; }
    pts.push({ p, uv: [x / nx, y / ny], fore, hand, f, w1, w2 });
  }
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x; tri.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const out = { u, S, E, W, fingers, pts, tri: new Uint32Array(tri), upper: len(sub(E, S)), lower: len(sub(W, E)) }; rigs.set(name, out); return out;
}
/** Puts an arm on the page: its root and its wrist where they are asked to be, the hand turned to `aim` (radians, 0 along the page), fingers `grip` 0 (as painted) to 1 (shut), below 0 spread further. `bend`: which side the elbow goes. */
export function arm(page, name, { root, wrist, k = 1, flip = false, bend = 1, aim, grip = 0, light = 1, tint, haze }) {
  const r = rig(name), m = flip ? -1 : 1, to = [(wrist[0] - root[0]) * m, wrist[1] - root[1]], far = len(to) / k, whole = r.upper + r.lower, long = clamp(far / whole / 0.985, 1, 1.45), up = r.upper * long, low = r.lower * long, d = clamp(far, Math.abs(up - low) + 4, up + low - 0.5);
  // two bones to a place: the shoulder's angle, then the elbow's
  const inner = Math.acos(clamp((up * up + d * d - low * low) / (2 * up * d), -1, 1)), aS = ang(to) - inner * bend, elbow = [Math.cos(aS) * up, Math.sin(aS) * up], reach = [Math.cos(ang(to)) * d, Math.sin(ang(to)) * d], aE = ang(sub(reach, elbow));
  const rS = ang(sub(r.E, r.S)), rE = ang(sub(r.W, r.E)), tS = wrap(aS - rS), tE = wrap(wrap(aE - rE) - tS), mid = r.fingers.length ? r.fingers[Math.min(2, r.fingers.length - 1)][1] : [r.W[0] + r.W[0] - r.E[0], r.W[1] + r.W[1] - r.E[1]], rH = ang(sub(mid, r.W)), want = aim === undefined ? 0 : wrap((flip ? Math.PI - aim : aim) - (rH + tS + tE));
  const v = new Float32Array(r.pts.length * 7), dirS = [Math.cos(rS), Math.sin(rS)], dirE = [Math.cos(rE), Math.sin(rE)]; let o = 0;
  const spin = (p, j, t) => { const c = Math.cos(t), s = Math.sin(t), x = p[0] - j[0], y = p[1] - j[1]; return [j[0] + c * x - s * y, j[1] + s * x + c * y]; };
  for (const q of r.pts) {
    let p = q.p, turn = 0;
    if (q.f >= 0 && grip !== 0) { const l = r.fingers[q.f], thumb = q.f === 0, inward = thumb ? -1 : 1, g = Math.max(grip, -0.4), a2 = inward * g * (thumb ? 0.35 : 0.75) * q.w2, a1 = inward * g * (thumb ? 0.55 : 0.42) * q.w1, short = 1 - 0.34 * Math.max(0, g) * q.w1, dir = ang(sub(l[2], l[0])); const x = p[0] - l[0][0], y = p[1] - l[0][1], along = (x * Math.cos(dir) + y * Math.sin(dir)) * (short - 1); p = [p[0] + Math.cos(dir) * along, p[1] + Math.sin(dir) * along]; p = spin(p, l[1], a2); p = spin(p, l[0], a1); turn += a1 + a2; }
    p = spin(p, r.W, want * q.hand); turn += want * q.hand;
    if (long > 1) { const x = (p[0] - r.E[0]) * dirE[0] + (p[1] - r.E[1]) * dirE[1], e = clamp(x, 0, r.lower) * (long - 1) * q.fore, thin = 1 - 0.35 * (long - 1) * (1 - q.hand); const px = p[0] - r.E[0] - dirE[0] * x, py = p[1] - r.E[1] - dirE[1] * x; if (q.fore > 0.5) p = [r.E[0] + dirE[0] * (x + e) + px * thin, r.E[1] + dirE[1] * (x + e) + py * thin]; else p = [p[0] + dirE[0] * e, p[1] + dirE[1] * e]; }
    p = spin(p, r.E, tE * q.fore); turn += tE * q.fore;
    if (long > 1) { const x = (p[0] - r.S[0]) * dirS[0] + (p[1] - r.S[1]) * dirS[1], e = (q.fore > 0.5 ? r.upper : clamp(x, 0, r.upper)) * (long - 1); p = [p[0] + dirS[0] * e, p[1] + dirS[1] * e]; }
    p = spin(p, r.S, tS); turn += tS;
    const X = root[0] + (p[0] - r.S[0]) * k * m, Y = root[1] + (p[1] - r.S[1]) * k; v.set([X / page.w * 2 - 1, 1 - Y / page.h * 2, 0, 1, q.uv[0], q.uv[1], turn * m], o); o += 7;
  }
  page.mesh(r.u, v, r.tri, { light, side: m, tint, haze });
  return { elbow: [root[0] + elbow[0] * k * m, root[1] + elbow[1] * k] };
}
