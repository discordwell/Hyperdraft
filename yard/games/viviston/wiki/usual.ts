// The way the test players go: the stops of each act in the order they make them, and how many they make in all, with the
// boss. The run builder's count for the shorter acts (about 11, 10 and 9); to be measured again on the real fight.

import type { StopKind } from "../rules/types.ts";

export const USUAL: readonly { readonly stops: readonly Exclude<StopKind, "gate">[]; readonly length: { readonly least: number; readonly mean: number; readonly most: number } }[] = [
  { stops: ["fight", "lifeboat", "hard", "graveyard", "fight", "port", "signal", "fight", "quiet", "hard", "boss"], length: { least: 9, mean: 11, most: 15 } },
  { stops: ["fight", "lifeboat", "hard", "graveyard", "fight", "port", "signal", "quiet", "fight", "boss"], length: { least: 7, mean: 10, most: 15 } },
  { stops: ["fight", "signal", "hard", "port", "lifeboat", "fight", "quiet", "quiet", "boss"], length: { least: 6, mean: 9, most: 15 } },
];

/** The long check of the odds (test/wiki.test.ts, `WIKI_RUNS`): runs dealt, and the widest gap in points. */
export const CHECKED = { runs: 40_000, points: 0.7 } as const;
