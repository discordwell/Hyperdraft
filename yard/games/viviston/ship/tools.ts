// What the particular parts are made with: hands in every pose, limbs, turned and cut metal, chain, lamps, figures. All in the frame of the
// part's own place: f towards the bow, n out of her skin (from a bay of the cage: towards the eye), s across (on her side and in a bay: down).
import { LAYER } from './field.ts';
import type { Grow } from './kinds.ts';
import type { Opt, V3 } from './sculpt.ts';
import { add, cross, curve, dot, len, lerp, mix, mul, sub, unit } from './sculpt.ts';

export type Pose = 'slack' | 'flat' | 'spread' | 'fist' | 'point' | 'grip' | 'cup' | 'flick';
/** for each pose: the bend at the three joints of a finger, how far they stand apart, and the thumb's bend */
const POSE: Record<Pose, readonly [number, number, number, number, number]> = {
  slack: [0.18, 0.4, 0.5, 0.5, 0.3], flat: [0.02, 0.06, 0.05, 0.28, 0.1], spread: [-0.12, 0.12, 0.2, 1.25, -0.1], fist: [1.25, 1.65, 1.2, 0.05, 1.1],
  point: [1.25, 1.65, 1.2, 0.05, 1.1], grip: [0.75, 0.85, 0.7, 0.35, 0.8], cup: [0.3, 0.45, 0.35, 0.45, 0.25], flick: [-0.55, 0.1, -0.1, 1.0, -0.4],
};
/** A brass surface, a mirror one, white enamel, moss, black leather: what `ink` turns each stuff into (look.ts). */
export const BRASS: Opt = { is: 'metal', ink: 1 }, MIRROR: Opt = { is: 'metal', ink: 0.5 }, STEEL: Opt = { is: 'metal' }, WHITE: Opt = { is: 'bone', ink: 1 }, MOSS: Opt = { is: 'skin', ink: 1 }, BLACK: Opt = { is: 'tendon', ink: 1 }, LIGHT: Opt = { is: 'wet', glow: 1, layer: LAYER.INNER, k: 0.01 };

export type Marks = { p: V3; d: V3; r: number }[];
export type HandOpt = { is?: Opt['is']; ink?: number; broad?: number; u?: number; fingers?: number; glow?: number; own?: number; palm?: Opt; /** one finger and no thumb, big enough to have a nail */ alone?: true };
export type Tools = ReturnType<typeof tools>;

/** made things have true edges: they are meshes of their own; what is grown is in the field */
const hard = (o: Opt) => o.is === 'metal' && o.layer !== LAYER.METALCUT;
const HOLE: Opt = { is: 'wet', ink: 1 };

export function tools(g: Grow) {
  const { S, z, r } = g, marks: Marks = []; let last = { p: [] as V3[], r: [] as number[] };
  /** the greatest made thing so far: the outline that flesh can lap over, by an angle 0..1, `up` from behind it to its face, `out` from its edge */
  let great = { size: 0, round: 0, edge: (_a: number, _up: number, _out: number): V3 => g.F.o };
  const p = g.p, D = (a: V3): V3 => unit(g.d(a[0], a[1], a[2])), P = (a: V3): V3 => g.p(a[0], a[1], a[2]);
  const T = {
    g, marks, p, D, P, r,
    tube(pts: readonly V3[], w: readonly number[], o: Opt = {}) {
      // what is made and thinner than the field can hold is swept, not grown
      if ((o.is === 'metal' || (o.is === 'tendon' && o.ink === 1)) && !o.flat && o.layer !== LAYER.METALCUT && Math.max(...w) * z < 0.085) { S.thread(pts.map(P), w.map((v) => v * z), { fine: 4, sides: 10, ...o, u0: o.u0 ?? 0, u1: o.u1 ?? o.u0 ?? 0 }); return; }
      if (o.is === 'metal' && o.flat && Math.max(...w) * z < 0.07) { // a blade
        const A = P(pts[0]!), B = P(pts[pts.length - 1]!), d = sub(B, A), y = o.blade ?? g.F.s, W = Math.max(...w) * z; S.block(mix(A, B, 0.5), d, y, len(d) / 2, W / o.flat, W, 0.006, -0.35, -0.55, o); return;
      }
      S.tube(pts.map(P), w.map((v) => v * z), { k: 0.08, ...o });
    },
    thread(pts: readonly V3[], w: readonly number[], o: Opt & { sides?: number } = {}) { S.thread(pts.map(P), w.map((v) => v * z), { u0: 0, u1: 0.3, ...o }); },
    /** half sizes along f, n and s, or along the two directions given and the third */
    sac(at: V3, a: number, b: number, c: number, o: Opt = {}, x: V3 = [1, 0, 0], y: V3 = [0, 1, 0]) { if (hard(o)) S.ball(P(at), D(x), D(y), a * z, b * z, c * z, o); else S.sac(P(at), D(x), D(y), a * z, b * z, c * z, { k: 0.08, ...o }); },
    slab(at: V3, a: number, b: number, c: number, o: Opt & { ty?: number; tz?: number; round?: number } = {}, x: V3 = [1, 0, 0], y: V3 = [0, 1, 0]) {
      if (hard({ is: 'metal', ...o }) && o.layer === undefined && a * b * c > great.size) {
        const C = P(at), X = D(x), Y = D(y), Z = cross(X, Y), A = a * z, B = b * z, E = c * z, long = 4 * (A + E);
        great = { size: a * b * c, round: long, edge: (t, up, out) => { let q = (((t % 1) + 1) % 1) * long, u = A, v = E; if (q < 2 * E) v = -E + q; else if ((q -= 2 * E) < 2 * A) u = A - q; else if ((q -= 2 * A) < 2 * E) { u = -A; v = E - q; } else { u = -A + q - 2 * E; v = -E; } const l = Math.hypot(u / A, v / E) || 1; return add(C, add(mul(X, u + (out * u) / A / l), add(mul(Y, B * up), mul(Z, v + (out * v) / E / l)))); } };
      }
      if (o.layer === LAYER.METALCUT) S.block(P(at), D(x), D(y), a * z, b * z, c * z, 0.004, 0, 0, HOLE); else if (o.layer !== undefined || hard({ is: 'metal', ...o })) S.block(P(at), D(x), D(y), a * z, b * z, c * z, (o.round ?? 0.02) * z, o.ty ?? 0, o.tz ?? 0, { ...o, is: o.is ?? 'metal' });
      else S.slab(P(at), D(x), D(y), a * z, b * z, c * z, (o.round ?? 0.02) * z, o.ty ?? 0, o.tz ?? 0, o);
    },
    /** a turned pipe from one place to another */
    pipe(a: V3, b: V3, r0: number, r1 = r0, o: Opt & { groove?: number; grooves?: number; round?: number } = {}) {
      const A = P(a), B = P(b), d = sub(B, A), L = len(d), q = Math.min((o.round ?? 0.012) * z, L * 0.3, r0 * z * 0.5), line: [number, number][] = [[0, 0.001], [0, r0 * z - q], [q, r0 * z]];
      const at = (x: number) => lerp(r0, r1, x / L) * z;
      if (o.groove && o.grooves) { const n = Math.max(1, Math.round((o.grooves / z) * L)); for (let i = 1; i <= n; i++) { const x = (i / (n + 1)) * L, w = Math.min(0.018 * z, L / n / 5), e = o.groove * z; line.push([x - w, at(x)], [x - w * 0.5, at(x) - e], [x + w * 0.5, at(x) - e], [x + w, at(x)]); } }
      line.push([L - q, r1 * z], [L, r1 * z - q], [L, 0.001]);
      S.turn(A, d, line, { ...o, is: o.is ?? 'metal' }, Math.max(r0, r1) * z < 0.05 ? 10 : 22);
    },
    /** her flesh has closed over its edge, here more and there less: lips that come from behind it and lie on its face */
    grip(n = 4) {
      if (great.size < 0.02) return;
      const { edge, round } = great; let a = r();
      for (let i = 0; i < n; i++) {
        const wide = (0.45 + 0.5 * r()) / n, w = Math.min(0.12, 0.035 * round) * (0.75 + 0.5 * r()), Q: V3[] = [], W: number[] = [];
        for (let k = 0; k <= 8; k++) { const t = k / 8, e = Math.sin(t * Math.PI), h = Math.min(1, e * 1.7); Q.push(edge(a + wide * t, lerp(-1.5, 0.72, h), lerp(-0.02, 0.035, h) + 0.02 * Math.sin(k * 2.1 + i))); W.push(w * (0.62 + 0.5 * e + 0.22 * (r() - 0.5))); }
        S.tube(Q, W, { k: 0.07, is: i % 3 === 2 ? 'raw' : 'skin', fine: 3, own: 0.9 });
        // and a cord that runs from it over the face, tight
        if (i % 2 === 0) { const m = a + wide * (0.4 + 0.2 * r()); S.tube([edge(m, 0.6, 0.02), edge(m + 0.01, 1.15, -0.1), edge(m + 0.03, 1.12, -0.22 - 0.1 * r())], [w * 0.9, w * 0.5, 0.03], { k: 0.06, is: 'tendon', fine: 4, own: 0.9 }); }
        a += 1 / n + 0.06 * (r() - 0.5);
      }
    },
    /** a dark mouth: its bottom is a little below the rim at b's side of it */
    bore(a: V3, b: V3, w: number) { const A = P(a), B = P(b), d = sub(B, A), L = len(d), e = mix(A, B, 0.72); S.turn(e, d, [[0, w * z * 0.985], [0.004, w * z * 0.9], [0.005, 0.001]], HOLE); void L; },
    ring(at: V3, x: V3, R: number, w: number, o: Opt & { squash?: number; stretch?: number; fold?: number; folds?: number } = {}) { if (hard(o)) { S.loop(P(at), D(x), Math.abs(x[1]) > 0.8 ? D([1, 0, 0]) : D([0, 1, 0]), R * z, w * z, o.squash ?? 1, o); return; } S.ring(P(at), D(x), Math.abs(x[1]) > 0.8 ? D([1, 0, 0]) : D([0, 1, 0]), R * z, w * z, { k: 0.05, ...o, fold: (o.fold ?? 0) * z, layer: o.layer ?? (o.is === 'metal' ? LAYER.METAL : LAYER.FLESH) }); },
    nail(a: V3, b: V3, c: V3, w: number, o: Opt = {}) { S.tube([P(a), P(b), P(c)], [w * z, w * 0.72 * z, 0.012], { is: 'horn', k: 0.035, fine: 5, tip: true, ...o }); },
    /** the flesh it stands on, and its roots */
    base(a = 0.5, h = 0.24, b = 0.4, n = 6, o: Opt = {}) {
      S.sac(p(0, 0, 0), g.F.f, g.F.n, a * z, h * z, b * z, { k: 0.3 * z, own: 0.5, ...o });
      if (g.bay) return; // in a bay the frames hold it (plan.ts, organ)
      for (let i = 0; i < n; i++) { const t = ((i + r() * 0.6) / n) * 6.283, c = Math.cos(t) * (1 + 0.5 * Math.abs(Math.cos(t))), s = Math.sin(t), R = a * (1.15 + 0.5 * r()), w = 0.1 * (0.7 + 0.5 * r()); S.tube([p(c * 0.1, h * 0.9, s * 0.1), p(c * R * 0.45, h * 0.45, s * R * 0.45), p(c * R * 0.85, 0, s * R * 0.8), p(c * R * 1.2, -0.1, s * R * 1.1)], [w * z, w * 0.8 * z, w * 0.5 * z, 0.014], { k: 0.15 * z, is: i % 3 === 1 ? 'tendon' : 'skin', own: 0.7, fine: 3 }); }
    },
    /** cords that climb a thing and hold it: from a ring of width R at its foot to `to` */
    hold(to: V3, R: number, n = 6, w = 0.06, from = 0) {
      for (let i = 0; i < n; i++) { const a = from + ((i + 0.6 * r()) / n) * 6.283, c = Math.cos(a), s = Math.sin(a), q = 0.7 + 0.5 * r(); S.tube([p(c * R * 1.35, -0.04, s * R * 1.15), p(c * R * 1.02, to[1] * 0.45, s * R * 0.95), P([to[0] * 0.6 + c * R * 0.8, to[1] * 0.95, to[2] * 0.6 + s * R * 0.75]), P([to[0] + c * R * 0.3 * q, to[1] * 1.08, to[2] + s * R * 0.3 * q])], [w * 1.7 * z, w * 1.2 * z, w * 0.8 * z, 0.014], { k: 0.09 * z, is: i % 2 ? 'tendon' : 'skin', fine: 4 }); }
    },
    /** a hand at w: dir the way its fingers go, back the way its back looks; sizes in the part's own unit */
    hand(w: V3, dir: V3, back: V3, size: number, pose: Pose, o: HandOpt = {}) { handAt(g, P(w), D(dir), D(back), size * z, pose, o); },
    /** a limb through places, with cords over it, and a hand at the end if one is asked for */
    limb(pts: readonly V3[], w: number, o: Opt & { taper?: number; pose?: Pose; size?: number; back?: V3; hand?: HandOpt; dir?: V3; cords?: boolean } = {}) {
      const Q = pts.map(P), n = Q.length, taper = o.taper ?? 0.62, W = Q.map((_, i) => w * z * lerp(1, taper, i / (n - 1)) * (i === 0 ? 1.7 : 1)), u = o.pose ? 0.6 : (o.u1 ?? 0.7), end = Q[n - 1]!, before = Q[n - 2]!;
      const slim = W[1]! < 0.088 && o.layer === undefined; // too slim for the field: swept, from a grown root
      if (slim) { S.tube([Q[0]!, mix(Q[0]!, Q[1]!, 0.45)], [W[0]!, W[1]! * 0.9], { k: 0.2 * z, fine: 3, ...(o.is ? { is: o.is } : {}), ink: o.ink ?? 0, u0: 0, u1: 0.05 }); S.thread(Q, W.map((v, i) => (i === 0 ? v * 0.75 : v)), { fine: 8, sides: 12, ...o, u0: 0, u1: u }); }
      else S.tube(Q, W, { k: 0.2 * z, u0: 0, fine: 6, ring: 0.005, rings: 2.6, ...o, u1: u });
      if (o.cords !== false && !slim) for (const q of [0.7, -0.7]) S.tube(Q.map((c, i) => add(c, add(mul(g.F.f, W[i]! * q), mul(g.F.n, W[i]! * 0.55)))), W.map((v, i) => v * (i === n - 1 ? 0.2 : 0.34)), { is: o.is === 'metal' ? 'metal' : 'tendon', k: 0.03 * z, u0: 0, u1: u, fine: 5, own: o.own ?? 1 });
      const c = curve(Q, W.map((v, i) => (i === 0 ? v / 1.7 : v)), 8), m = c.p.length - 1; last = c;
      for (let i = 0; i + 1 < n; i++) { const k = Math.round(((i + 0.55) / (n - 1)) * m); marks.push({ p: c.p[k]!, d: unit(sub(c.p[Math.min(m, k + 1)]!, c.p[k - 1]!)), r: c.r[k]! }); }
      if (o.pose) handAt(g, end, o.dir ? D(o.dir) : unit(sub(end, before)), o.back ? D(o.back) : g.F.n, (o.size ?? 0.6) * z, o.pose, { ...(o.is ? { is: o.is } : {}), ...(o.ink === undefined ? {} : { ink: o.ink }), u: 0.6, ...o.hand });
    },
    /** an iron band round the last limb that was made, at a share of its length */
    cuff(k: number, w = 0.05, o: Opt & { more?: number } = STEEL) { const n = last.p.length - 1, i = Math.max(1, Math.min(n - 1, Math.round(k * n))), d = unit(sub(last.p[i + 1]!, last.p[i - 1]!)), R = last.r[i]! * (o.more ?? 1.12), W = w * z; S.turn(last.p[i]!, d, [[-W, R * 0.8], [-W, R + W * 0.35], [-W * 0.7, R + W * 0.55], [W * 0.7, R + W * 0.55], [W, R + W * 0.35], [W, R * 0.8]], { u0: k * 0.55, ...o }, 26); return { p: last.p[i]!, d, r: R }; },
    /** a wet drop in the air, or a grain: too small to be grown */
    bead(at: V3, w: number, o: Opt = { is: 'wet' }, long = 1) { S.ball(P(at), D([0, 0, 1]), D([1, 0, 0]), w * long * z, w * z, w * z, o); },
    /** iron links through places */
    chain(pts: readonly V3[], w: number, o: Opt = STEEL) {
      const Q = pts.map(P), step = w * z * 2.35; let up = false, left = 0;
      for (let i = 0; i + 1 < Q.length; i++) { const a = Q[i]!, b = Q[i + 1]!, L = len(sub(b, a)), d = unit(sub(b, a)), e = unit(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0])), h = cross(d, e); for (let t = left; t < L; t += step) { up = !up; S.loop(add(a, mul(d, t)), up ? e : h, d, w * z * 1.45, w * z * 0.36, 0.62, { u0: 0.15, ...o }, 18, 7); } left = step - ((L - left) % step); }
    },
    /** a round iron housing with a light in it, looking along dir */
    lamp(at: V3, dir: V3, w: number, o: Opt = STEEL, light: Opt = LIGHT) {
      const a = P(at), d = D(dir); const W = w * z; S.turn(a, d, [[-0.62 * W, 0.001], [-0.62 * W, 0.4 * W], [-0.5 * W, 0.6 * W], [0.4 * W, 1.0 * W], [0.4 * W, 1.12 * W], [0.66 * W, 1.12 * W], [0.66 * W, 0.94 * W], [0.5 * W, 0.9 * W]], o, 28);
      S.ball(add(a, mul(d, 0.46 * W)), d, Math.abs(d[1]) > 0.8 ? g.F.f : [0, 1, 0], 0.16 * W, 0.92 * W, 0.92 * W, light);
    },
    bolts(at: V3, axis: V3, R: number, n: number, w = 0.03, skip = -1, o: Opt = STEEL) { const a = P(at), x = D(axis), e = unit(cross(x, Math.abs(x[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])), h = cross(x, e); for (let i = 0; i < n; i++) { if (i === skip) continue; const t = (i / n) * 6.283, c = add(a, add(mul(e, Math.cos(t) * R * z), mul(h, Math.sin(t) * R * z))); S.turn(add(c, mul(x, -w * 0.4 * z)), x, [[0, w * z], [w * 0.7 * z, w * z], [w * z, w * 0.7 * z], [w * z, 0.001]], o, 6); } },
    /** letters laid on her skin: `on` says where a place in the line of writing is, x along it and y up, in the letters' own height */
    paint(text: string, on: (x: number, y: number) => V3, w = 0.02, o: Opt = WHITE) {
      [...text].forEach((ch, i) => { for (const s of (STROKES[ch.toUpperCase()] ?? '').split(' ')) { const Q: V3[] = []; for (let k = 0; k + 1 < s.length; k++) { const q = (c: string): readonly [number, number] => { const n = GRID.indexOf(c); return [(i - (text.length - 1) / 2) * 0.78 + ((n % 3) / 2 - 0.5) * 0.52, 0.5 - Math.floor(n / 3) / 4]; }, a = q(s[k]!), b = q(s[k + 1]!); for (const t of k + 2 === s.length ? [0, 0.12, 0.5, 0.88, 1] : [0, 0.12, 0.5, 0.88]) Q.push(on(lerp(a[0], b[0], t), lerp(a[1], b[1], t))); } if (Q.length > 1) S.thread([mix(Q[0]!, Q[1]!, -0.12), ...Q, mix(Q[Q.length - 1]!, Q[Q.length - 2]!, -0.12)], [w * 0.5, ...Q.map((_, i) => w * (1 + 0.12 * Math.sin(i * 1.7))), w * 0.5], { fine: 2, sides: 7, u0: 0, u1: 0, ...o }); } });
    },
    /** figures as painted ones stand: x the way they read, y up */
    figures(text: string, at: V3, x: V3, y: V3, h: number, o: Opt = WHITE) {
      const X = D(x), Y = D(y), N = cross(X, Y), w = h * 0.52, C = P(at);
      const seg = (a: V3, b: V3) => { const d = sub(b, a), t = h * 0.062 * z; S.block(mix(a, b, 0.5), d, N, len(d) / 2 + t * 0.9, 0.012, t, 0.004, 0, 0, o); };
      [...text].forEach((ch, i) => { const strokes = STROKES[ch.toUpperCase()] ?? ''; const q = (c: string): V3 => { const n = GRID.indexOf(c), u = (n % 3) / 2 - 0.5, v = Math.floor(n / 3) / 4 - 0.5; return add(C, add(mul(X, ((i - (text.length - 1) / 2) * h * 0.86 + u * w) * z), mul(Y, -v * h * z))); }; for (const s of strokes.split(' ')) for (let k = 0; k + 1 < s.length; k++) seg(q(s[k]!), q(s[k + 1]!)); });
    },
  };
  return T;
}

// letters as strokes on a grid three wide and five high: abc / def / ghi / jkl / mno
const GRID = 'abcdefghijklmno';
const STROKES: Record<string, string> = {
  '0': 'bdjnlfb', '1': 'dbn mo', '2': 'dbfmo', '3': 'abfhlnm', '4': 'agi co', '5': 'caghlnm', '6': 'bdjnlhj', '7': 'acn', '8': 'hdbfhjnlh', '9': 'hdbfln',
  A: 'mdbfo jl', B: 'abfhlnma gh', C: 'cam mo', D: 'abflnma', E: 'camo gh', F: 'cam gh', G: 'camoih', H: 'am co gi', I: 'bn', K: 'am cgo', L: 'amo', M: 'mahco', N: 'maoc', O: 'bdjnlfb', P: 'macig', R: 'macigo', S: 'cagiom', T: 'ac bn', U: 'amoc', V: 'anc', W: 'amhoc', Y: 'ahc hn',
};

/** A hand that takes a pose: a narrow palm, four fingers with too much knuckle, and one that stands off. */
export function handAt(g: Pick<Grow, 'S' | 'r'>, w: V3, dir: V3, back: V3, size: number, pose: Pose, o: HandOpt = {}): void {
  const { S, r } = g, d = unit(dir), n0 = sub(back, mul(d, dot(back, d))), N = len(n0) < 1e-3 ? unit(cross(d, [0.3, 0.5, 0.8])) : unit(n0), A = cross(d, N), u = o.u ?? 0.3, b = o.broad ?? 1;
  const at = (x: number, y: number, a: number): V3 => add(w, add(mul(d, x * size), add(mul(N, y * size), mul(A, a * size)))), J = POSE[pose], m: Opt = { is: o.is ?? 'skin', ink: o.ink ?? 0, glow: o.glow ?? 0, own: o.own ?? 1 };
  S.palm = at(0.42, -0.05, 0);
  // a small hand is too slight for the field: its palm is a mesh too
  const small = size < 0.42, bone = (P: readonly V3[], R: readonly number[], q: Opt) => { if (small) S.thread(P, R, { ...q, sides: 7 }); else S.tube(P, R, q); };
  if (small) S.ball(at(0.26, 0, 0), d, N, 0.34 * size, 0.12 * size, 0.23 * b * size, { u0: u, ...m }); else S.sac(at(0.26, 0.0, 0), d, N, 0.32 * size, (pose === 'fist' ? 0.17 : 0.105) * size, 0.215 * b * size, { k: 0.1 * size, u0: u, u1: u, ...m, ...o.palm });
  bone([at(small ? -0.2 : -0.08, 0, 0), at(0.12, 0.01, 0)], [0.11 * size, 0.12 * size], { k: 0.12 * size, u0: u, u1: u, fine: 2, ...m });
  const finger = (from: V3, way: V3, bendTo: V3, L: number, c: readonly number[], thick: number) => {
    const P: V3[] = [sub(from, add(mul(way, 0.16 * size), mul(N, 0.03 * size))), from], R = [0.03, 0.06]; // it comes up out of the flesh, never lies on it
    let a = 0, q = from;
    [0.42, 0.33, 0.25].forEach((k, i) => { a += c[i]!; const v = add(mul(way, Math.cos(a)), mul(bendTo, Math.sin(a))), e = add(q, mul(v, k * L * size)); P.push(mix(q, e, 0.5), e); R.push([0.046, 0.04, 0.034][i]!, [0.058, 0.05, 0.012][i]!); q = e; });
    S.thread(P, R.map((v) => v * thick * (shut ? 1.25 : 1) * size), { u0: u, u1: 1, fine: 3, sides: o.alone ? 14 : 8, ...m });
    if (o.alone) { const a = P[P.length - 2]!, b = P[P.length - 1]!, v = unit(sub(b, a)), h = unit(sub(mul(bendTo, -1), mul(v, -dot(bendTo, v)))), w = 0.05 * thick * size; S.ball(add(mix(a, b, 0.42), mul(h, w * 0.72)), v, h, w * 1.25, w * 0.42, w * 0.8, { is: 'bone', ink: 0.55, u0: 1 }); }
  };
  const shut = pose === 'fist' || pose === 'point';
  if (shut) S.sac(at(0.44, -0.15, pose === 'point' ? 0.05 : 0), d, N, 0.17 * size, 0.15 * size, (pose === 'point' ? 0.17 : 0.22) * b * size, { k: 0.05 * size, u0: u, u1: u, ...m });
  const down = mul(N, -1), many = o.fingers ?? 4;
  for (let i = 0; i < many; i++) {
    const a = (i - (many - 1) / 2) * 0.118 * b * (4 / Math.max(4, many)), L = ([0.86, 1.04, 1.0, 0.78][i % 4] ?? 0.9) * (0.95 + 0.1 * r()), sp = (i - (many - 1) / 2) * 0.16 * J[3] + (r() - 0.5) * 0.05, straight = pose === 'point' && i === 0, k = 0.85 + 0.3 * r();
    const c = straight ? [-0.05, 0.08, 0.06] : [J[0] * k, J[1] * k, J[2] * k], way = unit(add(d, mul(A, sp)));
    bone([at(0.06, 0.04, a * 0.5), at(0.36, 0.06, a), at(0.47, 0.055, a * 1.08), add(at(0.45, 0.05, a * 1.08), mul(way, 0.13 * size))], [0.04, 0.07 * Math.sqrt(b), 0.06, 0.02].map((v) => v * size), { k: 0.06 * size, u0: u, u1: u, fine: 3, ...m });
    finger(at(0.45, 0.05, a * 1.08), way, down, straight ? L * 1.1 : shut ? L * 0.8 : L, c, Math.sqrt(b));
  }
  if (o.alone) return;
  bone([at(0.06, -0.01, -0.1), at(0.22, -0.04, -0.24 * b)], [0.08 * size, 0.07 * size], { k: 0.07 * size, u0: u, u1: u, fine: 3, ...m });
  finger(at(0.2, -0.04, -0.23 * b), unit(add(mul(d, 0.75), mul(A, J[4] > 0.7 ? -0.25 : -0.75))), unit(add(down, mul(A, J[4] > 0.7 ? 0.9 : 0.15))), 0.74, [J[4] * 0.5, J[4] * 0.8, J[4] * 0.6], 1.12);
}
