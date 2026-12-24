// Family `counts`'s lines on a card's face (A3 r1; part P-counts): one an op of mechanics/course/ops/counts.ts, in glyphs
// and numbers at a tier (client/ops/line.tsx), and the glyph each count is drawn with. Laid, a line reads the count the
// Work reads (`counted`, where the forecast gives one) and shows what it gives; in the hand, what it gives at the first
// counts, as Drive Home's line does.

import { guardRiseOf, tierPerTiers } from "../../mechanics/course/ops/counts.ts";
import { sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import type { Count, CourseCardData, FeedKind } from "../../mechanics/types.ts";
import type { GlyphName } from "../shape.tsx";
import type { Lines } from "./line.tsx";
import { REACH, g } from "./line.tsx";

/** Numbers at several counts, as table.tsx `steps` joins them ("2/4/7"). */
const steps = (ns: readonly number[]): string => ns.join("/");

export const COUNTS_LINES: Lines<"tierPer" | "countDouble" | "guardPer" | "guardRise"> = {
  // Capstone "+1×{cairn} →→"; Light the Room "+0/0/1/3{lamp} →→" for one light to four; laid, the tiers it gives.
  // 2026-12-22: the counts that give nothing are drawn too. Its "+1/3/6" for two lights and up read as 1 for the first.
  tierPer: (op, _tier, _t, counted) => {
    const arrow = REACH[op.at];
    if (counted !== undefined) return `${g("tier")}+${tierPerTiers(op, counted)} ${arrow}`;
    const from = op.from ?? 1;
    const by = op.per === "rise" || from > 1 ? steps(Array.from({ length: Math.max(3, from + 1) }, (_, i) => tierPerTiers(op, i + 1))) : `${op.per}×`;
    return `${g("tier")}+${by}${g(countGlyph(op.count))} ${arrow}`;
  },
  // Mirror Stone: each light counts twice.
  countDouble: (op) => `${g(countGlyph(op.count))}×2`,
  // Brace the Door "{guard}5×{fight}", Behind the Ore "{guard}2×{seam}"; laid, the Guard it gives.
  guardPer: (op, tier, t, counted) => {
    const m = sizeAt(t, op.size, tier);
    return counted === undefined ? `${g("guard")}${m}×${g(countGlyph(op.count))}` : `${g("guard")}${m * counted}`;
  },
  // Behind the Cairns "{guard}5/10/20{cairn}" for none, one and two Cairns; laid, the Guard it gives.
  guardRise: (op, tier, t, counted) => {
    const m = sizeAt(t, op.size, tier);
    return counted === undefined ? `${g("guard")}${steps([0, 1, 2].map((k) => guardRiseOf(op, m, k)))}${g(countGlyph(op.count))}` : `${g("guard")}${guardRiseOf(op, m, counted)}`;
  },
};

/**
 * The glyph a count is drawn with after a number ("3×{ore}"; table.tsx `opLine` for `hitPer`). It never throws (a face
 * that throws goes blank, LN107). Three counts borrow the nearest glyph the client has until it draws their own (the
 * front foe's statuses and Cracks: `front`; the kinds of L28: `card`).
 */
export function countGlyph(count: Count): GlyphName {
  switch (count) {
    case "oreDug":
    case "oreBeyond":
      return "ore";
    case "oreLeft":
      return "seam";
    case "own":
      return "spike";
    case "cairn":
      return "cairn";
    case "wall":
      return "wall";
    case "light":
      return "lamp";
    case "edges":
      return "edge";
    case "marks":
      return "noise";
    case "foes":
      return "fight";
    case "dark":
      return "dark";
    case "statuses":
    case "cracksFront":
      return "front";
    case "lost":
      return "health";
    case "kinds":
    case "hand":
      return "card";
  }
}

/**
 * What a card counts as (`feeds`, S10 `feedsAs`), in signs beside its ops, for table.tsx's stand-in for a picture: Lamp Cairn
 * "{cairn}", Heaped Cairn "{cairn}×2", a wall that counts as a Cairn "{cairn}". A wall wears its own mark. Empty for a card
 * with none.
 */
export function fieldLine(d: CourseCardData, own: number): string {
  const parts: string[] = [];
  const as = stepsAt(d.feedsAs ?? 1, own);
  if (d.feeds === "cairn" || (d.feeds !== undefined && d.wall === undefined)) parts.push(`${g(countGlyph(d.feeds))}${as === 1 ? "" : `×${as}`}`);
  if (d.alsoCairn === true) parts.push(g("cairn"));
  // 2026-12-22 (Sledgehammer): an edge that counts as more than one.
  if (d.edgesAs !== undefined) parts.push(`${g("edge")}×${d.edgesAs}`);
  return parts.join(" ");
}
