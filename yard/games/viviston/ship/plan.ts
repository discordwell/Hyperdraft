// From the list of parts to the forms of the field: where each part goes, how far she has come, and what every block of the field must know.
import { AT, FORM, LAYER, STRIDE, bounds } from './field.ts';
import { BLOCK } from './mesh.ts';
import type { Crate, Taken } from './body.ts';
import { ARMS, Body, alongX, growBody } from './body.ts';
import { MODELS, mound, roots } from './kinds.ts';
import type { Grow } from './kinds.ts';
import type { Frame, V3 } from './sculpt.ts';
import { Sculpt, add, clamp, inFrame, mul, rng } from './sculpt.ts';
import type { Part } from './index.ts';

/** A part with its place found. */
export type Placed = { readonly part: Part; readonly index: number; readonly at: number; readonly around: number; readonly frame: Frame; readonly root: V3; readonly mid: V3; readonly reach: number };
export type Plan = {
  readonly prims: Float32Array; readonly tables: Float32Array; readonly crates: readonly Crate[]; readonly placed: readonly Placed[];
  readonly sculpt: Sculpt; readonly body: Body; readonly g: number; readonly tone: number; readonly arms: readonly V3[];
};
/** One block of the field: which forms are near it, and a mark that changes when any of them does. */
export type Block = { readonly key: number; readonly x: number; readonly y: number; readonly z: number; readonly near: Uint16Array; readonly far: Uint16Array; readonly mark: number };

const gap = (a: number, b: number) => { const d = Math.abs(a - b) % 4; return d > 2 ? 4 - d : d; };

/** A place for every part: its own if it names one, else the freest of those its kind likes, the same one for the same id. */
export function settle(parts: readonly Part[], memory: Map<string, readonly [number, number]>): (readonly [number, number])[] {
  const out: (readonly [number, number] | null)[] = parts.map((p) => (p.at !== undefined && p.around !== undefined ? [p.at, p.around] : null));
  const used: (readonly [number, number, number])[] = [];
  parts.forEach((p, i) => { const o = out[i]; if (o) used.push([o[0], o[1], p.size ?? 1]); });
  parts.forEach((p, i) => {
    if (out[i]) return;
    const m = MODELS[p.kind] ?? MODELS['gland']!, kept = memory.get(p.id);
    let best: readonly [number, number] = kept ?? [0.5, 0];
    if (!kept) {
      const r = rng(p.id + p.kind);
      let top = -1e9;
      for (let c = 0; c < 28; c++) {
        const at = p.at ?? m.where[0] + (m.where[1] - m.where[0]) * r();
        const w = m.where[2], around = p.around ?? w[Math.floor(r() * w.length)]! + (r() - 0.5) * 0.28;
        let near = 9;
        for (const u of used) near = Math.min(near, Math.hypot((u[0] - at) * 16.6, gap(u[1], around) * 2.5) - 0.42 * (u[2] + (p.size ?? 1)));
        const s = Math.min(near, 2.4) + r() * 0.25;
        if (s > top) { top = s; best = [at, around]; }
      }
      memory.set(p.id, best);
    }
    out[i] = best;
    used.push([best[0], best[1], p.size ?? 1]);
  });
  return out as (readonly [number, number])[];
}

export function plan(parts: readonly Part[], seed: number, memory: Map<string, readonly [number, number]>): Plan {
  const places = settle(parts, memory), S = new Sculpt();
  const taken: Taken[] = [];
  let weight = 0;
  parts.forEach((p, i) => {
    const m = MODELS[p.kind] ?? MODELS['gland']!, size = (p.size ?? 1) * (1 - 0.6 * (p.hurt ?? 0)), [at, around] = places[i]!;
    if ((p.origin ?? m.origin) !== 'cargo') weight += size * (1 + 0.25 * (p.level ?? 0));
    taken.push({ x: alongX(at), phi: (around * Math.PI) / 2, size, mass: m.mass * size });
  });
  const tone = 1 - Math.exp(-weight / 30), g = Math.round(tone * 7) / 7;
  const body = new Body(g, taken), crates: Crate[] = [];
  const arms = growBody(S, body, crates, taken, parts.length, String(seed));

  const placed: Placed[] = parts.map((part, i) => {
    const m = MODELS[part.kind] ?? MODELS['gland']!, [at, around] = places[i]!, hurt = clamp(part.hurt ?? 0);
    const z = 0.92 * (part.size ?? 1) * (1 + 0.1 * (part.level ?? 0)) * (1 - 0.35 * hurt);
    const F = body.frame(alongX(at), (around * Math.PI) / 2, z), r = rng(part.id);
    S.part = i + 1 + ARMS;
    const p = (f: number, n: number, s: number) => inFrame(F, f, n, s);
    const G: Grow = { S, F, r, level: part.level ?? 0, p, d: (f, n, s) => [F.f[0] * f + F.n[0] * n + F.s[0] * s, F.f[1] * f + F.n[1] * n + F.s[1] * s, F.f[2] * f + F.n[2] * n + F.s[2] * s], hang: (a, down) => add(a, [0, -down, 0]), z };
    const from = S.forms.length;
    if (hurt >= 0.98) { // a scar: a puckered hollow with ridges drawn into it
      mound(G, 0.6, 0.16, 0.5); roots(G, 8, 0.7, 0.07, { is: 'raw' });
      S.sac(p(0, 0.2, 0), F.f, F.n, 0.34 * z, 0.14 * z, 0.2 * z, { is: 'wet', layer: LAYER.CUT, k: 0.12 });
    } else {
      m.grow(G);
      if (part.kind === 'container') { const c = p(0, 0.38, 0); crates.push({ c, x: F.f, y: F.n, a: 0.92 * z, b: 0.26 * z, d: 0.25 * z, paint: r(), seed: r(), part: i + 1 + ARMS }); S.crate(c, F.f, F.n, 0.92 * z, 0.26 * z, 0.25 * z); }
    }
    // its middle, for the pointer and the camera
    let lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9];
    for (let k = from; k < S.forms.length; k++) { const f = S.forms[k]!; if (f[AT.own]! < 0.8) continue; const q = f[AT.br]! * 0.6; lo = [Math.min(lo[0], f[AT.bx]! - q), Math.min(lo[1], f[AT.by]! - q), Math.min(lo[2], f[AT.bz]! - q)]; hi = [Math.max(hi[0], f[AT.bx]! + q), Math.max(hi[1], f[AT.by]! + q), Math.max(hi[2], f[AT.bz]! + q)]; }
    if (lo[0] > hi[0]) { lo = add(F.o, [-z / 2, -z / 2, -z / 2]); hi = add(F.o, [z / 2, z / 2, z / 2]); }
    return { part, index: i + 1 + ARMS, at, around, frame: F, root: F.o, mid: mul(add(lo, hi), 0.5), reach: Math.max(0.35 * z, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2) };
  });

  // in the order they join; a chain stays together
  const forms = S.forms.map((f, i) => ({ f, i })).sort((a, b) => a.f[AT.layer]! - b.f[AT.layer]! || a.i - b.i);
  const prims = new Float32Array(forms.length * STRIDE);
  forms.forEach((e, i) => prims.set(e.f, i * STRIDE));
  return { prims, tables: Float32Array.from(S.tables), crates, placed, sculpt: S, body, g, tone, arms };
}

const OFF = 512;
const bits = new Uint32Array(1), real = new Float32Array(bits.buffer);

/** The blocks that some form reaches, each with the forms it must know. */
export function blocks(p: Plan, h: number): Map<number, Block> {
  const size = BLOCK * h, n = p.prims.length / STRIDE, P = p.prims;
  const near = new Map<number, number[]>(), far = new Map<number, number[]>();
  const keyOf = (i: number, j: number, k: number) => (i + OFF) + (j + OFF) * 1024 + (k + OFF) * 1048576;
  // a mark for each form: everything it is, but not which chain it is in or its number in the list
  const marks = new Uint32Array(n);
  let tableMark = 7;
  for (const v of p.tables) { real[0] = v; tableMark = Math.imul(tableMark ^ bits[0]!, 16777619) >>> 0; }
  for (let i = 0; i < n; i++) {
    let m = 2166136261;
    const o = i * STRIDE;
    for (let j = 0; j < STRIDE; j++) { if (j === AT.group || (P[o] === FORM.LOFT && (j === AT.p + 2 || j === AT.br))) continue; real[0] = P[o + j]!; m = Math.imul(m ^ bits[0]!, 16777619); }
    marks[i] = m >>> 0;
  }
  const loft: number[] = [];
  const R = bounds(P), span = new Int32Array(6);
  const put = (map: Map<number, number[]>, i: number, more: number) => {
    for (let c = 0; c < 3; c++) { span[c] = Math.floor((R[i * 6 + c]! - more) / size); span[c + 3] = Math.floor((R[i * 6 + c + 3]! + more) / size); }
    for (let c = span[2]!; c <= span[5]!; c++) for (let b = span[1]!; b <= span[4]!; b++) for (let a = span[0]!; a <= span[3]!; a++) {
      const key = keyOf(a, b, c), l = map.get(key);
      if (l) l.push(i); else map.set(key, [i]);
    }
  };
  for (let i = 0; i < n; i++) {
    if (P[i * STRIDE] === FORM.LOFT) loft.push(i);
    put(near, i, h * 2);
    if (P[i * STRIDE + AT.coarse] !== 1) put(far, i, 0.7);
  }
  const out = new Map<number, Block>();
  for (const [key, l] of near) {
    let solid = false;
    for (const i of l) if (P[i * STRIDE + AT.layer]! !== LAYER.CUT && P[i * STRIDE + AT.layer]! !== LAYER.METALCUT && P[i * STRIDE + AT.layer]! !== LAYER.CRATE) { solid = true; break; }
    if (!solid) continue;
    const f = far.get(key) ?? [], i = (key % 1024) - OFF, j = (Math.floor(key / 1024) % 1024) - OFF, k = Math.floor(key / 1048576) - OFF;
    let m = 5381;
    for (const q of l) m = Math.imul(m ^ marks[q]!, 16777619);
    for (const q of f) m = Math.imul(m ^ marks[q]!, 16777619);
    m = Math.imul(m ^ l.length, 16777619);
    // a loft's shape lies in its table: only what of it is near counts
    for (const q of loft) {
      const o = q * STRIDE, x0 = P[o + AT.p]!, x1 = P[o + AT.p + 1]!, tab = P[o + AT.p + 2]!, c = P[o + AT.p + 3]!, a = i * size - 1, b = (i + 1) * size + 1;
      if (b < x0 || a > x1) continue;
      const lo = Math.max(0, Math.floor(((a - x0) / (x1 - x0)) * (c - 1))), hi = Math.min(c - 1, Math.ceil(((b - x0) / (x1 - x0)) * (c - 1)));
      for (let t = lo * 5; t < (hi + 1) * 5; t++) { real[0] = p.tables[tab + t]!; m = Math.imul(m ^ bits[0]!, 16777619); }
    }
    out.set(key, { key, x: i * size, y: j * size, z: k * size, near: Uint16Array.from(l), far: Uint16Array.from(f), mark: m >>> 0 });
  }
  return out;
}
