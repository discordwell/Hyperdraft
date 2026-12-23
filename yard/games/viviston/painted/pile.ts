// All that stands still goes into one heap of triangles. Each corner says what it is made of, how light it was mixed, how open it lies, whose it is, and four numbers its paint may use.
import * as THREE from 'three';
import { add, cross, dot, mix, net, sub, unit } from './net.ts';
import type { Field, V } from './net.ts';
export const KIND = { bone: 0, disc: 1, muscle: 2, slate: 3, crate: 4, rack: 5, collar: 6, film: 7, skin: 8, sac: 9, tube: 10, heat: 11, creep: 12, blood: 13, pale: 14, fire: 15, shield: 16, painted: 17, card: 18, fin: 19 } as const;
export type Kind = keyof typeof KIND;
export type Four = readonly [number, number, number, number];
/** Turns and moves what is put down inside `within`. */
export type Frame = { o: V; X: V; Y: V; Z: V };
export const PLAIN: Frame = { o: [0, 0, 0], X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1] };
export const turned = (o: V, yaw: number, pitch = 0, roll = 0): Frame => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')).elements; return { o, X: [m[0]!, m[1]!, m[2]!], Y: [m[4]!, m[5]!, m[6]!], Z: [m[8]!, m[9]!, m[10]!] }; };
export const place = (f: Frame, p: V): V => add(add(add(f.o, f.X, p[0]), f.Y, p[1]), f.Z, p[2]);
export const way = (f: Frame, p: V): V => add(add([f.X[0] * p[0], f.X[1] * p[0], f.X[2] * p[0]], f.Y, p[1]), f.Z, p[2]);

export class Pile {
  pos: number[] = []; nor: number[] = []; what: number[] = []; own: number[] = []; more: number[] = []; idx: number[] = []; f: Frame = PLAIN; next = 1; dim = 1;
  private seed = 1;
  /** Four more numbers that every corner gets as they stand at that moment. */ now: Four = [0, 0, 0, 0];
  r() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  id() { return this.next++; }
  corner(p: V, n: V, k: Kind, tone: number, ao: number, id: number, own: Four) { this.pos.push(...place(this.f, p)); this.nor.push(...way(this.f, n)); this.what.push(KIND[k], tone, ao * this.dim, id); this.own.push(...own); this.more.push(...this.now); return this.pos.length / 3 - 1; }
  within(f: Frame, go: () => void) { const was = this.f; this.f = { o: place(was, f.o), X: way(was, f.X), Y: way(was, f.Y), Z: way(was, f.Z) }; go(); this.f = was; }
  /** A skin over a field; `paint` gives the four numbers. */
  skin(f: Field, lo: V, hi: V, cell: number, k: Kind, o: { tone?: number; open?: number; paint?: (p: V, n: V) => Four } = {}) {
    const m = net(f, lo, hi, cell, o.open), base = this.pos.length / 3, id = this.id();
    for (let i = 0; i < m.ao.length; i++) { const p: V = [m.pos[i * 3]!, m.pos[i * 3 + 1]!, m.pos[i * 3 + 2]!], n: V = [m.nor[i * 3]!, m.nor[i * 3 + 1]!, m.nor[i * 3 + 2]!]; this.corner(p, n, k, o.tone ?? 0, m.ao[i]!, id, o.paint?.(p, n) ?? [0, 0, 0, 0]); }
    for (const i of m.idx) this.idx.push(base + i);
  }
  /** One flat face; own: where on it, and its size. */
  face(q: readonly V[], k: Kind, tone: number, id: number, away?: V, ao = 1) {
    let n = unit(cross(sub(q[1]!, q[0]!), sub(q[2]!, q[0]!))); const c = q.reduce((a, b) => add(a, b), [0, 0, 0] as V), mid: V = [c[0] / q.length, c[1] / q.length, c[2] / q.length]; if (away && dot(n, sub(mid, away)) < 0) n = [-n[0], -n[1], -n[2]];
    const X = unit(sub(q[1]!, q[0]!)), Y = cross(n, X), w = Math.max(...q.map((p) => dot(sub(p, q[0]!), X))), h = Math.max(...q.map((p) => Math.abs(dot(sub(p, q[0]!), Y))));
    const b = q.map((p) => this.corner(p, n, k, tone, ao, id, [dot(sub(p, q[0]!), X), Math.abs(dot(sub(p, q[0]!), Y)), w, h])); for (let i = 1; i + 1 < b.length; i++) this.idx.push(b[0]!, b[i]!, b[i + 1]!);
  }
  /** A block out of eight corners: x runs first, then y, then z. */
  hex(c: readonly V[], k: Kind, o: { tone?: number; id?: number; ao?: number } = {}) { const id = o.id ?? this.id(), m = c.reduce((a, b) => add(a, b), [0, 0, 0] as V), mid: V = [m[0] / 8, m[1] / 8, m[2] / 8]; for (const q of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 4, 6, 2], [1, 5, 7, 3]]) this.face(q.map((i) => c[i]!), k, o.tone ?? 0, id, mid, o.ao); return id; }
  box(c: V, s: V, k: Kind, o: { tone?: number; id?: number; ao?: number } = {}) { const q: V[] = []; for (const z of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const x of [-0.5, 0.5]) q.push([c[0] + x * s[0], c[1] + y * s[1], c[2] + z * s[2]]); return this.hex(q, k, o); }
  /** A prism: an outline in x and y, from z0 to z1, the front pulled in by `bevel`. */
  prism(line: readonly (readonly [number, number])[], z0: number, z1: number, k: Kind, o: { tone?: number; id?: number; bevel?: number; ao?: number } = {}) {
    const id = o.id ?? this.id(), b = o.bevel ?? 0, cx = line.reduce((a, p) => a + p[0], 0) / line.length, cy = line.reduce((a, p) => a + p[1], 0) / line.length, mid: V = [cx, cy, (z0 + z1) / 2], inn = line.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x - ((x - cx) / l) * b, y - ((y - cy) / l) * b] as const; });
    this.face(inn.map(([x, y]) => [x, y, z1] as V), k, o.tone ?? 0, id, mid, o.ao);
    line.forEach((p, i) => { const q = line[(i + 1) % line.length]!, pi = inn[i]!, qi = inn[(i + 1) % line.length]!; this.face([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1 - b], [p[0], p[1], z1 - b]], k, o.tone ?? 0, id, mid, o.ao); if (b > 0) this.face([[p[0], p[1], z1 - b], [q[0], q[1], z1 - b], [qi[0], qi[1], z1], [pi[0], pi[1], z1]], k, o.tone ?? 0, id, mid, o.ao); }); return id;
  }
  /** A drum along x from x0 to x1; with `n` flat sides, or round when `soft`. */
  drum(x0: number, x1: number, y: number, z: number, r: number, k: Kind, o: { n?: number; soft?: boolean; tone?: number; id?: number; r1?: number; hole?: number; ao?: number } = {}) {
    const n = o.n ?? 24, id = o.id ?? this.id(), r1 = o.r1 ?? r, mid: V = [(x0 + x1) / 2, y, z], at = (x: number, a: number, q: number): V => [x, y + Math.cos(a) * q, z + Math.sin(a) * q];
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2, b = ((i + 1.5) / n) * Math.PI * 2;
      if (o.soft) { const s = [at(x0, a, r), at(x0, b, r), at(x1, b, r1), at(x1, a, r1)].map((p, j) => { const w = j === 0 || j === 3 ? a : b; return this.corner(p, [0, Math.cos(w), Math.sin(w)], k, o.tone ?? 0, o.ao ?? 1, id, [i / n, j < 2 ? 0 : 1, x1 - x0, r]); }); this.idx.push(s[0]!, s[1]!, s[2]!, s[0]!, s[2]!, s[3]!); }
      else this.face([at(x0, a, r), at(x0, b, r), at(x1, b, r1), at(x1, a, r1)], k, o.tone ?? 0, id, mid, o.ao);
      if (o.hole) { this.face([at(x1, a, r1), at(x1, b, r1), at(x1, b, o.hole), at(x1, a, o.hole)], k, o.tone ?? 0, id, mid, o.ao); this.face([at(x1, a, o.hole), at(x1, b, o.hole), at(x0, b, o.hole), at(x0, a, o.hole)], k, (o.tone ?? 0) - 0.35, id, [x1 + 9, y, z], 0.4); } }
    if (!o.hole) for (const [x, q] of [[x0, r], [x1, r1]] as const) this.face(Array.from({ length: n }, (_, i) => at(x, ((i + 0.5) / n) * Math.PI * 2, q)), k, o.tone ?? 0, id, mid, o.ao); return id;
  }
  /** A cord through points, its thickness given along it. own: along, round, which strand, how long. */
  cord(p: readonly V[], r: (t: number) => number, k: Kind, o: { n?: number; steps?: number; tone?: number; id?: number; ao?: (t: number) => number; /** what it lies round: its inner side is dark */ core?: (t: number) => V } = {}) {
    const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, 'centripetal'), N = o.steps ?? 28, n = o.n ?? 8, id = o.id ?? this.id(), base = this.pos.length / 3, long = c.getLength(); let up: V = [0, 0, 1];
    for (let i = 0; i <= N; i++) { const t = i / N, q = c.getPoint(t), d = c.getTangent(t), T: V = [d.x, d.y, d.z]; const X = unit(cross(up, T)), Y = cross(T, X), heart = o.core?.(t), away = heart ? sub([q.x, q.y, q.z], heart) : undefined, open = o.ao?.(t) ?? 1; up = Y; for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2, m = add([X[0] * Math.cos(a), X[1] * Math.cos(a), X[2] * Math.cos(a)], Y, Math.sin(a)); this.corner(add([q.x, q.y, q.z], m, r(t)), m, k, o.tone ?? 0, open * (away ? 0.80 + 0.30 * Math.min(0.66, dot(m, unit(away))) - 0.25 * Math.max(0, -dot(m, unit(away))) : 1), id, [t * long, j / n, t, long]); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const a = base + i * n + j, b = base + i * n + ((j + 1) % n); this.idx.push(a, b, a + n, b, b + n, a + n); }
  }
  /** Parallel cords laid close round one line, turning a little on the way: a bundle of muscle. */
  bundle(p: readonly V[], R: readonly [number, number, number], count: number, k: Kind = 'muscle', o: { twist?: number; tone?: number; ao?: (t: number) => number; flat?: number } = {}) {
    const c = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, 'centripetal'), rad = (t: number) => (t < 0.5 ? R[0] + (R[1] - R[0]) * Math.sin(t * Math.PI) : R[2] + (R[1] - R[2]) * Math.sin(t * Math.PI)), S = 9, off = this.r() * 6;
    for (let i = 0; i < count; i++) { const mid = i === 0 && count > 5, a0 = (i / (mid ? 1 : count - (count > 5 ? 1 : 0))) * Math.PI * 2 + off, line: V[] = []; for (let s = 0; s <= S; s++) { const t = s / S, q = c.getPoint(t), d = c.getTangent(t), T: V = [d.x, d.y, d.z], X = unit(cross([0, 0, 1], T)), Y = cross(T, X), a = a0 + (o.twist ?? 0.9) * t, w = mid ? 0 : rad(t) * 0.66; line.push(add(add([q.x, q.y, q.z], X, Math.cos(a) * w), Y, Math.sin(a) * w * (o.flat ?? 1))); }
      const own = (0.42 + 0.1 * this.r()) * (count > 7 ? 0.82 : 1); this.cord(line, (t) => rad(t) * own * (0.86 + 0.24 * Math.sin(t * Math.PI)), k, { steps: 36, n: 9, tone: (o.tone ?? 0) + (this.r() - 0.5) * 0.16, ...(mid ? {} : { core: (t: number): V => { const q = c.getPoint(t); return [q.x, q.y, q.z]; } }), ...(o.ao ? { ao: o.ao } : {}) }); }
  }
  made(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(), put = (n: string, a: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); put('position', this.pos, 3); put('normal', this.nor, 3); put('what', this.what, 4); put('own', this.own, 4); put('more', this.more, 4); g.setIndex(this.idx); /* the lists are not needed any more */ this.pos = []; this.nor = []; this.what = []; this.own = []; this.more = []; return g; }
}
export const between = mix;
