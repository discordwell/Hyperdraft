// What she took off their ships. Each is one big plain form that is known by its outline, made of what its people build with (`client/whose.ts` says whose it
// is), and it lies in the bay a container left, with her skin grown over its edges: a part of her now and nothing that was put on her.
// Asked for by the lead, 2026-12-23: nothing out of a house, no guns, no hands of theirs.
// Places are [f, n, s] as in things.ts, but the same for a small part and a great one, so that each fills its bay: the frames stand at f ±0.7, the next
// row begins at s ±0.46, and her hide over the frames is at n 0.53. A plate wider than that lies on the one beside it.
import type { Grow } from './kinds.ts';
import type { Opt, V3 } from './sculpt.ts';
import { add, lerp, smooth } from './sculpt.ts';
import type { Thing } from './things.ts';
import { COURT, EMBER, GLASS, GOLD, GROUND, IRON, PALE, SPAR, VANE } from './tools.ts';
import type { Tools } from './tools.ts';

type P2 = readonly [number, number];
type How = { /** half as thick */ h?: number; off?: number; edge?: Opt; x?: V3; y?: V3 };
const turned = (a: number): V3 => [Math.cos(a), 0, Math.sin(a)];
const arc = (r: number, from: number, to: number, n: number, c: P2 = [0, 0]): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = lerp(from, to, i / n); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
const rect = (a: number, b: number, sheared = 0): P2[] => [[-a, -b], [a - sheared, -b], [a, -b + sheared * 0.7], [a, b], [-a, b]];

function kit(t: Tools, g: Grow) {
  const k = 0.84 * (1 + 0.25 * (g.z / 0.68 - 1)), u = k / g.z, at = (p: V3): V3 => [p[0] * u, p[1] * u, p[2] * u];
  return {
    t,
    /** a plate of any outline */
    cut(line: readonly P2[], p: V3, o: Opt, { h = 0.1, off = 0.03, edge = o, x = [1, 0, 0], y = [0, 1, 0] }: How = {}) { t.cut(line.map(([a, b]): P2 => [a * u, b * u]), at(p), h * u, off * u, o, edge, x, y); },
    box(p: V3, a: number, b: number, c: number, o: Opt, x: V3 = [1, 0, 0], y: V3 = [0, 1, 0], taper: { ty?: number; tz?: number } = {}) { t.slab(at(p), a * u, b * u, c * u, { ...o, round: 0.025 * u, ...taper }, x, y); },
    /** turned about a line from p, along x: [how far, how wide] */
    turn(p: V3, x: V3, line: readonly P2[], o: Opt, sides = 28) { t.g.S.turn(t.P(at(p)), t.D(x), line.map(([a, b]): P2 => [a * k, b * k]), o, sides); },
    rod(p: readonly V3[], w: readonly number[], o: Opt, sides = 10) { t.g.S.thread(p.map((q) => t.P(at(q))), w.map((v) => v * k), { fine: 6, sides, u0: 0, u1: 0, ...o }); },
    ball(p: V3, a: number, b: number, c: number, o: Opt) { t.sac(at(p), a * u, b * u, c * u, o); },
    bolts(p: V3, axis: V3, r: number, n: number, w = 0.03) { t.bolts(at(p), axis, r * u, n, w * u, -1, IRON); },
    /** her own flesh, grown to it: a cord or a fold from one place to another */
    flesh(p: readonly V3[], w: readonly number[], is: Opt['is'] = 'skin') { t.tube(p.map(at), w.map((v) => v * u), { is, k: 0.06, fine: 4 }); },
    /** the bed it lies in, and one lip of her hide all round its edge: here it has closed over the metal, there it lies behind it */
    bed(round: readonly P2[] | null = rect(0.7, 0.46), top = 0.6, o: { x?: V3; a?: number; b?: number } = {}) {
      const { x = [1, 0, 0] } = o, r = g.r, S = g.S; S.sac(t.P(at([0, 0.06, 0])), g.F.f, g.F.n, (o.a ?? 0.56) * k, 0.2 * k, (o.b ?? 0.4) * k, { is: 'raw', k: 0.2, own: 0.5 });
      if (round === null) return;
      const far = round.map((p, i) => Math.hypot(round[(i + 1) % round.length]![0] - p[0], round[(i + 1) % round.length]![1] - p[1])), long = far.reduce((v, w) => v + w, 0), n = 26, [q1, q2, q3] = [r() * 6, r() * 6, r() * 6] as const, P: V3[] = [], W: number[] = [];
      for (let i = 0; i <= n; i++) {
        const w = (i % n) / n, c = w * 6.283; let d = w * long, j = 0; while (j < far.length - 1 && d > far[j]!) d -= far[j++]!;
        const p0 = round[j]!, p1 = round[(j + 1) % round.length]!, e = d / (far[j]! || 1), f = lerp(p0[0], p1[0], e), v = lerp(p0[1], p1[1], e), l = Math.hypot(f, v) || 1;
        const over = smooth(0.35, 0.65, 0.5 + 0.34 * Math.sin(3 * c + q1) + 0.26 * Math.sin(5 * c + q2)), out = 1 + lerp(0.05, -0.015, over) / l;
        P.push([f * out * x[0] - v * out * x[2], lerp(top - 0.2, top - 0.005, over), f * out * x[2] + v * out * x[0]]); W.push(0.066 + 0.02 * Math.sin(4 * c + q3) + 0.012 * over);
      }
      t.tube(P.map(at), W.map((w) => w * u), { is: 'skin', k: 0.05, fine: 2, own: 0.9 });
      // and from it to the frames, where it came from
      for (const e of [-1, 1]) for (const v of [-0.62, 0.05, 0.66]) { let m = P[0]!, best = 9; for (const c of P) { const d = Math.abs(c[2] / (o.b ?? 0.4) - v) + Math.abs(c[0] * e - 0.55); if (c[0] * e > 0 && d < best) { best = d; m = c; } } const f = e * (0.6 + 0.04 * r()); t.tube([m, [lerp(m[0], f, 0.6), m[1] - 0.1, m[2] * 1.05], [f, 0.22, m[2] * 1.12 + 0.08 * (r() - 0.5)]].map((c) => at(c as V3)), [0.07, 0.06, 0.1].map((w) => w * u), { is: v > 0.6 ? 'tendon' : 'skin', k: 0.14, fine: 3, own: 0.7 }); }
    },
    /** cords that climb a spar */
    hold: t.hold,
    /** a fold of her that goes right over it at f and holds it down; `top`: how high it is there */
    fold(f: number, top: number, w = 0.09, half = 0.3, is: Opt['is'] = 'skin') { const r = g.r; t.tube(([[f - 0.12, 0.05, -half - 0.24], [f - 0.05, top * 0.72, -half - 0.1], [f + 0.01, top + 0.02, -half * 0.5], [f + 0.04 + 0.05 * r(), top + 0.045, 0.02], [f + 0.02, top + 0.02, half * 0.55], [f - 0.04, top * 0.7, half + 0.1], [f - 0.14, 0.05, half + 0.24]] as V3[]).map(at), [2, 1.25, 0.85, 0.72, 0.9, 1.3, 2.1].map((v) => v * w * 1.35 * u), { is, k: 0.1, fine: 4, own: 0.9, flat: 2, blade: g.F.n }); },
  };
}
type Kit = ReturnType<typeof kit>;
const piece = (draw: (q: Kit) => void, more: Pick<Thing, 'up' | 'look'> = {}): Thing => ({ metal: true, ...more, draw: (t, g) => draw(kit(t, g)) });

export const PIECES: Readonly<Record<string, Thing>> = {
  // ---- the Court: heavy dark blocks without a seam, one line of cold gold light, pale plates
  // two doors that shut into each other
  letterbox: piece((q) => {
    q.box([0, 0.36, 0], 0.5, 0.02, 0.36, GOLD);
    q.cut([[-0.68, -0.46], [0.02, -0.46], [0.02, -0.13], [-0.16, -0.13], [-0.16, 0.13], [0.02, 0.13], [0.02, 0.46], [-0.68, 0.46]], [-0.02, 0.5, 0], COURT, { h: 0.1, off: 0.035 });
    q.cut([[0.06, -0.46], [0.68, -0.46], [0.68, 0.46], [0.06, 0.46], [0.06, 0.1], [-0.13, 0.1], [-0.13, -0.1], [0.06, -0.1]], [0.03, 0.54, 0], COURT, { h: 0.1, off: 0.035 });
    q.bed(rect(0.7, 0.47));
  }),
  // one slab
  kettleLid: piece((q) => { const x: V3 = [1, 0.1, 0.13], y: V3 = [-0.1, 1, -0.1]; q.cut(rect(0.76, 0.47, 0.2), [0, 0.52, 0], COURT, { h: 0.13, off: 0.05, x, y }); q.box([-0.03, 0.645, 0.27], 0.62, 0.008, 0.014, GOLD, x, y); q.bed(rect(0.75, 0.46, 0.2), 0.65, { x }); }),
  // eight blades in one frame
  churchOrgan: piece((q) => {
    q.box([0, 0.3, 0], 0.98, 0.03, 0.44, VANE);
    for (const s of [-0.47, 0.5]) q.box([0, 0.5, s], 1.06, 0.15, s < 0 ? 0.1 : 0.075, COURT); for (const f of [-0.99, 0.99]) q.box([f, 0.5, 0], 0.08, 0.13, 0.5, COURT);
    for (let i = 0; i < 8; i++) q.cut([[-0.085, -0.4], [0.085, -0.4], [0.085, 0.17], [-0.085, 0.31]], [-0.79 + i * 0.226, 0.52, 0], PALE, { h: 0.05, off: 0.03, x: [1, 0.35, 0], y: [-0.35, 1, 0] });
    q.box([0, 0.66, -0.47], 0.98, 0.006, 0.014, GOLD);
    q.bed(rect(1.06, 0.58), 0.62, { a: 0.9 });
  }),
  captainsChair: piece((q) => { for (const [a, n, h, c] of [[0.7, 0.42, 0.13, 0.47], [0.5, 0.62, 0.1, 0.32], [0.24, 0.79, 0.08, 0.17]] as const) q.box([-0.03, n, 0], a, h, c, COURT); for (const [a, n, c] of [[0.51, 0.553, 0.33], [0.25, 0.722, 0.18]] as const) q.box([-0.03, n, 0], a, 0.01, c, GOLD); q.bed(rect(0.72, 0.47), 0.55); }),
  doorstop: piece((q) => { const x = turned(0.5), y: V3 = [0.16, 1, -0.2]; q.box([0, 0.5, 0], 0.4, 0.38, 0.4, COURT, x, y); q.box([0, 0.62, 0], 0.406, 0.014, 0.406, GOLD, x, y); q.bed(rect(0.41, 0.41), 0.7, { x }); }),
  // a pale plate that has been struck: it has burst from the place where the blow fell, and there is light under it
  dinnerGong: piece((q) => {
      q.box([0, 0.4, 0], 0.4, 0.1, 0.4, COURT, turned(0.785)); q.box([0, 0.52, 0], 0.4, 0.01, 0.4, GOLD, turned(0.785));
      const H = 0.46, hit: P2 = [0.07, -0.05], A = [0.25, 0.95, 1.9, 2.75, 3.7, 4.75, 5.55], edge = (a: number): P2 => { const c = Math.cos(a), s = Math.sin(a), k = Math.min(((c > 0 ? H : -H) - hit[0]) / (c || 1e-6), ((s > 0 ? H : -H) - hit[1]) / (s || 1e-6)); return [hit[0] + c * k, hit[1] + s * k]; };
      const X = turned(0.785), Z = turned(0.785 + 1.571), corners = [[H, H], [-H, H], [-H, -H], [H, -H]].map((c) => ({ c: c as unknown as P2, a: (Math.atan2(c[1]! - hit[1], c[0]! - hit[0]) + 6.283) % 6.283 }));
      A.forEach((a, i) => {
        const b = A[i + 1] ?? A[0]! + 6.283, near = (v: number, r: number): P2 => [hit[0] + Math.cos(v) * r, hit[1] + Math.sin(v) * r], line: P2[] = [near(a, 0.05), edge(a), ...corners.map((c) => ({ ...c, a: c.a < a ? c.a + 6.283 : c.a })).filter((c) => c.a > a && c.a < b).sort((x, y) => x.a - y.a).map((c) => c.c), edge(b), near(b, 0.05)];
        const m: P2 = [line.reduce((v, p) => v + p[0], 0) / line.length, line.reduce((v, p) => v + p[1], 0) / line.length], in0 = line.map(([f, s]): P2 => [(f - m[0]) * 0.93, (s - m[1]) * 0.93]), l = Math.hypot(m[0] - hit[0], m[1] - hit[1]), t = [(m[0] - hit[0]) / l * 0.3, (m[1] - hit[1]) / l * 0.3] as const;
        q.cut(in0, [X[0] * m[0] + Z[0] * m[1], 0.62 + 0.09 * l, X[2] * m[0] + Z[2] * m[1]], PALE, { h: 0.035, off: 0.02, x: [X[0], t[0], X[2]], y: [-(X[0] * t[0] + Z[0] * t[1]), 1, -(X[2] * t[0] + Z[2] * t[1])] });
      });
      q.bed(rect(0.42, 0.42), 0.5, { x: turned(0.785) });
    }),
  oneWithButtons: piece((q) => {
    q.cut(rect(0.6, 0.44, 0.24), [0, 0.52, 0], PALE, { h: 0.06, off: 0.03 }); q.box([0, 0.44, 0], 0.62, 0.012, 0.455, GOLD);
    // her nerves have found their way over it
    for (const [f, s, a, l] of [[-0.62, 0.2, -0.35, 0.62], [-0.55, -0.42, 0.75, 0.5], [0.62, 0.36, 3.6, 0.66], [0.2, 0.46, 4.5, 0.4]] as const) { const p = (d: number, b: number): V3 => [f + Math.cos(a + b) * l * d, d === 0 ? 0.42 : 0.6, s + Math.sin(a + b) * l * d]; for (const b of [-0.4, 0.05, 0.5]) q.rod([p(0, 0), p(0.25, 0), p(0.5, b * 0.9), p(0.72, b * 0.5), p(1.05, b * 1.1)], [0.045, 0.028, 0.02, 0.016, 0.003], { is: b > 0.3 ? 'raw' : 'wet' }, 7); }
    q.bed(rect(0.61, 0.45, 0.24), 0.57);
  }),
  sundayBest: piece((q) => { for (const s of [-0.42, 0.42]) q.box([0, 0.48, s], 0.72, 0.12, 0.09, COURT); for (const f of [-0.64, 0.64]) q.box([f, 0.48, 0], 0.09, 0.12, 0.44, COURT); q.box([0, 0.4, 0], 0.56, 0.02, 0.34, GOLD); q.cut(rect(0.5, 0.31), [0.0, 0.6, 0], PALE, { h: 0.05, off: 0.03, x: [1, -0.14, 0], y: [0.14, 1, 0] }); q.bed(rect(0.73, 0.51), 0.58); }),
  // straight black lances, square and without a mouth
  longNose: piece((q) => { const x: V3 = [1, 0.045, 0]; q.box([-0.1, 0.5, 0], 0.52, 0.16, 0.27, COURT); q.box([1.95, 0.62, 0], 2.35, 0.085, 0.1, COURT, x, [0, 1, 0], { ty: -0.72, tz: -0.72 }); q.box([1.0, 0.665, 0], 1.35, 0.008, 0.012, GOLD, [1, 0.0, 0]); q.bed(rect(0.63, 0.28), 0.64); for (const f of [0.95, 1.75]) q.flesh([[f - 0.1, 0.3, -0.36], [f, 0.62, -0.14], [f + 0.03, 0.72, 0.0], [f + 0.02, 0.6, 0.15], [f - 0.08, 0.28, 0.36]], [0.09, 0.06, 0.045, 0.06, 0.09], f > 1 ? 'tendon' : 'skin'); }, { look: { c: [2.0, 0.8, 0], r: 2.0, d: [0.5, 0.8, -0.35] } }),
  looseOne: piece((q) => { const x: V3 = [1, 0.2, -0.12]; q.box([-0.12, 0.44, 0.02], 0.42, 0.14, 0.32, COURT); q.box([0.55, 0.68, -0.06], 1.05, 0.05, 0.06, COURT, x, [-0.2, 1, 0], { ty: -0.7, tz: -0.7 }); q.box([-0.12, 0.585, 0.24], 0.4, 0.006, 0.012, GOLD); q.bed(rect(0.55, 0.34), 0.56); }),
  niceGun: piece((q) => { q.box([-0.05, 0.42, -0.31], 0.5, 0.22, 0.13, COURT); q.box([-0.05, 0.42, 0.31], 0.5, 0.22, 0.13, COURT); q.box([-0.42, 0.42, 0], 0.13, 0.2, 0.3, COURT); q.box([0.25, 0.5, 0], 0.62, 0.13, 0.13, PALE, [1, 0.12, 0], [-0.12, 1, 0], { ty: -0.55, tz: -0.55 }); for (const s of [-0.31, 0.31]) q.box([-0.05, 0.645, s], 0.46, 0.006, 0.012, GOLD); q.bed(rect(0.56, 0.45), 0.6); }),

  // ---- the Bitaxi: as light as they can build it, hollow pale spars, dark skin between them, and glass with a garden behind it
  // a ring that everything of theirs goes to
  readingLamp: piece((q) => {
    const gap = 0.42, ring: P2[] = [...arc(0.52, gap, 6.283 - gap, 26), ...arc(0.27, 6.283 - gap * 1.6, gap * 1.6, 20)];
    q.cut(ring, [0, 0.62, 0], SPAR, { h: 0.11, off: 0.05, y: [0.14, 1, -0.12] });
    for (const e of [-1, 1]) q.box([0.39, 0.6 - 0.0 * e, 0.2 * e], 0.15, 0.125, 0.05, VANE, [1, 0, -0.3 * e], [0.14, 1, -0.12]);
    q.rod([[-0.4, 0.1, 0.1], [-0.42, 0.45, 0.08], [-0.4, 0.62, 0.05]], [0.13, 0.11, 0.12], SPAR);
    q.bed(null); q.fold(-0.42, 0.74, 0.1, 0.4);
  }),
  // two rollers of ribbed glass, and what is in the hand goes between them
  teaUrn: piece((q) => {
    for (const [s, r] of [[-0.21, 0.2], [0.21, 0.2]] as const) { const line: P2[] = [[-0.52, 0.001], [-0.52, r * 0.9]]; for (let i = 0; i < 11; i++) { const f = -0.5 + i * 0.0909; line.push([f, r], [f + 0.05, r], [f + 0.07, r * 0.84]); } line.push([0.52, r * 0.9], [0.52, 0.001]); q.turn([0, 0.5, s], [1, 0, 0], line, GLASS, 30); }
    for (const f of [-0.57, 0.57]) q.box([f, 0.48, 0], 0.055, 0.24, 0.47, SPAR);
    q.bed(rect(0.62, 0.48), 0.55);
  }),
  // a dome of glass in a cage of spars, and her own vessels go in at its foot
  bilgePump: piece((q) => {
    q.ball([0, 0.42, 0], 0.46, 0.34, 0.4, GLASS);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI + 0.3, P: V3[] = []; for (let j = 0; j <= 8; j++) { const b = lerp(-0.1, Math.PI + 0.1, j / 8); P.push([Math.cos(a) * Math.cos(b) * 0.485, 0.42 + Math.sin(b) * 0.36, Math.sin(a) * Math.cos(b) * 0.425]); } q.rod(P, P.map(() => 0.026), SPAR, 8); }
    q.cut([...arc(0.56, 0, 6.283, 24).slice(0, -1)], [0, 0.4, 0], SPAR, { h: 0.05, off: 0.03 });
    q.flesh([[-0.95, 0.35, 0.3], [-0.72, 0.55, 0.22], [-0.5, 0.5, 0.12]], [0.1, 0.09, 0.07], 'wet'); q.flesh([[0.9, 0.3, 0.36], [0.72, 0.55, 0.26], [0.48, 0.48, 0.14]], [0.11, 0.09, 0.07], 'raw');
    q.bed(arc(0.56, 0, 6.283, 16).slice(0, -1), 0.45);
  }),
  // long spars, thin at the end; what they are for hangs on the end that is gone
  bigLoudOne: piece((q) => { q.rod([[0.1, -0.1, 0], [0, 0.7, 0], [-0.35, 1.9, 0.02], [-0.95, 3.1, 0.05]], [0.11, 0.095, 0.065, 0.02], SPAR, 12); q.cut([[0.2, 0], [0.9, -0.03], [2.55, -0.02], [2.0, 0.26], [0.75, 0.36]], [0.12, 0.35, 0], VANE, { h: 0.012, off: 0.004, x: [-0.3, 1, 0], y: [0, 0, 1] }); q.hold([0, 0.55, 0], 0.26, 7, 0.07); }, { up: true }),
  hatStand: piece((q) => { q.rod([[0.1, -0.1, 0], [0.02, 0.6, 0], [-0.3, 1.35, 0.02], [-0.5, 1.75, 0.03], [-0.42, 2.15, 0.04]], [0.16, 0.135, 0.11, 0.095, 0.06], SPAR, 12); q.rod([[-0.36, 1.45, 0.02], [-0.72, 1.62, 0.02], [-0.98, 1.95, 0.02]], [0.1, 0.085, 0.05], SPAR, 10); q.flesh([[0.35, 0, 0.1], [0.12, 0.5, 0.12], [-0.12, 1.0, 0.1], [-0.26, 1.35, 0.06]], [0.2, 0.13, 0.08, 0.02]); q.flesh([[-0.4, 0, 0.05], [-0.14, 0.5, 0.1], [-0.2, 0.95, 0.12]], [0.2, 0.12, 0.02], 'tendon'); q.hold([0, 0.6, 0], 0.3, 7, 0.08); }, { up: true }),
  somebodysAnchor: piece((q) => { q.rod([[0.62, 0.62, -0.22], [0, 0.66, 0], [-1.3, 0.72, 0.34], [-2.5, 0.72, 0.5]], [0.09, 0.105, 0.075, 0.025], SPAR, 12); q.ball([0.7, 0.6, -0.25], 0.2, 0.18, 0.2, GLASS); q.turn([0, 0.3, 0], [0, 1, 0], [[0, 0.3], [0.2, 0.3], [0.24, 0.26], [0.24, 0.001]], SPAR); q.cut([[0.3, 0], [2.2, 0], [1.5, 0.22], [0.5, 0.26]], [-0.05, 0.68, 0.02], VANE, { h: 0.012, off: 0.004, x: [-1, 0.02, 0.24] }); q.bed(null); q.fold(0.2, 0.76, 0.085, 0.26); }, { look: { c: [-1.0, 0.9, 0.1], r: 1.7 } }),
  // a line wound on a long spindle, and its end
  // a towing eye on a spar, and three turns of cable round it (asked for so, 2026-12-24)
  inTow: piece((q) => { q.rod([[-0.95, 0.3, 0], [-0.4, 0.62, 0], [0.5, 0.72, 0]], [0.13, 0.13, 0.11], SPAR, 14); q.rod(Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * 6.283; return [0.8 + 0.27 * Math.cos(a), 0.76 + 0.05 * Math.sin(a), 0.27 * Math.sin(a)]; }), Array.from({ length: 13 }, () => 0.075), SPAR, 10); for (let i = 0; i < 3; i++) { const f = -0.42 + 0.26 * i, n = 0.6 + 0.04 * i; q.rod([[f, n - 0.22, -0.36], [f + 0.04, n + 0.13, -0.2], [f + 0.08, n + 0.2, 0], [f + 0.12, n + 0.13, 0.2], [f + 0.16, n - 0.22, 0.36]], [0.05, 0.05, 0.05, 0.05, 0.05], IRON, 8); } q.bed(null); q.fold(-0.7, 0.62, 0.1); }),
  dogLead: piece((q) => { q.turn([-1.02, 0.56, 0], [1, 0, 0], [[0, 0.001], [0.3, 0.075], [0.62, 0.17], [1.02, 0.21], [1.42, 0.17], [1.74, 0.075], [2.04, 0.001]], SPAR, 22); const line: P2[] = [[-0.4, 0.17]]; for (let i = 0; i < 9; i++) line.push([-0.38 + i * 0.09, 0.27 - 0.0035 * (i - 4) ** 2], [-0.335 + i * 0.09, 0.225 - 0.0035 * (i - 4) ** 2]); line.push([0.4, 0.17]); q.turn([0, 0.56, 0], [1, 0, 0], line, VANE, 26); q.rod([[0.36, 0.78, 0.05], [0.6, 0.7, 0.4], [0.45, 0.62, 0.9], [0.1, 0.6, 1.3]], [0.035, 0.03, 0.03, 0.03], VANE, 8); q.turn([0.09, 0.5, 1.36], [-0.25, 0, 1], [[-0.12, 0.001], [-0.1, 0.07], [0.0, 0.1], [0.3, 0.001]], SPAR, 14); q.bed(null); for (const f of [-0.6, 0.62]) q.fold(f, 0.72, 0.075, 0.24, f > 0 ? 'tendon' : 'skin'); }),
  // a spindle, and one taut line from it with a small ring and two larger ones on it
  convoyLine: piece((q) => { q.turn([-0.75, 0.52, 0], [1, 0, 0], [[0, 0.001], [0.06, 0.22], [0.12, 0.22], [0.16, 0.12], [0.5, 0.12], [0.54, 0.22], [0.6, 0.22], [0.66, 0.001]], SPAR, 24); q.rod([[-0.4, 0.66, 0], [0.5, 0.78, 0], [1.7, 0.86, 0]], [0.03, 0.028, 0.025], VANE, 8); for (const [f, n, r] of [[0.35, 0.76, 0.12], [0.85, 0.8, 0.2], [1.45, 0.85, 0.3]] as const) q.turn([f - 0.03, n, 0], [1, 0.08, 0], [[0, r * 0.7], [0, r], [0.06, r], [0.06, r * 0.7]], f < 0.5 ? GLASS : SPAR, 24); q.bed(null); q.fold(-0.42, 0.7, 0.09, 0.34); }, { look: { c: [0.5, 0.7, 0], r: 1.4 } }),
  // a mirror tipped on three thin legs
  burningGlass: piece((q) => { const y: V3 = [-0.35, 1, 0.2]; for (const a of [0.3, 2.4, 4.5]) q.rod([[Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.42], [Math.cos(a) * 0.36, 0.45, Math.sin(a) * 0.3], [Math.cos(a) * 0.2, 0.72, Math.sin(a) * 0.18]], [0.07, 0.05, 0.035], SPAR, 9); q.cut(arc(0.56, 0, 6.283, 28).slice(0, -1), [0, 0.86, 0], SPAR, { h: 0.045, off: 0.03, x: [1, 0.35, 0], y }); q.cut(arc(0.48, 0, 6.283, 28).slice(0, -1), [-0.02, 0.915, 0.01], { ...GLASS, glow: 0.7 }, { h: 0.012, off: 0.004, x: [1, 0.35, 0], y }); q.bed(null); }, { up: true }),
  // the two that flew as a pair, and the line between them
  halfABridge: piece((q) => { for (const e of [-1, 1]) { q.rod([[e * 0.12, 0.2, 0.3], [e * 0.36, 0.62, 0.12], [e * 0.8, 0.86, -0.42], [e * 0.95, 0.9, -0.72]], [0.1, 0.085, 0.06, 0.02], SPAR, 12); q.ball([e * 0.2, 0.42, 0.22], 0.12, 0.12, 0.12, GLASS); } for (const [n, w] of [[0.3, 0.02], [0.62, 0.02], [0.95, 0.03]] as const) { const p = (e: number): V3 => [e * lerp(0.36, 0.93, n), lerp(0.62, 0.9, n), lerp(0.12, -0.68, n)]; q.rod([p(-1), [0, p(0)[1] + 0.02, p(0)[2] + 0.06], p(1)], [w, w * 0.7, w], w > 0.02 ? { ...GLASS, glow: 1 } : VANE, 6); } q.bed(rect(0.42, 0.3), 0.42); }),
  politeCough: piece((q) => { for (const [i, s] of [-0.27, 0, 0.27].entries()) q.rod([[-0.42 + 0.06 * i, 0.3, s], [-0.12, 0.66, s - 0.02], [0.4 + 0.12 * i, 0.74, s + 0.02], [0.95 + 0.16 * i, 0.55, s + 0.1]], [0.12, 0.125, 0.075, 0.002], SPAR, 12); q.box([-0.34, 0.36, 0], 0.16, 0.12, 0.42, VANE); q.bed(null); q.fold(-0.2, 0.74, 0.1, 0.36); }),
  // two blades, each as long as a container, on one pin
  tinOpener: piece((q) => { for (const e of [-1, 1]) q.cut([[-0.72, -0.1], [-0.2, -0.15], [0.5, -0.17], [1.25, -0.02], [1.55, 0.14], [0.6, 0.12], [-0.1, 0.12], [-0.74, 0.09]].map(([f, s]): P2 => [f!, s! * e]), [0, 0.62 + 0.05 * e, 0], SPAR, { h: 0.035, off: 0.03, x: turned(-0.3 * e), edge: PALE }); q.turn([0, 0.5, 0], [0, 1, 0], [[0, 0.15], [0.26, 0.15], [0.28, 0.12], [0.28, 0.001]], GLASS, 20); q.bed(null); q.fold(-0.45, 0.72, 0.09, 0.3); }, { look: { c: [0.5, 0.8, 0], r: 1.35 } }),

  // ---- the Melk: forged iron, burnt, notched, broken once and bolted together heavier
  bootScraper: piece((q) => { q.cut([[-0.6, -0.32], [0.05, -0.42], [0.45, -0.34], [1.05, -0.12], [0.5, -0.05], [0.16, 0.0], [0.5, 0.07], [0.95, 0.21], [0.42, 0.4], [0.0, 0.46], [-0.6, 0.34]], [0, 0.55, 0], IRON, { h: 0.19, off: 0.08, edge: GROUND }); q.box([-0.3, 0.55, 0], 0.09, 0.24, 0.45, IRON); for (const s of [-0.3, 0, 0.3]) q.ball([-0.3, 0.8, s], 0.04, 0.03, 0.04, GROUND); q.bed(null); q.fold(-0.52, 0.76, 0.1, 0.4); q.flesh([[-0.1, 0.2, 0.62], [0.05, 0.6, 0.5], [0.3, 0.74, 0.38], [0.42, 0.72, 0.2]], [0.16, 0.12, 0.08, 0.03]); }),
  // a hammer, up
  sorryGun: piece((q) => { q.box([-0.22, 0.52, 0.06], 0.5, 0.1, 0.12, IRON, [1, 0.12, -0.12], [-0.12, 1, 0]); q.cut([[-0.2, -0.5], [0.22, -0.54], [0.16, -0.26], [0.17, 0.26], [0.23, 0.52], [-0.19, 0.48], [-0.14, 0.2], [-0.13, -0.22]], [0.42, 0.62, -0.03], IRON, { h: 0.2, off: 0.06, edge: GROUND }); q.turn([-0.5, 0.3, 0.1], [0, 1, 0], [[0, 0.2], [0.34, 0.2], [0.38, 0.16], [0.38, 0.001]], IRON, 24); q.bed(null); q.fold(-0.22, 0.62, 0.095, 0.24); q.fold(-0.5, 0.6, 0.08, 0.3, 'tendon'); }),
  // one hook, as wide as a door
  // two jaws on one bed and the screw between them (asked for so, 2026-12-24)
  cargoVise: piece((q) => { for (const e of [-1, 1]) { q.box([0.46 * e, 0.68, 0], 0.13, 0.26, 0.4, IRON); q.box([0.31 * e, 0.74, 0], 0.03, 0.18, 0.36, GROUND); } q.box([0, 0.46, 0], 0.62, 0.07, 0.42, IRON); q.turn([-0.66, 0.6, 0], [1, 0, 0], [[0, 0.001], [0.02, 0.12], [0.14, 0.12], [0.16, 0.06], [1.2, 0.06], [1.22, 0.001]], GROUND, 18); q.bed(null); q.fold(-0.46, 0.92, 0.1); q.fold(0.46, 0.92, 0.1); }),
  // a square shackle, open like a gate, and two links to it (asked for so, 2026-12-24)
  keelhaul: piece((q) => { for (const e of [-1, 1]) q.box([0.42, 0.62, 0.44 * e], 0.52, 0.11, 0.09, IRON); q.box([-0.12, 0.62, 0], 0.1, 0.13, 0.5, IRON); q.box([0.92, 0.62, 0], 0.07, 0.07, 0.62, GROUND); for (const [x, wide] of [[-0.4, 0.2], [-0.78, 0.2]] as const) { for (const e of [-1, 1]) q.box([x, 0.6, wide * e], 0.24, 0.07, 0.06, GROUND); for (const e of [-1, 1]) q.box([x + 0.2 * e, 0.6, 0], 0.05, 0.07, wide, GROUND); } q.bed(null); q.fold(-0.6, 0.84, 0.1, 0.4); q.fold(-0.1, 0.86, 0.08, 0.5, 'tendon'); }),
  coatHooks: piece((q) => { q.cut([[-0.75, -0.42], [-0.05, -0.46], ...arc(0.47, -1.5, 1.95, 12, [0.18, 0.01]), [-0.2, 0.28], [0.0, 0.2], ...arc(0.22, 1.6, -1.5, 8, [0.18, 0.0]), [-0.05, -0.2], [-0.75, -0.17]], [0, 0.64, 0], IRON, { h: 0.1, off: 0.045, edge: GROUND }); q.box([-0.52, 0.6, -0.3], 0.12, 0.16, 0.2, IRON); q.bed(null); q.flesh([[-0.95, 0.2, -0.62], [-0.78, 0.62, -0.5], [-0.72, 0.82, -0.3], [-0.74, 0.6, -0.08], [-0.85, 0.1, 0.1]], [0.17, 0.12, 0.1, 0.12, 0.18]); q.flesh([[-0.2, 0.1, -0.66], [-0.2, 0.62, -0.54], [-0.16, 0.8, -0.32], [-0.18, 0.6, -0.1], [-0.25, 0.1, 0.0]], [0.13, 0.08, 0.07, 0.08, 0.13], 'tendon'); }, { look: { r: 1.15, c: [0, 0.8, 0] } }),
  coldHands: piece((q) => { const jaw = (e: number, open: number): void => { const line: P2[] = [[-0.62, -0.3], [-0.2, -0.44], [0.45, -0.42], [0.92, -0.2], [1.02, 0.06]]; for (let i = 0; i < 4; i++) line.push([0.82 - i * 0.24, -0.12], [0.7 - i * 0.24, 0.05]); line.push([-0.3, -0.1], [-0.62, -0.02]); q.cut(line.map(([f, s]): P2 => [f, (s - 0.03) * e]), [0, 0.58, 0], IRON, { h: 0.13, off: 0.05, x: turned(-open * e), edge: GROUND }); }; jaw(1, 0.12); jaw(-1, 0.12); q.turn([-0.42, 0.4, 0], [0, 1, 0], [[0, 0.2], [0.34, 0.2], [0.38, 0.16], [0.38, 0.001]], IRON, 24); q.bed(null); q.fold(-0.62, 0.72, 0.1, 0.36); q.fold(-0.12, 0.74, 0.07, 0.44, 'tendon'); }),
  // the front plate of one of their ships, with every notch in it
  frontDoor: piece((q) => { q.cut([[-0.8, -0.3], [-0.55, -0.52], [0.18, -0.52], [0.3, -0.34], [0.42, -0.52], [0.74, -0.4], [0.82, 0.08], [0.62, 0.18], [0.78, 0.3], [0.56, 0.54], [-0.14, 0.54], [-0.26, 0.38], [-0.4, 0.54], [-0.76, 0.36]], [0, 0.54, 0], IRON, { h: 0.09, off: 0.05, edge: GROUND, y: [0.06, 1, -0.05] }); q.box([0.12, 0.64, 0.06], 0.42, 0.03, 0.15, IRON, turned(-0.45)); for (const [f, s] of [[-0.18, 0.18], [0.02, 0.1], [0.24, 0.0], [0.42, -0.08], [-0.6, -0.3], [-0.6, 0.0], [-0.58, 0.28]] as const) q.ball([f, 0.67, s], 0.035, 0.03, 0.035, GROUND); q.bed([[-0.8, -0.32], [-0.5, -0.52], [0.6, -0.48], [0.8, -0.1], [0.76, 0.3], [0.5, 0.54], [-0.5, 0.52], [-0.78, 0.34]], 0.64); }),
  paperweight: piece((q) => { q.cut([[-0.56, -0.2], [-0.3, -0.46], [0.24, -0.44], [0.58, -0.16], [0.5, 0.28], [0.12, 0.47], [-0.36, 0.42], [-0.44, 0.1]], [0, 0.45, 0], IRON, { h: 0.22, off: 0.12, y: [0, 1, 0] }); q.turn([0.04, 0.63, 0.0], [0, 1, 0], [[0.075, 0.16], [0.06, 0.2], [0.03, 0.22]], EMBER, 22); q.turn([0.04, 0.63, 0.0], [0, 1, 0], [[0.055, 0.17], [0.056, 0.001]], { is: 'wet', ink: 1 }, 22); q.bed([[-0.56, -0.2], [-0.3, -0.46], [0.24, -0.44], [0.58, -0.16], [0.5, 0.28], [0.12, 0.47], [-0.36, 0.42], [-0.5, 0.1]], 0.55); }),
  // the saw, half of it healed in
  fishSlice: piece((q) => { const n = 15, line: P2[] = []; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; line.push([Math.cos(a) * 0.68, Math.sin(a) * 0.68], [Math.cos(a + 0.05) * 0.86, Math.sin(a + 0.05) * 0.86], [Math.cos(a + 0.26) * 0.7, Math.sin(a + 0.26) * 0.7]); } q.cut(line, [0.1, 0.62, 0.02], IRON, { h: 0.035, off: 0.04, edge: GROUND, y: [0.12, 1, -0.1] }); q.turn([0.1, 0.5, 0.02], [0.12, 1, -0.1], [[0, 0.3], [0.2, 0.3], [0.24, 0.26], [0.24, 0.001]], IRON, 26); q.bolts([0.13, 0.74, 0], [0.12, 1, -0.1], 0.2, 6, 0.04); q.flesh([[-0.75, 0.2, -0.5], [-0.62, 0.66, -0.3], [-0.55, 0.74, 0.05], [-0.62, 0.66, 0.4], [-0.75, 0.2, 0.6]], [0.16, 0.13, 0.12, 0.13, 0.16]); q.bed(null); q.flesh([[0.7, 0.2, 0.86], [0.62, 0.62, 0.66], [0.2, 0.78, 0.5], [-0.25, 0.76, 0.52], [-0.6, 0.6, 0.6], [-0.75, 0.2, 0.7]], [0.16, 0.12, 0.09, 0.1, 0.13, 0.16]); }),
  // a ring of cutters
  jackInTheBox: piece((q) => { q.turn([0, 0.4, 0], [0, 1, 0], [[0, 0.5], [0.2, 0.52], [0.25, 0.48], [0.25, 0.36], [0.1, 0.33]], IRON, 32); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + 0.2, c = Math.cos(a), s = Math.sin(a); q.cut([[-0.16, -0.12], [0.1, -0.09], [0.36, 0.05], [0.1, 0.1], [-0.16, 0.1]], [c * 0.46, 0.72, s * 0.46], IRON, { h: 0.04, off: 0.03, edge: GROUND, x: [-c * 0.8 - s * 0.35, 0.28, -s * 0.8 + c * 0.35], y: [c * 0.3, 1, s * 0.3] }); } q.bed(arc(0.55, 0, 6.283, 16).slice(0, -1), 0.48); }),
  // the coupling of an engine, far too large for where it sits
  goodBoots: piece((q) => { q.turn([-0.66, 0.46, 0], [1, 0, 0], [[0, 0.001], [0, 0.22], [0.2, 0.22], [0.2, 0.44], [0.24, 0.48], [0.42, 0.48], [0.46, 0.44], [0.46, 0.3]], IRON, 30); q.turn([-0.2, 0.46, 0], [1, 0, 0], [[0, 0.31], [0.26, 0.31]], EMBER, 30); q.turn([0.06, 0.46, 0], [1, 0, 0], [[0, 0.3], [0, 0.44], [0.04, 0.48], [0.24, 0.48], [0.28, 0.44], [0.28, 0.24], [0.6, 0.2], [0.6, 0.001]], IRON, 30); q.bolts([-0.18, 0.46, 0], [1, 0, 0], 0.39, 9, 0.05); q.bolts([0.04, 0.46, 0], [-1, 0, 0], 0.39, 9, 0.05); q.bed(null); q.fold(-0.36, 0.95, 0.075, 0.4, 'tendon'); q.flesh([[0.2, 0.0, -0.5], [0.22, 0.7, -0.4], [0.24, 0.96, 0.0], [0.2, 0.7, 0.42], [0.16, 0.0, 0.5]], [0.13, 0.08, 0.06, 0.08, 0.13]); }),
  // a frame with two rams in it, that drives a plate home
  wrongWayUp: piece((q) => { q.cut([[-0.66, -0.5], [0.6, -0.5], [0.6, -0.27], [-0.3, -0.27], [-0.3, 0.27], [0.6, 0.27], [0.6, 0.5], [-0.66, 0.5]], [0, 0.55, 0], IRON, { h: 0.15, off: 0.05, edge: GROUND }); for (const e of [-1, 1]) { q.box([0.2, 0.55, 0.2 * e], 0.24, 0.11, 0.085, IRON); q.box([0.2, 0.55, 0.095 * e], 0.27, 0.13, 0.025, GROUND); } for (const f of [-0.5, -0.1, 0.3]) for (const s of [-0.39, 0.39]) q.ball([f, 0.71, s], 0.035, 0.03, 0.035, GROUND); q.bed(null); q.fold(-0.5, 0.74, 0.1, 0.44); for (const e of [-1, 1]) q.flesh([[0.3, 0.1, 0.72 * e], [0.28, 0.6, 0.6 * e], [0.22, 0.76, 0.42 * e], [0.18, 0.7, 0.3 * e]], [0.15, 0.1, 0.07, 0.03]); }),
  // a bar that burns down from one end
  stillTicking: piece((q) => { const x: V3 = [1, 0.22, -0.3]; q.turn([-0.62, 0.4, 0.17], x, [[0, 0.001], [0, 0.22], [0.04, 0.26], [0.92, 0.26], [0.98, 0.2], [0.98, 0.17]], IRON, 6); q.turn([0.26, 0.6, -0.1], x, [[0.05, 0.19], [0.16, 0.17], [0.24, 0.1], [0.27, 0.001]], { ...EMBER, glow: 0.6 }, 9); const at = (d: number, s: number, n: number): V3 => add([-0.62, 0.4, 0.17], [d * 0.94, d * 0.2 + n, -d * 0.28 + s]); q.rod([at(0.2, 0.05, 0.225), at(0.4, 0.06, 0.225), at(0.42, -0.04, 0.23), at(0.62, -0.03, 0.23), at(0.64, 0.05, 0.225), at(0.97, 0.02, 0.2)], [0.008, 0.013, 0.015, 0.018, 0.02, 0.024], { ...EMBER, glow: 0.6 }, 6); q.bed(null); q.fold(-0.3, 0.76, 0.1, 0.3); }),
  // one long hooked blade along her side
  goodSilver: piece((q) => { q.cut([[-0.6, -0.12], [0.1, -0.26], [0.8, -0.38], [1.35, -0.34], [1.7, -0.1], [1.78, 0.2], [1.5, 0.02], [1.15, -0.1], [0.7, -0.08], [0.1, 0.08], [-0.6, 0.14]], [0, 0.64, 0.05], IRON, { h: 0.035, off: 0.06, edge: GROUND, x: [1, 0.03, 0] }); q.box([-0.36, 0.55, 0.05], 0.2, 0.15, 0.25, IRON); q.bed(null); q.fold(-0.36, 0.74, 0.1, 0.28); q.fold(0.42, 0.7, 0.06, 0.34, 'tendon'); }, { look: { c: [0.6, 0.8, 0], r: 1.4 } }),
  // two buckled bow plates that cross on one pin
  pileUp: piece((q) => { for (const e of [-1, 1]) q.cut([[-0.7, -0.2], [-0.1, -0.26], [0.3, -0.12], [0.62, -0.3], [0.86, -0.02], [0.6, 0.26], [0.2, 0.16], [-0.2, 0.26], [-0.7, 0.18]].map(([f, s]): P2 => [f!, s! * e]), [0, 0.62 + 0.07 * e, 0], IRON, { h: 0.08, off: 0.05, x: turned(-0.78 * e), edge: GROUND }); q.turn([0, 0.5, 0], [0, 1, 0], [[0, 0.17], [0.32, 0.17], [0.35, 0.13], [0.35, 0.001]], IRON, 22); q.bed(null); q.fold(-0.5, 0.74, 0.09, 0.4); q.fold(0.12, 0.8, 0.06, 0.3, 'tendon'); }),
  // a net between two short arms
  bagOfBolts: piece((q) => { for (const e of [-1, 1]) q.box([0.62 * e, 0.6, 0.0], 0.075, 0.14, 0.56, IRON, [1, 0.3 * e, 0], [-0.3 * e, 1, 0]); const wire: Opt = GROUND; for (let i = 0; i < 6; i++) { const s = -0.46 + i * 0.184; q.rod([[-0.6, 0.7, s], [-0.25, 0.5, s * 0.86], [0.25, 0.5, s * 0.86], [0.6, 0.7, s]], [0.018, 0.018, 0.018, 0.018], wire, 6); } for (let i = 0; i < 7; i++) { const f = -0.45 + i * 0.15, n = 0.5 + 0.5 * f * f; q.rod([[f, n + 0.06, -0.47], [f + 0.02, n, 0], [f, n + 0.06, 0.47]], [0.018, 0.018, 0.018], wire, 6); } q.bed(null); for (const e of [-1, 1]) for (const s of [-0.34, 0.3]) q.flesh([[0.95 * e, 0.1, s], [0.82 * e, 0.62, s + 0.02], [0.66 * e, 0.78, s + 0.05], [0.5 * e, 0.6, s + 0.08], [0.45 * e, 0.2, s + 0.1]], [0.16, 0.1, 0.075, 0.08, 0.12]); }),
};

/** What an upgrade adds to one of them. The metal's way: two clamps of bright steel that hold it for good. Her own way: she has grown on over it, and there
 *  is light in the vessels. */
export function heavier(t: Tools, g: Grow, way: 'own' | 'metal', up: boolean): void {
  const q = kit(t, g);
  if (up) { // round the foot of what stands on her back
    if (way === 'metal') { q.turn([0.02, 0.42, 0], [-0.1, 1, 0], [[-0.14, 0.12], [-0.14, 0.22], [-0.11, 0.25], [0.11, 0.25], [0.14, 0.22], [0.14, 0.12]], IRON, 24); q.bolts([0.0, 0.56, 0], [-0.1, 1, 0], 0.185, 6, 0.04); }
    else for (const [f, s, n] of [[0.42, 0.22, 1.1], [-0.3, 0.3, 0.8]] as const) q.rod([[f, 0, s], [f * 0.4, 0.4, s * 0.75], [f * 0.2 - 0.1, n * 0.7, 0.16], [-0.12 - n * 0.12, n, 0.13]], [0.04, 0.028, 0.022, 0.004], { is: 'wet', glow: 0.3 }, 8);
    return;
  }
  if (way === 'metal') { for (const e of [-1, 1]) { q.box([0.6 * e, 0.6, 0.02], 0.085, 0.17, 0.3, IRON, [1, 0, 0.06 * e]); q.box([0.52 * e, 0.745, 0.02], 0.17, 0.035, 0.13, GROUND, [1, 0, 0.06 * e]); for (const s of [-0.19, 0.23]) q.ball([0.6 * e, 0.79, s], 0.045, 0.035, 0.045, GROUND); } return; }
  q.fold(0.34, 0.74, 0.1, 0.32, 'raw');
  for (const [f, w] of [[0.26, 0.022], [0.4, 0.028]] as const) q.rod([[f - 0.1, 0.4, -0.56], [f, 0.82, -0.2], [f + 0.09, 0.86, 0.05], [f - 0.02, 0.8, 0.3], [f + 0.05, 0.4, 0.56]], [w, w * 0.7, w * 0.8, w * 0.7, w], { is: 'wet', glow: 0.3 }, 8);
}
