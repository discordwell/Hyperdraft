// Family `blocks`'s lines on a card's face (2026-12-24): one an op of mechanics/course/ops/blocks.ts, in glyphs and numbers
// (client/ops/line.tsx), each with the glyph its sign on the block wears (client/on-block.tsx).

import { sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { WHO, g } from "./line.tsx";
import { statusGlyph } from "./status.tsx";

export const BLOCKS_LINES: Lines<"drill" | "marks" | "shine" | "freeze"> = {
  // Smith's Mark: a tool marks its block, and each mark there is a level for a tool.
  marks: (op, tier) => `${g("edge")}→${g("marked")}${stepsAt(op.n, tier)} ${g("tier")}+1 ${g("fight")}`,
  drill: (op, tier, t) => `${g("drilled")}${g("hit")}${statusGlyph("cracks")}${sizeAt(t, op.stacks, tier)}`,
  // Look for Flaws: from the block with the flaw, a hit gives its own number in Cracks.
  shine: (op, tier) => `${g("flaw")}${stepsAt(op.n, tier) === 1 ? "" : `×${stepsAt(op.n, tier)}`} ${g("hit")}=${statusGlyph("cracks")}`,
  // Freeze and Thaw: the ice of a block left empty, and what every foe gains as it thaws.
  freeze: (op, tier, t) => `${g("ice")}→${statusGlyph("cracks")}${sizeAt(t, op.stacks, tier)}${WHO.every}`,
};
