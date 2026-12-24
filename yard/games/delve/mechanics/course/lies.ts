// What lies on the blocks of the course (2026-12-24): ice, sand, a stone a foe left, the marks her tools have made, a drilled
// hole and the light of this turn. Each is kept by its block, from 0. So it stays where it is when a foe pushes the things
// along the row, and when a foe takes a block it goes with it (foes/gaps.ts `closeUp`).

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import type { CourseState } from "../types.ts";
import { workRules } from "./data.ts";
import { flawLights } from "./ops/blocks.ts";
import { freeBlocks } from "./work.ts";

/**
 * As her turn starts, the light of each Look for Flaws standing falls on a block: on none it lay on last turn while there is
 * another, and there on one that takes a card if one does. The roll is the fight's and the turn's own.
 */
export function lightFalls(es: EncSim, c: CourseState): void {
  const r = workRules(es.game, c.place), n = flawLights(c, r.data).length, was = c.shines ?? [];
  delete c.shines;
  if (n === 0) return;
  const free = freeBlocks(c, es.enc.turn, r), key = rngKeys.intent(es.enc.key, "scene", es.enc.turn);
  const rank = (b: number): number => (was.includes(b) ? 2 : 0) + (free[b] === true ? 0 : 1);
  const order = Array.from({ length: c.len }, (_, b) => ({ b, rank: rank(b), roll: rollBelow(es.run.seed, key, b, 1_000_000) })).sort((x, y) => x.rank - y.rank || x.roll - y.roll || x.b - y.b);
  c.shines = order.slice(0, n).map((x) => x.b).sort((x, y) => x - y);
}
