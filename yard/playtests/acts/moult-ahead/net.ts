// net.ts: a small net of two outputs (whether the fight is won; with how much of her health), read quickly and taught by Adam. No libraries.
import { DENSE, SPARSE } from "./feat.ts";
export type Net = { h1: number; h2: number; dense: number; sparse: number; /** The second number is her health left with what is lost counted as none; without it, of the fights won. */ joint?: true; w: Float32Array[] };
const rnd = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export function fresh(sparse: number, h1 = 64, h2 = 32, seed = 1): Net {
  const r = rnd(seed), g = (n: number, s: number) => Float32Array.from({ length: n }, () => (r() + r() + r() - 1.5) * 1.15 * s);
  return { h1, h2, dense: DENSE, sparse, joint: true, w: [g(DENSE * h1, Math.sqrt(1 / 40)), g(sparse * h1, 0.05), new Float32Array(h1), g(h1 * h2, Math.sqrt(2 / h1)), new Float32Array(h2), g(h2 * 2, 0.1), new Float32Array(2)] };
}
export const pack = (n: Net): string => JSON.stringify({ h1: n.h1, h2: n.h2, dense: n.dense, sparse: n.sparse, joint: n.joint, w: n.w.map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString("base64")) });
export const unpack = (s: string): Net => { const j = JSON.parse(s); return { ...j, w: j.w.map((b: string) => { const u = Buffer.from(b, "base64"), a = new Uint8Array(u.length); a.set(u); return new Float32Array(a.buffer); }) }; };
/** Gives [chance to win, share of her health left, none where she dies]. */
export function reader(n: Net) {
  const { h1, h2, dense } = n, [A, S, a0, B, b0, C, c0] = n.w as [Float32Array, Float32Array, Float32Array, Float32Array, Float32Array, Float32Array, Float32Array], p = new Float32Array(h1), q = new Float32Array(h2), out = [0, 0] as [number, number];
  return (x: Float32Array, sp: Int32Array, k: number): [number, number] => {
    p.set(a0);
    for (let i = 0; i < dense; i++) { const v = x[i]!; if (v === 0) continue; const o = i * h1; for (let j = 0; j < h1; j++) p[j]! += v * A[o + j]!; }
    for (let s = 0; s < k; s++) { if (sp[s]! >= n.sparse) continue; const o = sp[s]! * h1; for (let j = 0; j < h1; j++) p[j]! += S[o + j]!; }
    q.set(b0);
    for (let i = 0; i < h1; i++) { const v = p[i]!; const y = v > 0 ? v : 0.05 * v; const o = i * h2; for (let j = 0; j < h2; j++) q[j]! += y * B[o + j]!; }
    let u = c0[0]!, z = c0[1]!;
    for (let i = 0; i < h2; i++) { const v = q[i]!; const y = v > 0 ? v : 0.05 * v; u += y * C[i * 2]!; z += y * C[i * 2 + 1]!; }
    out[0] = 1 / (1 + Math.exp(-u)); out[1] = n.joint ? Math.max(0, Math.min(out[0], z)) : out[0] * Math.max(0, Math.min(1, z)); return out;
  };
}
/** One pass over rows [from, to) of data (DENSE numbers, how many ids, SPARSE ids, won, share of health), in batches. */
export function teacher(n: Net) {
  const { h1, h2, dense } = n, W = n.w, G = W.map((a) => new Float32Array(a.length)), M1 = W.map((a) => new Float32Array(a.length)), M2 = W.map((a) => new Float32Array(a.length));
  const [A, S, a0, B, b0, C, c0] = W as Float32Array[], [gA, gS, gA0, gB, gB0, gC, gC0] = G as Float32Array[], p = new Float32Array(h1), y1 = new Float32Array(h1), q = new Float32Array(h2), y2 = new Float32Array(h2), d1 = new Float32Array(h1), d2 = new Float32Array(h2);
  let step = 0;
  const ROW = DENSE + 1 + SPARSE + 2;
  const forward = (D: Float32Array, o: number): [number, number] => {
    p.set(a0!); const k = D[o + DENSE]!;
    for (let i = 0; i < dense; i++) { const v = D[o + i]!; if (v === 0) continue; const w = i * h1; for (let j = 0; j < h1; j++) p[j]! += v * A![w + j]!; }
    for (let s = 0; s < k; s++) { const w = D[o + DENSE + 1 + s]! * h1; for (let j = 0; j < h1; j++) p[j]! += S![w + j]!; }
    q.set(b0!);
    for (let i = 0; i < h1; i++) { const v = p[i]!; const y = (y1[i] = v > 0 ? v : 0.05 * v); const w = i * h2; for (let j = 0; j < h2; j++) q[j]! += y * B![w + j]!; }
    let u = c0![0]!, z = c0![1]!;
    for (let i = 0; i < h2; i++) { const v = q[i]!; const y = (y2[i] = v > 0 ? v : 0.05 * v); u += y * C![i * 2]!; z += y * C![i * 2 + 1]!; }
    return [1 / (1 + Math.exp(-u)), z];
  };
  const backward = (D: Float32Array, o: number, e0: number, e1: number): void => {
    gC0![0]! += e0; gC0![1]! += e1;
    for (let i = 0; i < h2; i++) { gC![i * 2]! += e0 * y2[i]!; gC![i * 2 + 1]! += e1 * y2[i]!; d2[i] = (e0 * C![i * 2]! + e1 * C![i * 2 + 1]!) * (q[i]! > 0 ? 1 : 0.05); gB0![i]! += d2[i]!; }
    for (let i = 0; i < h1; i++) { const w = i * h2; let d = 0; const y = y1[i]!; for (let j = 0; j < h2; j++) { d += d2[j]! * B![w + j]!; gB![w + j]! += d2[j]! * y; } d1[i] = d * (p[i]! > 0 ? 1 : 0.05); gA0![i]! += d1[i]!; }
    for (let i = 0; i < dense; i++) { const v = D[o + i]!; if (v === 0) continue; const w = i * h1; for (let j = 0; j < h1; j++) gA![w + j]! += v * d1[j]!; }
    const k = D[o + DENSE]!; for (let s = 0; s < k; s++) { const w = D[o + DENSE + 1 + s]! * h1; for (let j = 0; j < h1; j++) gS![w + j]! += d1[j]!; }
  };
  const update = (batch: number, lr: number, decay: number): void => {
    step++; const c1 = 1 - 0.9 ** step, c2 = 1 - 0.999 ** step;
    for (let l = 0; l < W.length; l++) { const w = W[l]!, g = G[l]!, m = M1[l]!, v = M2[l]!; for (let i = 0; i < w.length; i++) { const x = g[i]! / batch; m[i] = 0.9 * m[i]! + 0.1 * x; v[i] = 0.999 * v[i]! + 0.001 * x * x; w[i]! -= lr * ((m[i]! / c1) / (Math.sqrt(v[i]! / c2) + 1e-7) + decay * w[i]!); g[i] = 0; } }
  };
  return { ROW, forward, backward, update };
}
