// Family `edges`'s lines on a card's face (A3 r1; part P-edge): one an op of mechanics/course/ops/edges.ts, in glyphs and
// numbers at a tier (client/ops/line.tsx); the card's sentence is its tooltip. The worked edge is the `edge` glyph
// ("Worked edge"), the one Temper's line counts, so the smith's cards read as one road.

import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";

/** The next block, as table.tsx draws it after a word that reaches it. */
const NEXT = "→";

export const EDGES_LINES: Lines<"worked" | "tierKeep" | "timesPer" | "twiceIf"> = {
  // Keld's Mark: this Work, every edge laid is a worked edge.
  worked: () => `${g("work")}${g("edge")}`,
  // Hone: tiers for the next card, kept for the fight.
  tierKeep: (op) => `${g("tier")}+${op.n} ${NEXT} ${g("fight")}`,
  // Edge on Edge: the next edge fires once more for each worked edge laid; laid, the forecast's count.
  timesPer: (_op, _tier, _t, counted) => (counted === undefined ? `${g("twice")}+1×${g("edge")} ${NEXT}` : `${g("twice")}+${counted} ${NEXT}`),
  // Draw the Edge: the next card fires twice if it is a worked edge.
  twiceIf: () => `${g("twice")} ${NEXT}${g("edge")}`,
};
