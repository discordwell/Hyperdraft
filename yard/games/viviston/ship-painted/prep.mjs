// Turns the painted cut-outs of her arms and hands into what they are drawn from: for each picture a colour (WebP with alpha, the colour carried out past the edge so that no
// dark halo shows) and a relief (four grey tiles: normal x, normal y, height, thinness). The ships of the others: craft.mjs. Needs ImageMagick with WebP.
//   node prep.mjs <folder with webp/hand> [name ...]
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { hands, painter } from './hands.mjs';
import { art, blur, clamp, close, filled, im, inflate, load, put, resize, smooth } from './pix.mjs';
import { ball, forge } from './stand.mjs';
const from = process.argv[2], only = process.argv.slice(3);
if (from === undefined) throw new Error('say where the pictures are');
/** Normal, height and thinness of a cut-out, out of its outline and its own light. `slab`: how thick at the most, in shares of its width: a hard thing with flat faces, not a round one. */
function relief(p, { slab, fine = 1, scale = 2 } = {}) {
  const w = Math.round(p.w / scale), h = Math.round(p.h / scale), a = new Float32Array(p.w * p.h), lum = new Float32Array(p.w * p.h);
  for (let i = 0; i < a.length; i++) { a[i] = p.d[i * 4 + 3] / 255; lum[i] = (0.3 * p.d[i * 4] + 0.55 * p.d[i * 4 + 1] + 0.15 * p.d[i * 4 + 2]) / 255; }
  const A = resize(blur(a, p.w, p.h, scale / 2), p.w, p.h, w, h), L = resize(blur(lum, p.w, p.h, scale / 2), p.w, p.h, w, h);
  const full = filled(A, w, h), sw = w >> 1, sh = h >> 1; let H = resize(inflate(resize(blur(full, w, h, 1), w, h, sw, sh), sw, sh), sw, sh, w, h).map((x) => x * 2);
  H = blur(H, w, h, 2); const own = blur(resize(inflate(resize(A, w, h, sw, sh), sw, sh), sw, sh, w, h).map((x) => x * 2), w, h, 1.5);
  const k = w / 1024, l1 = blur(L, w, h, 1 * k), l2 = blur(L, w, h, 5 * k), l3 = blur(L, w, h, 18 * k), wt = blur(A, w, h, 5 * k), wt3 = blur(A, w, h, 18 * k), T = new Float32Array(w * h), Z = new Float32Array(w * h); let top = 1;
  for (let i = 0; i < T.length; i++) {
        // Where the body has holes, what stands between them is round by its own width as well as by the whole's.
    const round = slab ? slab * w * (1 - Math.exp(-H[i] / (slab * w))) : H[i], rib = Math.min(own[i], 14 * k) * 0.9; Z[i] = round; if (round > top) top = round;
    T[i] = round * 0.8 + rib * (H[i] - own[i] > 3 ? 1 : 0.2) + fine * k * (15 * (l1[i] - l2[i] / Math.max(0.2, wt[i]) * Math.min(1, wt[i])) + 26 * (l2[i] / Math.max(0.2, wt[i]) - l3[i] / Math.max(0.2, wt3[i])) * smooth(0.3, 0.9, wt[i]));
  }
  const out = new Uint8ClampedArray(w * 2 * h * 2 * 4).fill(255), set = (tx, ty, x, y, v) => { const o = ((ty * h + y) * w * 2 + tx * w + x) * 4; out[o] = out[o + 1] = out[o + 2] = v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, e = (dx, dy) => T[clamp(y + dy, 0, h - 1) * w + clamp(x + dx, 0, w - 1)];
    const gx = (e(1, 0) - e(-1, 0)) / 2 + (e(1, 1) - e(-1, 1) + e(1, -1) - e(-1, -1)) / 8, gy = (e(0, 1) - e(0, -1)) / 2 + (e(1, 1) - e(1, -1) + e(-1, 1) - e(-1, -1)) / 8, sx = gx / 1.5, sy = gy / 1.5, n = Math.hypot(sx, sy, 1);
    set(0, 0, x, y, 127.5 - (127 * sx) / n); set(1, 0, x, y, 127.5 + (127 * sy) / n); set(0, 1, x, y, (255 * Z[i]) / top);
    set(1, 1, x, y, 255 * clamp(Math.exp(-(T[i] / k) / 26) * 0.75) * smooth(0.1, 0.6, A[i]));
  }
  let peak = 0, px = 0.5, py = 0.5; for (let i = 0; i < Z.length; i++) { const x = (i % w) / w, y = ((i / w) | 0) / h, z = Z[i] * smooth(0.98, 0.75, y); if (z > peak) { peak = z; px = x; py = y; } }
  return { pic: { w: w * 2, h: h * 2, d: out }, top: top / w, palm: [px, py, peak / w] };
}
/** Where a hand's wrist leaves the picture: its middle, how far down, half its width. */
function wristOf({ w, h, d }, [, palmY, palmR]) {
  const row = (y) => { let a = -1, b = -1, best = [0, 0]; for (let x = 0; x <= w; x++) { const on = x < w && d[(y * w + x) * 4 + 3] > 128; if (on && a < 0) a = x; if (!on && a >= 0) { b = x; if (b - a > best[1] - best[0]) best = [a, b]; a = -1; } } return best; };
  let y = h - 1; while (y > h / 2 && row(y)[1] - row(y)[0] < w * 0.05) y--; y = Math.min(Math.max(0, y - Math.round(h * 0.05)), Math.round((palmY + Math.min(0.17, palmR) * 1.9) * h)); const [a, b] = row(y); return [(a + b) / 2 / w, y / h, (b - a) / 2 / w];
}
/** A picture that runs off both ends, seen as if it went on mirrored: so its shape does not close there. */
function reliefOn(p, opts) {
  const pad = p.w >> 2, W = p.w + pad * 2, d = new Uint8ClampedArray(W * p.h * 4); for (let y = 0; y < p.h; y++) for (let x = 0; x < W; x++) { let u = x - pad; if (u < 0) u = -1 - u; if (u >= p.w) u = 2 * p.w - 1 - u; for (let k = 0; k < 4; k++) d[(y * W + x) * 4 + k] = p.d[(y * p.w + u) * 4 + k]; }
  const r = relief({ w: W, h: p.h, d }, opts), w = p.w >> 1, h = p.h >> 1, RW = r.pic.w, o = new Uint8ClampedArray(w * 2 * h * 2 * 4);
  for (let y = 0; y < h * 2; y++) for (let x = 0; x < w * 2; x++) { const u = x < w ? x + (pad >> 1) : x - w + (RW >> 1) + (pad >> 1); for (let k = 0; k < 4; k++) o[(y * w * 2 + x) * 4 + k] = r.pic.d[(y * RW + u) * 4 + k]; }
  return { ...r, pic: { w: w * 2, h: h * 2, d: o } };
}
function finish(kind, name, p, opts = {}) {
  const r = opts.runs ? reliefOn(p, opts) : relief(p, opts), hand = kind === 'hand' && !name.startsWith('arm') ? { hand: [...wristOf(p, r.palm), ...r.palm].map((x) => +x.toFixed(4)) } : {};
  put(kind, name, p, r.pic, { top: +r.top.toFixed(4), ...hand, ...(opts.say ?? {}) });
}
const wanted = (key) => only.length === 0 || only.some((o) => key.includes(o));
/** A painting, as it was delivered; null while there is none. */
const found = (kind, name) => [`webp/${kind}/${name}.webp`, `${kind}/${name}.png`].map((f) => join(from, f)).find((f) => existsSync(f)) ?? null;

/** A picture's light put into other colours: her flesh, bone, or black steel. */
const RAMP = { flesh: [[20, 12, 16], [80, 58, 65], [152, 125, 129], [208, 187, 184], [250, 242, 236]], bone: [[20, 14, 12], [84, 68, 56], [154, 134, 112], [212, 198, 174], [250, 244, 230]], white: [[22, 27, 30], [86, 95, 100], [158, 168, 171], [216, 223, 224], [251, 253, 253]], steel: [[2, 3, 4], [14, 17, 21], [38, 46, 54], [104, 122, 136], [214, 232, 242]] };
function grade(p, name, much = 0.85, gamma = 1, lift = 1) {
  const R = RAMP[name]; for (let i = 0; i < p.d.length; i += 4) { const l = clamp(Math.pow((0.3 * p.d[i] + 0.55 * p.d[i + 1] + 0.15 * p.d[i + 2]) / 255, gamma) * lift) * 3.999, j = Math.floor(l), f = l - j; for (let k = 0; k < 3; k++) p.d[i + k] = p.d[i + k] * (1 - much) + (R[j][k] * (1 - f) + R[j + 1][k] * f) * much; }
  return p;
}
const rand = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j); return (rand(i, j) * (1 - f) + rand(i + 1, j) * f) * (1 - g) + (rand(i, j + 1) * (1 - f) + rand(i + 1, j + 1) * f) * g; };
// ---- arms: made straight and even, so that the ribbon they are drawn on gives them their outline. Hands: the wrist is at the bottom, in the middle.
const HANDS = ['plain', 'claw', 'clamp', 'maw', 'hook', 'seam', 'sling', 'tongue', 'coil', 'net', 'small', 'fist', 'eye', 'gun', 'shield', 'bell', 'jaw'];
const painted = join(art, 'hand/arm-pale.webp'), skin = existsSync(painted) ? (() => { const { w, h, d } = load(painted, 640, 160), l = Float32Array.from({ length: w * h }, (_, i) => (0.3 * d[i * 4] + 0.55 * d[i * 4 + 1] + 0.15 * d[i * 4 + 2]) / 255), wide = blur(l, w, h, 26); return { w, h, l: l.map((x, i) => x / Math.max(0.05, wide[i])) }; })() : undefined;
const lit = forge({ im, inflate, blur, RAMP, noise, smooth, clamp, skin });
const even = (p, W, H, much = 1.04) => {
  const { w, h, d } = p, top = new Float32Array(w), low = new Float32Array(w); let a = 0, b = h - 1;
  for (let x = 0; x < w; x++) { let t = -1, l = -1; for (let y = 0; y < h; y++) if (d[(y * w + x) * 4 + 3] > 128) { if (t < 0) t = y; l = y; } if (t >= 0) { a = t; b = l; } top[x] = a; low[x] = b; }
  const T = blur(top, w, 1, 24), L = blur(low, w, 1, 24), out = new Uint8ClampedArray(W * H * 4);
  for (let x = 0; x < W; x++) { const u = Math.min(w - 1, Math.round((x * w) / W)), m = (T[u] + L[u]) / 2, r = ((L[u] - T[u]) / 2) * much; for (let y = 0; y < H; y++) { const v = clamp(Math.round(m + ((y + 0.5) / H * 2 - 1) * r), 0, h - 1); for (let k = 0; k < 4; k++) out[(y * W + x) * 4 + k] = d[(v * w + u) * 4 + k]; } }
  return { w: W, h: H, d: out };
};
/** The forearm of the painted hand, laid along, and laid on again the other way round, so that arm and hand are one skin. */
function forearm() {
  const src = load(found('hand', 'plain-open'), 1024, 1024), L = 372, H = 1024, p = { w: L, h: H, d: new Uint8ClampedArray(L * H * 4) }; for (let x = 0; x < L; x++) for (let y = 0; y < H; y++) for (let k = 0; k < 4; k++) p.d[(y * L + x) * 4 + k] = src.d[((H - 6 - x) * 1024 + y) * 4 + k];
  const one = even(p, 580, 256, 0.90), out = { w: 1024, h: 256, d: new Uint8ClampedArray(1024 * 256 * 4) };
  for (let y = 0; y < 256; y++) for (let x = 0; x < 1024; x++) { const t = smooth(-0.12, 0.12, (x - 512) / 136 + (noise(x / 30, y / 22) - 0.5) * 0.9), a = (y * 580 + Math.min(579, x)) * 4, b = ((255 - y) * 580 + Math.min(579, 1023 - x)) * 4; for (let k = 0; k < 4; k++) out.d[(y * 1024 + x) * 4 + k] = one.d[a + k] * (1 - t) + one.d[b + k] * t; }
  return out;
}
/** The arm is a limb of the ship herself in her own light (`node ship/bake.mjs skin <folder>`): as dark here as her hands are painted. */
const DIM = [0.84, 0.80, 0.80], dimmed = (p) => { for (let i = 0; i < p.d.length; i++) if ((i & 3) !== 3) p.d[i] = p.d[i] * DIM[i & 3]; return p; };
const armOf = (n) => { const file = found('hand', n); if (file === null) return n === 'arm-pale' ? forearm() : null; const p = even(load(file, 2048, 512), 1024, 256); return n === 'arm-pale' ? dimmed(p) : p; };
for (const n of ['arm-pale', 'arm-metal']) { if (!wanted(n)) continue; const p = armOf(n); if (p !== null) finish('hand', n, p, { runs: true, say: found('hand', n) === null ? { stand: true } : { painted: true } }); }
/** A piece of a painting laid on another: its root (rx, ry in its own shares) at (x, y), so many pictures large, turned, and perhaps mirrored. */
function lay(on, piece, x, y, size, turn, { rx = 0.5, ry = 0.95, flip = 1, under = false } = {}) {
  const { w, h, d } = on, c = Math.cos(turn), n = Math.sin(turn);
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const dx = (X / w - x) / size, dy = (Y / h - y) / size, u = (dx * c + dy * n) * flip + rx, v = -dx * n + dy * c + ry; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
    const j = (Math.floor(v * piece.h) * piece.w + Math.floor(u * piece.w)) * 4, i = (Y * w + X) * 4, a = piece.d[j + 3] / 255, b = d[i + 3] / 255; if (a <= 0) continue;
    const t = under ? (a * (1 - b)) / Math.max(1e-3, a * (1 - b) + b) : a; for (let k = 0; k < 3; k++) d[i + k] = b <= 0 ? piece.d[j + k] : d[i + k] * (1 - t) + piece.d[j + k] * t; d[i + 3] = 255 * (a + b - a * b);
  }
}
const copy = (p) => ({ ...p, d: p.d.slice() });
// ---- hands: as painted; closed from the open painting where there is no closed one; and the few looks nobody has painted, on the plain hand's palm.
const S = 768, P = painter({ smooth, clamp, S }), kept = new Map(), once = (k, f) => { if (!kept.has(k)) kept.set(k, f()); return copy(kept.get(k)); };
const painting = (name) => once(name, () => load(found('hand', name), S, S)), arm = (n) => once(n, () => armOf(n));
/** The wrist and the palm (x, y, half its width each), where the picture alone doesn't tell. */
const SEAT = { coil: [0.47, 0.95, 0.12, 0.47, 0.40, 0.115], hook: [0.483, 0.66, 0.098, 0.475, 0.49, 0.137] };
const seatOf = (n) => { const p = painting(`${n}-open`); return (SEAT[n] ?? (() => { const { palm } = relief(copy(p)); return [...wristOf(p, palm), ...palm]; })()).map((x) => +x.toFixed(4)); };
const make = found('hand', 'plain-open') !== null && found('hand', 'plain-shut') !== null && found('hand', 'claw-open') !== null && found('hand', 'clamp-open') !== null && found('hand', 'arm-dark') !== null ? () => hands({ P, plain: painting('plain-open'), grip: painting('plain-shut'), claw: painting('claw-open'), clamp: painting('clamp-open'), dark: arm('arm-dark'), pale: arm('arm-pale'), lit, grade, S, ball }) : null;
for (const n of HANDS) for (const how of ['open', 'shut']) {
  const name = `${n}-${how}`; if (!wanted(name)) continue;
  if (found('hand', name) !== null) finish('hand', name, painting(name), { say: { painted: true, hand: seatOf(n) } });
  else if (found('hand', `${n}-open`) !== null) { const hand = seatOf(n); finish('hand', name, P.shut(n, painting(`${n}-open`), hand.slice(3)), { say: { folded: true, hand } }); }
  else { const f = make?.()[n]; if (f !== undefined) finish('hand', name, f(how === 'shut' ? 1 : 0), { say: { made: true, hand: seatOf('plain') } }); }
}
close();
