// A thing's marks on a phone (the YARD kit, beast stage 2, mender round 1, 2026-12-19): every chip the desk's line draws
// under a thing (cage.tsx `ThingLine`: its Block, the cage it stands in, its push, Cornered, its marks, its statuses, the
// card held's forecast), as data, so the phone's line draws them over its top edge and its column lists their words.
// Regression (the beast-phone verifier, r1): the phone's line drew only Fright and, where wide, the push, so Spooked,
// Starstruck and a narrow line's push were nowhere on the page and in no column's list.

import type { EnemyView } from "../../../../packages/core/src/index.ts";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { BLOCK_TIP } from "../../../../packages/shell/src/ui/plate/Plate.tsx";
import { game } from "../../content/index.ts";
import { CORNERED } from "../../content/keys.ts";
import { IN_CAGE_TIP, STATUS_GLYPH, breakPreview, corneredLine, pickWords, pushOfLine, statusWords } from "../cage.tsx";
import type { CageThing, GlyphName, PlayPreview } from "../shape.tsx";
import { CLASS_GLYPH, MARK_GLYPH, VALUE, thingFigure } from "../shape.tsx";
import type { Listed } from "./parts.tsx";

/** One chip of a thing's line: its glyph, its number (null: none), its words, and the page's attributes the desk's carries. */
export type LineChip = {
  readonly key: string;
  readonly glyph: GlyphName;
  readonly n: number | string | null;
  readonly tip: TipWords;
  readonly attrs: Readonly<Record<string, string>>;
  readonly field?: string;
  readonly tone?: "his" | "warn" | "exact";
};

/** The words a game's Block is said in (game.ts `GameWords.block`). */
type BlockWords = Parameters<typeof BLOCK_TIP>[1];

/**
 * A thing's chips in the desk's order (cage.tsx `ThingLine`): its Block, "in your cage", its push by its class's mark,
 * Cornered with the times it got out, its marks (Spooked, a prize, Hiding), its statuses (Starstruck, the Counting Man's
 * count), and while a card is held the card's pick and, last and so nearest the thing, what the card would make of it
 * (cage.tsx `breakPreview`): an exact break, the panic it adds, or the panic a calm leaves. The Fright alone is the
 * line's own dashed number.
 */
export function lineChips(x: CageThing, e: Pick<EnemyView, "block" | "statuses"> | null, block: BlockWords, pick: "runNow" | "lockOne" | null, preview: PlayPreview["things"][string] | null, calming = false): readonly LineChip[] {
  const fig = thingFigure(x.uid);
  const out: LineChip[] = [];
  if (e !== null && e.block > 0) out.push({ key: "block", glyph: "block", n: e.block, tip: BLOCK_TIP(e.block, block), attrs: {} });
  if (x.inCage) out.push({ key: "in-cage", glyph: "cage", n: null, tip: IN_CAGE_TIP, attrs: { "data-line-in-cage": fig }, tone: "his" });
  out.push({ key: "push", glyph: CLASS_GLYPH[x.cls], n: x.push, tip: { title: `Push: ${x.push}`, line: pushOfLine(x) }, attrs: {}, field: VALUE.thingPush(fig) });
  if (x.out > 0) out.push({ key: "cornered", glyph: "cornered", n: x.out, tip: { title: "Cornered", line: corneredLine(x.out) }, attrs: { "data-status-of": fig, "data-status": CORNERED }, field: VALUE.out(fig) });
  for (const m of x.marks) out.push({ key: `mark-${m.id}`, glyph: MARK_GLYPH[m.id], n: null, tip: { title: m.name, line: m.tip }, attrs: { "data-mark": m.id, "data-mark-of": fig } });
  for (const [id, n] of Object.entries((e?.statuses ?? {}) as Readonly<Record<string, number>>)) {
    const glyph = STATUS_GLYPH[id];
    if (n === 0 || id === CORNERED || glyph === undefined) continue;
    const counts = game.words?.statusCounts?.[id];
    out.push({ key: `status-${id}`, glyph, n: counts === "none" ? null : counts === "adds" ? `+${n}` : n, tip: statusWords(id, n), attrs: { "data-status-of": fig, "data-status": glyph } });
  }
  if (pick !== null) out.push({ key: "pick", glyph: "pick", n: null, tip: pickWords(pick), attrs: { "data-pick": pick, "data-pick-of": fig }, tone: "his" });
  const told = breakPreview(x, preview, calming);
  if (preview !== null && told !== null && told.mark !== "fright") {
    const tip = { title: told.title, line: told.line };
    const attrs = { "data-preview": "", ...(preview.inCage && !x.inCage ? { "data-runs-in": fig } : {}) };
    if (told.mark === "exact") out.push({ key: "forecast", glyph: "exact", n: null, tip, attrs, tone: "exact" });
    else if (told.mark === "panic") out.push({ key: "forecast", glyph: "panic", n: `+${told.added}`, tip, attrs, field: VALUE.panicAdded(fig), tone: "warn" });
    else out.push({ key: "forecast", glyph: "calm", n: preview.panic, tip, attrs, field: VALUE.panicAfter(fig) });
  }
  return out;
}

/** The rows a thing's column lists for its chips: each chip's words. */
export const chipRows = (chips: readonly LineChip[]): readonly Listed[] => chips.map((c) => ({ title: c.tip.title, line: c.tip.line }));
