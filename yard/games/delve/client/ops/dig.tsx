// Family `dig`'s lines on a card's face (A3 r1; part P-lode, 2026-12-12): one an op of mechanics/course/ops/dig.ts, in
// glyphs and numbers at a tier (client/ops/line.tsx); the card's sentence is its tooltip. The dig's glyph marks
// what a card digs, as a digger's "{digs}N" does (table.tsx `faceLine`), the seam's what it adds to the seam, and "→" the next block, as the course's
// own lines draw it.

import { digAt, sizeAt } from "../../mechanics/course/tiers.ts";
import type { Lines } from "./line.tsx";
import { REACH, g } from "./line.tsx";

export const DIG_LINES: Lines<"faceAt" | "guardIfDigs" | "digAll" | "digSeam" | "seamAdd" | "digMore" | "oreExtra" | "oreAgain"> = {
  // Follow the Vein: the next card digs as if on the face.
  faceAt: (op) => `${g("digs")}${REACH[op.at]}`,
  // Brace: Guard more if the next card digs.
  guardIfDigs: (op, tier, t) => `${g("digs")}${REACH[op.at]}${g("guard")}+${sizeAt(t, op.size, tier)}`,
  // Hammer and Gad: the seam's every ore.
  digAll: () => `${g("digs")}all`,
  // The seam gains d x D ore.
  seamAdd: (op, tier, t) => `+${op.d * digAt(t, tier)}${g("seam")}`,
  // Claim Cairn: it digs d x D ore wherever it stands.
  digSeam: (op, tier, t) => `${g("digs")}${op.d * digAt(t, tier)}`,
  // Prospector's Lamp: every dig takes d x D more.
  digMore: (op, tier, t) => `${g("digs")}+${op.d * digAt(t, tier)}`,
  // Ore Cart: each seam ore dug puts n more in the pack.
  oreExtra: (op) => `${g("digs")}${g("ore")}+${op.n}`,
  // Mother Lode: each seam ore dug counts n times more.
  oreAgain: (op) => `${g("digs")}${g("ore")}×${1 + op.n}`,
};
