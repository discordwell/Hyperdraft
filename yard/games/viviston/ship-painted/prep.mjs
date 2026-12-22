// Turns the painted cut-outs into what her arms and the Orders' ships are drawn from: for each picture a colour (WebP with alpha, the colour carried out past the edge so that no
// dark halo shows) and a relief (four grey tiles: normal x, normal y, height, thinness). Needs ImageMagick with WebP.
//   node prep.mjs <folder with webp/hand webp/foe (and concept/ for the stand-ins)> [name ...]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hands, painter } from './hands.mjs';
import { KITS, PIECES, ball, forge } from './stand.mjs';
const here = dirname(fileURLToPath(import.meta.url)), art = join(here, '../art'), from = process.argv[2], only = process.argv.slice(3);
if (from === undefined) throw new Error('say where the pictures are');
const im = (args, input) => execFileSync('convert', ['-limit', 'thread', '2', ...args], { input, maxBuffer: 1 << 29 });
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function load(file, w, h, crop, turn = 0) {
  const args = [file, ...(crop ? ['-crop', crop, '+repage'] : []), ...(turn ? ['-background', '#04080c', '-rotate', String(turn), '-gravity', 'center', '-crop', '70%x70%+0+0', '+repage'] : []), '-resize', `${w}x${h}!`, '-depth', '8', 'rgba:-'];
  return { w, h, d: new Uint8ClampedArray(im(args)) };
}
const save = (file, { w, h, d }, q) => im(['-size', `${w}x${h}`, '-depth', '8', 'rgba:-', '-define', 'webp:exact=true', '-define', 'webp:method=5', '-define', 'webp:alpha-quality=90', '-quality', String(q), file], Buffer.from(d.buffer, d.byteOffset, d.byteLength));

/** Three passes of a box: as good as a Gaussian of this radius. */
function blur(src, w, h, r) {
  if (r < 0.5) return src.slice();
  let a = src.slice(), b = new Float32Array(a.length); const n = Math.max(1, Math.round(r * 0.97));
  for (let k = 0; k < 3; k++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let i = -n; i <= n; i++) s += a[o + clamp(i, 0, w - 1)]; for (let x = 0; x < w; x++) { b[o + x] = s / (2 * n + 1); s += a[o + Math.min(w - 1, x + n + 1)] - a[o + Math.max(0, x - n)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let i = -n; i <= n; i++) s += b[clamp(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * n + 1); s += b[Math.min(h - 1, y + n + 1) * w + x] - b[Math.max(0, y - n) * w + x]; } }
  }
  return a;
}
function resize(src, w, h, W, H) {
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = clamp((x + 0.5) * w / W - 0.5, 0, w - 1), v = clamp((y + 0.5) * h / H - 0.5, 0, h - 1), i = Math.floor(u), j = Math.floor(v), i1 = Math.min(w - 1, i + 1), j1 = Math.min(h - 1, j + 1), f = u - i, g = v - j;
    out[y * W + x] = (src[j * w + i] * (1 - f) + src[j * w + i1] * f) * (1 - g) + (src[j1 * w + i] * (1 - f) + src[j1 * w + i1] * f) * g;
  }
  return out;
}
/** A mask blown up like a skin: the height of a round body with this outline, in pixels. */
function inflate(mask, w, h) {
  const levels = []; let lw = w, lh = h, m = mask;
  while (Math.min(lw, lh) > 10) { levels.push([m, lw, lh]); const W = lw >> 1, H = lh >> 1; m = resize(blur(m, lw, lh, 0.8), lw, lh, W, H); lw = W; lh = H; }
  let u = null, pw = 0, ph = 0;
  for (const [mk, W, H] of levels.reverse()) {
    u = u === null ? new Float32Array(W * H) : resize(u, pw, ph, W, H).map((x) => x * (W / pw) ** 2); pw = W; ph = H;
    for (let k = 0; k < 70; k++) for (let c = 0; c < 2; c++) for (let y = 1; y < H - 1; y++) for (let x = 1 + ((y + c) & 1); x < W - 1; x += 2) {
      const i = y * W + x; u[i] = mk[i] < 0.5 ? 0 : u[i] + 1.6 * ((u[i - 1] + u[i + 1] + u[i - W] + u[i + W] + 2) / 4 - u[i]); if (u[i] < 0) u[i] = 0;
    }
  }
  return u.map((x) => Math.sqrt(x));
}
/** 1 where the outside does not reach: holes count as inside. */
function filled(mask, w, h) {
  const out = new Float32Array(w * h).fill(1), q = []; const go = (i) => { if (out[i] === 1 && mask[i] < 0.5) { out[i] = 0; q.push(i); } };
  for (let x = 0; x < w; x++) { go(x); go((h - 1) * w + x); } for (let y = 0; y < h; y++) { go(y * w); go(y * w + w - 1); }
  while (q.length) { const i = q.pop(), x = i % w; if (x > 0) go(i - 1); if (x < w - 1) go(i + 1); if (i >= w) go(i - w); if (i < (h - 1) * w) go(i + w); }
  return out;
}
/** Cuts a picture out of its near-black ground: what is dark and reached from the border goes. */
function cutOut(p, dark = 13) {
  const { w, h, d } = p, l = new Float32Array(w * h); for (let i = 0; i < l.length; i++) l[i] = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2] * 0.92);
  // The ground is a soft light from the corner: known along the top and the left, and falling off between.
  const near = blur(l, w, h, 1.5), far = blur(l, w, h, 12), ground = (i) => Math.max(7, far[Math.min(w - 1, Math.round(Math.hypot(i % w, ((i / w) | 0) * 1.25)))]);
  const body = filled(near.map((x, i) => (x > ground(i) + dark ? 1 : 0)), w, h), soft = blur(body, w, h, 2);
  for (let i = 0; i < l.length; i++) d[i * 4 + 3] = Math.min(d[i * 4 + 3], 255 * smooth(0.7, 1, soft[i]));
  return p;
}
/** The colour of the edge carried outwards, and the edge itself cleared of the ground it was painted on. */
function bleed(p, rounds = 5) {
  const { w, h, d } = p; let W = new Float32Array(w * h); const c = [0, 1, 2].map((k) => { const f = new Float32Array(w * h); for (let i = 0; i < f.length; i++) { const a = d[i * 4 + 3] > 235 ? 1 : 0; f[i] = d[i * 4 + k] * a; W[i] = a; } return f; });
  const keep = W.slice(), out = c.map((f) => f.slice()), done = W.slice();
  for (let n = 0, r = 1; n < rounds + 3; n++, r *= 2) {
    const bw = blur(W, w, h, r), bc = c.map((f) => blur(f, w, h, r));
    for (let i = 0; i < W.length; i++) if (done[i] === 0 && bw[i] > 0.002) { for (let k = 0; k < 3; k++) out[k][i] = bc[k][i] / bw[i]; done[i] = 1; }
  }
  for (let i = 0; i < W.length; i++) if (keep[i] === 0 && done[i] === 1) { const a = d[i * 4 + 3] / 255, t = smooth(0.92, 0.35, a); for (let k = 0; k < 3; k++) d[i * 4 + k] = d[i * 4 + k] * (1 - t) + out[k][i] * t; }
  return p;
}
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
  const out = new Uint8ClampedArray(w * 2 * h * 2 * 4).fill(255), put = (tx, ty, x, y, v) => { const o = ((ty * h + y) * w * 2 + tx * w + x) * 4; out[o] = out[o + 1] = out[o + 2] = v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, e = (dx, dy) => T[clamp(y + dy, 0, h - 1) * w + clamp(x + dx, 0, w - 1)];
    const gx = (e(1, 0) - e(-1, 0)) / 2 + (e(1, 1) - e(-1, 1) + e(1, -1) - e(-1, -1)) / 8, gy = (e(0, 1) - e(0, -1)) / 2 + (e(1, 1) - e(1, -1) + e(-1, 1) - e(-1, -1)) / 8, sx = gx / 1.5, sy = gy / 1.5, n = Math.hypot(sx, sy, 1);
    put(0, 0, x, y, 127.5 - (127 * sx) / n); put(1, 0, x, y, 127.5 + (127 * sy) / n); put(0, 1, x, y, (255 * Z[i]) / top);
    put(1, 1, x, y, 255 * clamp(Math.exp(-(T[i] / k) / 26) * 0.75) * smooth(0.1, 0.6, A[i]));
  }
  let peak = 0, px = 0.5, py = 0.5; for (let i = 0; i < Z.length; i++) { const x = (i % w) / w, y = ((i / w) | 0) / h, z = Z[i] * smooth(0.98, 0.75, y); if (z > peak) { peak = z; px = x; py = y; } }
  return { pic: { w: w * 2, h: h * 2, d: out }, top: top / w, palm: [px, py, peak / w] };
}
/** Where a hand's wrist leaves the picture: its middle, how far down, half its width. */
function wristOf({ w, h, d }, [, palmY, palmR]) {
  const row = (y) => { let a = -1, b = -1, best = [0, 0]; for (let x = 0; x <= w; x++) { const on = x < w && d[(y * w + x) * 4 + 3] > 128; if (on && a < 0) a = x; if (!on && a >= 0) { b = x; if (b - a > best[1] - best[0]) best = [a, b]; a = -1; } } return best; };
  let y = h - 1; while (y > h / 2 && row(y)[1] - row(y)[0] < w * 0.05) y--; y = Math.min(Math.max(0, y - Math.round(h * 0.05)), Math.round((palmY + Math.min(0.17, palmR) * 1.9) * h)); const [a, b] = row(y); return [(a + b) / 2 / w, y / h, (b - a) / 2 / w];
}
const index = existsSync(join(art, 'index.json')) ? JSON.parse(readFileSync(join(art, 'index.json'), 'utf8')) : {};
/** A picture that runs off both ends, seen as if it went on mirrored: so its shape does not close there. */
function reliefOn(p, opts) {
  const pad = p.w >> 2, W = p.w + pad * 2, d = new Uint8ClampedArray(W * p.h * 4); for (let y = 0; y < p.h; y++) for (let x = 0; x < W; x++) { let u = x - pad; if (u < 0) u = -1 - u; if (u >= p.w) u = 2 * p.w - 1 - u; for (let k = 0; k < 4; k++) d[(y * W + x) * 4 + k] = p.d[(y * p.w + u) * 4 + k]; }
  const r = relief({ w: W, h: p.h, d }, opts), w = p.w >> 1, h = p.h >> 1, RW = r.pic.w, o = new Uint8ClampedArray(w * 2 * h * 2 * 4);
  for (let y = 0; y < h * 2; y++) for (let x = 0; x < w * 2; x++) { const u = x < w ? x + (pad >> 1) : x - w + (RW >> 1) + (pad >> 1); for (let k = 0; k < 4; k++) o[(y * w * 2 + x) * 4 + k] = r.pic.d[(y * RW + u) * 4 + k]; }
  return { ...r, pic: { w: w * 2, h: h * 2, d: o } };
}
function finish(kind, name, p, opts = {}) {
  mkdirSync(join(art, kind), { recursive: true });
  const r = opts.runs ? reliefOn(p, opts) : relief(p, opts), hand = kind === 'hand' && !name.startsWith('arm') ? { hand: [...wristOf(p, r.palm), ...r.palm].map((x) => +x.toFixed(4)) } : {}; bleed(p); save(join(art, kind, `${name}.webp`), p, opts.q ?? 84); save(join(art, kind, `${name}.relief.webp`), r.pic, opts.rq ?? 80);
  index[`${kind}/${name}`] = { w: p.w, h: p.h, top: +r.top.toFixed(4), ...hand, ...(opts.say ?? {}) };
  console.log(kind, name, p.w, p.h, [`${name}.webp`, `${name}.relief.webp`].map((f) => Math.round(statSync(join(art, kind, f)).size / 1024) + 'k').join(' '));
}
const wanted = (key) => only.length === 0 || only.some((o) => key.includes(o));
const has = (f) => existsSync(join(from, f));
/** A painting, as it was delivered; null while there is none. */
const found = (kind, name) => [`webp/${kind}/${name}.webp`, `${kind}/${name}.png`].map((f) => join(from, f)).find((f) => existsSync(f)) ?? null;

/** A picture's light put into other colours: her flesh, bone, or black steel. */
const RAMP = { flesh: [[20, 12, 16], [80, 58, 65], [152, 125, 129], [208, 187, 184], [250, 242, 236]], bone: [[20, 14, 12], [84, 68, 56], [154, 134, 112], [212, 198, 174], [250, 244, 230]], steel: [[2, 3, 4], [14, 17, 21], [38, 46, 54], [104, 122, 136], [214, 232, 242]] };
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
const armOf = (n) => { const file = found('hand', n); return file !== null ? even(load(file, 2048, 512), 1024, 256) : n === 'arm-pale' ? forearm() : null; };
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
const cut = (file, crop, dark, ring) => { const [w, h] = crop.split(/[x+]/).map(Number), S = Math.max(w, h), p = cutOut({ ...load(join(from, file), 512, 512, undefined) , ...(() => { const d = new Uint8ClampedArray(im([join(from, file), '-crop', crop, '+repage', '-background', '#04080c', '-gravity', 'center', '-extent', `${S}x${S}`, '-resize', '512x512!', '-depth', '8', 'rgba:-'])); return { d }; })() }, dark);
  if (ring) for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { let inside = false; for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) { const [ax, ay] = ring[a], [bx, by] = ring[b], X = x / 512, Y = y / 512; if (ay > Y !== by > Y && X < ((bx - ax) * (Y - ay)) / (by - ay) + ax) inside = !inside; } if (!inside) p.d[(y * 512 + x) * 4 + 3] = 0; }
  return p; };
const copy = (p) => ({ ...p, d: p.d.slice() });
// ---- hands: as painted; closed from the open painting where there is no closed one; and the few looks nobody has painted, on the plain hand's palm.
const S = 768, P = painter({ smooth, clamp, S }), kept = new Map(), once = (k, f) => { if (!kept.has(k)) kept.set(k, f()); return copy(kept.get(k)); };
const painting = (name) => once(name, () => load(found('hand', name), S, S)), arm = (n) => once(n, () => armOf(n));
/** The wrist and the palm (x, y, half its width each), where the picture alone doesn't tell. */
const SEAT = { coil: [0.47, 0.95, 0.12, 0.47, 0.40, 0.115] };
const seatOf = (n) => { const p = painting(`${n}-open`); return (SEAT[n] ?? (() => { const { palm } = relief(copy(p)); return [...wristOf(p, palm), ...palm]; })()).map((x) => +x.toFixed(4)); };
const make = found('hand', 'plain-open') !== null && found('hand', 'claw-open') !== null && found('hand', 'clamp-open') !== null && found('hand', 'arm-dark') !== null ? () => hands({ P, plain: painting('plain-open'), claw: painting('claw-open'), clamp: painting('clamp-open'), dark: arm('arm-dark'), pale: arm('arm-pale'), metal: arm('arm-metal'), lit, grade, S, ball }) : null;
for (const n of HANDS) for (const how of ['open', 'shut']) {
  const name = `${n}-${how}`; if (!wanted(name)) continue;
  if (found('hand', name) !== null) finish('hand', name, painting(name), { say: { painted: true, ...(how === 'open' ? { hand: seatOf(n) } : {}) } });
  else if (found('hand', `${n}-open`) !== null) { const hand = seatOf(n); finish('hand', name, P.shut(n, painting(`${n}-open`), hand.slice(3)), { say: { folded: true, hand } }); }
  else { const f = make?.()[n]; if (f !== undefined) finish('hand', name, f(how === 'shut' ? 1 : 0), { say: { made: true, hand: seatOf('plain') } }); }
}
// ---- the Orders' ships: cut to their outline, hard things with flat faces and an edge
const bordered = (p) => { const m = Math.round(Math.max(p.w, p.h) * 0.03) * 2, w = p.w + m * 2, h = p.h + m * 2, d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < p.h; y++) d.set(p.d.subarray(y * p.w * 4, (y + 1) * p.w * 4), ((y + m) * w + m) * 4); return { w, h, d }; };
/** A painting without the empty room round it. */
const trimmed = (file) => im([file, '-channel', 'A', '-threshold', '12%', '+channel', '-trim', '-format', '%wx%h%O', 'info:']).toString().trim();
/** Where a painted ship fires from, in shares of the painting, when it isn't the point of its bow: that is always down on the left. */
const GUNS = { picket: [0.346, 0.501], tagalong: [0.124, 0.177], bumboat: [0.099, 0.795], usualChannels: [0.545, 0.60] };
const bow = ({ w, h, d }) => { let best = -1e9, at = [0, h - 1]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 200 && y * 0.6 - x > best) { best = y * 0.6 - x; at = [x, y]; } return [(at[0] + w * 0.012) / w, (at[1] - h * 0.012) / h]; };
const foes = [...new Set(['webp/foe', 'foe'].flatMap((f) => (has(f) ? readdirSync(join(from, f)).map((x) => basename(x, x.endsWith('.png') ? '.png' : '.webp')) : [])))];
for (const name of foes) {
  const file = found('foe', name); if (!wanted(name) || file === null) continue;
  const at = trimmed(file), [w, h] = at.split(/[x+]/).map(Number), k = Math.min(1, (w > 1700 ? 900 : 700) / Math.max(w, h));
  const W = Math.round((w * k) / 2) * 2, Hh = Math.round((h * k) / 2) * 2; const p = bordered(load(file, W, Hh, at)); /* they are small on a dark board */ for (let i = 0; i < p.d.length; i++) if ((i & 3) !== 3) p.d[i] = 255 * (p.d[i] / 255) ** 0.78; finish('foe', name, p, { slab: 0.05, fine: 1.2, say: { painted: true, gun: (GUNS[name] ?? bow(p)).map((x) => +x.toFixed(4)) } });
}
const Q = 640, whole = (name) => once(`ship ${name}`, () => { const at = trimmed(found('foe', name)), [w, h] = at.split(/[x+]/).map(Number), H = Math.round((Q * h) / w), p = load(found('foe', name), Q, H, at), d = new Uint8ClampedArray(Q * Q * 4); d.set(p.d.subarray(0, Q * Math.min(H, Q) * 4)); return { w: Q, h: Q, d, tall: H / Q }; });
const pieceOf = (name) => { const [ship, ...ring] = PIECES[name], p = whole(ship); if (ring.length === 0) return { p, mx: 0.5, my: p.tall / 2, wide: 1 }; const tall = p.tall;
  for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { let inside = false; for (let a = 0, b = ring.length - 1; a < ring.length; b = a++) { const [ax, ay] = ring[a], [bx, by] = ring[b], X = x / Q, Y = y / Q; if (ay > Y !== by > Y && X < ((bx - ax) * (Y - ay)) / (by - ay) + ax) inside = !inside; } if (!inside) p.d[(y * Q + x) * 4 + 3] = 0; }
  const xs = ring.map((r) => r[0]), ys = ring.map((r) => r[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.min(tall, Math.max(...ys)); return { p, mx: (x0 + x1) / 2, my: (y0 + y1) / 2, wide: x1 - x0 }; };
if (Object.values(PIECES).every(([ship]) => found('foe', ship) !== null)) for (const [name, { parts, gun, pale = 0 }] of Object.entries(KITS)) {
  if (!wanted(name) || foes.includes(name)) continue;
  const p = { w: Q, h: Q, d: new Uint8ClampedArray(Q * Q * 4) }; for (const part of parts) if (Array.isArray(part)) { const [piece, x, y, wide, turn = 0, flip = 1] = part, c = pieceOf(piece); lay(p, c.p, x, y, wide / c.wide, turn, { rx: c.mx, ry: c.my, flip }); } else lit(p, [part]);
  for (let i = 0; i < p.d.length; i++) if ((i & 3) !== 3) p.d[i] = 255 * (p.d[i] / 255) ** 0.78; if (pale) grade(p, 'bone', pale, 0.62, 1.25);
  let x0 = Q, y0 = Q, x1 = 0, y1 = 0; for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) if (p.d[(y * Q + x) * 4 + 3] > 30) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  const w = (x1 - x0) & ~1, h = (y1 - y0) & ~1, d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) d.set(p.d.subarray(((y + y0) * Q + x0) * 4, ((y + y0) * Q + x0 + w) * 4), y * w * 4);
  const out = bordered({ w, h, d }), m = (out.w - w) / 2; finish('foe', name, out, { slab: 0.05, fine: 1.2, say: { stand: true, gun: (gun ? [(gun[0] * Q - x0 + m) / out.w, (gun[1] * Q - y0 + m) / out.h] : bow(out)).map((v) => +v.toFixed(4)) } });
}
writeFileSync(join(art, 'index.json'), `${JSON.stringify(index, null, 1)}\n`);
