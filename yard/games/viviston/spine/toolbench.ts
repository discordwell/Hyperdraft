// What is tried with the tool: ?scene=standin draws the stand-in picture; ?scene=tool&skin=<picture>&set=ribs,load,wound,part,arms,thirty,limbs&open=<how many holds>&flat&yaw=&bend=&breath=&wide=&x=&y= puts a picture onto its solid.
import * as THREE from 'three';
import type { Painter } from './gouache.ts';
import { Joints } from './joint.ts';
import type { ArmPage, Joint, Unit } from './joint.ts';
import { add, egg, mix } from './net.ts';
import type { V } from './net.ts';
import type { Pile } from './pile.ts';
import { TABLE } from './table.ts';
import type { Table } from './table.ts';
import { card, hideFrom, load, sheet, Solid } from './tool.ts';
import type { Set1 } from './tool.ts';

/** Two arms cut from a painting as they stand there, without joints: `root` and `up` say where the foot is in the picture, `w` how wide it is. */
const STILL = [{ n: 'arm1', w: 2.9, root: 0.82, up: 0.95 }, { n: 'arm3', w: 1.95, root: 0.17, up: 0.94 }] as const;
type Limb = (page: ArmPage, o: { root: [number, number]; wrist: [number, number]; k: number; bend: number; hand: string; aim?: number; grip?: number; over?: boolean; out?: number }) => { missed?: number };
/** What the arms do on the bench: where the wrist goes from the shoulder, in units, and which hand. */
const DOES = [{ to: [-1.75, 0.95], bend: 1, hand: 'hand-hang', aim: 2.7 }, { to: [1.65, 0.36], bend: -1, hand: 'hand-flat', aim: 0.95 }] as const;
export type Made = { at: V; said: string; sheets: readonly HTMLCanvasElement[]; arms?: { mesh: THREE.Mesh; step(t: number): void } };
export async function onto(p: Pile, P: Painter, q: URLSearchParams): Promise<Made> {
  const skin = q.get('skin') ?? 'body', own = q.has('table') ? ((await (await fetch(`./in/${q.get('table')}.json`)).json()) as Partial<Table>) : {}, N: Table = { ...TABLE, ...own }, flat = q.has('flat'), what = q.get('set') ?? 'all', H = await hideFrom(`./in/${skin}.png`, N.long, flat ? 3 : 9), has = (n: string) => what === 'all' || what.split(',').includes(n), sets: Set1[] = [], t0 = performance.now(), L = N.long, bare = new Solid(H, flat ? 0.0005 : 0.92, []), mid: V = [0.1, 0.45, 0];
  if (has('ribs')) for (const x of N.ribs.x) sets.push({ is: 'rib', x: (x - 0.5) * L, lean: N.ribs.lean * L, wide: N.ribs.wide * L, high: N.ribs.high * L });
  const full = has('thirty'), open = full ? N.holds.map((_, i) => i).slice(0, Number(q.get('open') ?? 99)) : has('load') ? [1, 4] : [], holds = open.map((i) => { const [x, y, w, h] = N.holds[i]!, o = bare.at(x, y), up = bare.at(x, y + h / 2).s, low = bare.at(x, y - h / 2).s; return { i, x: o.x, s: (up + low) / 2, w: w * L, h: (up - low) * (full ? 1 : 0.8), deep: N.deep * L * (full ? 1 : 0.72) }; }); for (const h of holds) sets.push({ is: 'hold', ...h });
  if (has('wound')) { const [i, y, w, h] = N.wound, o = bare.at(N.ribs.x[i]!, y); sets.push({ is: 'wound', x: o.x + N.ribs.lean * L * (2 * y - 1), s: o.s, w: w * L, h, turn: 0.22 }); }
  if (has('arms') || has('limbs')) for (const a of N.arms) { const o = bare.at(a.x, Math.min(a.y, 0.985)); sets.push({ is: 'swell', x: o.x, s: o.s, r: a.k * L * 1.7, high: a.k * L * 0.32 }); }
  const parts = has('part') ? [{ n: 'hammer2', ...bare.at(0.542, 0.55), w: 1.6 }] : []; for (const c of parts) sets.push({ is: 'seat', x: c.x - c.w * 0.06, s: c.s, w: c.w * 0.72, h: c.w * 0.32, high: 0.05 });
  const b = new Solid(H, bare.deep, sets); b.put(p, Number(q.get('mesh') ?? 820)); b.fins(p); P.own['hide']!.value = H.tex; P.own['whole']!.value = H.whole; P.own['live']!.value = flat ? 0 : 1; const t1 = performance.now();
  const moves = has('limbs'), limbs = moves ? ['limb', 'hand-hang', 'hand-flat', 'hand-open', 'hand-claw', 'hand-open.front', 'hand-claw.front'] : [], C = await sheet(['hammer2', 'arm1', 'arm3', 'glass', 'saw', 'hull', 'bridge', 'engine', 'hammer1', ...limbs], './in'); P.own['cards']!.value = C.cards; P.own['seams']!.value = C.seams;
  if (!full) holds.forEach((h, i) => load(p, b, h, 2, 3, i === 0 ? [0, 1, 2, 3, 0, -1] : [1, 0, -1, -1, -1, -1]));
  if (full) {
    for (const h of holds) for (const [v, f] of [[0.30, 0.12], [-0.02, 0.15], [-0.34, 0.12]] as const) { const at = (x: number, d: number): V => { const s = (h.s + (v + d) * h.h) / b.half(x); return add(b.base(x, s), b.smoothN(x, s), -h.deep * 0.72); }, x0 = h.x - h.w / 2 - 0.05, x1 = h.x + h.w / 2 + 0.05; p.bundle([at(x0, 0.05), at(h.x, h.i % 2 ? 0.09 : -0.07), at(x1, -0.04)], [f * h.h, f * h.h * 1.1, f * h.h], 7, 'muscle', { tone: -0.10, ao: () => 0.86 }); }
    for (const [n, i, u0, v0, w0, z] of N.inside) { const o = holds.find((k) => k.i === i); if (!o) continue; const w = w0 * o.w, h = (w * C.size[n]![1]) / C.size[n]![0], X = o.x + u0 * o.w, Y = b.base(o.x, (o.s + v0 * o.h) / b.half(o.x))[1]; card(p, C, n, [0.7, 0.45, 0.45], (u, v) => { const x = X + (u - 0.5) * w, y = Y + (0.5 - v) * h; return [x, y, b.front(x, y) + z]; }, 16, 0); }
    if (open.length === N.holds.length) for (const [n, x, side, out, w0] of N.outside) { const w = w0 * L, h = (w * C.size[n]![1]) / C.size[n]![0], X = (x - 0.5) * L, edge = (d: number) => b.mid(X + d) + side * b.half(X + d), Y = edge(0) + side * out * h, tilt = Math.atan2(edge(w / 3) - edge(-w / 3), w / 1.5), co = Math.cos(tilt), si = Math.sin(tilt); card(p, C, n, [0.7, 0.45, 0.45], (u, v) => { const a = (u - 0.5) * w, c = (0.5 - v) * h; return [X + a * co - c * si, Y + a * si + c * co, -0.4]; }, 4, 0); }
  }
  if (has('wound')) { const w = sets.find((s) => s.is === 'wound')!, low = b.mid(w.x) - b.half(w.x); for (const [x, y, r] of [[-0.07, -0.12, 0.045], [-0.13, -0.36, 0.062], [-0.05, -0.60, 0.034]] as const) p.skin(egg([w.x + x, low + y, 0.55], [r, r * 1.08, r]), [w.x + x - 0.1, low + y - 0.1, 0.45], [w.x + x + 0.1, low + y + 0.1, 0.65], 0.012, 'blood'); }
  for (const c of parts) { const z = C.size[c.n]!, h = (c.w * z[1]) / z[0]; card(p, C, c.n, b.colour(c.x - c.w * 0.4, c.s), (u, v) => { const x = c.x + (u - 0.5) * c.w, s = c.s + (0.5 - v) * h, o = b.on(x, s), out = flat ? 0.01 : 0.015 + 0.11 * c.w * Math.min(1, Math.max(0, (u - 0.14) * 2.6)) * Math.min(1, Math.max(0.15, (1 - v) * 4)); return add(o.p, flat ? [0, 0, 1] : mix(o.n, [0, 0, 1], 0.4), out); }, 24); }
  if (has('arms')) N.arms.forEach((a, i) => { const { n, w, root, up } = STILL[i % 2]!, x = (a.x - 0.5) * L, h = (w * C.size[n]![1]) / C.size[n]![0], H1 = b.half(x), top = b.on(x, H1 * 1.44); card(p, C, n, b.colour(x, H1 * 0.80), (u, v) => { const X = x + (u - root) * w, y = top.p[1] - 0.10 + (up - v) * h, t = Math.min(1, Math.max(0, (up - v) * 2.2, (Math.abs(u - root) - 0.16) * 3.2)), k = t * t * (3 - 2 * t), z = b.front(X, y) + 0.05; return [X, y, flat ? 0.01 : z + (top.p[2] + 0.12 - z) * k]; }, 40); });
  let arms: Made['arms']; if (moves) {
    const from = (n: string) => import(/* the arms are another bench's: they are read from beside the pictures */ `${new URL('./in/', location.href).href}${n}.js`), { limb } = (await from('limbs')) as { limb: Limb }, { U } = (await from('units')) as { U: Record<string, Unit> }, J = new Joints(b, C, N.arms, mid, P.material); for (const [n, u] of Object.entries((await (await fetch('./in/units.json')).json()) as Record<string, Omit<Unit, 'name'>>)) U[n] = { ...u, name: n, ...(u.front ? { front: { ...u, name: `${n}.front` } } : {}) };
    const step = (t: number) => { J.begin(); N.arms.forEach((_, i) => { const j: Joint = J.joint(i), d = DOES[i % 2]!, s = Math.sin(t * 1.7 + i * 2); const r = limb(J.page, { root: j.root, out: j.out, wrist: [j.root[0] + (d.to[0] + 0.12 * s) * 100, j.root[1] - (d.to[1] + 0.10 * Math.cos(t * 1.3 + i)) * 100], k: j.k, bend: -d.bend, hand: d.hand, aim: d.aim + 0.12 * s, grip: 0.15 + 0.15 * s }); if (t === 0 && (r.missed ?? 0) > 2) console.log(`built: arm ${i} falls short of its wrist by ${Math.round(r.missed!)} dots`); }); J.end(); }; step(0); arms = { mesh: J.mesh, step };
  }
  for (const s of H.says) console.log('built: the picture', s); return { sheets: [H.sheet, ...C.sheets], at: mid, said: `picture ${Math.round(H.ms)} ms, her solid ${Math.round(t1 - t0)} ms, what is on it ${Math.round(performance.now() - t1)} ms`, ...(arms ? { arms } : {}) };
}
