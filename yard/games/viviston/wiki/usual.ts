// The way the test players go: the stops of each act in the order they make them, the usual number of each kind, and how
// many stops they make in all. Measured over 269 runs of players/run.ts on the stand-in content; to be measured again
// when the cards and the fight are in.

import type { StopKind } from "../rules/types.ts";

export const USUAL: readonly { readonly stops: readonly Exclude<StopKind, "gate">[]; readonly length: { readonly least: number; readonly mean: number; readonly most: number } }[] = [
  { stops: ["fight", "lifeboat", "hard", "port", "graveyard", "fight", "signal", "hard", "fight", "port", "quiet", "signal", "fight", "quiet", "fight", "boss"], length: { least: 12, mean: 16.5, most: 17 } },
  { stops: ["fight", "lifeboat", "hard", "graveyard", "signal", "fight", "port", "hard", "signal", "quiet", "fight", "quiet", "boss"], length: { least: 6, mean: 13, most: 17 } },
  { stops: ["fight", "signal", "hard", "port", "graveyard", "lifeboat", "fight", "quiet", "quiet", "boss"], length: { least: 5, mean: 10.1, most: 17 } },
];
