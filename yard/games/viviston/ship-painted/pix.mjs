// What both kinds of painting go through: loading, blurring, blowing an outline up into a body, and writing a colour with its relief into `art/`. Needs ImageMagick with WebP.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
export const art = join(here, '../art');
export const im = (args, input) => execFileSync('convert', ['-limit', 'thread', '2', ...args], { input, maxBuffer: 1 << 29 });
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export function load(file, w, h, crop) {
  const args = [file, ...(crop ? ['-crop', crop, '+repage'] : []), '-resize', `${w}x${h}!`, '-depth', '8', 'rgba:-'];
  return { w, h, d: new Uint8ClampedArray(im(args)) };
}
export const save = (file, { w, h, d }, q, edge = 90) => im(['-size', `${w}x${h}`, '-depth', '8', 'rgba:-', '-define', 'webp:exact=true', '-define', 'webp:method=5', '-define', `webp:alpha-quality=${edge}`, '-quality', String(q), file], Buffer.from(d.buffer, d.byteOffset, d.byteLength));

/** Three passes of a box: as good as a Gaussian of this radius. */
export function blur(src, w, h, r) {
  if (r < 0.5) return src.slice();
  let a = src.slice(), b = new Float32Array(a.length); const n = Math.max(1, Math.round(r * 0.97));
  for (let k = 0; k < 3; k++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let i = -n; i <= n; i++) s += a[o + clamp(i, 0, w - 1)]; for (let x = 0; x < w; x++) { b[o + x] = s / (2 * n + 1); s += a[o + Math.min(w - 1, x + n + 1)] - a[o + Math.max(0, x - n)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let i = -n; i <= n; i++) s += b[clamp(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * n + 1); s += b[Math.min(h - 1, y + n + 1) * w + x] - b[Math.max(0, y - n) * w + x]; } }
  }
  return a;
}
export function resize(src, w, h, W, H) {
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = clamp((x + 0.5) * w / W - 0.5, 0, w - 1), v = clamp((y + 0.5) * h / H - 0.5, 0, h - 1), i = Math.floor(u), j = Math.floor(v), i1 = Math.min(w - 1, i + 1), j1 = Math.min(h - 1, j + 1), f = u - i, g = v - j;
    out[y * W + x] = (src[j * w + i] * (1 - f) + src[j * w + i1] * f) * (1 - g) + (src[j1 * w + i] * (1 - f) + src[j1 * w + i1] * f) * g;
  }
  return out;
}
/** A mask blown up like a skin: the height of a round body with this outline, in pixels. */
export function inflate(mask, w, h) {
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
export function filled(mask, w, h) {
  const out = new Float32Array(w * h).fill(1), q = []; const go = (i) => { if (out[i] === 1 && mask[i] < 0.5) { out[i] = 0; q.push(i); } };
  for (let x = 0; x < w; x++) { go(x); go((h - 1) * w + x); } for (let y = 0; y < h; y++) { go(y * w); go(y * w + w - 1); }
  while (q.length) { const i = q.pop(), x = i % w; if (x > 0) go(i - 1); if (x < w - 1) go(i + 1); if (i >= w) go(i - w); if (i < (h - 1) * w) go(i + w); }
  return out;
}
/** The colour of the edge carried outwards, and the edge itself cleared of the ground it was painted on. */
export function bleed(p, rounds = 5) {
  const { w, h, d } = p; let W = new Float32Array(w * h); const c = [0, 1, 2].map((k) => { const f = new Float32Array(w * h); for (let i = 0; i < f.length; i++) { const a = d[i * 4 + 3] > 235 ? 1 : 0; f[i] = d[i * 4 + k] * a; W[i] = a; } return f; });
  const keep = W.slice(), out = c.map((f) => f.slice()), done = W.slice();
  for (let n = 0, r = 1; n < rounds + 3; n++, r *= 2) {
    const bw = blur(W, w, h, r), bc = c.map((f) => blur(f, w, h, r));
    for (let i = 0; i < W.length; i++) if (done[i] === 0 && bw[i] > 0.002) { for (let k = 0; k < 3; k++) out[k][i] = bc[k][i] / bw[i]; done[i] = 1; }
  }
  for (let i = 0; i < W.length; i++) if (keep[i] === 0 && done[i] === 1) { const a = d[i * 4 + 3] / 255, t = smooth(0.92, 0.35, a); for (let k = 0; k < 3; k++) d[i * 4 + k] = d[i * 4 + k] * (1 - t) + out[k][i] * t; }
  return p;
}
/** A painting without the empty room round it, as ImageMagick crops it. */
export const trimmed = (file) => im([file, '-channel', 'A', '-threshold', '12%', '+channel', '-trim', '-format', '%wx%h%O', 'info:']).toString().trim();
/** The four grey tiles of a relief: what stands in each is the drawing's to say. */
export function tiles(w, h, of) {
  const out = new Uint8ClampedArray(w * 2 * h * 2 * 4).fill(255);
  of.forEach((f, n) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (((n >> 1) * h + y) * w * 2 + (n & 1) * w + x) * 4; out[o] = out[o + 1] = out[o + 2] = 255 * f[y * w + x]; } });
  return { w: w * 2, h: h * 2, d: out };
}
/** What is known of each picture; what is gone from the folder is forgotten. */
const index = existsSync(join(art, 'index.json')) ? JSON.parse(readFileSync(join(art, 'index.json'), 'utf8')) : {};
/** Writes one of them, and says how large it came out. `most`: so many kilobytes the colour may have. */
export function put(kind, name, p, relief, say, { q = 84, rq = 80, most = Infinity } = {}) {
  mkdirSync(join(art, kind), { recursive: true });
  const file = join(art, kind, `${name}.webp`), beside = join(art, kind, `${name}.relief.webp`);
  bleed(p); save(file, p, q); for (const [c, edge] of [[80, 70], [74, 50], [68, 35], [62, 22], [54, 12]]) if (statSync(file).size > most * 1024) save(file, p, c, edge);
  save(beside, relief, rq);
  index[`${kind}/${name}`] = { w: p.w, h: p.h, ...say };
  console.log(kind, name, p.w, p.h, [file, beside].map((f) => `${Math.round(statSync(f).size / 1024)}k`).join(' '));
}
export function close() {
  for (const k of Object.keys(index)) if (!existsSync(join(art, `${k}.webp`))) delete index[k];
  writeFileSync(join(art, 'index.json'), `${JSON.stringify(index, null, 1)}\n`);
}
