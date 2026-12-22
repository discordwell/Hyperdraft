// Family `status`'s lines on a card's face (A3 r1; part P-quarry): one an op of mechanics/course/ops/status.ts, in
// glyphs and numbers at the card's tier (client/ops/line.tsx). A status is drawn by the glyph its chip wears on a foe,
// which is its id in the game's table (table.tsx `statusChips`; content/statuses.ts `STATUS_ID`): Rise `rise`, Cracks
// `cracks`, Undermined `exposed`, Blinded `shaken`, so a face and a foe's plate show one sign for one status.

import { STATUS_ID } from "../../content/statuses.ts";
import { sizeAt } from "../../mechanics/course/tiers.ts";
import type { StatusWord, Who } from "../../mechanics/types.ts";
import { countGlyph } from "./counts.tsx";
import type { Lines } from "./line.tsx";
import { g } from "./line.tsx";

/** A status's glyph, as its chip on a foe wears it: its id in the game's table. */
export const statusGlyph = (w: StatusWord): string => `{glyph:${STATUS_ID[w]}}`;

/** The foes a line names, after its number, as the course's own lines mark them (table.tsx `WHO`). */
const WHO: Readonly<Record<Who, string>> = { front: "", farthest: " far", every: " all", lit: ` ${g("lit")}`, night: ` ${g("night")}`, arrived: ` ${g("arrive")}` };
const RIGHT = "→→";
const NEXT = "→";

export const STATUS_LINES: Lines<"status" | "statusPer" | "tick" | "double" | "copyStatus" | "hitStatus" | "hitPerStatuses" | "strip" | "hitGuard" | "statusOnHits" | "statusLifts" | "statusByNext" | "carryStatus"> = {
  status: (op, tier, t) => `${statusGlyph(op.status)}${typeof op.stacks === "number" ? op.stacks : sizeAt(t, op.stacks, tier)}${op.who === "self" ? "" : WHO[op.who]}`,
  statusPer: (op, tier, t, counted) => (counted === undefined ? `${statusGlyph(op.status)}${sizeAt(t, op.per, tier)}×${g(countGlyph(op.count))}${WHO[op.who]}` : `${statusGlyph(op.status)}${sizeAt(t, op.per, tier) * counted}${WHO[op.who]}`),
  tick: (op) => `${statusGlyph(op.status)}${g("hit")}${WHO[op.who]}`,
  double: (op) => `${statusGlyph(op.status)}×2${WHO[op.who]}`,
  copyStatus: (op) => `${g("front")}${statusGlyph(op.status)}→${WHO[op.to].trim() || "all"}`,
  hitStatus: (op, tier, t, counted) => {
    const per = typeof op.per === "number" ? op.per : sizeAt(t, op.per, tier);
    return (counted === undefined ? `${g("hit")}${per === 1 ? "=" : `${per}×`}${statusGlyph(op.status)}${WHO[op.who]}` : `${g("hit")}${per * counted}${WHO[op.who]}`) + (op.clear ? ` ${statusGlyph(op.status)}0` : "");
  },
  hitPerStatuses: (op, tier, t) => `${g("hit")}${sizeAt(t, op.size, tier)}×${g(countGlyph("statuses"))}${WHO[op.who]}`,
  strip: (op) => `${op.what === "guard" ? g("guard") : statusGlyph(op.what)}0${WHO[op.who]}${op.gain === true ? ` ${op.what === "guard" ? g("guard") : statusGlyph(op.what)}+` : ""}`,
  hitGuard: (op) => `${g("hit")}=${g("guard")}${WHO[op.who]}`,
  statusOnHits: (op, tier, t) => `${RIGHT}${g("hit")}${statusGlyph(op.status)}${sizeAt(t, op.stacks, tier)}`,
  statusLifts: (op) => `${RIGHT}${g("edge")}${g("hit")}+${op.per}×${statusGlyph(op.status)}`,
  statusByNext: (op, tier, t) => (op.stacks === "dealt" ? `${NEXT}${g("hit")} ${statusGlyph(op.status)}=${g("hit")}` : `${NEXT}${g("hit")} ${statusGlyph(op.status)}${sizeAt(t, op.stacks, tier)}`),
  carryStatus: (op) => `${statusGlyph(op.status)}→${g("front")}`,
};
