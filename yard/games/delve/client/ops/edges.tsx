// Family `edges`'s lines on a card's face (A3 r1; part P-edge): one an op of mechanics/course/ops/edges.ts, in glyphs and
// numbers at a tier (client/ops/line.tsx); the card's sentence is its tooltip. The `edge` glyph ("Edge") is what
// Temper's line counts and what these cards read, so the smith's cards read as one road. A4 r2 (2026-12-18; LN449,
// LN456): no card marks an edge, so no line draws a mark; each draws what it does to the edges it reaches.

import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";

/** The next block, as table.tsx draws it after a word that reaches it. */
const NEXT = "→";
/** Every block to the right, as ops/counts.tsx draws it. */
const RIGHT = "→→";

/** What a honed card does at each fire, as its own face and Hone's say it (2026-12-22): a tier more, for the fight. One group, as table.tsx `held` holds a part. */
export const honedLine = (n: number): string => `${g("act")}${g("tier")}+${n}\u00a0${g("fight")}`;

export const EDGES_LINES: Lines<"liftEdges" | "tierKeep" | "edgesKeep" | "timesPer" | "asEdge"> = {
  // The Anvil: every edge to its right fires `n` tiers higher while it stands.
  liftEdges: (op) => `${g("tier")}+${op.n}${g("edge")} ${RIGHT}`,
  // Hone and Keld's Heirloom: tiers at each fire, kept for the fight, for the next card or itself (2026-12-22).
  tierKeep: (op) => `${op.at === "self" ? "" : `${NEXT} `}${honedLine(op.n)}`,
  // Keld's Mark: every edge fires higher for the fight. That an edge to its right earns it is in its words: with it here
  // too, the line took a third row and the card its picture (2026-12-22, seen on the page).
  edgesKeep: (op) => `${g("tier")}+${op.n}${g("edge")} ${g("fight")}`,
  // Edge on Edge: the next edge fires once more for each edge laid; laid, the forecast's count.
  timesPer: (_op, _tier, _t, counted) => (counted === undefined ? `${g("twice")}+1×${g("edge")} ${NEXT}` : `${g("twice")}+${counted} ${NEXT}`),
  // Draw the Edge: the next card is an edge, counts as as many more, and gains as many tiers.
  asEdge: (op) => `${NEXT} ${g("edge")}+${op.n} ${g("tier")}+${op.n}`,
};
