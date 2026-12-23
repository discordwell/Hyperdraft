// From one painted view to a body that moves. The painter gives the planes of colour; outline, light edge, cast shadow, and all that is raised or sunk are done here, from the painter's own sun.
import * as THREE from 'three';
import { add, clamp, cross, dot, mix, sub, unit } from './net.ts';
import type { V } from './net.ts';
import { SUN } from './gouache.ts';
import type { Four, Pile } from './pile.ts';

const sun: V = [SUN.x, SUN.y, SUN.z];
export type Hide = { sheet: HTMLCanvasElement; tex: THREE.CanvasTexture; /** the picture as it came, its ground taken away: what stands out from her is drawn from it */ whole: THREE.CanvasTexture; W: number; H: number; unit: number; x0: number; x1: number; top: Float32Array; bot: Float32Array; colour(px: number, py: number): V; ms: number; /** what the picture lacks, in words */ says: string[]; /** whether something stands out from her that is no part of her round body */ fins: boolean };
export const image = (url: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(url)); i.src = url; });
const texture = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; return t; };
/** Least (or most) of the numbers within `r` places. */
const near = (q: Float32Array, a: number, b: number, r: number, most: boolean) => { const o = new Float32Array(q.length), g = most ? 1 : -1, line: number[] = []; let head = 0; for (let i = a; i <= b + r; i++) { if (i <= b) { while (line.length > head && (q[i]! - q[line[line.length - 1]!]!) * g >= 0) line.pop(); line.push(i); } const x = i - r; if (x < a) continue; while (line[head]! < x - r) head++; o[x] = q[line[head]!]!; } return o; };
/** `off`: how many dots of the painted edge (its line, its rim of light) are taken away; what is left is mirrored outwards, so that there is paint behind the edge. `long`: her length in units.
 *  Her round body is what is left of the outline when everything narrower than a sixth of her length (a fin, a tail, a limb) is taken off; those stay flat pieces of the same painting. */
export async function hideFrom(url: string, long: number, off: number): Promise<Hide> {
  const im = await image(url), t0 = performance.now(), W = im.width, H = im.height, make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, c = make(), g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H), a = d.data, says: string[] = [], her = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) her[i] = a[i * 4 + 3]! > 128 && !(a[i * 4 + 1]! > 150 && a[i * 4]! < 110 && a[i * 4 + 2]! < 110) ? 1 : 0;
  // what cannot be reached from the border of the picture belongs to her, open or not
  const out = new Uint8Array(W * H), todo = new Int32Array(W * H); let head = 0, tail = 0; const reach = (i: number) => { if (!out[i] && !her[i]) { out[i] = 1; todo[tail++] = i; } }; for (let x = 0; x < W; x++) { reach(x); reach((H - 1) * W + x); } for (let y = 0; y < H; y++) { reach(y * W); reach(y * W + W - 1); }
  while (head < tail) { const i = todo[head++]!, x = i % W; if (x > 0) reach(i - 1); if (x < W - 1) reach(i + 1); if (i >= W) reach(i - W); if (i < W * (H - 1)) reach(i + W); }
  const T = new Float32Array(W).fill(-1), B = new Float32Array(W).fill(-1); let x0 = -1, x1 = -1, open = 0, all = 0;
  for (let x = 0; x < W; x++) { let run = -1, best = 0; for (let y = 0; y <= H; y++) { const i = y * W + x, on = y < H && !out[i]; if (on && run < 0) run = y; if (!on && run >= 0) { if (y - run > best) { best = y - run; T[x] = run; B[x] = y; } run = -1; } if (on) { all++; if (!her[i]) { open++; a[i * 4] = 52; a[i * 4 + 1] = 26; a[i * 4 + 2] = 36; a[i * 4 + 3] = 255; } } } }
  let most = 0; for (let x = 0; x < W; x++) if (T[x]! >= 0) most = Math.max(most, B[x]! - T[x]!); for (let x = 0; x < W; x++) if (T[x]! >= 0 && B[x]! - T[x]! > most * 0.07) { if (x0 < 0) x0 = x; x1 = x; }
  if (x0 < 0 || her.reduce((s, v) => s + v, 0) > W * H * 0.97) throw new Error('the ground of the picture is neither clear nor flat green: no outline to be found');
  if (x0 < 2 || x1 > W - 3 || T.some((v, i) => v >= 0 && (v < 2 || B[i]! > H - 2))) says.push('she touches the border of the picture: her outline is cut there');
  // a tail: behind the narrowest place of the last quarter she is wide again. Her round body runs out there in a point, the tail stays flat
  const LL = x1 - x0; for (const [e, w] of [[x0, 1], [x1, -1]] as const) { let n = e; for (let i = 0; i < LL * 0.25; i++) if (B[e + i * w]! - T[e + i * w]! < B[n]! - T[n]!) n = e + i * w; let wide = 0; for (let x = n; x !== e; x -= w) wide = Math.max(wide, B[x]! - T[x]!); const thin = B[n]! - T[n]!; if (Math.abs(n - e) < LL * 0.02 || wide < thin * 1.35) continue; const mid = (B[n]! + T[n]!) / 2; for (let x = n; x !== e - w; x -= w) { const h = (thin / 2) * Math.max(0.01, 1 - Math.abs(x - n) / (thin * 1.2)); T[x] = mid - h; B[x] = mid + h; } says.push(`from ${((Math.min(n, e) - x0) / LL).toFixed(2)} to ${((Math.max(n, e) - x0) / LL).toFixed(2)} she is wide again behind a narrow place: a tail, kept flat, not round`); }
  // the round body
  const r = Math.round((x1 - x0) * 0.085), trunk = (q: Float32Array, up: boolean) => { const o = near(near(q, x0, x1, r, up), x0, x1, r, !up); for (let x = x0; x <= x1; x++) { let e = x, big = 0; while (e <= x1 && Math.abs(o[e]! - q[e]!) > 0.5) { big = Math.max(big, Math.abs(o[e]! - q[e]!) / Math.max(1, B[e]! - T[e]!)); e++; } if (e > x) { if (big < 0.09) for (let k = x; k < e; k++) o[k] = q[k]!; else says.push(`${up ? 'above' : 'below'} from ${((x - x0) / (x1 - x0)).toFixed(2)} to ${((e - x0) / (x1 - x0)).toFixed(2)} something stands out by ${Math.round(big * 100)} % of her height: kept flat, not round`); x = e; } } return o; };
  const T1 = trunk(T, true), B1 = trunk(B, false), fins = says.some((t) => t.endsWith('not round'));
  if (open > all * 0.004) says.push(`${Math.round((open / all) * 100)} % of her is open right through: filled dark`);
  const w0 = make(), W0 = w0.getContext('2d')!, dw = W0.createImageData(W, H); if (fins) { const z = dw.data; z.set(a); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, on = her[i] && her[i - 2] !== 0 && her[i + 2] !== 0 && her[i - 2 * W] !== 0 && her[i + 2 * W] !== 0; z[i * 4 + 3] = on ? 255 : 0; } W0.putImageData(dw, 0, 0); }
  const soft = (q: Float32Array) => { const o = new Float32Array(W); for (let x = x0; x <= x1; x++) { let s = 0, n = 0; for (let k = -6; k <= 6; k++) { const j = x + k; if (j < x0 || j > x1) continue; const w = 7 - Math.abs(k); s += q[j]! * w; n += w; } o[x] = s / n; } return o; }, top = soft(T1), bot = soft(B1), src = new Uint8ClampedArray(a), put = (o: number, i: number) => { a[o] = src[i]!; a[o + 1] = src[i + 1]!; a[o + 2] = src[i + 2]!; a[o + 3] = 255; };
  if (off > 0) {
    for (let x = x0; x <= x1; x++) { const edge = (q: number, k: number) => Math.abs(q - k) < 3 ? off : 0, t = Math.ceil(T1[x]! + edge(T1[x]!, T[x]!)), b = Math.floor(B1[x]! - edge(B1[x]!, B[x]!)), h = b - t; for (let y = 0; y < H; y++) { if (y >= t && y < b) continue; if (h < 2) { put((y * W + x) * 4, (clamp(Math.round((t + b) / 2), 0, H - 1) * W + x) * 4); continue; } let q = y < t ? 2 * t - y : 2 * b - 1 - y; q = clamp(q, t, b - 1); put((y * W + x) * 4, (q * W + x) * 4); } }
    src.set(a); const l = x0 + off * 3, e = x1 - off * 3; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < l || x > e) put((y * W + x) * 4, (y * W + clamp(x < l ? 2 * l - x : 2 * e - x, l, e)) * 4);
    g.putImageData(d, 0, 0);
  }
  // does the painted light come from our sun? how far the painting is lighter where a round body would be
  let sx = 0, sy = 0, xx = 0, yy = 0, xy = 0, n = 0; for (let i = 1; i < 60; i++) for (let j = 1; j < 20; j++) { const x = Math.round(x0 + ((x1 - x0) * i) / 60), up = 1 - (2 * j) / 20, y = Math.round((top[x]! + bot[x]!) / 2 - (up * (bot[x]! - top[x]!)) / 2), k = (clamp(y, 0, H - 1) * W + x) * 4, l = a[k]! * 0.3 + a[k + 1]! * 0.6 + a[k + 2]! * 0.1, m = up * sun[1] + Math.sqrt(1 - up * up) * sun[2]; sx += l; sy += m; xx += l * l; yy += m * m; xy += l * m; n++; }
  const light = (xy - (sx * sy) / n) / Math.sqrt((xx - (sx * sx) / n) * (yy - (sy * sy) / n)); if (light < 0.35) says.push(`her painted light agrees with a sun above her by ${light.toFixed(2)} only (1 is all): the light we lay on will fight it`);
  if (x1 - x0 < 1800) says.push(`she is ${x1 - x0} dots long: under 1800 the paint goes soft before the lines do`);
  return { sheet: c, tex: texture(c), whole: texture(w0), fins, says, W, H, unit: long / (x1 - x0), x0, x1, top, bot, ms: performance.now() - t0, colour: (px, py) => { let s: V = [0, 0, 0], n = 0; for (let y = -4; y <= 4; y += 2) for (let x = -4; x <= 4; x += 2) { const i = (clamp(Math.round(py + y), 0, H - 1) * W + clamp(Math.round(px + x), 0, W - 1)) * 4; s = add(s, [a[i]! / 255, a[i + 1]! / 255, a[i + 2]! / 255]); n++; } return [s[0] / n, s[1] / n, s[2] / n]; } };
}

/** Something that changes her flank. x: along her; s: over the flank from its middle line, up is plus; both in units. */
export type Set1 = { is: 'rib'; x: number; lean: number; wide: number; high: number } | { is: 'hold'; x: number; s: number; w: number; h: number; deep: number } | { is: 'wound'; x: number; s: number; w: number; h: number; turn: number } | { is: 'swell'; x: number; s: number; r: number; high: number } | { is: 'seat'; x: number; s: number; w: number; h: number; high: number };
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** How far aside a rib is that high on her, -1 her belly line and 1 her back line: it leans, and both its ends bend forward. */
export const bent = (lean: number, t: number): number => lean * t + 0.16 * t * t;
export type At = { p: V; n: V; T: V; U: V; r: number };
export class Solid {
  readonly hide: Hide; readonly deep: number; readonly sets: readonly Set1[];
  constructor(hide: Hide, deep: number, sets: readonly Set1[]) { this.hide = hide; this.deep = deep; this.sets = sets; }
  private col(q: Float32Array, px: number) { const h = this.hide, x = clamp(px, h.x0, h.x1), i = Math.floor(x), f = x - i; return q[i]! + (q[Math.min(h.x1, i + 1)]! - q[i]!) * f; }
  get long() { return (this.hide.x1 - this.hide.x0) * this.hide.unit; }
  px(x: number) { const h = this.hide; return (h.x0 + h.x1) / 2 + x / h.unit; }
  mid(x: number) { const h = this.hide, p = this.px(x); return ((h.H / 2 - (this.col(h.top, p) + this.col(h.bot, p)) / 2) * h.unit); }
  half(x: number) { const h = this.hide, p = this.px(x), end = Math.min(p - h.x0, h.x1 - p) * h.unit; return ((this.col(h.bot, p) - this.col(h.top, p)) / 2) * h.unit * Math.sqrt(clamp(end / 0.05)); }
  /** a place of the table (0..1 along her, 0..1 from belly to back) as x and s */
  at(x: number, y: number) { const X = (x - 0.5) * (this.hide.x1 - this.hide.x0) * this.hide.unit; return { x: X, s: Math.asin(clamp(2 * y - 1, -1, 1)) * this.half(X) }; }
  /** how far before her middle her skin stands where one looks at (x, Y); 0 beyond her outline */
  front(x: number, Y: number) { const h = this.half(x), t = (Y - this.mid(x)) / Math.max(h, 1e-6); return Math.abs(t) >= 1 ? 0 : h * Math.sqrt(1 - t * t) * this.deep; }
  /** what stands out from her, flat: the picture itself, through her middle */
  fins(p: Pile) { const h = this.hide, N = 60, M = 24, base = p.pos.length / 3; if (!h.fins) return; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) p.corner([((i / N) * h.W - (h.x0 + h.x1) / 2) * h.unit, (0.5 - j / M) * h.H * h.unit, -0.02], [0, 0, 1], 'fin', 0, 1, 1, [i / N, j / M, 0, 0]); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const o = base + i * (M + 1) + j; p.idx.push(o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1); } }
  /** her smooth form, as the painter painted it */
  base(x: number, a: number): V { const h = this.half(x); return [x, this.mid(x) + h * Math.sin(a), h * Math.cos(a) * this.deep]; }
  private slope(f: (x: number, a: number) => V, x: number, a: number): V { const u = sub(f(x + 0.012, a), f(x - 0.012, a)), w = sub(f(x, a + 0.012), f(x, a - 0.012)), n = unit(cross(u, w)), c = Math.cos(a) * n[2] + Math.sin(a) * n[1]; return c < 0 ? [-n[0], -n[1], -n[2]] : n; }
  smoothN(x: number, a: number) { return this.slope((p, q) => this.base(p, q), x, a); }
  /** how far she is raised there, and how far that place is outside a hold and outside a wound */
  relief(x: number, a: number): readonly [number, number, number] {
    let d = 0, hole = 9, cut = 9, rib = 9; const h = this.half(x), s = a * h; if (Math.abs(a) > 1.6) return [0, 9, 9];
    for (const q of this.sets) {
      if (q.is === 'rib') { const e = (x - q.x - bent(q.lean, Math.sin(a))) / (q.wide * (0.75 + 0.25 * Math.cos(a))); rib = Math.min(rib, (Math.abs(e) - 1.25) * q.wide); if (Math.abs(e) < 1.6) d += q.high * smooth(1.1, 0.62, Math.abs(e)) * smooth(1.80, 1.55, Math.abs(a)); }
      else if (q.is === 'hold') { const r = 0.09, ax = Math.abs(x - q.x) - q.w / 2 + r, ay = Math.abs(s - q.s) - q.h / 2 + r, e = Math.max(Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) + Math.min(0, Math.max(ax, ay)) - r, -rib); hole = Math.min(hole, e); d += 0.035 * smooth(0.14, 0.05, e) * smooth(-0.02, 0.02, e); if (e < 0.02) d -= q.deep * smooth(0.0, -0.045, e); }
      else if (q.is === 'wound') { const c = Math.cos(q.turn), i = Math.sin(q.turn), X = (x - q.x) * c + (s - q.s) * i, Y = -(x - q.x) * i + (s - q.s) * c, w = q.w * (1 + 0.25 * Math.sin(Y * 23) + 0.15 * Math.sin(Y * 41)), e = (Math.hypot(X / w, Y / q.h) - 1) * Math.min(w, q.h); cut = Math.min(cut, e); d += 0.030 * smooth(0.13, 0.03, e) * smooth(-0.02, 0.02, e) - 0.05 * smooth(0.0, -0.05, e); }
      else if (q.is === 'seat') { const ex = Math.abs(x - q.x) / (q.w / 2), ey = Math.abs(s - q.s) / (q.h / 2), e = ((ex ** 3 + ey ** 3) ** (1 / 3) - 1) * Math.min(q.w, q.h) * 0.5; if (e < 0.14 && hole > 0.02) d = Math.max(d, q.high * smooth(0.13, -0.03, e)); }
      else { const e = Math.hypot(x - q.x, (s - q.s) * 1.1) / q.r; if (e < 1) d += q.high * smooth(1, 0, e); }
    }
    return [d, hole, cut];
  }
  full(x: number, a: number): V { const b = this.base(x, a), d = this.relief(x, a)[0]; return d === 0 ? b : add(b, this.smoothN(x, a), d); }
  /** where on the painting a place lies: seen from the painter's side as long as that is not too steep, unrolled over the edge from there on */
  uv(x: number, a: number): V { let q = Math.abs(a) > Math.PI / 2 ? Math.sign(a) * Math.PI - a : a; const k = 1.12, sg = Math.sign(q); q = Math.abs(q); const y = q < k ? Math.sin(q) : Math.sin(k) + (q - k) * Math.cos(k); const h = this.hide; return [this.px(x) / h.W, (h.H / 2 - (this.mid(x) + sg * y * this.half(x)) / h.unit) / h.H, 0]; }
  on(x: number, s: number): At { const a = s / this.half(x), p = this.full(x, a), n = this.smoothN(x, a), T = unit(sub(this.base(x + 0.05, a), this.base(x - 0.05, a))); return { p, n, T, U: unit(cross(n, T)), r: this.half(x) }; }
  colour(x: number, s: number): V { const q = this.uv(x, s / this.half(x)); return this.hide.colour(q[0] * this.hide.W, q[1] * this.hide.H); }
  put(p: Pile, NX = 820, NA = Math.round(NX * 0.28)) {
    const id = 1; p.next = Math.max(p.next, 2); const L = (this.hide.x1 - this.hide.x0) * this.hide.unit, row = NA + 1, A = 1.95, base = p.pos.length / 3;
    for (let i = 0; i <= NX; i++) { const t = i / NX, e = 0.5 - 0.5 * Math.cos(Math.PI * t), x = (-0.5 + t * 0.86 + e * 0.14) * L * 0.9998; for (let j = 0; j <= NA; j++) { const a = -A + (2 * A * j) / NA, [d, hole, cut] = this.relief(x, a), b = this.smoothN(x, a), quiet = d === 0 && this.relief(x + 0.02, a)[0] === 0 && this.relief(x, a + 0.02)[0] === 0 && this.relief(x - 0.02, a)[0] === 0 && this.relief(x, a - 0.02)[0] === 0, n = quiet ? b : this.slope((q, w) => this.full(q, w), x, a), u = this.uv(x, a); p.now = [dot(b, sun), Math.min(hole, 1), Math.min(cut, 1), 0]; p.corner(add(this.base(x, a), b, d), n, 'painted', 0, 1, id, [u[0], u[1], 0, 0]); } }
    p.now = [0, 0, 0, 0]; for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const o = base + i * row + j; p.idx.push(o, o + row, o + 1, o + 1, o + row, o + row + 1); }
  }
}
/** The cut-out paintings on one sheet, and beside it where each of them grows out of her. */
export type Sheet = { sheets: readonly HTMLCanvasElement[]; cards: THREE.CanvasTexture; seams: THREE.CanvasTexture; at: Record<string, readonly [number, number, number, number]>; size: Record<string, readonly [number, number]> };
export async function sheet(pictures: Readonly<Record<string, string>>): Promise<Sheet> {
  const S = 2048, got = await Promise.all(Object.entries(pictures).map(async ([n, url]) => [n, await image(url)] as const)), at: Sheet['at'] = {}, size: Sheet['size'] = {}, lies: [number, number][] = []; let x = 4, y = 4, row = 0;
  for (const [, i] of got) { if (x + i.width + 8 > S) { x = 4; y += row + 8; row = 0; } lies.push([x, y]); x += i.width + 8; row = Math.max(row, i.height); }
  const H = Math.ceil((y + row + 4) / 4) * 4; if (H > 4096) throw new Error(`the sheet of parts would be ${H} dots high`); const make = () => { const c = document.createElement('canvas'); c.width = S; c.height = H; return c; }, a = make(), b = make(), A = a.getContext('2d')!;
  got.forEach(([n, i], k) => { const [X, Y] = lies[k]!; A.drawImage(i, X, Y); at[n] = [X / S, Y / H, i.width / S, i.height / H]; size[n] = [i.width, i.height]; });
  return { sheets: [a, b], cards: texture(a), seams: texture(b), at, size };
}
/** One of them as a sheet of paint in space: `where` says for each place of it (0..1, 0..1, y down) where it lies. */
export function card(p: Pile, s: Sheet, name: string, there: V, where: (u: number, v: number) => V, N = 28, seam = 1) {
  const r = s.at[name]!, id = p.id(), base = p.pos.length / 3; p.now = [there[0], there[1], there[2], seam] as Four;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) p.corner(where(i / N, j / N), [0, 0, 1], 'card', 0, 1, id, [r[0] + (r[2] * i) / N, r[1] + (r[3] * j) / N, 0, 0]);
  p.now = [0, 0, 0, 0]; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const o = base + i * (N + 1) + j; p.idx.push(o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1); }
}
/** Containers in a hold: places from left to right and up, as many filled as she has. */
export function load(p: Pile, b: Solid, q: { x: number; s: number; w: number; h: number; deep: number }, cols: number, rows: number, boxes: readonly number[]) {
  const o = b.on(q.x, q.s), n = b.smoothN(q.x, q.s / b.half(q.x)), at = add(b.base(q.x, q.s / b.half(q.x)), n, -q.deep * 0.42), gap = 0.03, w = (q.w - 0.16) / cols, h = (q.h - 0.14) / rows; p.within({ o: at, X: o.T, Y: o.U, Z: n }, () => { boxes.forEach((c, i) => { if (c < 0) return; const x = -q.w / 2 + 0.08 + (i % cols) * w + w / 2, y = -q.h / 2 + 0.07 + Math.floor(i / cols) * h + h / 2; p.box([x, y, q.deep * 0.04], [w - gap, h - gap * 0.7, q.deep * 0.62], 'crate', { tone: c }); }); for (let k = 1; k < rows; k++) p.box([0, -q.h / 2 + 0.07 + k * h, 0.0], [q.w - 0.1, 0.03, q.deep * 0.72], 'rack'); });
}
export const _m = mix;
