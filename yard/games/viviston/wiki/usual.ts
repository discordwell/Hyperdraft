// The way the test players go: the stops of each act in the order they mostly come, and how many they make in all, with
// the boss. Counted by the run builder on the settled ships and parts, 2026-12-22 (132 runs on Hard); least and most hold
// nine tenths of them.

import type { StopKind } from "../rules/types.ts";

export const USUAL: readonly { readonly stops: readonly Exclude<StopKind, "gate">[]; readonly length: { readonly least: number; readonly mean: number; readonly most: number } }[] = [
  { stops: ["fight", "signal", "port", "lifeboat", "graveyard", "hard", "quiet", "boss"], length: { least: 6, mean: 8.2, most: 11 } },
  { stops: ["fight", "port", "lifeboat", "quiet", "signal", "hard", "graveyard", "boss"], length: { least: 5, mean: 7.8, most: 10 } },
  { stops: ["fight", "port", "signal", "quiet", "lifeboat", "graveyard", "boss"], length: { least: 5, mean: 7.3, most: 9 } },
];

/** The long check of the odds (test/wiki.test.ts, `WIKI_RUNS`): runs dealt, and the widest gap in points. */
export const CHECKED = { runs: 40_000, points: 0.8 } as const;
