// Family `blocks`'s lines on a card's face (2026-12-24): one an op of mechanics/course/ops/blocks.ts, in glyphs and numbers
// (client/ops/line.tsx), each with the glyph its sign on the block wears (client/on-block.tsx).

import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";
import { statusGlyph } from "./status.tsx";

export const BLOCKS_LINES: Lines<"drill"> = {
  drill: (op, tier, t) => `${g("drilled")}${g("hit")}${statusGlyph("cracks")}${sizeAt(t, op.stacks, tier)}`,
};
