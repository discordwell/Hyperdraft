// One meaning, one drawing; one drawing, one meaning (row LN617, the owner, 2026-12-19: "The symbols should be clear.
// The symbols should be the same symbol as the trick: a flip could be a halfpipe symbol and a spin could be a little
// circle or an arrow circle. It needs to be visually less confusing."). The fault it was made for: Only Skating drew an
// open hand both for a kind of trick and for a foe's intent.
//
// What it reads, from the facts step's explanation pass (loops/explain-facts.ts) on every frame of the run at 1440 by
// 900, each symbol drawn in the game's regions (packages/shell/gfx/marks.ts): a glyph (`svg[data-glyph]`, read by its
// shapes, its paint and names left out), a small picture (an `img` up to 64 px, read by its source) or a sprite (a
// background picture up to 64 px, read by its url and its place on the sheet), with what it stands for, read from the
// nearest anchor round it (marks.ts `symbolMeaning`): a term (a word, a status chip, a thing that is a term, an intent
// or a tip whose title names a term), a thing's page, a foe's intent by the word it says, and a glyph on a card face by
// the name the game gives it (the face's picture where it has no art: it says what the card does), else the card's kind;
// words that say one act are one (an Attack card's hit and a foe's Hit). A tip whose title names no term says no
// meaning (its words say more than its symbol: beast draws a foe's "Push: 4" with the foe's class), nor does one of
// several symbols in one anchor.
//
// - a meaning drawn two ways or more anywhere in the game: `screen.symbol-two-drawings`;
// - a drawing standing for two meanings or more: `screen.symbol-two-meanings`.
//
// What it cannot read: what a canvas draws (a stage's pictures are no element; their count is said), and a symbol drawn
// as a text character (it cannot be told from a word). A game whose pages draw no symbol with a meaning passes with one
// plain finding, `screen.no-symbols`.

import type { CompiledTerms } from "../../../packages/wiki/src/registry.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import type { MarksFrame } from "../../../packages/shell/gfx/marks.ts";
import { symbolClashes } from "../../../packages/shell/gfx/marks.ts";
import type { Check, Fault } from "../types.ts";
import { termsFor } from "../wiki/terms-read.ts";
import { tally } from "./facts.ts";
import { explainVerdict, noExplain, note, openExplain } from "./explain.ts";

const ROW = "LN617";

/** The term a title names whole, any case, its count dropped ("Cracks 2" names Cracks), as the shell's `termNamed`. */
export function termNamer(terms: CompiledTerms | null): (title: string) => string | null {
  if (terms === null) return () => null;
  return (title) => {
    const w = title.replace(/\s+\d+$/, "").trim().toLowerCase();
    return terms.terms.find((t) => t.name.toLowerCase() === w || (t.forms ?? []).some((f) => f.toLowerCase() === w))?.id ?? null;
  };
}

const frames3 = (fs: readonly string[]): string => `${fs.slice(0, 3).join(", ")}${fs.length > 3 ? ` and ${fs.length - 3} more` : ""}`;

/** The two halves' faults over the frames' symbols. */
export function symbolFaults(frames: readonly Pick<MarksFrame, "frame" | "marks">[], named: (title: string) => string | null): { readonly faults: Fault[]; readonly read: ReturnType<typeof symbolClashes>["read"] } {
  const c = symbolClashes(
    frames.map((f) => ({ frame: f.frame, symbols: f.marks.symbols })),
    named,
  );
  const faults: Fault[] = [
    ...c.meanings.map((m): Fault => ({ code: "screen.symbol-two-drawings", path: m.drawn[0]!.frames[0] ?? "-", message: `${m.meaning} is drawn ${m.drawn.length} ways: ${m.drawn.map((d) => `${d.name} (${d.how}) on ${frames3(d.frames)}`).join("; ")}`, row: ROW, fix: "draw one meaning with one symbol everywhere: one glyph for the term, the kind or the intent, wherever it is shown" })),
    ...c.drawings.map((d): Fault => ({ code: "screen.symbol-two-meanings", path: d.meanings[0]!.frames[0] ?? "-", message: `the drawing ${d.name} stands for ${d.meanings.length} meanings: ${d.meanings.map((m) => `${m.meaning} on ${frames3(m.frames)}`).join("; ")}`, row: ROW, fix: "give each meaning a symbol of its own: a kind of card and a foe's intent never share one" })),
  ];
  return { faults, read: c.read };
}

const check: Check = {
  id: "screen.one-symbol-a-kind-everywhere",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a symbol that says two things; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.term-two-glyphs", "screen.glyph-two-meanings"],
  reads: ["facts"],
  needs: "a client that draws each symbol inside the anchor of what it means (a term's word or chip, a thing's data-thing, a card's kind, a foe's intent), one symbol for each meaning",
  async run(_game, ctx) {
    const got = await openExplain(ctx);
    if ("state" in got) return noExplain(check, ctx, got);
    const { index } = got.set;
    const t = await termsFor(ctx);
    const r = symbolFaults(index.frames, termNamer(t.terms === null ? null : compileTerms(t.terms, t.title)));
    const canvases = index.frames.filter((f) => f.marks.canvases > 0).length;
    const notes = r.read.meant === 0 ? [note("screen.no-symbols", got.set.dir, `no page of the ${index.frames.length} read draws a symbol with a meaning (a glyph, a small picture or a sprite inside a term's, a thing's, a card kind's or an intent's anchor), so no symbol is held to one meaning`, ROW, "draw each symbol inside the anchor of what it means")] : [];
    const said = [
      `symbols read: ${Object.entries(r.read.hows).map(([k, n]) => `${n} ${k === "svg" ? "glyphs by their shapes" : k === "img" ? "pictures by their source" : "sprites by their url and place"}`).join(", ") || "none"}; ${r.read.meant} with a meaning, ${r.read.unmeant} in no anchor`,
      `not read: what a canvas draws (${canvases} frame${canvases === 1 ? " draws" : "s draw"} one), and symbols drawn as text characters`,
      ...(r.faults.length === 0 ? [] : [`by code: ${tally(r.faults.map((f) => f.code))}`]),
    ];
    return explainVerdict(check, ctx, got.set, r.read.meant, r.faults, notes, said, []);
  },
};

export default check;
