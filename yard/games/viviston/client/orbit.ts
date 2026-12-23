// The ways of the chart. The page is a picture of the plane everything falls in, and each way is a piece of a conic with
// Corrigan at its focus, run through at the pace a body falls at: so all of them bend towards the planet, and the days on
// one lie closer together where she is slow.

export type At = { readonly x: number; readonly y: number };

/** How the plane of the orbits lies in the page. */
export type View = {
  /** Where Corrigan is, on the page. */
  readonly focus: At;
  /** How high a circle in the plane is drawn for its width: 1 is seen from straight above. */
  readonly tilt: number;
  /** How far the plane is turned on the page, in radians. */
  readonly roll: number;
  /** How fast what is nearer grows, for each page pixel downwards; 0 is a drawing without depth. */
  readonly depth: number;
};

/** From the page to the plane, Corrigan in its middle, in the page's own pixels. */
export function toPlane({ focus, tilt, roll, depth }: View, { x, y }: At): At {
  const [c, s, dx, dy] = [Math.cos(roll), Math.sin(roll), x - focus.x, y - focus.y];
  const [u, v] = [dx * c + dy * s, dy * c - dx * s];
  const far = v / (tilt + depth * v);
  return { x: u * (1 - depth * far), y: far };
}
export function toPage({ focus, tilt, roll, depth }: View, { x, y }: At): At {
  const near = 1 / (1 - depth * y);
  const [c, s, u, v] = [Math.cos(roll), Math.sin(roll), x * near, y * tilt * near];
  return { x: focus.x + u * c - v * s, y: focus.y + u * s + v * c };
}

export type Fall = {
  /** The line, for a `path`. */
  readonly d: string;
  /** Where she is after this share of the time, and which way is across there. */
  at(t: number): { readonly p: At; readonly across: At };
  /** Points along it, evenly enough to measure by. */
  readonly points: readonly At[];
};

const STEPS = 28;
/** Half of the days are behind her neither before this share of the way nor so near its end. */
const HANGS = 0.34;
const f = (n: number): string => n.toFixed(1);

/**
 * The way from `a` to `b` whose greatest distance from the straight line is `bend` of its length, or the most a fall
 * between the two can have. With `u` one over the distance from the planet, a fall is `u = q + A cos + B sin` of the angle
 * gone round it, `q` the pull for the turn it has: 0 is a straight line, and the greater, the slower and the rounder.
 */
export function fall(view: View, a: At, b: At, bend: number): Fall {
  const [pa, pb] = [toPlane(view, a), toPlane(view, b)];
  const [ra, rb] = [Math.hypot(pa.x, pa.y), Math.hypot(pb.x, pb.y)];
  const from = Math.atan2(pa.y, pa.x);
  let turn = Math.atan2(pb.y, pb.x) - from;
  turn -= Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
  // Straight up or down there is no angle to go by: the way is then as good as straight.
  if (Math.abs(turn) < 6e-4) turn = turn < 0 ? -6e-4 : 6e-4;
  const [ua, ub] = [1 / ra, 1 / rb];
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const long = Math.hypot(dx, dy) || 1;
  const drawn = (q: number): { readonly points: At[]; readonly time: number[] } => {
    const B = (ub - q - (ua - q) * Math.cos(turn)) / Math.sin(turn);
    const points: At[] = [];
    const time: number[] = [];
    let was = ra * ra;
    for (let i = 0; i <= STEPS; i++) {
      const w = (turn * i) / STEPS;
      const r = 1 / (q + (ua - q) * Math.cos(w) + B * Math.sin(w));
      points.push(toPage(view, { x: r * Math.cos(from + w), y: r * Math.sin(from + w) }));
      // A body sweeps the same area in the same time.
      time.push(i === 0 ? 0 : (time[i - 1] as number) + (was + r * r) / 2);
      was = r * r;
    }
    [points[0], points[STEPS]] = [a, b];
    return { points, time };
  };
  /** The greatest distance from the straight line, as a share of its length; more than any when it runs out past an end, or hangs so long at one that half of the time goes by there. */
  const off = ({ points, time }: ReturnType<typeof drawn>): number => {
    let most = 0;
    const half = (time[STEPS] as number) / 2;
    for (const [i, p] of points.entries()) {
      const along = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (long * long);
      if (!(along > -0.03 && along < 1.03)) return Infinity;
      if ((along < HANGS && (time[i] as number) > half) || (along > 1 - HANGS && (time[i] as number) < half)) return Infinity;
      most = Math.max(most, Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / (long * long));
    }
    return most;
  };
  let [least, most] = [0, (0.98 * (ua + ub)) / 2 / (1 - Math.cos(turn / 2))];
  for (let i = 0; i < 26; i++) {
    const q = (least + most) / 2;
    if (off(drawn(q)) > bend) most = q;
    else least = q;
  }
  const { points, time } = drawn(least);
  const all = time[STEPS] as number;
  return {
    d: `M${points.map((p) => `${f(p.x)} ${f(p.y)}`).join("L")}`,
    points,
    at(t) {
      const want = Math.max(0, Math.min(1, t)) * all;
      let i = 1;
      while (i < STEPS && (time[i] as number) < want) i++;
      const [p, q, t0, t1] = [points[i - 1] as At, points[i] as At, time[i - 1] as number, time[i] as number];
      const k = (want - t0) / (t1 - t0 || 1);
      const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      return { p: { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k }, across: { x: -(q.y - p.y) / l, y: (q.x - p.x) / l } };
    },
  };
}

export type Between = { readonly a: string; readonly b: string; readonly days: number };
export type Laid = Between & { readonly fall: Fall };

/** How round a way is where nothing stands against it: its greatest distance from the straight line, for its length. */
const BEND = 0.15;

/** `apart`: how far two ways are from one another, `clear`: how far from a stop, `near`: how far round a stop they share the first does not count. */
export type Room = { readonly apart: number; readonly clear: number; readonly near: number };
export const ROOM: Readonly<Record<"desk" | "phone", Room>> = { desk: { apart: 17, clear: 34, near: 62 }, phone: { apart: 10, clear: 20, near: 36 } };

/**
 * Every way of a chart. One that would come so near to another, or to a stop it does not go to, that it could be taken
 * for it, is made straighter until it does not: straight, no two cross and none touches a stop (`rules/chart.ts`).
 */
export function lay(view: View, stops: ReadonlyMap<string, At>, ways: readonly Between[], room: Room): Laid[] {
  const spot = (id: string): At => stops.get(id) ?? { x: 0, y: 0 };
  const bends = ways.map(() => BEND);
  const falls = ways.map((w) => fall(view, spot(w.a), spot(w.b), BEND));
  const dist = (p: At, q: At): number => Math.hypot(p.x - q.x, p.y - q.y);
  for (let round = 0; round < 14; round++) {
    const less = new Set<number>();
    ways.forEach((w, i) => {
      const { points } = falls[i] as Fall;
      for (const [id, at] of stops) if (id !== w.a && id !== w.b && points.some((p) => dist(p, at) < room.clear)) less.add(i);
      for (let j = i + 1; j < ways.length; j++) {
        const v = ways[j] as Between;
        const shared = [w.a, w.b].filter((id) => id === v.a || id === v.b).map(spot);
        const free = (p: At): boolean => shared.every((s) => dist(p, s) > room.near);
        const others = (falls[j] as Fall).points.filter(free);
        if (points.some((p) => free(p) && others.some((q) => dist(p, q) < room.apart))) { less.add(i); less.add(j); }
      }
    });
    if (less.size === 0) break;
    for (const i of less) {
      const w = ways[i] as Between;
      bends[i] = round > 9 ? 0 : (bends[i] as number) * 0.72;
      falls[i] = fall(view, spot(w.a), spot(w.b), bends[i] as number);
    }
  }
  return ways.map((w, i) => ({ ...w, fall: falls[i] as Fall }));
}

/** Where the days fall on a way, evenly in time: one mark in the middle of each day. */
export const daysOn = ({ days, fall: way }: Laid): readonly { readonly p: At; readonly across: At }[] => Array.from({ length: days }, (_, i) => way.at((i + 0.5) / days));
