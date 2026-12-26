// From the list of parts to the forms of the field: where each part goes, how far she has come, and what every block of the field must know.
import { AT, FORM, LAYER, STRIDE, bounds } from './field.ts';
import { BLOCK } from './mesh.ts';
import type { Crate, Rack, Taken } from './body.ts';
import { ARMS, BAYS, Body, FORE, PITCH, alongX, bayOf, growBody } from './body.ts';
import { FOLK } from './folk.ts';
import { MODELS, mound, roots } from './kinds.ts';
import { heavier } from './pieces.ts';
import { THINGS, further } from './things.ts';
import type { Look, Thing } from './things.ts';
import { tools } from './tools.ts';
import type { Grow } from './kinds.ts';
import type { Frame, V3 } from './sculpt.ts';
import { Sculpt, add, clamp, inFrame, mul, rng, smooth, sub, unit } from './sculpt.ts';
import type { Part } from './part.ts';

/** A part with its place found. */
export type Placed = { readonly part: Part; readonly index: number; readonly at: number; readonly around: number; readonly frame: Frame; readonly root: V3; /** it sits in one of the sixteen bays */ readonly bay: boolean; readonly mid: V3; /** its picture ends this far from here, when it does not show all of it */ readonly ends?: readonly [V3, number]; readonly reach: number; /** the middle and size of all of it, for the eye */ readonly seen: V3; readonly wide: number; /** the middle of its palm, for an arm */ readonly tip: V3; /** points on its outside, to frame a picture by */ readonly cloud: readonly V3[]; /** the way its picture is taken from, if it is not the usual one */ readonly from?: V3; /** its picture is filled to the edges: a stretch of something long */ readonly cut?: true; /** how far its farthest end is from its root */ readonly long: number; /** a made thing: metal that joined her */ readonly metal: boolean };
export type Plan = {
  readonly prims: Float32Array; readonly tables: Float32Array; readonly crates: readonly Crate[]; readonly placed: readonly Placed[];
  readonly sculpt: Sculpt; readonly body: Body; readonly g: number; readonly tone: number; readonly arms: readonly V3[];
};
/** One block of the field: which forms are near it, and a mark that changes when any of them does. */
export type Block = { readonly key: number; readonly x: number; readonly y: number; readonly z: number; readonly near: Uint16Array; readonly far: Uint16Array; readonly mark: number };

const gap = (a: number, b: number) => { const d = Math.abs(a - b) % 4; return d > 2 ? 4 - d : d; };

const model = (p: Part) => MODELS[p.kind] ?? MODELS['gland']!;
const isCrate = (p: Part) => p.kind === 'container' && p.what === undefined;
/** Not a thing on her but how far she has come, 0 to 1, as its size: `{ id: 'way', kind: 'way', size: 0.4 }`. */
export const isWay = (p: Part): boolean => p.kind === 'way';
/** Another run's body, and not this one grown by a part or two: her containers and how far she has come tell nothing of it. */
export function another(then: readonly Part[], now: readonly Part[]): boolean {
  const ids = (l: readonly Part[]) => new Set(l.filter((p) => p.kind !== 'container' && !isWay(p)).map((p) => p.id)), a = ids(then), b = ids(now);
  return [...b].filter((id) => !a.has(id)).length + [...a].filter((id) => !b.has(id)).length > 5;
}
/** A container that has been taken out of the hold: it is still hers, but not there. */
export const lifted = (p: Part): boolean => isCrate(p) && (p.hurt ?? 0) >= 0.95;
const PAINTS = ['#4d7fae', '#5f8a4e', '#a8403a', '#d8d2c2', '#5b8fb8', '#c9a63c'] as const;
export const paintOf = (c: Pick<Crate, 'paint'>): string => PAINTS[(c.paint < 1 ? Math.floor(c.paint * PAINTS.length) : Math.round(c.paint)) % PAINTS.length]!;
/** the drawing of this one card, person or arm, if it has one */
const thing = (p: Part): Thing | undefined => (p.what === undefined ? undefined : THINGS[p.what] ?? FOLK[p.what]);
/** A part that says where along her it is and not which way round has joined her: it has one of the sixteen bays. */
const racked = (p: Part) => isCrate(p) || (p.at !== undefined && p.around === undefined);

/** A place for every part: its own if it names one, else the freest of those its kind likes, the same one for the same id. A crate in a rack is never grown over. */
export function settle(parts: readonly Part[], memory: Map<string, readonly [number, number]>): (readonly [number, number])[] {
  const out: (readonly [number, number] | null)[] = parts.map((p) => (racked(p) ? [p.at ?? 0.5, 1] : p.at !== undefined && p.around !== undefined ? [p.at, p.around] : (thing(p)?.at ?? null)));
  const used: (readonly [number, number, number])[] = [];
  parts.forEach((p, i) => { const o = out[i]; if (o && !racked(p)) used.push([o[0], o[1], p.size ?? 1]); });
  // the open side of the cage is for what has a bay
  const blocked = (at: number, around: number, size: number) => { const x = alongX(at); return around > 0.42 && around < 1.55 && x < FORE + 0.5 * size && x > FORE - PITCH * BAYS - 0.4 * size; };
  parts.forEach((p, i) => {
    if (out[i]) return;
    const m = model(p), size = p.size ?? 1, key = `${p.id}|${p.kind}|${p.at ?? ''}`, kept = memory.get(key);
    let best: readonly [number, number] = kept ?? [p.at ?? 0.5, 0];
    if (!kept || blocked(kept[0], kept[1], size)) {
      // a part that names where along her it is goes to the same side whatever it is called
      const r = rng(p.at === undefined ? p.id + p.kind : `${p.kind}${p.at.toFixed(3)}`), w = m.where[2];
      let top = -1e9;
      for (let c = 0; c < 36; c++) {
        const at = p.at ?? m.where[0] + (m.where[1] - m.where[0]) * r(), around = p.around ?? w[Math.floor(r() * w.length)]! + (r() - 0.5) * 0.28;
        let near = 9;
        for (const u of used) near = Math.min(near, Math.hypot((u[0] - at) * 16.4, gap(u[1], around) * 2.5) - 0.42 * (u[2] + size));
        // the side she shows is the better one
        const s = Math.min(near, 2.2) + r() * 0.25 + (around > -0.4 ? 0.7 : 0) - (blocked(at, around, size) ? 6 : 0);
        if (s > top) { top = s; best = [at, around]; }
      }
      memory.set(key, best);
    }
    out[i] = best;
    used.push([best[0], best[1], size]);
  });
  return out as (readonly [number, number])[];
}

const PAINT = [0, 1, 2, 3, 4, 5, 3, 0, 1, 2, 4, 3, 5, 0, 2, 1];
/** Who has which rack: each the one its place along her names, or the nearest free one. */
function racksOf(parts: readonly Part[], bare: boolean, tone: number, N: Map<string, number>): Rack[] {
  const free = new Set(Array.from({ length: BAYS * 2 }, (_, i) => i)), out: Rack[] = [];
  parts.forEach((p) => {
    if (!racked(p)) return;
    const want = Math.round((((p.at ?? 0.5) - 0.17) / 0.66) * 16 - 0.5);
    let best = -1;
    for (const f of free) if (best < 0 || Math.abs(f - want) < Math.abs(best - want)) best = f;
    if (best < 0) return;
    free.delete(best); out.push({ slot: best, part: N.get(p.id)!, paint: PAINT[best]!, crate: isCrate(p) });
  });
  if (!bare && !parts.some(isCrate)) { const n = Math.round(16 - 7 * Math.min(1, tone * 1.15)); let k = 0; for (let s = 15; s >= 0 && k < n; s--) if (free.has(s)) { out.push({ slot: s, part: 0, paint: PAINT[s]!, crate: true }); k++; } }
  return out;
}

/** How far the list has carried her: what she set out with counts for little, what she took on the way for much. */
export function toneOf(parts: readonly Part[]): number {
  let w = 0;
  for (const p of parts) if (!isCrate(p) && !isWay(p)) w += (p.size ?? 1) * (1 + 0.3 * (p.level ?? 0)) * (p.kind === 'arm' ? 0.15 : (p.size ?? 1) < 0.9 ? 0.12 : 1);
  const took = 1 - Math.exp(-((w / 16.5) ** 2)), way = parts.find(isWay);
  if (way === undefined) return took;
  // what she took changes her, and so does the way itself: nobody comes to the end of it as she set out, and who arrives has her last shape
  const far = Math.max(0, way.size ?? 0);
  return Math.min(1, 0.64 * far ** 1.3 + 0.4 * took + 1.2 * Math.max(0, far - 0.9));
}
export const STEPS = 14;
export const stepOf = (tone: number) => Math.round(tone * STEPS) / STEPS;

/** The frame of what a part in a bay reaches out with. */
function reachOf(B: Body, out: 'up' | 'down' | undefined, bay: V3, row: number, z: number): Frame {
  if (out === 'up') return B.frame(bay[0], 0.3, z * 0.92);
  if (out === 'down' && row === 1) return B.frame(bay[0], 2.3, z * 0.95);
  const n = unit([0, 0.1, 1]), f: V3 = [1, 0, 0], k = z * 0.74;
  return { o: [bay[0], bay[1], bay[2] + 0.2], f, n, s: [0, -n[2], n[1]], z: k };
}
/** What lies in the bay itself: folded flesh that has filled the place of a crate and taken hold of the frames, and a cord to what it reaches out with. */
function organ(S: Sculpt, B: Body, c: V3, kind: string, metal: boolean, out: 'up' | 'down' | undefined, F: Frame, r: () => number): void {
  const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], at = (x: number, y: number, z: number): V3 => [c[0] + x, c[1] + y, c[2] + z];
  S.sac(at(0, 0, -0.1), X, Y, 0.56, 0.42, 0.36, { is: 'raw', k: 0.2, own: 0.6 });
  if (out !== undefined) { // a gut, coiled and full
    let q = 0.32 + 0.1 * r(), a = r() * 6;
    const P: V3[] = [];
    for (let i = 0; i < 9; i++) { P.push(at(Math.cos(a) * q * 1.12, Math.sin(a) * q * 0.72, 0.24 + 0.09 * Math.sin(i * 2.2))); a += 1.05 + 0.3 * r(); q = Math.max(0.07, q - 0.03); }
    S.tube(P, P.map((_, i) => 0.115 + 0.03 * Math.sin(i * 1.7)), { is: kind === 'arm' || kind === 'tendril' ? 'raw' : 'wet', k: 0.045, ring: 0.009, rings: 6, fine: 4 });
    const e = F.o, m: V3 = [(c[0] + e[0]) / 2 - 0.1, (c[1] + e[1]) / 2, Math.max(c[2], e[2]) + 0.34];
    for (const d of [-0.2, 0.05, 0.26]) S.tube([at(d, 0, 0.24), [m[0] + d * 0.8, m[1], m[2]], [e[0] + d * 0.6, e[1], e[2] + 0.05]], [0.05, 0.075, 0.09], { is: d > 0 ? 'tendon' : 'skin', k: 0.12, fine: 4 });
  }
  // cords to the frames on either side, tight and thin in the middle, and a web of skin in the corners
  for (const e of [1, -1]) for (let i = 0; i < 4; i++) {
    const y = [-0.4, -0.13, 0.15, 0.42][i]! + 0.1 * (r() - 0.5), q = 0.75 + 0.5 * r();
    // the frame itself, at this height (body.ts, ribs)
    let phi = 1.4, t: V3 = c; for (let k = 0; k < 8; k++) { const u = (phi - 0.42) / 2.13; t = B.at(c[0] + 0.02 + e * PITCH * 0.5 + 0.1 - 0.3 * Math.sin(u * Math.PI), phi, 1.0); phi += (t[1] - (c[1] + y * 1.35)) * 0.55; }
    const from = at(e * 0.2, y * 0.55, metal ? 0.1 : 0.16), m: V3 = [(from[0] + t[0]) / 2, (from[1] + t[1]) / 2 - 0.05 - 0.05 * r(), (from[2] + t[2]) / 2 - 0.04];
    S.tube([from, m, [t[0] - e * 0.07, t[1], t[2] - 0.03], t], [0.13 * q, 0.045 * q, 0.055 * q, 0.085], { is: (i + (e > 0 ? 1 : 0)) % 2 ? 'tendon' : 'skin', k: 0.1, fine: 4, own: 0.75 });
  }
}

/** what a picture must hold: all of the thing that is near c, or a stretch as wide as `r` on either side */
const shown = (cloud: V3[], L: Look, c: V3): V3[] => (L.cut ? round(c, L.r) : cloud.filter((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) < L.r));
const round = (c: V3, r: number): V3[] => Array.from({ length: 14 }, (_, i): V3 => { const a = (i / 14) * Math.PI * 2; return [c[0] + Math.cos(a) * r * 0.84, c[1] + Math.sin(a) * r * 0.62, c[2]]; });

/** Each part keeps one number for as long as it is on her: a new number on its skin would mean a new skin. */
const numbers = new WeakMap<object, Map<string, number>>();
function numberOf(parts: readonly Part[], memory: object): Map<string, number> {
  const N = numbers.get(memory) ?? new Map<string, number>(), here = new Set(parts.map((p) => p.id));
  numbers.set(memory, N);
  for (const id of [...N.keys()]) if (!here.has(id)) N.delete(id);
  const used = new Set(N.values()); let next = 1 + ARMS;
  for (const p of parts) if (!N.has(p.id)) { while (used.has(next)) next++; used.add(next); N.set(p.id, next); }
  return N;
}

export function plan(all: readonly Part[], seed: number, memory: Map<string, readonly [number, number]>, bare: boolean, step?: number): Plan {
  const parts = all.filter((p) => !isWay(p)), S = new Sculpt(), tone = toneOf(all), g = step ?? stepOf(tone), N = numberOf(parts, memory), racks = racksOf(parts, bare, g, N), places = settle(parts, memory), taken: Taken[] = [];
  parts.forEach((p, i) => { const [at, around] = places[i]!; if (!racked(p)) taken.push({ x: alongX(at), phi: (around * Math.PI) / 2, size: p.size ?? 1, mass: model(p).mass * (p.size ?? 1) }); });
  const shape = smooth(0.2, 1, g), body = new Body(shape, clamp((g - 0.6) / 0.4), taken, racks), crates: Crate[] = [];
  const arms = growBody(S, body, crates, racks, !bare && !parts.some((p) => p.id.startsWith('arm')), String(seed));

  const placed: Placed[] = parts.map((part, i) => {
    const m = model(part), own = thing(part), out = own ? (own.up ? 'up' as const : undefined) : m.out, [at, around] = places[i]!, gone = (part.hurt ?? 0) >= 0.98, index = N.get(part.id)!;
    const z = 0.92 * (part.size ?? 1) * (1 + 0.1 * (part.level ?? 0));
    const slot = racked(part) ? racks.find((k) => k.part === index)?.slot : undefined, r = rng(part.id), bay = slot === undefined ? null : bayOf(body, slot);
    const F = bay === null ? body.frame(alongX(at), (around * Math.PI) / 2, z) : reachOf(body, out, bay, slot! & 1, z);
    if (isCrate(part)) { const c = crates.find((k) => k.part === index), q = c?.c ?? F.o; return { part, index, at, around, frame: { ...F, n: [0, 0, 1] as V3 }, root: q, bay: true, mid: q, reach: 0.55, seen: q, wide: 0.6, tip: q, long: 1, metal: false, cloud: [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((d): V3 => [q[0] + a * 0.55, q[1] + b * 0.38, q[2] + d * 0.4]))) }; }
    S.part = index; S.palm = null;
    const p = (f: number, n: number, s: number) => inFrame(F, f, n, s);
    const G: Grow = { S, F, r, level: part.level ?? 0, p, d: (f, n, s) => [F.f[0] * f + F.n[0] * n + F.s[0] * s, F.f[1] * f + F.n[1] * n + F.s[1] * s, F.f[2] * f + F.n[2] * n + F.s[2] * s], hang: (a, down) => add(a, [0, -down, 0]), z: F.z, g: shape, skull: body.skull,
      on: (dx, phi, r = 1) => body.at(F.o[0] + dx, phi, r),
      skin: (dx, phi, out = 0) => { const from = body.at(F.o[0] + dx, phi, 0.55), to = body.at(F.o[0] + dx, phi, 1.7); return add(S.leaves(from, to) ?? body.at(F.o[0] + dx, phi, 1), mul(unit(sub(to, from)), out)); }, phi: bay === null ? (around * Math.PI) / 2 : 1.35, bay: bay !== null && out === undefined };
    S.seat = { o: F.o, n: F.n, z: F.z };
    const from = S.forms.length, soup = S.threads.n, skins = S.sheets.n;
    if (gone) { // a scar: a puckered hollow with ridges drawn into it
      mound(G, 0.6, 0.16, 0.5); roots(G, 8, 0.7, 0.07, { is: 'raw' });
      S.sac(p(0, 0.2, 0), F.f, F.n, 0.34 * z, 0.14 * z, 0.2 * z, { is: 'wet', layer: LAYER.CUT, k: 0.12 });
    } else {
      const T = tools(G);
      if (own) own.draw?.(T, G); else m.grow(G);
      const way = part.way ?? ((part.level ?? 0) > 0 && own ? (own.metal ? 'metal' : 'own') : undefined);
      if (way && (own?.metal ?? m.origin === 'taken')) heavier(T, G, way, out === 'up'); else if (way) further(T, G, way, part.level ?? 1);
    }
    const end = S.forms.length; S.seat = null;
    if (bay !== null) organ(S, body, bay, part.kind, own ? own.metal ?? false : m.origin === 'taken', out, F, r);
    // its middle, for the pointer and the camera
    const cloud: V3[] = [];
    for (let k = from; k < end; k++) {
      const f = S.forms[k]!; if (f[AT.own]! < 0.8 || f[AT.layer] === LAYER.CUT) continue;
      const c: V3[] = f[AT.type] === FORM.SEG ? [[f[AT.p]!, f[AT.p + 1]!, f[AT.p + 2]!], [f[AT.p + 3]!, f[AT.p + 4]!, f[AT.p + 5]!]] : [[f[AT.bx]!, f[AT.by]!, f[AT.bz]!]], q = f[AT.type] === FORM.SEG ? Math.max(f[AT.p + 6]!, f[AT.p + 7]!) : f[AT.br]! * 0.8;
      for (const m of c) for (const e of [q, -q]) cloud.push([m[0] + e, m[1], m[2]], [m[0], m[1] + e, m[2]], [m[0], m[1], m[2] + e]);
    }
    for (const [T, n0] of [[S.threads, soup], [S.sheets, skins]] as const) for (let k = n0; k < T.n; k += 5) cloud.push([T.pos[k * 3]!, T.pos[k * 3 + 1]!, T.pos[k * 3 + 2]!]);
    const L: Look | undefined = typeof own?.look === 'function' ? own.look(G) : own?.look && { ...own.look, r: own.look.r * F.z, ...(own.look.c ? { c: p(...own.look.c) } : {}), ...(own.look.d ? { d: unit(G.d(...own.look.d)) } : {}) };
    let lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9];
    for (const c of cloud) { lo = [Math.min(lo[0], c[0]), Math.min(lo[1], c[1]), Math.min(lo[2], c[2])]; hi = [Math.max(hi[0], c[0]), Math.max(hi[1], c[1]), Math.max(hi[2], c[2])]; }
    if (lo[0] > hi[0]) { lo = add(F.o, [-z / 2, -z / 2, -z / 2]); hi = add(F.o, [z / 2, z / 2, z / 2]); }
    const root = bay ?? F.o, far = cloud.reduce((m, c) => Math.max(m, Math.hypot(c[0] - root[0], c[1] - root[1], c[2] - root[2])), 0.4 * z);
    const seen = mul(add(lo, hi), 0.5), wide = Math.max(0.35 * z, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
    return { part, index, at, around, frame: F, root, bay: bay !== null, mid: bay === null ? seen : [bay[0], bay[1], bay[2] + 0.3] as V3, reach: bay === null ? wide : 0.55, seen, wide, tip: S.palm ?? seen, long: far, metal: own?.metal ?? (own ? false : m.origin === 'taken'), cloud: L ? shown(cloud, L, L.c ?? S.palm ?? seen) : cloud, ...(L ? { ends: [L.c ?? S.palm ?? seen, L.r] as const } : {}), ...(L?.d ? { from: L.d } : {}), ...(L?.cut ? { cut: true as const } : {}) };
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
    let m = Math.imul(5381, Math.round(h * 1e6));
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
