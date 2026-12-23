// The puppet itself: where each piece of her stands (meshes over the page's pixels), and the stills of the bench.
import { picture } from './gl.js';
import { DARK, FLESH, HERS, METAL, OWN } from './manner.js';
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** A sheet of nx by ny squares; `at(u, v)` says { p: place, right, up: which way the picture's own right and up run there (y up), h: [x, y, c] on her skin in the page's pixels }. */
export function sheet(nx, ny, at) {
  const v = new Float32Array((nx + 1) * (ny + 1) * 11), i = new Uint32Array(nx * ny * 6); let o = 0, k = 0;
  for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) { const u = x / nx, w = y / ny, a = at(u, w); v.set([a.p[0], a.p[1], ...(a.uv ?? [u, w]), a.right[0], a.right[1], a.up[0], a.up[1], a.h[0], a.h[1], a.h[2]], o); o += 11; }
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = y * (nx + 1) + x, b = a + 1, c = a + nx + 1, d = c + 1; i.set([a, b, c, b, d, c], k); k += 6; }
  return { v, i };
}
/** Which stroke runs through a place on an arm: aslant round it, bulging with its roundness, never quite even. */
const strokeAt = (s, q, w) => 0.86 * s + 0.55 * q * w + 0.40 * w * (1 - q * q) + 5 * Math.sin(s / 47) + 3 * Math.sin(s / 19 + q);
const still = { right: [1, 0], up: [0, 1] };
/** A picture laid flat on the page: middle, width in page pixels, turn in radians (the page's y runs down). */
export function board(pic, { x, y, w, turn = 0, flip = 1, squeeze = 1, fold = 1, id = 1, uv0 = [0.5, 0.5], ...rest }) {
  const h = (w * pic.h) / pic.w, c = Math.cos(turn), s = Math.sin(turn);
  // A hand counts its strokes on from where its arm leaves off at the wrist.
  const skinOf = (u, v) => { if (rest.arm === undefined) return [u * w, v * h, v * h + 0.10 * w * Math.pow((u - 0.5) * 2, 2)]; const S = (uv0[1] - v) * h, q = clamp((u - uv0[0]) * w / rest.arm, -1.7, 1.7); return [S, (u - uv0[0]) * w, strokeAt(S, q, rest.arm)]; };
  const knuckle = 0.44, down = (v, f) => (v < knuckle ? knuckle - uv0[1] + (v - knuckle) * mix(f, 1, smooth(knuckle - 0.12, knuckle, v) * 0.5) : v - uv0[1]);
  const make = (X, Y, C, S, fl, sq, fo) => sheet(sq * fo === 1 ? 2 : 40, sq * fo === 1 ? 2 : 40, (u, v) => { const narrow = mix(1, sq, smooth(0.75, 0.35, v)), a = (u - uv0[0]) * w * fl * narrow, b = down(v, fo) * h; return { p: [X + a * C - b * S, Y + a * S + b * C], uv: [u, v], right: [C * fl, -S * fl], up: [S, C], h: skinOf(u, v) }; });
  return { pic, id, mesh: make(x, y, c, s, flip, squeeze, fold), rest: { w, h, mesh: make(w * uv0[0], h * uv0[1], 1, 0, 1, 1, 1) }, ...rest };
}

/** A path: points it goes through, as places at even steps, with its own direction. */
export function path(points, n = 180) {
  const P = (i) => points[clamp(i, 0, points.length - 1)], fine = []; for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < 40; k++) { const t = k / 40, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); fine.push([f(0), f(1)]); } fine.push(P(points.length - 1));
  const len = [0]; for (let i = 1; i < fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1])); const L = len[len.length - 1], out = []; let j = 0;
  for (let i = 0; i <= n; i++) { const s = (L * i) / n; while (j < fine.length - 2 && len[j + 1] < s) j++; const t = clamp((s - len[j]) / (len[j + 1] - len[j] || 1)); out.push([mix(fine[j][0], fine[j + 1][0], t), mix(fine[j][1], fine[j + 1][1], t)]); }
  return { L, at: out.map((p, i) => { const a = out[Math.max(0, i - 5)], b = out[Math.min(n, i + 5)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const a2 = out[Math.max(0, i - 4)], b2 = out[Math.min(n, i + 4)], c1 = [p[0] - a2[0], p[1] - a2[1]], c2 = [b2[0] - p[0], b2[1] - p[1]], turn = Math.atan2(c1[0] * c2[1] - c1[1] * c2[0], c1[0] * c2[0] + c1[1] * c2[1]), run = (Math.hypot(...c1) + Math.hypot(...c2)) / 2 || 1; return { p, dir, bend: turn / run }; }) };
}
/** An arm along a path, thick at the shoulder, thin at the wrist, thinner the further it is drawn out from `rest`. Its strokes are counted from the wrist, so that new ones come in at the shoulder. `into`: how far it goes over into its hand. */
export function limb(pic, points, { wide, wrist, rest, id = 1, careful = true, tile = 700, into = 0, joint = false, held = true, ...more }) {
  const first = path(points), tip = first.at[first.at.length - 1], line = into > 0 ? path([...points, [tip.p[0] + tip.dir[0] * into, tip.p[1] + tip.dir[1] * into]]) : first, n = line.at.length - 1, to = (line.L - into) / line.L;
  // Past the wrist it runs out under the hand's own outline.
  const into2 = (t) => (into > 0 ? mix(1, 0.5, smooth(0, 0.7, ((t - 1) * first.L) / into)) : 1);
  const thin = Math.pow(clamp(rest / first.L, 0.35, 1.5), 0.45), half = (t) => { if (joint) { const T = [[0, 1.02], [0.2, 1.12], [0.36, 0.98], [0.48, 0.74], [0.53, 0.76], [0.64, 0.86], [0.78, 0.70], [0.92, 0.52], [1, 0.48]], x = Math.min(t, 1); let i = 1; while (i < T.length - 1 && T[i][0] < x) i++; const [a, b] = [T[i - 1], T[i]], w = mix(a[1], b[1], smooth(a[0], b[0], x)); return mix(w * wide, wrist, smooth(0.75, 1, x)) * into2(t); } const b = 0.13 * Math.exp(-Math.pow((t - 0.30) / 0.13, 2)) + 0.10 * Math.exp(-Math.pow((t - 0.70) / 0.12, 2)) - 0.08 * Math.exp(-Math.pow((t - 0.52) / 0.05, 2)); return mix(wide, wrist, Math.pow(Math.min(t, 1), 0.7)) * (1 + b) * into2(t); };
  const k = joint ? 1 : Math.max(1, Math.round(rest / tile)), U = (t) => { const u = Math.min(t, 0.999) * k; return Math.floor(u) % 2 ? 1 - (u % 1) : u % 1; }, hOf = (s, q, w) => [s, q * w, strokeAt(s, q, w)];
  const bent = sheet(n, 14, (u, v) => { const t = u / to, i = Math.round(u * n), a = line.at[i], w = half(t) * mix(thin, 1, smooth(0.7, 1, t)), q = (v - 0.5) * 2, nx = -a.dir[1], ny = a.dir[0]; let r = q * w;
    // On the inside of a sharp bend the skin is pushed together and never folds over itself.
    if (careful && a.bend !== 0 && r * a.bend > 0) { const R = 1 / Math.abs(a.bend); r = Math.sign(r) * R * (1 - Math.exp(-Math.abs(r) / R)); }
    return { p: [a.p[0] + nx * r, a.p[1] + ny * r], uv: [U(t), mix(0.03, 0.97, v)], right: [a.dir[0], -a.dir[1]], up: [-nx, ny], h: hOf(t > 1 || !held ? u * line.L - (line.L - into) : (t - 1) * rest, q, w) }; });
  const straight = sheet(n, 14, (u, v) => { const w = half(u), q = (v - 0.5) * 2; return { p: [u * rest, wide * 1.15 + q * w], uv: [U(u), mix(0.03, 0.97, v)], right: [1, 0], up: [0, 1], h: hOf(u * rest - rest, q, w) }; });
  const laid = sheet(n, 14, (u, v) => { const a = line.at[Math.round(u * n)], r = (v - 0.5) * 2 * wide * 1.15 * mix(thin, 1, smooth(0.7, 1, u)); return { p: [a.p[0] - a.dir[1] * r, a.p[1] + a.dir[0] * r], uv: [u, v], ...still, h: [0, 0, 0] }; });
  return { pic, id, mesh: bent, laid, rest: { w: rest, h: wide * 2.3, mesh: straight }, end: line.at[Math.round(to * n)], join: into, matter: FLESH, ...more };
}
/** A hand at the end of an arm, its wrist as wide as the arm's end. */
export function hand(pic, end, { wrist, id = 1, turn = 0, flip = 1, ...more }) {
  const w = (wrist / pic.wrist.half) * pic.w, a = Math.atan2(end.dir[1], end.dir[0]) + Math.PI / 2 + turn; return board(pic, { x: end.p[0], y: end.p[1], w, turn: a, flip, id, uv0: [pic.wrist.x / pic.w, 0.972], arm: wrist, matter: FLESH, cuff: 1, ...more });
}
/** An arm with two bones: straight above and below an elbow that lies in the middle of it, where the picture has one. `slack` lets the bones sag. */
export const jointed = ([a, e, w], slack = 0) => { const on = (p, q, t, d = 0) => [mix(p[0], q[0], t), mix(p[1], q[1], t) + d * slack]; return [a, on(a, e, 0.45, 1), on(a, e, 0.80, 0.5), [(on(a, e, 0.90)[0] + on(e, w, 0.10)[0] + e[0]) / 3, (on(a, e, 0.90)[1] + on(e, w, 0.10)[1] + e[1]) / 3], on(e, w, 0.20, 0.5), on(e, w, 0.55, 1), w]; };
/** An arm with its hand: finished pictures with the hand laid over the arm's end, or one skin that goes over from the one into the other. */
function reach(skin, handPic, points, redo, { id, lengths, fold = 1, squeeze = 1, turn = 0, wrist, shift = 0, relitHand = 0.55, ...o }) {
  if (lengths) { const L = path(points).L; o.rest = lengths.reduce((a, b) => (Math.abs(Math.log(b / L)) < Math.abs(Math.log(a / L)) ? b : a)); }
  const arm = limb(skin, points, { ...o, wrist, id, careful: redo, into: redo ? wrist * 1.5 : 0, relit: 0.78, shift }), h = hand(handPic, arm.end, { wrist: wrist * 0.98, id: redo ? id : id + 1, turn, shift, relit: relitHand, sheetPx: o.sheetPx, fold, squeeze }); return redo ? [h, arm] : [arm, h];
}
/** Her body: one sheet that swims, breathes and spreads its ribs (`whole`), or three cut layers with a movement of their own. */
export function body(pic, { x, y, w, swim = 1, breath = 0, spread = 0, id = 40, whole = true, ...more }) {
  const h = (w * pic.h) / pic.w, k = w / pic.w, at = (band) => (u, v) => {
    const s = 1 - u, wave = (q) => swim * w * (0.004 * Math.sin(1.1 - q * 4.2) + 0.030 * q * q * q * Math.sin(2.4 - q * 4.2)), tilt = (wave(s + 0.01) - wave(s - 0.01)) / (0.02 * w); let X = (u - 0.5) * w, Y = (v - 0.5) * h;
    const belly = smooth(0.52, 0.75, v) * smooth(0.12, 0.35, u) * smooth(1.0, 0.75, u); if (band === 0) { Y += breath * belly; X += spread * Math.exp(-Math.pow((u - 0.5) / 0.05, 2) * 0.5) * Math.sign(u - 0.5) * smooth(0, 0.02, Math.abs(u - 0.5)) * smooth(0.36, 0.42, v) * smooth(0.68, 0.6, v); }
    if (band === 3) Y += breath * smooth(0.1, 0.4, u); if (band === 2) { X += spread * 0.5; Y += breath * 0.45; }
    const c = Math.cos(tilt), z = Math.sin(tilt); return { p: [x + X + z * Y, y + Y * c + wave(s)], uv: [u, v], right: [c, z], up: [-z, c], h: [u * w, v * h, u * w + 0.10 * h * Math.pow((v - 0.5) * 3.4, 2) * (u < 0.72 ? 1 : -1)] }; };
  const flat = sheet(2, 2, (u, v) => ({ p: [u * w, v * h], uv: [u, v], ...still, h: [u * w, v * h, u * w + 0.10 * h * Math.pow((v - 0.5) * 3.4, 2)] })), one = (band) => ({ pic, id, mesh: sheet(160, 60, at(band)), rest: { w, h, mesh: sheet(60, 60, (u, v) => ({ p: [u * w, v * h], uv: [u, v], ...still, h: [u * w, v * h, u * w + 0.10 * h * Math.pow((v - 0.5) * 3.4, 2) * (u < 0.72 ? 1 : -1)] })) }, band, ...more });
  void flat; return { k, layers: whole ? [one(0)] : [one(1), one(3), one(2)], to: (px, py) => { const u = px / pic.w, v = py / pic.h; return at(0)(u, v).p; } };
}
export const BAYS = { x: [540, 663, 777, 900, 1027, 1160, 1287, 1416], w: 116, y: [459, 559], h: 88 };
const INNER = [0.07, 0.03, 0.84, 0.97], BOX = ['moss', 'brick', 'mustard', 'blue', 'white', 'plum'];

/** The whole of her with five arms: `how` 'painted' (each piece a finished picture, bent) or 'redrawn' (strokes and contour drawn on her as she stands). */
export async function flank(W, H, how, { joint = true } = {}) {
  const redo = how === 'redrawn', [fish, skin, foe, ...boxes] = await Promise.all([picture('body-0', 16, 2.6), picture('arm-pale', 14, 2.4), picture('lighter', 12, 2.4), ...BOX.map((b) => picture(`box-${b}`, 8, 1.8))]);
  const items = [], b = body(fish, { x: W * 0.5, y: H * 0.735, w: W * 0.93, breath: 9, spread: 10, whole: redo, slits: [[0.42, 0.665, 0.75, 0], [0.645, 0.68, 0.35, 0]], relit: 0.45, sheetPx: 1.4 }), k = b.k;
  const back = b.to(980, 505); items.push(board(boxes[0], { x: back[0], y: back[1], w: 1010 * k, matter: DARK, id: 2, squeeze: 1, uv0: [0.5, 0.5], only: [0.02, 0.36, 0.98, 0.64], fade: 1 }));
  BAYS.x.forEach((x, i) => BAYS.y.forEach((y, j) => { const p = b.to(x, y), n = (i * 2 + j) * 5 % 6; if (i === 4 && j === 1) return; items.push(board(boxes[n], { x: p[0] + 3, y: p[1] + 2, w: BAYS.w * k * 0.97, matter: OWN, only: INNER, id: 5 + i * 2 + j, turn: ((i * 7 + j * 3) % 5 - 2) * 0.008, relit: 0.2 })); }));
  const ship = { x: W * 0.565, y: H * 0.17, w: 420 }; const catchIt = board(foe, { ...ship, turn: -0.06, matter: METAL, id: 60, relit: 0.35 });
  const arms = [ // from which place on her back, its elbow, its wrist; the hand; without a joint: the old hoses
    { from: [430, 420], by: [[300, 470], [215, 330]], to: [[352, 392], [218, 300]], hand: 'plain-open', turn: -0.1 }, { from: [640, 392], by: [[600, 420], [470, 300], [490, 160]], to: [[438, 350], [500, 165]], hand: 'net-open' },
    { from: [900, 392], by: [[850, 380], [800, 250], [900, 205]], to: [[742, 330], [905, 210]], hand: 'plain-shut', front: true }, { from: [1230, 392], by: [[1190, 420], [1290, 300], [1155, 215]], to: [[1335, 372], [1128, 238]], hand: 'fist-shut', front: true },
    { from: [1480, 400], by: [[1400, 430], [1520, 380], [1590, 270]], to: [[1500, 432], [1600, 262]], hand: 'seam-open', turn: 0.1 },
  ];
  const sinew = joint ? await picture('arm-sinew', 7, 3) : skin, drawn = []; for (const [i, a] of arms.entries()) { const r0 = b.to(a.from[0], a.from[1]), root = [r0[0], r0[1] + 26], by = (joint ? a.to : a.by).map(([x, y]) => [x * W / 1728, y * H / 934]); drawn.push({ front: a.front, list: reach(sinew, await picture(a.hand, 9, 2.4), joint ? jointed([root, ...by]) : [root, ...by], redo, { wide: joint ? 36 : 40, wrist: joint ? 19 : 20, rest: 330, joint, swell: joint ? 9 : 0, id: 70 + i * 2, turn: a.turn, sheetPx: 2.4 }) }); }
  return [...items, ...drawn.filter((a) => !a.front).flatMap((a) => a.list), catchIt, ...drawn.filter((a) => a.front).flatMap((a) => a.list), ...b.layers];
}
/** One arm near by in four positions: at rest, drawn out to nearly twice its length, holding hard with a sharp elbow, tired. `how` 'cuts': painted finished at four lengths, and the nearest is taken. */
export async function fourArms(W, H, how, { joint = false, near = 1 } = {}) {
  const redo = how === 'redrawn', skin = await (joint ? picture('arm-sinew', 7, 3) : picture('arm-pale', 14, 2.4)), S = W / 4, items = [], poses = [
    { pts: [[0.16, 1.08], [0.34, 0.86], [0.42, 0.50]], bones: [[0.20, 1.12], [0.24, 0.80], [0.44, 0.52]], turn: -0.2, hand: 'plain-open' }, { pts: [[-0.16, 1.10], [0.10, 0.88], [0.46, 0.60], [0.72, 0.42]], bones: [[-0.16, 1.12], [0.30, 0.78], [0.72, 0.42]], hand: 'net-open' },
    { pts: [[0.16, 1.08], [0.12, 0.76], [0.78, 0.76], [0.60, 0.44]], bones: [[0.02, 1.10], [0.80, 0.84], [0.56, 0.46]], hand: 'plain-shut' }, { pts: [[0.20, 1.10], [0.24, 0.50], [0.52, 0.22], [0.74, 0.46], [0.76, 0.62]], bones: [[0.10, 1.10], [0.42, 0.24], [0.66, 0.60]], hand: 'plain-shut', turn: 0.45, shift: -0.12, slack: 14 * near }];
  for (const [i, a] of poses.entries()) { const on = (l) => l.map(([x, y]) => [(i + x) * S, y * H]); items.push(...reach(skin, await picture(a.hand, 9, 2.4), joint ? jointed(on(a.bones), a.slack) : on(a.pts), redo, { wide: 52 * near, wrist: 25 * near, rest: 300 * near, turn: a.turn, ...(how === 'cuts' ? { lengths: [240, 340, 480, 680] } : {}), id: 10 + i * 2, shift: a.shift, tile: 430, joint, swell: joint ? 14 * near : 0, sheetPx: 2 })); }
  return items;
}
/** One arm at a moment of a movement, `t` 0 to 1: it reaches out, takes hold, is drawn back and tires. */
export async function moving(W, H, how, { t, held = true, near = 1 }) {
  const skin = await picture('arm-sinew', 7, 3), keys = [[0, [0.26, 0.80], [0.40, 0.60]], [0.42, [0.50, 0.70], [0.70, 0.44]], [0.55, [0.51, 0.69], [0.72, 0.42]], [0.8, [0.66, 0.84], [0.56, 0.52]], [1, [0.66, 0.85], [0.55, 0.53]]];
  let i = 1; while (i < keys.length - 1 && keys[i][0] < t) i++; const [a, b] = [keys[i - 1], keys[i]], e = smooth(a[0], b[0], t), at = (k) => [mix(a[k][0], b[k][0], e) * W, mix(a[k][1], b[k][1], e) * H], points = jointed([[0.10 * W, 1.12 * H], at(1), at(2)]), [name, fold, squeeze] = HOLD[t < 0.44 ? 0 : t < 0.5 ? 1 : t < 0.56 ? 2 : 3];
  const items = reach(skin, await picture(name, 9, 2.4), points, how === 'redrawn', { wide: 46 * near, wrist: 23 * near, rest: 300 * near, id: 10, joint: true, swell: 13 * near, sheetPx: 2, held, fold, squeeze }); items.line = path(points); return items;
}
/** The four drawings of one hand that a grip needs, made of the two there are: open, closing, half shut, shut. Fold: how much of the fingers' length is seen; squeeze: how near they stand. */
export const HOLD = [['plain-open', 1, 1], ['plain-open', 0.62, 0.86], ['plain-shut', 1, 1], ['plain-shut', 0.52, 0.80]];
/** One hand between open and shut. */
export const HANDS = {
  open: async (W, H) => [handAt(await picture('plain-open', 9, 2.4), W, H)], shut: async (W, H) => [handAt(await picture('plain-shut', 9, 2.4), W, H)],
  fade: async (W, H) => [handAt(await picture('plain-open', 9, 2.4), W, H, { al: 0.62 }), handAt(await picture('plain-shut', 9, 2.4), W, H, { al: 0.62 })],
  squeezed: async (W, H) => [handAt(await picture('plain-open', 9, 2.4), W, H, { squeeze: 0.55 })],
};
const handAt = (pic, W, H, o = {}) => hand(pic, { p: [W * 0.5, H * 1.02], dir: [0, -1] }, { wrist: 24, relit: 0.55, sheetPx: 2, ...o });
/** Where staples and tongues of skin hold the piece: x, y from its middle in its widths, and which way they run (from her skin inward). */
const STITCHES = [[-0.40, -0.10, 0], [-0.40, 0.08, 0.1], [-0.27, 0.27, -1.2], [-0.08, 0.31, -1.6], [0.12, 0.28, -1.7], [0.30, 0.20, -2.3], [0.42, 0.0, 3.1], [0.33, -0.20, 2.3], [0.10, -0.27, 1.6], [-0.10, -0.28, 1.5], [-0.28, -0.24, 0.9]];
/** A piece of somebody's ship on her flank beside an open rib: laid on her (`painted`), or grown in: her skin over its edge, tendons across it. */
export async function graft(W, H, how) {
  const redo = how === 'redrawn', [fish, skin, piece, box, white] = await Promise.all([picture('body-0', 16, 2.6), picture('arm-pale', 14, 2.4), picture('piece', 7, 2), picture('box-brick', 8, 1.8), picture('box-white', 8, 1.8)]), w = 2560, k = w / 2048;
  const b = body(fish, { x: W * 0.5 - (1010 - 1024) * k, y: H * 0.5 - (640 - 512) * k, w, breath: 0, spread: 0, swim: 0, whole: true, slits: [[0.432, 0.668, 0.95, 0]], relit: 0.45, shift: 0.16, sheetPx: 1 }), items = [];
  for (const [i, x] of [777, 900, 1027, 1160].entries()) { const p = b.to(x, 559); items.push(board(i % 2 ? white : box, { x: p[0], y: p[1], w: BAYS.w * k, matter: OWN, only: INNER, id: 5 + i, relit: 0.2 })); }
  const at = b.to(1085, 672), turn = -0.10, wide = 205; items.push(...b.layers, board(piece, { x: at[0], y: at[1], w: wide, turn, matter: METAL, id: 45, relit: 0.35, grown: redo ? 0.55 : 0, sheetPx: 2 }));
  if (redo) for (const [i, [x, y, a]] of STITCHES.entries()) { const X = x * wide, Y = y * wide, c = Math.cos(turn), z = Math.sin(turn), m = [at[0] + X * c - Y * z, at[1] + X * z + Y * c], d = [Math.cos(a + turn), Math.sin(a + turn)], skinned = i % 3 === 1, l = skinned ? 24 : 13; items.push(limb(skin, [[m[0] - d[0] * l, m[1] - d[1] * l], [m[0] + d[1] * 2, m[1] - d[0] * 2], [m[0] + d[0] * l, m[1] + d[1] * l]], { wide: skinned ? 8 : 2.6, wrist: skinned ? 1.6 : 2.2, rest: l * 2, id: 46 + i, relit: 0.8, matter: skinned ? FLESH : METAL, fade: 1 })); }
  return items;
}
const somebody = (p, W, H, shift = 0.10) => board(p, { x: W / 2, y: H / 2, w: (H * 0.96 * p.w) / p.h, matter: OWN, id: 5, relit: 0, shift, swell: 34 });
/** What else stands on the screen of a fight, from the pictures the game has: a ship of the Melk, one of the Court, a part, somebody aboard. */
export const THINGS = {
  melk: async (W, H) => [board(await picture('lighter', 6, 1.7), { x: W / 2, y: H / 2, w: W * 0.94, matter: METAL, id: 5, relit: 0.35, shift: 0.14, swell: 26 })],
  court: async (W, H) => [board(await picture('court2', 5, 1.5), { x: W / 2, y: H / 2, w: W * 0.94, matter: METAL, id: 5, relit: 0.3, shift: 0.32, swell: 26 })],
  part: async (W, H) => [board(await picture('bootScraper', 7, 2.2), { x: W / 2, y: H / 2, w: W * 0.92, matter: HERS, id: 5, relit: 0, shift: 0.04, swell: 40 })],
  person: async (W, H) => [somebody(await picture('ngaire', 4, 1.6), W, H)], dark: async (W, H) => [somebody(await picture('pim', 4, 1.6), W, H, 0.16)],
};
/** One hand near by, in the four drawings of a grip. */
export async function grip(W, H) { const out = []; for (const [i, [name, fold, squeeze]] of HOLD.entries()) out.push(hand(await picture(name, 7, 2), { p: [W * (0.125 + i * 0.25), H * 1.03], dir: [0, -1] }, { wrist: 45, relit: 0.55, sheetPx: 2, fold, squeeze, id: 5 + i })); return out; }
