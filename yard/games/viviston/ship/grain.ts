// Small solid textures that repeat, made once: pores, cords and cloud, each with its slope beside its height.
import * as THREE from 'three';
import { whole } from './slices.ts';
import { file } from './waits.ts';

const N = 64;
/** Four layers at a time. */
function* gen(f: (x: number, y: number, z: number) => number): Generator<void, Uint8Array> {
  const h = new Float32Array(N * N * N);
  let lo = 1e9, hi = -1e9, i = 0;
  for (let z = 0; z < N; z++) { if (z % 4 === 3) yield; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = f(x / N, y / N, z / N); h[i++] = v; if (v < lo) lo = v; if (v > hi) hi = v; } }
  const out = new Uint8Array(N * N * N * 4), s = 1 / (hi - lo), at = (x: number, y: number, z: number) => h[(x & 63) + ((y & 63) << 6) + ((z & 63) << 12)]!;
  i = 0;
  for (let z = 0; z < N; z++) { if (z % 8 === 0) yield; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const g = (d: number) => Math.max(0, Math.min(255, 127.5 + d * s * 510));
    out[i++] = g(at(x + 1, y, z) - at(x - 1, y, z)); out[i++] = g(at(x, y + 1, z) - at(x, y - 1, z)); out[i++] = g(at(x, y, z + 1) - at(x, y, z - 1)); out[i++] = (at(x, y, z) - lo) * s * 255;
  } }
  return out;
}
function hash(x: number, y: number, z: number, s: number): number { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function value(x: number, y: number, z: number, p: number, s: number): number {
  x *= p; y *= p; z *= p;
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), w = (t: number) => t * t * t * (t * (t * 6 - 15) + 10), u = w(x - a), v = w(y - b), t = w(z - c), m = (i: number) => ((i % p) + p) % p;
  const H = (i: number, j: number, k: number) => hash(m(a + i), m(b + j), m(c + k), s), L = (q: number, r: number, e: number) => q + (r - q) * e;
  return L(L(L(H(0, 0, 0), H(1, 0, 0), u), L(H(0, 1, 0), H(1, 1, 0), u), v), L(L(H(0, 0, 1), H(1, 0, 1), u), L(H(0, 1, 1), H(1, 1, 1), u), v), t);
}
function cells(x: number, y: number, z: number, p: number, s: number): readonly [number, number] {
  x *= p; y *= p; z *= p;
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), m = (i: number) => ((i % p) + p) % p;
  let f1 = 9, f2 = 9;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const A = m(a + i), B = m(b + j), C = m(c + k), dx = a + i + hash(A, B, C, s) - x, dy = b + j + hash(A, B, C, s + 1) - y, dz = c + k + hash(A, B, C, s + 2) - z, d = dx * dx + dy * dy + dz * dz;
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
  }
  return [Math.sqrt(f1), Math.sqrt(f2)];
}
function volume(data: Uint8Array): THREE.Data3DTexture {
  const t = new THREE.Data3DTexture(data, N, N, N);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
/** pores: cells with dark seams; cords: a net of raised threads; cloud: soft noise of four sizes */
const cloud = (x: number, y: number, z: number) => value(x, y, z, 4, 1) * 0.5 + value(x, y, z, 8, 2) * 0.27 + value(x, y, z, 16, 3) * 0.15 + value(x, y, z, 32, 4) * 0.08;
const KINDS = {
  pores: () => gen((x, y, z) => { const [a, b] = cells(x, y, z, 9, 11); return Math.min(0.34, b - a) + 0.25 * (1 - a) * (1 - a); }),
  cords: () => gen((x, y, z) => { const w = 0.07, X = x + w * value(x, y, z, 4, 21), Y = y + w * value(x, y, z, 4, 22), Z = z + w * value(x, y, z, 4, 23); const r1 = 1 - Math.abs(value(X, Y, Z, 5, 31) * 2 - 1), r2 = 1 - Math.abs(value(X, Y, Z, 11, 32) * 2 - 1); return Math.pow(Math.max(0, r1), 9) + 0.45 * Math.pow(Math.max(0, r2), 8); }),
  cloud: () => gen(cloud),
} as const;
type Grains<T> = Record<keyof typeof KINDS, T>;
const ground: Partial<Grains<Uint8Array>> = {};
/** Works them out ahead of her, a little at a time. */
export function* grinding(): Generator<void, void> { for (const k of Object.keys(KINDS) as (keyof typeof KINDS)[]) ground[k] ??= yield* KINDS[k](); }
export function grains(): Grains<THREE.Data3DTexture> { whole(grinding()); const { pores, cords, cloud } = ground as Grains<Uint8Array>; return { pores: volume(pores), cords: volume(cords), cloud: volume(cloud) }; }

const T = 512, LAYERS = 5;
export function noTiles(): THREE.DataArrayTexture { const t = new THREE.DataArrayTexture(new Uint8Array(4 * LAYERS).map((_, i) => (i % 4 === 3 ? 255 : 128)), 1, 1, LAYERS); t.needsUpdate = true; return t; }
/** Five painted surfaces, seen square on: skin, membrane, bone, tendon, metal. The file holds how light each is, one under another (tiles.mjs); here
 *  each is given its slope beside it, and all are made equally strong. */
export async function tiles(): Promise<THREE.DataArrayTexture> {
  const im = await createImageBitmap(await file(new URL('./tiles.webp', import.meta.url))), c = new OffscreenCanvas(T, T * LAYERS).getContext('2d', { willReadFrequently: true })!;
  c.drawImage(im, 0, 0); im.close();
  const px = c.getImageData(0, 0, T, T * LAYERS).data, out = new Uint8Array(T * T * LAYERS * 4), v = new Float32Array(T * T), M = T - 1;
  for (let l = 0; l < LAYERS; l++) {
    const from = l * T * T * 4; let sum = 0, sq = 0;
    for (let i = 0; i < T * T; i++) { const a = px[from + i * 4]! / 255; v[i] = a; sum += a; sq += a * a; }
    const mid = sum / T / T, k = 0.15 / Math.sqrt(sq / T / T - mid * mid);
    for (let i = 0; i < T * T; i++) v[i] = 0.5 + (v[i]! - mid) * k;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const i = y * T + x, o = from + i * 4, b = (d: number) => Math.max(0, Math.min(255, 127.5 + 255 * d));
      out[o] = b(v[y * T + ((x + 1) & M)]! - v[y * T + ((x - 1) & M)]!); out[o + 1] = b(v[((y + 1) & M) * T + x]! - v[((y - 1) & M) * T + x]!); out[o + 2] = Math.max(0, Math.min(255, v[i]! * 255)); out[o + 3] = 255;
    }
  }
  const t = new THREE.DataArrayTexture(out, T, T, LAYERS);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
