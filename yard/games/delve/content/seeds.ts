// The first morning's three offers, as data (docs/yard/delve/mechanic/synthesis.md 4.3 and 16.0 item 9; promise 31; the
// story's 6.2): Keld offers three things and Wren takes one. Round 6 made each a road's scaler alone, at the starter's
// tier (it was round 5's a Cairn; the Fold and a wall; Temper and a bluesilver Chisel). Since LN109 (T5 r8) the starter
// holds no Cairn and no wall but its one, so the cairn and wall seeds are their roads' scalers with none of their
// partners: the Cairns and the walls come as the run goes. Since A4 r2 (LN456) Temper counts every edge, the starter's
// own Picks, Chisel and Mattock among them, and more edges come as the run goes. The run opens on the choice (content `firstChoice`,
// LN122); `players/` builds each road's deck from the starter and its seed. The T4 architect wrote it (round 4,
// 2026-12-10).

import type { KindKey } from "../mechanics/course/kinds.ts";
import type { Road } from "../mechanics/types.ts";

/** One offer of the first morning: the road it seeds and its cards, each at the starter's tier (core `Tuning.starterTier`). */
export type Seed = { readonly road: Road; readonly cards: readonly KindKey[] };

/** The three measured seeds, one a road: the players build each road's deck from the starter and its seed. */
export const SEEDS: readonly Seed[] = [
  { road: "cairn", cards: ["drive"] },
  { road: "mason", cards: ["fold"] },
  { road: "edge", cards: ["temper"] },
];

/**
 * The first morning's list (A3 r2, 2026-12-17; LN334, LN362, the critics B2 and R3, ask A3-seeds): every road's scaler,
 * the three measured seeds' first, then the lamplight's, the lode's and the quarry's. The run draws three of them by its
 * key (`OPENING_DRAW`), so no one of them is a card a player counts on seeing.
 */
export const OPENING: readonly KindKey[] = [...SEEDS.flatMap((s) => s.cards), "lightroom", "burst", "featherplug"];

/** How many of `OPENING` the first morning lays out (core `FirstChoice.draw`). */
export const OPENING_DRAW = 3;
