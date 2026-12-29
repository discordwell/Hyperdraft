// How far he is: one number from 0, the first minute, to 1, the last building. It grows with every stop, by steps no two
// of which are alike, so that nobody can say at which of them he changed. The pages ask for his picture with it
// (client/figure/) and never say it: no page, no tooltip and no word of the wiki names it (the owner, 2026-12-27: "the
// steps are more continuous").

import type { Doing } from "../../../packages/run/src/index.ts";
import { DEPTHS } from "./cities.ts";
import type { Mine } from "./index.ts";

/** A number from 0 to 1 that is always the same for this run and this stop. Never a die of the run's: a die that rolls stops UNDO. */
function lot(seed: number, n: number): number {
  let x = Math.imul(seed ^ (n * 0x9e3779b1), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 2 ** 32;
}
/** How long the step at the run's nth stop is, against the others: the longest is four times the shortest. */
const stride = (seed: number, n: number): number => 0.4 + 1.2 * lot(seed, n);

/** One stop further. It counts what is still ahead by the maps of today, so a run saved under shorter ones comes to 1 at its last stop too. */
export function further({ s }: Doing<Mine>): void {
  const row = (is: (id: string, kind: string) => boolean): number => s.chart.stops.find((x) => is(x.id, x.kind))?.row ?? 0;
  const ahead = row((_, kind) => kind === "boss") - row((id) => id === s.path.at(-1)) + DEPTHS.slice(s.act).reduce((n, x) => n + x, 0);
  const made = Object.values(s.tally.stops).reduce((n, x) => n + x, 0);
  const strides = Array.from({ length: ahead + 1 }, (_, i) => stride(s.dice.seed, made + i));
  s.own.far = ahead <= 0 ? 1 : s.own.far + ((1 - s.own.far) * strides[0]!) / strides.reduce((n, x) => n + x, 0);
}
