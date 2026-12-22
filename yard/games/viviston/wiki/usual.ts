// The way the test players go: the stops of each act in the order they mostly come, and how many they make in all, with
// the boss. Counted by the run builder on the settled ships and parts, 2026-12-22 (363 runs on Hard); least and most hold
// nine tenths of them.

import type { StopKind } from "../rules/types.ts";

export const USUAL: readonly { readonly stops: readonly Exclude<StopKind, "gate">[]; readonly length: { readonly least: number; readonly mean: number; readonly most: number } }[] = [
  { stops: ["fight", "port", "signal", "lifeboat", "graveyard", "hard", "fight", "boss"], length: { least: 6, mean: 8.4, most: 12 } },
  { stops: ["fight", "port", "signal", "quiet", "graveyard", "lifeboat", "hard", "boss"], length: { least: 6, mean: 7.7, most: 10 } },
  { stops: ["fight", "port", "signal", "quiet", "lifeboat", "graveyard", "boss"], length: { least: 6, mean: 7.3, most: 10 } },
];

/** The long check of the odds (test/wiki.test.ts, `WIKI_RUNS`): runs dealt, and the widest gap in points. */
export const CHECKED = { runs: 40_000, points: 0.7 } as const;
