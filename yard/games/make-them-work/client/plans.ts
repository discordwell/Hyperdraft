// The plan of each city: along what line its stops lie, and what is water. All of it is in shares of the picture, so one
// plan does for every size. A stand-in, as everything drawn here is: the lines are the real cities' in the rough (two
// lakes with a strip of land between them, three rivers that meet, a ring road, an island), and no more than that.

type Pt = readonly [x: number, y: number];
type Wet = (x: number, y: number) => boolean;
export type Plan = {
  /** Where the middle of the way runs, from the first stop to the last building: heights at even distances, or a ring road gone round once. */
  readonly way: readonly number[] | "ring";
  readonly wet: Wet;
  /** The size of a block of houses, in cells. */
  readonly block: readonly [number, number];
  /** The road ends here, and plots are staked out (figure/plan.ts). */
  readonly staked?: true;
};

/** The picture is this much wider than it is high, near enough: a distance is measured in heights. */
const WIDE = 1.7;
const far = ([ax, ay]: Pt, x: number, y: number): number => Math.hypot((x - ax) * WIDE, y - ay);
function off(line: readonly Pt[], x: number, y: number): number {
  let least = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1]!, line[i]!];
    const [dx, dy] = [(bx - ax) * WIDE, by - ay];
    const t = Math.max(0, Math.min(1, ((x - ax) * WIDE * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    least = Math.min(least, far([ax + (bx - ax) * t, ay + (by - ay) * t], x, y));
  }
  return least;
}
const river = (w: number, ...line: Pt[]): Wet => (x, y) => off(line, x, y) < w * (1 + 0.18 * Math.sin(x * 40 + y * 27));
const lake = (at: Pt, w: number, h: number): Wet => (x, y) => ((x - at[0]) / w) ** 2 + ((y - at[1]) / h) ** 2 < 1 + 0.12 * Math.sin(x * 31) * Math.cos(y * 23);
const all = (...wets: Wet[]): Wet => (x, y) => wets.some((w) => w(x, y));

export const PLANS: Readonly<Record<string, Plan>> = {
  dayton: { way: [0.6, 0.5, 0.42, 0.5, 0.56], wet: all(river(0.05, [0.36, -0.1], [0.3, 0.2], [0.4, 0.42], [0.33, 0.7], [0.38, 1.1]), river(0.03, [1.1, 0.02], [0.7, 0.08], [0.3, 0.2])), block: [6, 4] },
  madison: { way: [0.68, 0.6, 0.5, 0.42, 0.34], wet: all(lake([0.22, 0.02], 0.36, 0.36), lake([0.8, 1.04], 0.36, 0.36)), block: [5, 4] },
  muncie: { way: [0.5, 0.56, 0.6, 0.56, 0.5], wet: river(0.035, [-0.1, 0.18], [0.25, 0.1], [0.45, 0.24], [0.7, 0.12], [1.1, 0.2]), block: [6, 5] },
  akron: { way: [0.4, 0.46, 0.5, 0.46, 0.4], wet: all(river(0.018, [0.52, -0.1], [0.5, 0.4], [0.56, 0.7], [0.54, 1.1]), lake([0.3, 0.96], 0.12, 0.09), lake([0.76, 0.98], 0.15, 0.1)), block: [6, 4] },
  duluth: { way: [0.62, 0.52, 0.44, 0.38, 0.32], wet: (x, y) => y > 1.12 - x * 0.45 + 0.02 * Math.sin(x * 30), block: [5, 3] },
  syracuse: { way: [0.62, 0.56, 0.52, 0.56, 0.6], wet: lake([0.14, 0.06], 0.26, 0.24), block: [6, 4] },
  binghamton: { way: [0.4, 0.42, 0.46, 0.42, 0.38], wet: all(river(0.045, [-0.1, 0.84], [0.4, 0.78], [0.7, 0.86], [1.1, 0.8]), river(0.035, [0.56, -0.1], [0.52, 0.3], [0.58, 0.8])), block: [5, 4] },
  yakima: { way: [0.56, 0.5, 0.46, 0.5, 0.54], wet: river(0.04, [0.9, -0.1], [0.94, 0.24], [0.86, 0.12], [0.98, 0.02]), block: [7, 4] },
  lincoln: { way: [0.5, 0.5, 0.5, 0.5, 0.5], wet: river(0.018, [0.02, -0.1], [0.08, 0.3], [0.03, 0.6], [0.09, 1.1]), block: [6, 6] },
  mobile: { way: [0.4, 0.44, 0.42, 0.4, 0.42], wet: (x, y) => y > 0.84 + 0.06 * Math.sin(x * 9) || (x > 0.97 && y > 0.3), block: [5, 4] },
  pueblo: { way: [0.46, 0.4, 0.42, 0.46, 0.4], wet: river(0.035, [-0.1, 0.7], [0.24, 0.8], [0.5, 0.74], [0.8, 0.86], [1.1, 0.8]), block: [6, 5] },
  altoona: { way: [0.66, 0.58, 0.5, 0.42, 0.36], wet: river(0.014, [-0.1, 1.02], [0.3, 0.92], [0.7, 0.78], [1.1, 0.7]), block: [4, 3] },
  pittsburgh: { way: [0.5, 0.54, 0.5, 0.46, 0.5, 0.5], wet: all(river(0.06, [-0.1, 0.42], [0.14, 0.5], [0.24, 0.5]), river(0.045, [0.24, 0.5], [0.4, 0.2], [0.7, 0.06], [1.1, -0.02]), river(0.045, [0.24, 0.5], [0.44, 0.86], [0.7, 0.96], [1.1, 1.0])), block: [6, 4] },
  raleigh: { way: "ring", wet: lake([0.03, 0.05], 0.1, 0.12), block: [5, 4] },
  saltlake: { way: [0.56, 0.52, 0.5, 0.5, 0.48, 0.5], wet: lake([0.04, 0.02], 0.22, 0.24), block: [11, 8] },
  austin: { way: [0.42, 0.4, 0.46, 0.5, 0.56, 0.5], wet: river(0.05, [-0.1, 0.74], [0.2, 0.84], [0.42, 0.6], [0.56, 0.36], [0.76, 0.2], [1.1, 0.1]), block: [6, 4] },
  boston: { way: [0.4, 0.46, 0.5, 0.54, 0.5, 0.44], wet: all(river(0.04, [-0.1, 0.72], [0.2, 0.86], [0.44, 0.78], [0.6, 0.3], [0.82, 0.12], [1.1, 0.16]), (x, y) => x > 0.985 + 0.02 * Math.sin(y * 13)), block: [4, 3] },
  washington: { way: "ring", wet: river(0.035, [0.12, -0.1], [0.3, 0.3], [0.44, 0.56], [0.48, 1.1]), block: [6, 4] },
  sanfrancisco: { way: [0.62, 0.58, 0.54, 0.5, 0.46, 0.42], wet: (x, y) => y < 0.06 + 0.03 * Math.sin(x * 12) || x > 0.975 + 0.02 * Math.sin(y * 9) || (x > 0.7 && y > 1.24 - x * 0.36), block: [5, 4] },
  // One very large square, and everything else round it.
  grandtotal: { way: "ring", wet: () => false, block: [14, 9], staked: true },
  // Wide open, with the streets staked out as far as one can see.
  openrange: { way: [0.5, 0.48, 0.52, 0.5, 0.46, 0.5], wet: river(0.012, [-0.1, 0.94], [0.3, 0.88], [0.62, 0.97], [1.1, 0.9]), block: [11, 7], staked: true },
  newyork: { way: [0.54, 0.52, 0.5, 0.5, 0.48, 0.46], wet: (x, y) => y > 0.96 - x * 0.07 + 0.012 * Math.sin(x * 22) || y < 0.1 - x * 0.05 + 0.012 * Math.sin(x * 17), block: [9, 3] },
  // Careful, on The Frontier: uphill, away from a pond, and nothing else round it yet.
  careful: { way: [0.68, 0.62, 0.56, 0.48, 0.42, 0.36], wet: lake([0.12, 0.1], 0.1, 0.12), block: [5, 4], staked: true },
};

/** How far a lane is from the next, in heights of the picture. */
const LANE = 0.205, RING_LANE = 0.14;

function height(way: readonly number[], u: number): number {
  const at = Math.max(0, Math.min(way.length - 1, u * (way.length - 1))), i = Math.min(way.length - 2, Math.floor(at)), t = at - i;
  const s = t * t * (3 - 2 * t);
  return way[i]! * (1 - s) + way[i + 1]! * s;
}
/** Round the ring from its lower left to its lower right, in even steps along the road. */
const RING: readonly number[] = (() => {
  const from = 128, to = 412, steps = 284, long = [0];
  const turn = (i: number): number => ((from + ((to - from) * i) / steps) * Math.PI) / 180;
  for (let i = 1; i <= steps; i++) long.push(long[i - 1]! + Math.hypot(0.4 * WIDE * (Math.cos(turn(i)) - Math.cos(turn(i - 1))), 0.3 * (Math.sin(turn(i)) - Math.sin(turn(i - 1)))));
  return Array.from({ length: 101 }, (_, k) => turn(long.findIndex((x) => x >= (long[steps]! * k) / 100 - 1e-9)));
})();

/** Where a place on the way lies on the plan: `u` of the way through the act, `v` lanes to one side of its middle. */
export function onPlan(plan: Plan, u: number, v: number): Pt {
  if (plan.way !== "ring") return [0.055 + 0.89 * u, height(plan.way, u) + v * LANE];
  const k = Math.max(0, Math.min(100, u * 100)), i = Math.min(99, Math.floor(k)), a = RING[i]! + (RING[i + 1]! - RING[i]!) * (k - i);
  return [0.5 + Math.cos(a) * (0.34 - v * 0.1), 0.49 + Math.sin(a) * (0.31 - v * RING_LANE)];
}

/** What stands at a stop with its words, measured from the stop's middle: so far to the left, upward, to the right and down. */
export type Room = { readonly at: Pt; readonly box: readonly [left: number, top: number, right: number, bottom: number] };

/** Every stop moves aside until no sign and no word lies on another one, and all of them lie on the picture. */
export function roomy(stops: readonly Room[], w: number, h: number, gap: number): readonly Pt[] {
  const at = stops.map(({ at: [x, y] }) => [x, y] as [number, number]);
  const inside = (): void => at.forEach((p, i) => {
    const [l, t, r, b] = stops[i]!.box;
    p[0] = Math.max(l + 6, Math.min(w - r - 6, p[0]));
    p[1] = Math.max(t + 8, Math.min(h - b - 6, p[1]));
  });
  inside();
  for (let round = 0, moved = true; moved && round < 2400; round++) {
    moved = false;
    for (let i = 0; i < at.length; i++)
      for (let j = i + 1; j < at.length; j++) {
        const [a, b] = [stops[i]!.box, stops[j]!.box], [p, q] = [at[i]!, at[j]!];
        const right = p[0] + a[2] + gap - (q[0] - b[0]), left = q[0] + b[2] + gap - (p[0] - a[0]), down = p[1] + a[3] + gap - (q[1] - b[1]), up = q[1] + b[3] + gap - (p[1] - a[1]);
        if (Math.min(right, left, down, up) <= 0.5) continue;
        moved = true;
        // The shorter way out, half of it each; where others stand in that way, now and then the longer one.
        const [dx, dy] = (Math.min(right, left) <= Math.min(down, up)) !== (round > 60 && round % 400 < 200 && round % 5 === 0) ? [right <= left ? right : -left, 0] : [0, down <= up ? down : -up];
        p[0] -= dx / 2; q[0] += dx / 2;
        p[1] -= dy / 2; q[1] += dy / 2;
      }
    inside();
  }
  return at;
}
