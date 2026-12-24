// How one on horseback who carries nothing to strike with strikes the train from where he rides: something goes out of his
// hand, is at the engine as his blow lands, cracks there and is drawn in again. Anyone whose blow is painted as it lands,
// or who throws a rope, has his own; for him alone nothing was seen to cross to the train (filmed, 2026-12-24).

import { DRAW } from "../skin.tsx";
import type { Marks, Point } from "./marks.ts";
import { out, over, star } from "./marks.ts";
import { gaitOf, isBurst, ropes } from "./ride.ts";

export const lashes = (art: string): boolean => gaitOf(art) === "hooves" && !isBurst(art) && !ropes(art);

/** How long it is on its way, lies there, and is drawn in, ms at Normal. */
const GOES = { out: 95, lies: 45, home: 130 } as const;
/** How thick it is at his hand, px at the train's largest, and how high its bow goes, as a share of its length. */
const THICK = 11;
const BOW = 0.2;
const STEPS = 14;
/** The least it is drawn of its size at the train's largest. */
const LEAST = 0.8;

/** `from`: his hand, and `to` what he strikes, both read as each frame is drawn; it lands at `lands`; `pace` ms of the stage's time to one at Normal. */
export function lash(marks: Marks, from: () => Point, to: () => Point, lands: number, pace: number, scale: number): void {
  const k = Math.max(LEAST, scale);
  const leaves = lands - GOES.out * pace, home = lands + GOES.lies * pace, ends = home + GOES.home * pace;
  marks.add(leaves, ends, (pen, t) => {
    const [a, b] = [from(), to()];
    const long = Math.hypot(b.x - a.x, b.y - a.y);
    const tip = t < lands ? over(t, leaves, lands - leaves) : 1 - over(t, home, ends - home) ** 2;
    // It bows up on the way there, is drawn straight as it cracks, and sags as it comes in.
    const bow = BOW * long * (t < lands ? 1 - 0.8 * tip * tip : 0.2 - 0.7 * (1 - tip));
    const on = (u: number): Point => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 4 * bow * u * (1 - u) });
    const [above, below]: [number[], number[]] = [[], []];
    for (let i = 0; i <= STEPS; i++) {
      const u = (tip * i) / STEPS;
      const [p, q] = [on(u), on(u + 0.01)];
      const far = Math.max(1e-3, Math.hypot(q.x - p.x, q.y - p.y));
      const h = THICK * k * (1 - 0.72 * (i / STEPS));
      const [nx, ny] = [(-(q.y - p.y) / far) * h * 0.5, ((q.x - p.x) / far) * h * 0.5];
      above.push(p.x + nx, p.y + ny);
      below.unshift(p.x - nx, p.y - ny);
    }
    pen.at(0, 0).poly([...above, ...below], DRAW.devil, 3 * k);
    const crack = over(t, lands, GOES.lies * pace + 60);
    if (t >= lands && crack < 1) pen.at(b.x, b.y, 0.3, k * (1 - 0.7 * out(crack))).poly(star(26, 0.36, 6), DRAW.devil, 3 * k);
  });
}
