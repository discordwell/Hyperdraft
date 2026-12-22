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

export const EDGES_LINES: Lines<"liftEdges" | "tierKeep" | "timesPer" | "twiceIf"> = {
  // The Anvil: every edge to its right fires `n` tiers higher while it stands.
  liftEdges: (op) => `${g("tier")}+${op.n}${g("edge")} ${RIGHT}`,
  // Hone, Keld's Mark, Keld's Heirloom: tiers kept for the fight, for the next card, the edges to the right, or itself.
  tierKeep: (op) => `${g("tier")}+${op.n}${op.edges === true ? g("edge") : ""} ${op.at === "self" ? "" : op.at === "next" ? `${NEXT} ` : `${RIGHT} `}${g("fight")}`,
  // Edge on Edge: the next edge fires once more for each edge laid; laid, the forecast's count.
  timesPer: (_op, _tier, _t, counted) => (counted === undefined ? `${g("twice")}+1×${g("edge")} ${NEXT}` : `${g("twice")}+${counted} ${NEXT}`),
  // Draw the Edge: the next card fires twice if it is an edge.
  twiceIf: () => `${g("twice")} ${NEXT}${g("edge")}`,
};
