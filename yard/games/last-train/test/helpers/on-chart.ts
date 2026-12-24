// A run on an act's chart with some of its stops taken, between fights: the page that asks where to go next
// (client/test/sheet.test.tsx; tools/chart-press.ts).

import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Run } from "./road-stops.ts";
import { between } from "./road-stops.ts";

/** The run with its first `rows` stops taken, each the middle one of those open. At `rows` 0 she has yet to set off. */
export function onChart(rows: number, x: Run = {}): GameState {
  const s = between(x);
  const map = s.run.map!;
  const taken: (typeof map.stops)[number][] = [];
  for (let i = 0; i < rows; i++) {
    const open = map.stops.filter((o) => o.row === i && (i === 0 || taken.at(-1)!.to.includes(o.id)));
    taken.push(open[Math.floor(open.length / 2)]!);
  }
  const ids = taken.map((o) => o.id);
  s.run.map = { ...map, at: ids.at(-1) ?? null, taken: ids, passed: map.stops.filter((o) => o.row < rows && !ids.includes(o.id)).map((o) => o.id) };
  s.run.day = rows + 1;
  return s;
}
