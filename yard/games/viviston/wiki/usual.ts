// The way the test players go: the stops of each act in the order they mostly come, and how many they make in all, with
// the boss. Counted by the run builder on the ships and parts of 2026-12-24 (180 runs on Hard, the odds of players/learnt.json
// of that day); least and most hold nine tenths of them.

import type { StopKind } from "../rules/types.ts";

export const USUAL: readonly { readonly stops: readonly Exclude<StopKind, "gate">[]; readonly length: { readonly least: number; readonly mean: number; readonly most: number } }[] = [
  { stops: ["fight", "fight", "hard", "port", "signal", "fight", "graveyard", "quiet", "lifeboat", "hard", "boss"], length: { least: 8, mean: 10.7, most: 14 } },
  { stops: ["fight", "signal", "port", "hard", "quiet", "lifeboat", "fight", "boss"], length: { least: 6, mean: 8.4, most: 11 } },
  { stops: ["fight", "signal", "port", "hard", "graveyard", "lifeboat", "quiet", "boss"], length: { least: 5, mean: 7.8, most: 11 } },
];

/** The last long check of the odds: runs dealt, and the widest gap in points. No test repeats it; what did is in git, test/wiki.test.ts before 2026-12-25. */
export const CHECKED = { runs: 4_000, points: 1.8 } as const;
