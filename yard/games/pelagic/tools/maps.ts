// How often two stops of a map lie on one another: 120 seeds, three acts each, laid for a desk and for a phone. From yard/:
//
//   node --experimental-strip-types games/pelagic/tools/maps.ts
//
// `near`: maps with two stops closer than 0.85 of a stop's picture (0 is right). `worst`: the closest two of all, in pictures.

import { initialRun, makeMap, seed } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/game.ts";
import { chartOf } from "../client/map-lie.ts";
import { game } from "../content/index.ts";

const LAID = [["desk", { w: 1500, h: 781 }], ["phone", { w: 760, h: 900 }]] as const;
const maps = Array.from({ length: 120 }, (_, i) => i + 1).flatMap((n) => ([1, 2, 3] as const).map((act) => ({ n, act, map: makeMap(game, initialRun(game, { seed: seed(n), difficulty: "regular" }), act) })));

for (const [laid, box] of LAID) {
  const near: string[] = [], began = performance.now();
  let worst = Infinity;
  for (const { n, act, map } of maps) {
    const last = Math.max(...map.stops.map((s) => s.row));
    const facts = { stops: map.stops.map((s) => ({ ...s, kind: s.row === last ? "last" : s.kind })), paths: map.stops.flatMap((s) => s.to.map((t) => [s.id, t])), kinds: {}, at: null } as unknown as MapFacts;
    const chart = chartOf(facts, act, box, laid);
    const on = facts.stops.filter((s) => s.kind !== "last").map((s) => ({ id: s.id, ...chart.at(s.id) }));
    const pairs = on.flatMap((p, i) => on.slice(i + 1).map((q) => ({ pair: `${p.id} ${q.id}`, d: Math.hypot((p.x - q.x) / (1.16 * chart.picture.w), (p.y - q.y) / (1.08 * chart.picture.h)) })));
    const least = pairs.reduce((a, b) => (b.d < a.d ? b : a));
    worst = Math.min(worst, least.d);
    if (least.d < 0.85) near.push(`seed ${n}, act ${act}: ${least.pair} at ${least.d.toFixed(2)}`);
  }
  console.log(laid, { maps: maps.length, near: near.length, worst: Number(worst.toFixed(2)), ms: Math.round(performance.now() - began) });
  for (const line of near.slice(0, 10)) console.log(`  ${line}`);
}
