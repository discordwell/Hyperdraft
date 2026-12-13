// The first morning's three offers, as data (docs/yard/delve/mechanic/synthesis.md 4.3 and 16.0 item 9; promise 31; the
// story's 6.2): Keld offers three things and Wren takes one. Round 6 made each a road's scaler alone, at the starter's
// tier (it was round 5's a Cairn; the Fold and a wall; Temper and a bluesilver Chisel). Since LN109 (T5 r8) the starter
// holds no Cairn, no wall but its one and no worked edge, so each seed is its road's scaler with none of its partners:
// the Cairns, the walls and the worked edges come as the run goes. The run opens on the choice (content `firstChoice`,
// LN122); `players/` builds each road's deck from the starter and its seed. The T4 architect wrote it (round 4,
// 2026-12-10).

import type { KindKey } from "../mechanics/course/kinds.ts";
import type { Road } from "../mechanics/types.ts";

/** One offer of the first morning: the road it seeds and its cards, each at the starter's tier (core `Tuning.starterTier`). */
export type Seed = { readonly road: Road; readonly cards: readonly KindKey[] };

/** The three seeds, one a road, in the order Keld lays them out. */
export const SEEDS: readonly Seed[] = [
  { road: "cairn", cards: ["drive"] },
  { road: "mason", cards: ["fold"] },
  { road: "edge", cards: ["temper"] },
];
