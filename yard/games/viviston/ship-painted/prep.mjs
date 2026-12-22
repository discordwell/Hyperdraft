// Turns the painted cut-outs into what she is drawn from: for each picture a colour (WebP with alpha, the colour carried out past the edge so that no
// dark halo shows) and a relief (four grey tiles: normal x, normal y, height, thinness). Needs ImageMagick with WebP.
//   node prep.mjs <folder with ship/ hand/ part/ (and concept/ for the stand-ins)> [name ...]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), art = join(here, '../art'), from = process.argv[2], only = process.argv.slice(3);
if (from === undefined) throw new Error('say where the pictures are');
const places = JSON.parse(readFileSync(join(here, 'places.json'), 'utf8'));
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
/** Normal, height and thinness of a cut-out, out of its outline and its own light. `flat(x, y)`: 1 where it is a round body, less where it is a thin fin. */
function relief(p, { flat, slab, fine = 1, scale = 2 } = {}) {
  const w = Math.round(p.w / scale), h = Math.round(p.h / scale), a = new Float32Array(p.w * p.h), lum = new Float32Array(p.w * p.h);
  for (let i = 0; i < a.length; i++) { a[i] = p.d[i * 4 + 3] / 255; lum[i] = (0.3 * p.d[i * 4] + 0.55 * p.d[i * 4 + 1] + 0.15 * p.d[i * 4 + 2]) / 255; }
  const A = resize(blur(a, p.w, p.h, scale / 2), p.w, p.h, w, h), L = resize(blur(lum, p.w, p.h, scale / 2), p.w, p.h, w, h);
  const full = filled(A, w, h), sw = w >> 1, sh = h >> 1; let H = resize(inflate(resize(blur(full, w, h, 1), w, h, sw, sh), sw, sh), sw, sh, w, h).map((x) => x * 2);
  if (flat) { const round = full.map((v, i) => v * (flat((i % w) / w, ((i / w) | 0) / h) > 0.5 ? 1 : 0)), R = resize(inflate(resize(blur(round, w, h, 1), w, h, sw, sh), sw, sh), sw, sh, w, h); H = H.map((x, i) => R[i] * 2 + x * 0.1); }
  H = blur(H, w, h, flat ? 5 : 2); const own = blur(inflate(resize(blur(A, w, h, 1), w, h, sw, sh), sw, sh).length ? resize(inflate(resize(A, w, h, sw, sh), sw, sh), sw, sh, w, h).map((x) => x * 2) : H, w, h, 1.5);
  const k = w / 1024, l1 = blur(L, w, h, 1 * k), l2 = blur(L, w, h, 5 * k), l3 = blur(L, w, h, 18 * k), wt = blur(A, w, h, 5 * k), wt3 = blur(A, w, h, 18 * k), T = new Float32Array(w * h), Z = new Float32Array(w * h); let top = 1;
  for (let i = 0; i < T.length; i++) {
    const x = i % w, y = (i / w) | 0, f = flat ? flat(x / w, y / h) : 1;
    // Where the body has holes, what stands between them is round by its own width as well as by the whole's.
    const round = slab ? slab * w * (1 - Math.exp(-H[i] / (slab * w))) : H[i], rib = Math.min(own[i], 14 * k) * 0.9 * f; Z[i] = round; if (round > top) top = round;
    T[i] = round * 0.8 + rib * (H[i] - own[i] > 3 ? 1 : 0.2) + fine * k * (15 * (l1[i] - l2[i] / Math.max(0.2, wt[i]) * Math.min(1, wt[i])) + 26 * (l2[i] / Math.max(0.2, wt[i]) - l3[i] / Math.max(0.2, wt3[i])) * smooth(0.3, 0.9, wt[i]));
  }
  const out = new Uint8ClampedArray(w * 2 * h * 2 * 4).fill(255), put = (tx, ty, x, y, v) => { const o = ((ty * h + y) * w * 2 + tx * w + x) * 4; out[o] = out[o + 1] = out[o + 2] = v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, e = (dx, dy) => T[clamp(y + dy, 0, h - 1) * w + clamp(x + dx, 0, w - 1)];
    const gx = (e(1, 0) - e(-1, 0)) / 2 + (e(1, 1) - e(-1, 1) + e(1, -1) - e(-1, -1)) / 8, gy = (e(0, 1) - e(0, -1)) / 2 + (e(1, 1) - e(1, -1) + e(-1, 1) - e(-1, -1)) / 8, sx = gx / 1.5, sy = gy / 1.5, n = Math.hypot(sx, sy, 1);
    const f = flat ? flat(x / w, y / h) : 1;
    put(0, 0, x, y, 127.5 - (127 * sx) / n); put(1, 0, x, y, 127.5 + (127 * sy) / n); put(0, 1, x, y, (255 * Z[i]) / top);
    put(1, 1, x, y, 255 * clamp(Math.exp(-(T[i] / k) / 26) * 0.75 + (1 - f) * 0.45) * smooth(0.1, 0.6, A[i]));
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
/** How much of a round body a point is: 1 inside the hull of that stage, falling to 0 out on the fins. */
function hullOf(stage) {
  const s = places.stages.find((x) => x.pic === stage); if (s === undefined) return undefined;
  const at = (x) => { const H = s.hull; if (x >= H[0][0]) return H[0]; for (let i = 1; i < H.length; i++) if (x >= H[i][0]) { const t = (x - H[i][0]) / (H[i - 1][0] - H[i][0]); return [x, H[i][1] + (H[i - 1][1] - H[i][1]) * t, H[i][2] + (H[i - 1][2] - H[i][2]) * t]; } return H[H.length - 1]; };
  return (u, v) => { const x = u * 2048, y = v * 1024, [, a, b] = at(x), out = Math.max(a - y, y - b); return (1 - smooth(-20, 20, out)) * smooth(s.stern + 120, s.stern + 420, x); };
}
const has = (f) => existsSync(join(from, f));

// ---- her body in five stages; while one has not come, the concept stands in for the first and the last
for (let k = 0; k < 5; k++) {
  const name = `body-${k}`, file = join(from, 'ship', `${name}.png`); if (!wanted(name)) continue;
  if (existsSync(file)) { finish('ship', name, load(file, 2048, 1024), { flat: hullOf(name), say: { painted: true } }); continue; }
  const stand = { 0: 'concept/ship-1-freighter.png', 2: 'concept/ship-2-changed.png', 4: 'concept/ship-3-horror.png' }[k]; if (stand === undefined || !has(stand)) continue;
  const p = cutOut(load(join(from, stand), 2048, 1024, `1536x768+0+30`)), { w, d } = p;
  if (k === 0) {
    const X = (x) => ((x + 330) * 4) / 3, Y = (y) => ((y + 280 - 30) * 4) / 3, ribs = [[17, 45], [115, 147], [204, 236], [292, 330], [379, 424], [487, 522], [582, 624], [682, 720], [782, 815]];
    const rib = (i, y) => { const t = (y - 125) / 85; return ribs[i][0] + (ribs[i][1] - ribs[i][0]) * t * t; };
    for (let y = 0; y < p.h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4 + 3, cx = (x * 3) / 4 - 330, cy = (y * 3) / 4 + 30 - 280;
      if (x > 610 && x < 1530 && y > Y(330)) d[i] *= 1 - smooth(Y(318), Y(334), y); // the arms
      for (let b = 0; b < 8; b++) { const l = rib(b, cy) + 9, r = rib(b + 1, cy) - 9, e = Math.min(cx - l, r - cx, cy - 63, 205 - cy); if (e > 0) d[i] *= 1 - smooth(0, 2.5, e); }
    }
  }
  if (k === 2) {
    // Her bays, from the left: the middle line of each rib at mid-height and at the bays' ends (the picture's own pixels).
    const ribs = [[343, 352], [437, 446], [531, 540], [611, 618], [743, 752], [823, 834], [937, 944], [1027, 1040], [1128, 1118]];
    for (let y = 0; y < p.h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4 + 3, cx = (x * 3) / 4, cy = (y * 3) / 4 + 30, t = ((cy - 412) / 72) ** 2, at = (n) => ribs[n][0] + (ribs[n][1] - ribs[n][0]) * t;
      if (cy > 604 && cx > 318 && cx < 1240) d[i] *= 1 - smooth(604, 616, cy);
      for (let b = 0; b < 8; b++) { const e = Math.min(cx - at(b) - 7, at(b + 1) - 7 - cx, cy - 339, 486 - cy); if (e > 0) d[i] *= 1 - smooth(0, 2.5, e); }
    }
  }
  if (k === 4) {
    // The arms and what they hold are not her body: only what is above this line stays.
    const low = [[0, 575], [110, 560], [160, 512], [300, 462], [430, 448], [540, 455], [650, 505], [760, 520], [850, 500], [1130, 498], [1300, 508], [1420, 500], [1536, 440]];
    for (let y = 0; y < p.h; y++) for (let x = 0; x < w; x++) { const cx = (x * 3) / 4, cy = (y * 3) / 4 + 30; let j = 1; while (j < low.length - 1 && low[j][0] < cx) j++; const [a, b] = [low[j - 1], low[j]], line = a[1] + ((b[1] - a[1]) * (cx - a[0])) / (b[0] - a[0]) + 7 * Math.sin(cx * 0.07) + 4 * Math.sin(cx * 0.19); d[(y * w + x) * 4 + 3] *= 1 - smooth(line - 10, line + 6, cy); }
  }
  finish('ship', name, p, { flat: hullOf(name), say: { stand: true } });
}
// ---- the parts: the growth's root is in the middle of the picture, where the bay is
const cutPart = (name, file, w, h, crop, ring, dark) => {
  const p = load(join(from, file), w, h, crop), n = ring.length; if (dark !== undefined) cutOut(p, dark);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let inside = false, far = 1e9; for (let a = 0, b = n - 1; a < n; b = a++) { const [ax, ay] = ring[a], [bx, by] = ring[b], X = (x + 0.5) / w, Y = (y + 0.5) / h; if (ay > Y !== by > Y && X < ((bx - ax) * (Y - ay)) / (by - ay) + ax) inside = !inside; const u = clamp(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); far = Math.min(far, Math.hypot(X - ax - u * (bx - ax), Y - ay - u * (by - ay))); }
    p.d[(y * w + x) * 4 + 3] *= smooth(-0.01, 0.075, inside ? far : -far);
  }
  finish('part', name, p, { say: { stand: true } });
};
const parts = existsSync(join(from, 'part')) ? readdirSync(join(from, 'part')).filter((f) => f.endsWith('.png')) : [];
for (const f of parts) { const name = basename(f, '.png'); if (wanted(name)) finish('part', name, load(join(from, 'part', f), 640, 640), { say: { painted: true } }); }
if (has('concept/ship-2-changed.png') && (only.length === 0 || wanted('stand-'))) {
  const two = 'concept/ship-2-changed.png';
  cutPart('stand-heart', two, 512, 512, '160x160+405+327', [[0.3, 0.06], [0.7, 0.04], [0.78, 0.3], [0.78, 0.7], [0.72, 0.96], [0.36, 0.94], [0.24, 0.6], [0.24, 0.25]]);
  cutPart('stand-coil', two, 512, 512, '160x160+800+330', [[0.24, 0.05], [0.78, 0.05], [0.82, 0.5], [0.76, 0.97], [0.26, 0.97], [0.2, 0.5]]);
  cutPart('stand-gun', two, 512, 512, '210x210+576+275', [[0.2, 0.28], [0.3, 0.24], [0.5, 0.3], [0.62, 0.32], [0.89, 0.27], [0.92, 0.31], [0.92, 0.42], [0.75, 0.48], [0.66, 0.56], [0.72, 0.74], [0.66, 0.92], [0.24, 0.92], [0.18, 0.7], [0.24, 0.52]]);
  cutPart('stand-horns', two, 512, 512, '250x250+518+175', [[0.14, 0.08], [0.42, 0.08], [0.6, 0.27], [0.68, 0.22], [0.78, 0.4], [0.95, 0.46], [0.9, 0.56], [0.62, 0.6], [0.5, 0.52], [0.3, 0.42], [0.0, 0.36], [0.0, 0.2], [0.24, 0.2]], 20);
  cutPart('stand-plates', two, 512, 512, '150x150+598+438', [[0.08, 0.44], [0.24, 0.24], [0.6, 0.2], [0.88, 0.2], [0.93, 0.36], [0.8, 0.62], [0.52, 0.8], [0.3, 0.78], [0.08, 0.6]]);
}
// ---- the containers
for (const c of ['moss', 'brick', 'mustard', 'blue', 'white', 'plum']) {
  const name = `box-${c}`, file = join(from, 'ship', `${name}.png`); if (!wanted(name)) continue;
  if (existsSync(file)) { const box = im([file, '-trim', '-format', '%wx%h%O', 'info:']).toString().trim(); finish('ship', name, load(file, 512, 384, box), { fine: 0.5, say: { painted: true } }); }
  else { const at = { moss: '87x63+361+346', brick: '70x64+462+346', mustard: '76x64+546+344', blue: '69x64+641+344', white: '88x64+728+342', plum: '70x64+635+418' }[c]; finish('ship', name, load(join(from, 'concept/ship-1-freighter.png'), 512, 384, at), { fine: 0.5, say: { stand: true } }); }
}
/** A picture's light put into other colours: her flesh, bone, or black steel. */
const RAMP = { flesh: [[20, 12, 16], [80, 58, 65], [152, 125, 129], [208, 187, 184], [250, 242, 236]], dusk: [[10, 4, 8], [44, 21, 31], [92, 52, 64], [158, 122, 128], [242, 230, 230]], bone: [[20, 14, 12], [84, 68, 56], [154, 134, 112], [212, 198, 174], [250, 244, 230]], steel: [[2, 3, 4], [14, 17, 21], [38, 46, 54], [104, 122, 136], [214, 232, 242]] };
function grade(p, name, much = 0.85, gamma = 1, lift = 1) {
  const R = RAMP[name]; for (let i = 0; i < p.d.length; i += 4) { const l = clamp(Math.pow((0.3 * p.d[i] + 0.55 * p.d[i + 1] + 0.15 * p.d[i + 2]) / 255, gamma) * lift) * 3.999, j = Math.floor(l), f = l - j; for (let k = 0; k < 3; k++) p.d[i + k] = p.d[i + k] * (1 - much) + (R[j][k] * (1 - f) + R[j + 1][k] * f) * much; }
  return p;
}
const rand = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j); return (rand(i, j) * (1 - f) + rand(i + 1, j) * f) * (1 - g) + (rand(i, j + 1) * (1 - f) + rand(i + 1, j + 1) * f) * g; };
// ---- arms: made straight and even, so that the ribbon they are drawn on gives them their outline. Hands: the wrist is at the bottom, in the middle.
const HANDS = ['plain', 'claw', 'clamp', 'maw', 'hook', 'seam', 'tongue', 'coil', 'net', 'small', 'fist', 'eye', 'gun', 'shield', 'bell', 'jaw'];
const even = (p, W, H) => {
  const { w, h, d } = p, top = new Float32Array(w), low = new Float32Array(w); let a = 0, b = h - 1;
  for (let x = 0; x < w; x++) { let t = -1, l = -1; for (let y = 0; y < h; y++) if (d[(y * w + x) * 4 + 3] > 128) { if (t < 0) t = y; l = y; } if (t >= 0) { a = t; b = l; } top[x] = a; low[x] = b; }
  const T = blur(top, w, 1, 24), L = blur(low, w, 1, 24), out = new Uint8ClampedArray(W * H * 4);
  for (let x = 0; x < W; x++) { const u = Math.min(w - 1, Math.round((x * w) / W)), m = (T[u] + L[u]) / 2, r = ((L[u] - T[u]) / 2) * 1.04; for (let y = 0; y < H; y++) { const v = clamp(Math.round(m + ((y + 0.5) / H * 2 - 1) * r), 0, h - 1); for (let k = 0; k < 4; k++) out[(y * W + x) * 4 + k] = d[(v * w + u) * 4 + k]; } }
  return { w: W, h: H, d: out };
};
for (const n of ['arm-pale', 'arm-dark', 'arm-metal']) {
  if (!wanted(n)) continue; const file = join(from, 'hand', `${n}.png`);
  if (existsSync(file)) { finish('hand', n, even(load(file, 2048, 512), 1024, 256), { runs: true, say: { painted: true } }); continue; }
  if (!has('concept/ship-3-horror.png')) continue;
  // The great arm of the third painting, unrolled along its own middle.
  const src = load(join(from, 'concept/ship-3-horror.png'), 1536, 1024), mid = [[566, 575], [592, 625], [640, 672], [700, 703], [765, 728], [826, 752]], half = [22, 27, 27, 25, 22, 19], W = 1024, H = 256, d = new Uint8ClampedArray(W * H * 4), pale = 1.45;
  const at = (q, t) => { const i = Math.min(q.length - 2, Math.floor(t)), f = t - i, g = (k) => q[clamp(k, 0, q.length - 1)], c = (a, b, e, z) => 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - z) * f * f + (3 * b - a - 3 * e + z) * f ** 3); return Array.isArray(q[0]) ? [0, 1].map((k) => c(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k])) : c(g(i - 1), g(i), g(i + 1), g(i + 2)); };
  for (let x = 0; x < W; x++) { const t = (x / W) * 4.99, c = at(mid, t), e = at(mid, Math.min(5, t + 0.05)), b = at(mid, Math.max(0, t - 0.05)), l = Math.hypot(e[0] - b[0], e[1] - b[1]), nx = -(e[1] - b[1]) / l, ny = (e[0] - b[0]) / l, r = at(half, t);
    for (let y = 0; y < H; y++) { const v = ((y + 0.5) / H) * 2 - 1, X = clamp(c[0] + nx * v * r, 0, 1534), Y = clamp(c[1] + ny * v * r, 0, 1022), i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j; for (let k = 0; k < 3; k++) { const s = (a, b2) => src.d[(b2 * 1536 + a) * 4 + k]; d[(y * W + x) * 4 + k] = 255 * Math.pow(((s(i, j) * (1 - f) + s(i + 1, j) * f) * (1 - g) + (s(i, j + 1) * (1 - f) + s(i + 1, j + 1) * f) * g) / 255, 1 / pale); } d[(y * W + x) * 4 + 3] = 255; } }
  const arm = grade({ w: W, h: H, d }, n === 'arm-dark' ? 'dusk' : 'flesh', 0.86, n === 'arm-dark' ? 0.9 : 0.85, 1.12);
  if (n === 'arm-metal') for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, v = (y / H) * 2 - 1, at = ((x + 14 * Math.sin(v * 1.5)) % 341) / 341, over = (noise(x / 26, y / 20) - 0.5) * 0.26 + (noise(x / 9, y / 9) - 0.5) * 0.09, ring = Math.min(at - 0.2, 0.58 - at) + over * 0.8, cable = Math.max(...[-0.45, 0.1, 0.55].map((c) => 0.055 - Math.abs(v - c - 0.05 * Math.sin(x * 0.02 + c * 9))));
    const on = Math.max(smooth(-0.004, 0.016, ring), smooth(0, 0.012, cable) * smooth(-0.35, -0.05, over + 0.02)); if (on <= 0) continue;
    const round = Math.sqrt(Math.max(0, 1 - v * v)), groove = Math.abs((at * 14) % 1 - 0.5) < 0.09 ? 0.45 : 1, light = 0.10 + 0.32 * round * smooth(0.6, -0.9, v) + 0.42 * Math.exp(-(((v + 0.42) / 0.17) ** 2)) + 0.35 * Math.exp(-((ring / 0.018) ** 2)), l = clamp(light * groove * (0.8 + 0.4 * noise(x / 40, y / 4))) * 3.99, j = Math.floor(l), f = l - j;
    for (let k = 0; k < 3; k++) arm.d[i + k] = arm.d[i + k] * (1 - on) + (RAMP.steel[j][k] * (1 - f) + RAMP.steel[j + 1][k] * f) * on;
  }
  finish('hand', n, arm, { runs: true, say: { stand: true } });
}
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
const copy = (p) => ({ w: p.w, h: p.h, d: p.d.slice() });
let stands = null;
/** Until a hand is painted: the third painting's own hands, and pieces of the paintings set on their palm. */
function standHand(kind, how) {
  if (!has('concept/ship-3-horror.png') || !has('concept/ship-2-changed.png')) return null;
  stands ??= (() => {
    const move = (p, by) => { const d = new Uint8ClampedArray(p.d.length); for (let y = 0; y < 512; y++) for (let x = Math.max(0, by); x < 512; x++) for (let k = 0; k < 4; k++) d[(y * 512 + x) * 4 + k] = p.d[(y * 512 + x - by) * 4 + k]; return { ...p, d }; };
    const hand = (crop, by) => grade(move(cutOut(load(join(from, 'concept/ship-3-horror.png'), 512, 512, crop, -118), 12), by), 'flesh', 0.86, 0.66, 1.12);
    const open = hand('200x200+805+695', 128), shut = hand('170x170+1046+702', 168), palm = copy(open); for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) palm.d[(y * 512 + x) * 4 + 3] *= smooth(0.385, 0.45, y / 512 + 0.02 * noise(x / 22, 4));
    const two = 'concept/ship-2-changed.png', three = 'concept/ship-3-horror.png', horn = cut(two, '120x110+1008+212', 22, [[0, 0.02], [0.42, 0.02], [0.72, 0.12], [0.93, 0.36], [1, 0.56], [0.95, 0.70], [0.78, 0.66], [0.68, 0.48], [0.50, 0.29], [0.25, 0.20], [0, 0.18]]), beak = cut(three, '330x240+1196+262', 16, [[0.3, 0.13], [1, 0.13], [1, 0.9], [0.3, 0.9], [0.02, 0.62], [0.02, 0.36]]), tail = cut('concept/ship-1-freighter.png', '285x440+0+178', 16, [[0, 0], [0.6, 0], [0.78, 0.36], [0.82, 0.5], [0.7, 0.62], [0.5, 1], [0, 1]]), gun = cut(two, '180x90+1050+320', -300, [[0.05, 0.42], [0.15, 0.35], [0.35, 0.37], [0.55, 0.33], [0.86, 0.29], [0.88, 0.41], [0.5, 0.52], [0.42, 0.61], [0.1, 0.62]]);
    return { open, shut, palm, horn, beak, tail, gun };
  })();
  const { open, shut, palm, horn, beak, tail, gun } = stands, s = how === 'shut' ? 1 : 0, p = copy(palm), bone = () => grade(copy(horn), 'bone', 0.7, 0.75, 1.15), black = (x) => grade(copy(x), 'steel', 0.95, 1.0, 1.15), K = [0.505, 0.44];
  switch (kind) {
    case 'plain': return copy(s ? shut : open);
    case 'claw': for (const [x, t, z] of [[-0.06, -0.35, 0.50], [0.065, 0.45, 0.46], [0.0, 0.1, 0.56]]) lay(p, bone(), K[0] + x, K[1] + 0.06, z, (s ? 0.1 : 1) * t + (x > 0.03 ? -0.1 : 0.35), { rx: 0.88, ry: 0.68, flip: x > 0.03 ? -1 : 1, under: true }); return p;
    case 'clamp': for (const side of [-1, 1]) lay(p, black(horn), K[0] + side * 0.07, K[1] + 0.08, 0.60, side * (s ? 0.05 : 0.62), { rx: 0.88, ry: 0.68, flip: side, under: true }); return p;
    case 'hook': lay(p, black(horn), K[0] + 0.02, K[1] + 0.08, 0.70, s ? 0.62 : 0.34, { rx: 0.88, ry: 0.68, under: true }); return p;
    case 'jaw': lay(p, grade(copy(beak), 'bone', 0.35, 0.8, 1.2), K[0], K[1] + 0.12, s ? 0.50 : 0.56, -Math.PI / 2, { rx: 0.06, ry: 0.5, under: true }); return p;
    case 'net': lay(p, copy(tail), K[0], K[1] + 0.10, s ? 0.52 : 0.72, Math.PI / 2, { rx: 0.70, ry: 0.44, under: true }); return p;
    case 'gun': lay(p, black(gun), K[0], K[1] + 0.13, 0.62, -Math.PI / 2, { rx: 0.12, ry: 0.5 }); return p;
    case 'seam': { // the fingers drawn out into needles
      const src = s ? shut : open, q = { ...copy(src), d: new Uint8ClampedArray(src.d.length) }; for (let y = 0; y < 512; y++) { const v = y / 512, from2 = v, thin = v > 0.42 ? 1 : 1 + (0.42 - v) * 0.5; for (let x = 0; x < 512; x++) { const X = Math.round((x / 512 - 0.5) * thin * 512 + 256), Y = Math.round(from2 * 512); if (X < 0 || X > 511) continue; for (let k = 0; k < 4; k++) q.d[(y * 512 + x) * 4 + k] = src.d[(Y * 512 + X) * 4 + k]; const b = smooth(0.30, 0.12, v); for (let k = 0; k < 3; k++) q.d[(y * 512 + x) * 4 + k] = q.d[(y * 512 + x) * 4 + k] * (1 - b * 0.6) + [232, 222, 200][k] * b * 0.6; } } return q; }
    default: return null;
  }
}
for (const n of HANDS) for (const how of ['open', 'shut']) {
  const name = `${n}-${how}`, file = join(from, 'hand', `${name}.png`); if (!wanted(name)) continue;
  if (existsSync(file)) { finish('hand', name, load(file, 512, 512), { say: { painted: true } }); continue; }
  const p = standHand(n, how); if (p !== null) finish('hand', name, p, { say: { stand: true, ...(n === 'plain' || n === 'seam' ? {} : { hand: [0.536, 0.8, 0.07, 0.5, 0.535, 0.112] }) } });
}
// ---- the Orders' ships: cut to their outline, hard things with flat faces and an edge
const foes = existsSync(join(from, 'foe')) ? readdirSync(join(from, 'foe')).filter((f) => f.endsWith('.png')) : [];
for (const f of foes) {
  const name = basename(f, '.png'), file = join(from, 'foe', f); if (!wanted(name)) continue;
  const [w, h] = im([file, '-channel', 'A', '-threshold', '12%', '+channel', '-trim', '-format', '%w %h', 'info:']).toString().trim().split(' ').map(Number), at = im([file, '-channel', 'A', '-threshold', '12%', '+channel', '-trim', '-format', '%wx%h%O', 'info:']).toString().trim(), k = Math.min(1, (w > 1700 ? 900 : 700) / Math.max(w, h));
  const W = Math.round((w * k) / 2) * 2, Hh = Math.round((h * k) / 2) * 2; finish('foe', name, load(file, W, Hh, at), { slab: 0.05, fine: 1.2, say: { painted: true } });
}
if (has('concept/ship-2-changed.png') && has('concept/ship-3-horror.png') && (only.length === 0 || only.some((o) => 'stand-hull'.includes(o)))) {
  // Until they are painted: her two paintings' black guns, mirrored into ships of nobody's.
  const piece = (file, crop, ring) => grade(cut(file, crop, -300, ring), 'steel', 0.8, 0.85, 1.35), two = 'concept/ship-2-changed.png', three = 'concept/ship-3-horror.png';
  const turret = piece(two, '180x90+1040+320', [[0.05, 0.45], [0.1, 0.33], [0.3, 0.3], [0.52, 0.34], [0.93, 0.28], [0.94, 0.42], [0.55, 0.53], [0.5, 0.66], [0.12, 0.66]]), turret2 = piece(two, '180x90+610+322', [[0.08, 0.42], [0.16, 0.32], [0.45, 0.32], [0.88, 0.27], [0.88, 0.40], [0.52, 0.55], [0.5, 0.66], [0.14, 0.64]]), long = piece(three, '230x80+868+182', [[0.02, 0.62], [0.1, 0.5], [0.3, 0.46], [0.93, 0.38], [0.94, 0.46], [0.42, 0.62], [0.2, 0.72], [0.02, 0.72]]);
  const make = (n, H, lays) => { const p = { w: 640, h: H, d: new Uint8ClampedArray(640 * H * 4) }; for (const [q, x, y, z, t, flip] of lays) for (const side of [1, -1]) lay(p, q, 0.5 + side * x, y, z, side * t, { rx: 0.3, ry: 0.5, flip: side * flip }); finish('foe', n, p, { slab: 0.05, fine: 1.4, say: { stand: true } }); };
  make('stand-hull-0', 640, [[long, 0.02, 0.62, 0.8, 1.25, 1], [turret2, 0.06, 0.42, 0.95, 0.5, 1], [turret, 0.03, 0.30, 0.8, -0.35, 1], [turret, 0.0, 0.5, 0.7, 1.35, 1]]);
  make('stand-hull-1', 640, [[long, 0.1, 0.45, 0.9, 0.9, 1], [turret, 0.12, 0.42, 1.0, 0.1, 1], [turret2, 0.04, 0.38, 0.9, 1.5, 1], [turret, 0.0, 0.34, 0.8, -0.8, 1]]);
  make('stand-hull-2', 640, [[turret2, 0.16, 0.5, 1.1, 1.3, 1], [turret, 0.06, 0.44, 1.0, 0.35, 1], [long, 0.0, 0.3, 0.8, -1.2, 1], [turret2, 0.0, 0.52, 0.8, 0.9, 1]]);
}
writeFileSync(join(art, 'index.json'), `${JSON.stringify(index, null, 1)}\n`);
