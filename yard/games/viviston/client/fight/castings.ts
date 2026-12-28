// The parts their weapons are put together from. Each is cast once, in the metal of its ship (metal.ts), with its edges broken, its cutting edges ground and its round bodies round. How it is lit
// by the sun of the hulls is worked out for the way it is turned, and that picture is kept: so whatever hangs there costs one small picture a part (asked for so, 2026-12-23).
import type { Metal, Stock } from "./metal.ts";
import { FINE, within } from "./metal.ts";

export type G = CanvasRenderingContext2D;
export type P = readonly [number, number];
export type Shape = readonly P[];
export type Part = {
  readonly pts: Shape; readonly holes?: readonly Shape[];
  /** A flat plate; what is turned on a lathe round x = 0; or a ball. */ readonly body?: "plate" | "turned" | "ball";
  /** How wide its broken edge is, in points. */ readonly bevel?: number;
  /** Its sides from here to there, by number, are ground to an edge, so wide. */ readonly keen?: readonly P[]; readonly ground?: number;
  /** What stands out of it or is cut into it, in points. */ readonly relief?: (x: number, y: number) => number; /** Above that it is ground bright. */ readonly crest?: number;
  /** How much darker it is than the hull; less than 0: lighter. */ readonly worn?: number;
  /** A length of something longer: its ends, across y, have no edge. */ readonly length?: boolean;
  /** It turns so fast that nobody sees how the light goes over it. */ readonly spins?: boolean;
};
/** `w` by `h` pixels, 1 / `k` points each, the corner at x, y. `skin`: its colour and how much of a pixel it fills; `faces`: which way each place looks, x and y; `rims`: how near it is to its edge, how far it is ground; `dark`: its shadow. `lit`: the pictures of it by the way the light falls. */
export type Casting = { readonly w: number; readonly h: number; readonly k: number; readonly x: number; readonly y: number; readonly skin: Uint8ClampedArray; readonly faces: Float32Array; readonly rims: Float32Array; readonly dark: Float32Array; readonly lit: Map<number, HTMLCanvasElement> };

/** Where the sun stands on the page, y down: that of hull-light.ts. */
const SUN: P = [-0.695, -0.719];
/** Room round a part for its shadow, in points; and where that falls, on the page. */
const ROOM = 7, FALLS: P = [1.5, 2.1];
/** How far inside its broken edge a line runs round a plate, and a bolt sits; and how large that is. */
const INSET = 2.4, BOLT = 1.05;
/** So many ways to be turned in a full turn, each lit for itself. */
const WAYS = 72, SPUN = 18; /** So many of them are kept. */ const KEPT = 24;
const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x: number, y: number): number => { const h = Math.imul(Math.imul(x + 77, 374761393) ^ Math.imul(y + 77, 668265263), 1274126177); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const cloud = (x: number, y: number): number => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - q) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * q; };
export const outline = (g: G, pts: Shape): void => { pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); };

function make({ pts, holes = [], body = "plate", bevel = 3, keen, ground = 7, worn = 0, length = false, spins = false, relief, crest }: Part, { side, sheets, grime, seams, bolted }: Stock, k: number): Casting {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), room = length ? 0 : ROOM, left = Math.min(...xs) - ROOM, top = Math.min(...ys) - room, w = Math.ceil((Math.max(...xs) + ROOM - left) * k), h = Math.ceil((Math.max(...ys) + room - top) * k), size = w * h;
  const flat = document.createElement("canvas"); flat.width = w; flat.height = h; const f = flat.getContext("2d", { willReadFrequently: true }) as G; f.scale(k, k); f.translate(-left, -top); f.beginPath(); for (const s of [pts, ...holes]) outline(f, s); f.fill("evenodd"); const whole = f.getImageData(0, 0, w, h).data;
  // How far each place is from the nearest side, in points, which way that side looks, and whether it is a ground one.
  const far = new Float32Array(size).fill(1e9), nx = new Float32Array(size), ny = new Float32Array(size), sharp = new Uint8Array(size);
  for (const [s, ring] of [pts, ...holes].entries()) {
    const round = ring.reduce((sum, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length] as P; return sum + x * v - u * y; }, 0) > 0 ? 1 : -1, out = s === 0 ? round : -round;
    ring.forEach(([ax, ay], i) => {
      const [bx, by] = ring[(i + 1) % ring.length] as P, dx = bx - ax, dy = by - ay, long = Math.hypot(dx, dy); if (long < 1e-6 || (length && Math.abs(dy) < 1e-6)) return; const isKeen = s === 0 && keen !== undefined && keen.some(([a, b]) => i >= a && i < b), reach = Math.max(isKeen ? ground : 0, bevel + 5), ox = (out * dy) / long, oy = (-out * dx) / long;
      const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach - left) * k)), x1 = Math.min(w - 1, Math.ceil((Math.max(ax, bx) + reach - left) * k)), y0 = Math.max(0, Math.floor((Math.min(ay, by) - reach - top) * k)), y1 = Math.min(h - 1, Math.ceil((Math.max(ay, by) + reach - top) * k));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const o = y * w + x; if (whole[o * 4 + 3] === 0) continue; const px = (x + 0.5) / k + left - ax, py = (y + 0.5) / k + top - ay, along = (px * dx + py * dy) / long, t = clamp(along, 0, long), qx = px - (t * dx) / long, qy = py - (t * dy) / long, d = Math.hypot(qx, qy); if (d >= reach || d >= (far[o] as number)) continue;
        far[o] = d; sharp[o] = Number(isKeen); if (t === along || d < 0.8) { nx[o] = ox; ny[o] = oy; } else { nx[o] = -qx / d; ny[o] = -qy / d; }
      }
    });
  }
  const half = new Float32Array(h); const mid: P = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2], big = Math.max(Math.max(...xs) - mid[0], Math.max(...ys) - mid[1]);
  if (body === "turned") for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((whole[(y * w + x) * 4 + 3] as number) > 100) half[y] = Math.max(half[y] as number, Math.abs((x + 0.5) / k + left));
  // Seams: never so near to each other that a plate is a plank.
  const lying = Math.max(...xs) - Math.min(...xs) > Math.max(...ys) - Math.min(...ys), first = Math.min(...(lying ? xs : ys)), seed = pts.length * 31 + Math.round((pts[0] as P)[0] * 7 + (pts[0] as P)[1] * 13), long = Math.max(...(lying ? xs : ys)) - first, short = lying ? Math.max(...ys) - Math.min(...ys) : Math.max(...xs) - Math.min(...xs), many = seams === 0 || length || spins ? 1 : Math.max(1, Math.round(long / Math.max(seams, short * (bolted ? 0.45 : 1.1)))), cuts = Array.from({ length: many - 1 }, (_, i) => first + (long * (i + 1 + 0.5 * (hash(seed, i) - 0.5))) / many);
  const skin = new Uint8ClampedArray(size * 4), faces = new Float32Array(size * 2), rims = new Float32Array(size * 2);
  const dark = shadow(whole, w, h, k, length), wrap = (q: number): number => ((Math.floor(q * FINE) % side) + side) % side;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x, in1 = (whole[o * 4 + 3] as number) / 255; if (in1 === 0) continue;
    const u = (x + 0.5) / k + left, v = (y + 0.5) / k + top, away = far[o] as number, isKeen = sharp[o] === 1, d = away / (isKeen ? ground : bevel), ox = nx[o] as number, oy = ny[o] as number, spots = cloud(u * 0.42 + 9, v * 0.42), fine = cloud(u * 1.7, v * 1.7 + 5);
    // Between two seams lies one plate; on a patched ship each is of another make.
    const run = lying ? u : v, slant = (lying ? v : u) * 0.12 * (hash(seed, 7) - 0.5), n = cuts.filter((q) => run + slant > q).length, gap = cuts.reduce((best, q) => (Math.abs(run + slant - q) < Math.abs(best) ? run + slant - q : best), 99), own1 = hash(seed + n, 5);
    const metal = sheets[keen !== undefined && !bolted ? 0 : Math.floor(own1 * sheets.length)] as Uint8ClampedArray, m = (wrap(v + 31 * hash(n, seed)) * side + wrap(u + 47 * own1)) * 4, own = (1 - 0.5 * worn) * (1 + grime * (cloud(u * 0.06 + 3, v * 0.06) * 0.7 + spots * 0.3 - 0.62)) * (bolted ? 0.86 + 0.28 * hash(n, seed + 3) : 1);
    let r = (metal[m] as number) * own, e = (metal[m + 1] as number) * own, b = (metal[m + 2] as number) * own, tx = 0, ty = 0;
    if (body === "turned") { const a = half[y] as number, across = a > 0 ? clamp(u / a, -1, 1) : 0, slope = ((half[Math.min(h - 1, y + 1)] as number) - (half[Math.max(0, y - 1)] as number)) * 0.5 * k; tx = across * 0.95; ty = clamp(-slope, -0.9, 0.9) * Math.sqrt(1 - across * across * 0.9); }
    // Even a flat plate is not flat: it falls off a little to its sides.
    if (body === "plate" && !length) { const falls = spins ? 0.14 : 0.36; tx = ((u - mid[0]) / big) * falls; ty = ((v - mid[1]) / big) * falls; }
    if (body === "ball") { tx = ((u - mid[0]) / big) * 0.98; ty = ((v - mid[1]) / big) * 0.98; }
    let steel = 0; if (relief !== undefined) { const at = relief(u, v); steel = crest === undefined ? 0 : smooth(crest - 0.25, crest, at); tx = clamp(tx - (relief(u + 0.5, v) - at) * 1.6, -1, 1); ty = clamp(ty - (relief(u, v + 0.5) - at) * 1.6, -1, 1); }
    if (d < 1) {
      // A ground side is bright steel as far as the stone went, and at its very edge a line of light. Any other has lost its paint where it was knocked.
      const tilt = isKeen ? 0.62 : body === "plate" ? 0.86 * (1 - smooth(0.72, 1, d)) : 0.5 * (1 - d); tx = tx * (1 - tilt) + ox * tilt; ty = ty * (1 - tilt) + oy * tilt;
      const l = (r + 2 * e + b) / 4, bright = isKeen ? Math.min(226, 78 + 0.92 * l) * (0.95 + 0.08 * fine) : 118 + 0.5 * l, bare = isKeen ? 0.9 * (1 - smooth(0.9, 1, d)) : 0.8 * (1 - 0.6 * d) * smooth(0.5, 0.66, spots * 0.65 + fine * 0.35) * (bolted ? 1 : 0.4); r += (bright - r) * bare; e += (bright + 1 - e) * bare; b += (bright + 3 - b) * bare;
      if (isKeen) { const lip = 0.97 * clamp((2.1 - away) / 0.8), step = 1 - 0.55 * smooth(0.8, 0.95, d); r = (r + (246 - r) * lip) * step; e = (e + (247 - e) * lip) * step; b = (b + (246 - b) * lip) * step; }
    } else {
      // Dirt lies in the corner behind the edge and in the seams. A line runs round a plate; where a seam meets it, a bolt on either side holds the ends down.
      let dirt = 0.42 * Math.exp((bevel - away) / 1.3) + 0.72 * (1 - smooth(0.25, 0.85, Math.abs(gap))) + 0.3 * Math.exp(-Math.abs(gap) / 2.2) * grime; if (body === "plate" && !length && !bolted && !spins && big > 12) dirt += 0.5 * (1 - smooth(0.2, 0.75, Math.abs(away - bevel - INSET)));
      if (body !== "turned") { const lit = 0.5 * (1 - smooth(0.3, 1.1, Math.abs(gap - 1.1))); if (lying) tx -= lit; else ty -= lit; }
      if (bolted && away < bevel + 5 && Math.abs(gap) < 6) {
        const across = bevel + INSET - away, beside = Math.abs(gap) - 3.1, q = Math.hypot(across, beside), up = Math.sign(gap) * beside;
        if (q < BOLT) { dirt = 0; tx = (ox * across + (lying ? up : 0)) / BOLT; ty = (oy * across + (lying ? 0 : up)) / BOLT; r += 26; e += 26; b += 27; } else dirt = Math.max(dirt, 0.6 * (1 - smooth(BOLT, BOLT + 0.9, q)));
      }
      const left1 = 1 - Math.min(0.85, dirt); r *= left1; e *= left1; b *= left1;
    }
    if (steel > 0) { r += (232 - r) * steel * 0.85; e += (234 - e) * steel * 0.85; b += (235 - b) * steel * 0.85; }
    skin.set([r, e, b, whole[o * 4 + 3] as number], o * 4); faces.set([tx, ty], o * 2); rims.set([isKeen ? 99 : away, isKeen ? 0.5 * smooth(1.2, 3, away) : 1 - 0.6 * steel], o * 2);
  }
  return { w, h, k, x: left, y: top, skin, faces, rims, dark, lit: new Map() };
}
/** The picture of it with the sun from there, `sx`, `sy` as the part lies: turned to it, it is lighter, and at its very edge there is a thin line of light; turned away it is nearly black, with a breath of cold along the edge, so that it stands clear of the night. */
function light({ w, h, k, skin, faces, rims, dark }: Casting, sx: number, sy: number, fx: number, fy: number): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }) as G, im = g.createImageData(w, h), to = im.data, dx = Math.round(fx * k), dy = Math.round(fy * k);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x, i = o * 4, px = x - dx, py = clamp(y - dy, 0, h - 1), under = px < 0 || px >= w ? 0 : (dark[py * w + px] as number), a = (skin[i + 3] as number) / 255; let r = skin[i] as number, e = skin[i + 1] as number, b = skin[i + 2] as number;
    if (a > 0) {
      const way = 1.25 * ((faces[o * 2] as number) * sx + (faces[o * 2 + 1] as number) * sy), away = rims[o * 2] as number;
      if (way > 0) { const t = Math.min(1, way), lip = 0.7 * clamp(1 - away / 1.1); const q = r * 1.9 + 16, u = e * 1.87 + 14, v = b * 1.78 + 12; r += (q + (255 - q) * lip - r) * t; e += (u + (246 - u) * lip - e) * t; b += (v + (230 - v) * lip - b) * t; }
      else { const t = Math.min(1, -way) * (rims[o * 2 + 1] as number), cold = 0.55 * clamp(1 - away / 1.3); r += (6 + 62 * cold - r) * t; e += (8 + 76 * cold - e) * t; b += (12 + 92 * cold - b) * t; }
    }
    const all = a + under * (1 - a); if (all === 0) continue; const s = a / all; to[i] = r * s + 3 * (1 - s); to[i + 1] = e * s + 5 * (1 - s); to[i + 2] = b * s + 8 * (1 - s); to[i + 3] = 255 * all;
  }
  g.putImageData(im, 0, 0); return c;
}
/** What stands dark round a part and on whatever lies under it. */
function shadow(whole: Uint8ClampedArray, w: number, h: number, k: number, length: boolean): Float32Array {
  let a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = (whole[i * 4 + 3] as number) / 255; const r = Math.max(1, Math.round(1.9 * k));
  for (let again = 0; again < 2; again++) for (const [step, line, lines, next] of [[1, w, h, w], [w, h, w, 1]] as const) {
    if (length && step === w) continue; const b = new Float32Array(w * h);
    for (let j = 0; j < lines; j++) { let sum = 0; for (let i = -r; i < line; i++) { if (i + r < line) sum += a[j * next + (i + r) * step] as number; if (i - r - 1 >= 0) sum -= a[j * next + (i - r - 1) * step] as number; if (i >= 0) b[j * next + i * step] = sum / (2 * r + 1); } } a = b;
  }
  for (let i = 0; i < a.length; i++) a[i] = 0.8 * (a[i] as number); return a;
}
/** Made for the next power of two above the size it is seen at. */
function castingOf(m: Stock, part: Part, seen: number): Casting | null {
  const k = 2 ** Math.ceil(Math.log2(clamp(seen, 0.26, 4)) - 0.04); let sizes = m.made.get(part); if (sizes === undefined) m.made.set(part, (sizes = new Map())); const had = sizes.get(k); if (had !== undefined) return had;
  const c = within(() => make(part, m, k)); if (c !== null) sizes.set(k, c); return c;
}
/** What it is until it is cast: its outline, in the tone of its ship. */
const flat = (g: G, part: Part, m: Metal, from: number, to: number): void => { const y = Math.max(-1e4, from); g.save(); g.beginPath(); g.rect(-1e4, y, 2e4, Math.min(1e4, to) - y); g.clip(); g.beginPath(); for (const s of [part.pts, ...(part.holes ?? [])]) outline(g, s); g.fillStyle = m?.tone ?? "#4b4a48"; g.fill("evenodd"); g.restore(); };
/** Draws a part where it stands. `from`, `to`: of a length only what lies between these two, in points along y. */
export function put(g: G, m: Metal, part: Part, from = -Infinity, to = Infinity): void {
  const q = g.getTransform(), turn = q.a * q.d - q.b * q.c, size = Math.sqrt(Math.abs(turn)); if (size < 1e-3) return; if (m === null) return flat(g, part, m, from, to);
  // Which way it is turned, and whether it is seen from behind: each has its own picture. One that is not made yet is seen as another of it is, lit from a little to the side or of another size.
  const ways = part.spins === true ? SPUN : WAYS, way = ((Math.round((Math.atan2(q.b, q.a) / (2 * Math.PI)) * ways) % ways) + ways) % ways, key = turn < 0 ? -1 - way : way; let c = castingOf(m, part, size), lit = c?.lit.get(key);
  if (c !== null && lit === undefined) {
    const of = c, a = (way / ways) * 2 * Math.PI, cos = Math.cos(a), sin = Math.sin(a), side = Math.sign(turn), lies = ([x, y]: P): P => [cos * x + sin * y, side * (cos * y - sin * x)], [sx, sy] = lies(SUN), [fx, fy] = lies(FALLS), made = within(() => light(of, sx, sy, fx, fy));
    if (made !== null) { if (of.lit.size >= KEPT) of.lit.delete(of.lit.keys().next().value as number); of.lit.set(key, made); lit = made; }
  }
  if (lit === undefined) for (const o of [...(c === null ? [] : [c]), ...(m.made.get(part)?.values() ?? [])]) { lit = o.lit.get(key) ?? o.lit.values().next().value; if (lit !== undefined) { c = o; break; } }
  if (c === null || lit === undefined) return flat(g, part, m, from, to);
  const high = c.h / c.k, y0 = Math.max(0, from - c.y), y1 = Math.min(high, to - c.y); if (y1 > y0) g.drawImage(lit, 0, y0 * c.k, c.w, (y1 - y0) * c.k, c.x, c.y + y0, c.w / c.k, y1 - y0);
}
/** A bar of any length from y = `from` to `to`, laid down length by length. */
export function bar(g: G, m: Metal, part: Part, from: number, to: number): void {
  const ys = part.pts.map((p) => p[1]), low = Math.min(...ys), long = Math.max(...ys) - low;
  for (let y = from; y < to; y += long) { g.save(); g.translate(0, y - low); put(g, m, part, low, low + Math.min(long, to - y)); g.restore(); }
}
