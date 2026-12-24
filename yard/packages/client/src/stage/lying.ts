// Where a beaten man comes to lie. Nobody has drawn it: it is found for each from his own body, whoever he is and however he
// stands at rest. His trunk goes over until seat and shoulders are on the floor, his head sinks after it, one leg lies out,
// the knee of the other stays up, and his arms go down as far as their weight takes them. On the way there his lowest point
// is on the floor at every moment, so he neither hangs over it nor sinks into it.

import type { Joint, Pose, Turn } from "./body-file.ts";
import { HANGS, JOINTS } from "./body-file.ts";

/** A body as this file needs it (body.ts `Body`): places and turns in his painting's pixels from his feet, up positive. */
export type Lies = {
  readonly geometry: { getAttribute(name: string): { readonly count: number; getX(i: number): number; getY(i: number): number; getComponent(i: number, k: number): number } };
  readonly joints: readonly { readonly x: number; readonly y: number; readonly z: number }[];
  readonly ankles: readonly ({ readonly x: number; readonly y: number } | null)[];
  readonly tall: number;
};

/** Lying: every joint's turn from where he stands, how far up he is held at each stretch of the way down so that he touches the floor, and how far he then reaches to each side. */
export type Lying = { readonly lands: Pose; readonly lifts: readonly number[]; readonly left: number; readonly right: number };

type P = readonly [number, number];
/** The outer corners of what hangs on each of some joints. */
type Edge = readonly (readonly [Joint, readonly P[]])[];
/** A turn about 0 and a shift. */
type Move = { readonly c: number; readonly s: number; readonly x: number; readonly y: number };

const STILL: Move = { c: 1, s: 0, x: 0, y: 0 };
const put = (m: Move, [x, y]: P): P => [m.c * x - m.s * y + m.x, m.s * x + m.c * y + m.y];

/** The outer corners of a heap of points: the only ones that can touch a floor. */
function hull(points: readonly P[]): P[] {
  const all = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (from: readonly P[]): P[] => {
    const out: P[] = [];
    for (const p of from) {
      while (out.length > 1 && (out.at(-1)![0] - out.at(-2)![0]) * (p[1] - out.at(-2)![1]) - (out.at(-1)![1] - out.at(-2)![1]) * (p[0] - out.at(-2)![0]) <= 0) out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return all.length < 3 ? all : [...half(all), ...half(all.reverse())];
}

/** How far each joint may be turned from where it is painted: past it a sleeve or a hem shows where it was cut. */
const MOST = { chest: 0.5, back: 0.55, nod: 0.4, thigh: 1, coat: 0.5, up: 1.3, lo: 1.3, hand: 0.5 } as const;
/** What a turn costs beside a height, in shares of his: a limb goes down by its weight, and no further round than it must. */
const STIFF = 0.035;
/** How far below the line he lies on something of his may come, in shares of his height, as what lies nearer the viewer lies lower on the page: a limb, the cloth between seat and shoulders, the hem of a gown, and what trails from him. */
const NEARER = { limb: 0.02, back: 0.04, hem: 0.1, trail: 0.35 } as const;
/** In how many stretches of the fall his height is found. */
const STRETCHES = 20;
/** How far his spine may slope while seat and shoulders are on the floor, radians. */
const SLOPE = 0.25;
/** Somebody painted leaning further than this goes on all fours, radians. */
const BOWED = 0.6;

/** Where `f`, which falls as `x` grows from `a` to `b`, comes to 0; the nearer end where it never does. */
function comesTo0(f: (x: number) => number, a: number, b: number): number {
  if (f(a) <= 0) return a;
  if (f(b) >= 0) return b;
  for (let i = 0; i < 14; i++) {
    const m = (a + b) / 2;
    if (f(m) > 0) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

const steps = (most: number, n: number): number[] => Array.from({ length: 2 * n + 1 }, (_, i) => ((i - n) / n) * most);
/** The ways an arm is tried in: at the shoulder, the elbow and the wrist. */
const REACHES: readonly (readonly number[])[] = steps(MOST.up, 7).flatMap((up) => steps(MOST.lo, 5).flatMap((lo) => steps(MOST.hand, 1).map((hand) => [up, lo, hand])));

/**
 * How what hangs loose `on` something goes down by its weight: of some hundred `ways` to turn its joints `by`, the one that
 * brings their `edges` lowest for the least turning, and not through the `floor`. Null where nothing hangs there.
 */
function byWeight(on: Move, by: readonly P[], edges: readonly (readonly P[])[], ways: readonly (readonly number[])[], floor: number, tall: number, stiff = 1): readonly number[] | null {
  const many = edges.reduce((n, e) => n + e.length, 0);
  if (many === 0) return null;
  let least = Infinity;
  let took = ways[0]!;
  for (const zs of ways) {
    let m = on;
    let [sum, low, turned] = [0, 0, 0];
    for (const [i, z] of zs.entries()) {
      const [x, y] = by[i]!;
      const [c, s] = [Math.cos(z), Math.sin(z)];
      const [tx, ty] = put(m, [x - c * x + s * y, y - s * x - c * y]);
      m = { c: m.c * c - m.s * s, s: m.s * c + m.c * s, x: tx, y: ty };
      turned += z * z;
      for (const q of edges[i]!) {
        const up = m.s * q[0] + m.c * q[1] + m.y - floor;
        sum += up;
        if (up < low) low = up;
      }
    }
    const cost = (sum / many + 8 * Math.max(0, -NEARER.limb * tall - low)) / tall + STIFF * stiff * turned;
    if (cost < least) [least, took] = [cost, zs];
  }
  return took;
}

/**
 * How far he bows his back and his head who gives up, radians, and what his arms cost to turn beside `STIFF`: `stands` as the
 * case closes round him, `beaten` by what was laid before him, just before he goes down. That one is what the last card did.
 */
const BOWS = { stands: { chest: 0.08, head: 0.2, stiff: 1 }, beaten: { chest: 0.24, head: 0.42, stiff: 0.25 } } as const;

/** How he stands who faces `dir` and gives up: his head goes down, and his arms sink as far as their weight takes them. `arms`: which of them are free, "" where both hold one thing. */
export function yielding(body: Lies, dir: 1 | -1, arms: string, how: keyof typeof BOWS): Pose {
  const flip = -dir;
  const bows = BOWS[how];
  const heaps = JOINTS.map((): P[] => []);
  const [p, bone] = (["position", "bone"] as const).map((n) => body.geometry.getAttribute(n)) as [ReturnType<Lies["geometry"]["getAttribute"]>, ReturnType<Lies["geometry"]["getAttribute"]>];
  for (let i = 0; i < p.count; i++) heaps[bone.getX(i)]!.push([flip * p.getX(i), p.getY(i)]);
  const out: Partial<Record<Joint, Turn>> = { chest: { z: flip * bows.chest }, head: { z: flip * bows.head } };
  for (const s of ["A", "B"] as const) {
    if (!arms.includes(s)) continue;
    const js = ([`up${s}`, `lo${s}`, `hand${s}`] as const).map((j) => JOINTS.indexOf(j));
    const took = byWeight(STILL, js.map((j): P => [flip * body.joints[j]!.x, body.joints[j]!.y]), js.map((j) => hull(heaps[j]!)), REACHES, 0, body.tall, bows.stiff);
    if (took !== null) for (const [i, j] of js.entries()) out[JOINTS[j]!] = { z: flip * took[i]! };
  }
  return out;
}

/** How he lies who faces `dir` (-1 left) and goes over backward. */
export function lying(body: Lies, dir: 1 | -1): Lying {
  // One who faces right is the same man in a mirror.
  const flip = -dir;
  const at = JOINTS.map((_, i): P => [flip * body.joints[i]!.x, body.joints[i]!.y]);
  const joint = (j: Joint): P => at[JOINTS.indexOf(j)]!;
  const [p, bone, weight] = (["position", "bone", "weight"] as const).map((n) => body.geometry.getAttribute(n)) as [ReturnType<Lies["geometry"]["getAttribute"]>, ReturnType<Lies["geometry"]["getAttribute"]>, ReturnType<Lies["geometry"]["getAttribute"]>];
  const heaps = JOINTS.map((): P[] => []);
  for (let i = 0; i < p.count; i++) heaps[bone.getX(i)]!.push([flip * p.getX(i), p.getY(i)]);
  const edgeOf = (...js: readonly Joint[]): Edge => js.map((j) => [j, hull(heaps[JOINTS.indexOf(j)]!)] as const).filter(([, e]) => e.length > 0);
  /** The part of a joint's heap that lies between two shares of the way from `a` to `b`. */
  const stretch = (j: Joint, [ax, ay]: P, [bx, by]: P, from: number, to: number): Edge => {
    const long = (bx - ax) ** 2 + (by - ay) ** 2;
    const e = hull(heaps[JOINTS.indexOf(j)]!.filter(([x, y]) => {
      const u = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long;
      return u >= from && u <= to;
    }));
    return e.length === 0 ? [] : [[j, e]];
  };
  const tall = body.tall;
  const turns: Partial<Record<Joint, Turn>> = {};

  /** Every joint's place under the turns so far, `u` of the way into them. */
  const moves = (u = 1): Record<Joint, Move> => {
    const out: Partial<Record<Joint, Move>> = {};
    for (const [i, j] of JOINTS.entries()) {
      const { z = 0, across = 0, up = 0 } = turns[j] ?? {};
      const [x, y] = at[i]!;
      const [c, s] = [Math.cos(z * u), Math.sin(z * u)];
      const on = HANGS[j] === null ? STILL : out[HANGS[j]!]!;
      const [tx, ty] = put(on, [x + across * u - c * x + s * y, y + up * u - s * x - c * y]);
      out[j] = { c: on.c * c - on.s * s, s: on.s * c + on.c * s, x: tx, y: ty };
    }
    return out as Record<Joint, Move>;
  };
  const lowest = (of: Edge, m = moves()): number => Math.min(Infinity, ...of.flatMap(([j, e]) => e.map((q) => put(m[j], q)[1])));
  const way = (a: Joint, b: Joint): number => Math.atan2(joint(b)[1] - joint(a)[1], joint(b)[0] - joint(a)[0]);
  const round = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
  const held = (v: number, most: number): number => Math.max(-most, Math.min(most, v));

  // His back straight, and laid along the floor with his head away from whoever struck him.
  turns.chest = { z: held(round(way("hips", "chest") - way("chest", "head")), MOST.chest) };
  const legs = (["A", "B"] as const).filter((_, i) => body.ankles[i] !== null && body.ankles[i] !== undefined);
  // One whose legs are under a gown lies on the length of it.
  const seat = legs.length === 0 ? edgeOf("root", "hips") : stretch("hips", joint("hips"), joint("head"), -0.3, 0.15);
  const shoulders = stretch("chest", joint("hips"), joint("head"), 0.65, 1.1);
  // Who stands bowed behind a gate or over a gown goes over with the length of that, not with his spine.
  const spined = way("hips", "head");
  const over = -((legs.length === 0 && Math.abs(spined - Math.PI / 2) < BOWED ? Math.PI / 2 : spined) + 2 * Math.PI) % (2 * Math.PI);
  const level = (z: number): number => {
    turns.root = { z: over - z };
    const m = moves();
    return lowest(shoulders, m) - lowest(seat, m);
  };
  if (seat.length > 0 && shoulders.length > 0) turns.root = { z: over - comesTo0(level, -SLOPE, SLOPE) };
  else turns.root = { z: over };
  const floor = lowest([...seat, ...shoulders]);
  /** Turns a joint one way until what hangs on it comes down to the floor. */
  const sinks = (j: Joint, what: Edge, from: number, to: number): void => {
    if (what.length === 0) return;
    turns[j] = { z: comesTo0((z) => ((turns[j] = { z }), lowest(what) - floor), from, to) };
  };
  sinks("head", edgeOf("head"), MOST.nod, -MOST.back);

  // The near leg lies out. The other's knee stays up, more or less by who he is, its foot on the floor.
  const deep = (s: "A" | "B"): number => body.joints[JOINTS.indexOf(`leg${s}`)]!.z;
  const far = legs.length < 2 ? null : deep("A") < deep("B") ? "A" : "B";
  for (const s of legs) {
    const ankle = body.ankles[s === "A" ? 0 : 1]!;
    const [thigh, shin] = [`leg${s}`, `shin${s}`] as const;
    const knee = joint(shin);
    // How far his knee is painted bent, a knee that goes up before him counted up.
    const bent = round(Math.atan2(ankle.y - knee[1], flip * ankle.x - knee[0]) - way(thigh, shin));
    const lifted = 0.3 + 0.25 * ((Math.round(tall) % 7) / 6);
    const foot = stretch(shin, knee, [flip * ankle.x, ankle.y], 0.5, 2);
    turns[shin] = { z: -bent };
    if (s === far) turns[thigh] = { z: held(round(Math.PI - lifted - way(thigh, shin) - turns.root.z!), MOST.thigh) };
    else sinks(thigh, [...stretch(thigh, joint(thigh), knee, 0.6, 1.2), ...foot], -MOST.thigh, MOST.thigh);
    sinks(shin, foot, -bent, 2.1 - bent);
  }

  const chest = moves().chest;
  const loose = (js: readonly [Joint, ...Joint[]], ways: readonly (readonly number[])[]): void => {
    const took = byWeight(chest, js.map(joint), js.map((j) => hull(heaps[JOINTS.indexOf(j)]!)), ways, floor, tall);
    if (took !== null) for (const [i, j] of js.entries()) turns[j] = { z: took[i]! };
  };
  for (const s of ["A", "B"] as const) {
    loose([`coat${s}`], steps(MOST.coat, 5).map((z) => [z]));
    loose([`up${s}`, `lo${s}`, `hand${s}`], REACHES);
  }

  // His hips come to lie a little behind where he stood.
  const hips = put(moves().root, joint("hips"));
  turns.root = { ...turns.root, across: 0.05 * tall - hips[0] };
  // How far each corner of him may come below the line. What hangs loose on him lies where it falls and holds nobody up.
  const [hx, hy] = joint("hips");
  const [nx, ny] = joint("head");
  const spine = (nx - hx) ** 2 + (ny - hy) ** 2;
  const below = Array.from({ length: p.count }, (_, i): number | null => {
    const j = JOINTS[bone.getX(i)]!;
    if (j === "coatA" || j === "coatB") return null;
    if (j === "root") return NEARER.back * tall;
    if (j !== "hips" && j !== "chest") return NEARER.limb * tall;
    const u = ((flip * p.getX(i) - hx) * (nx - hx) + (p.getY(i) - hy) * (ny - hy)) / spine;
    return (legs.length === 0 || (u > -0.4 && u < 1.2) ? NEARER.back : j === "hips" ? NEARER.hem : NEARER.trail) * tall;
  });
  const lifts: number[] = [];
  let [left, right] = [0, 0];
  for (let k = 0; k <= STRETCHES; k++) {
    const m = moves(k / STRETCHES);
    const by = JOINTS.map((j) => m[j]);
    // Standing he stands as he is painted, and what may lie nearer does so once he lies.
    let low = Infinity;
    [left, right] = [Infinity, -Infinity];
    for (let i = 0; i < p.count; i++) {
      const nearer = below[i]!;
      if (nearer === null) continue;
      const [px, py] = [flip * p.getX(i), p.getY(i)];
      let [x, y] = [0, 0];
      for (let c = 0; c < 3; c++) {
        const w = weight.getComponent(i, c);
        if (w === 0) continue;
        const b = by[bone.getComponent(i, c)]!;
        x += w * (b.c * px - b.s * py + b.x);
        y += w * (b.s * px + b.c * py + b.y);
      }
      y += (nearer * k) / STRETCHES;
      if (y < low) low = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }
    lifts.push(-low);
  }
  const mirrored = Object.fromEntries(Object.entries(turns).map(([j, t]) => [j, { z: flip * (t.z ?? 0), across: flip * (t.across ?? 0) }])) as Pose;
  return { lands: mirrored, lifts, left: flip === 1 ? left : -right, right: flip === 1 ? right : -left };
}

/** How far up he is held `u` of the way down. */
export function liftAt(l: Lying, u: number): number {
  const at = Math.min(l.lifts.length - 1.001, Math.max(0, u * (l.lifts.length - 1)));
  const i = Math.floor(at);
  return l.lifts[i]! + (l.lifts[i + 1]! - l.lifts[i]!) * (at - i);
}
