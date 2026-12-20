// Glyphs (DESIGN 7.4; L74, the owner 2026-12-04: "a bullet symbol and then 2x10 / Street Fighter style ... under your
// character"). On every recorded frame at every size: every intent chip is a glyph, and a hit chip shows its hit and,
// for more than one hit, how many; every status is a chip with its count, drawn under its owner. Read from frame facts
// of either version (screen.ts): on a shell page a chip with the engine's number shows it, and a status stands under
// its owner's plate.
//
// A chip may show no number when its glyph has none to show (an intent kept hidden, a turn spent hesitating): the
// facts carry no engine amount for a chip that is not a hit, so only a hit chip is held to its number here. Whether a
// shown number is the engine's is screen truth, another check. So may a status the game states on or off (its words'
// `statusCounts` "none", harness HV-c: beast's Starstruck, only-skating's Rattled and Slowed), drawn by its glyph
// alone: a chip that says so (`data-status-count` none, which the shell's status chip writes from `StatusChip.shown`)
// passes with no count, and any other status chip with no count fails as before (asks beast T7-onoff-starstruck,
// only-skating T7-onoff-count). A chip a client draws itself, apart from the shell's, must say it too, so the check's
// `needs` and the fault's fix name the attribute: beast's Starstruck, drawn by its own cage, still failed with the
// fix "draw a glyph and a number", which sent its lane toward a count the owner ruled out for a state on or off (asks
// beast T5-status-count, T7-shaken-count).

import type { Check, Fault } from "../types.ts";
import type { FrameFacts } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { screenOf } from "./screen.ts";

/** A chip drawn as words where a glyph and a number belong, and what mends it. */
export type GlyphProblem = { readonly message: string; readonly fix: string };

const AS_WORDS = "draw a glyph and a number; put the sentence behind a hover";

/**
 * A status chip with no count: its count drawn on it, or, for a status the game states on or off, the chip saying so.
 * The attribute is the page contract's (`yard/packages/shell/src/page.ts` `ATTR.statusCount`).
 */
const NO_COUNT =
  'draw its count on the chip; a status the game\'s words state on or off (`statusCounts` none) is drawn by its glyph alone, and its chip says so with `data-status-count="none"`, as the shell\'s `StatusChip` writes it from `StatusChip.shown` (`yard/packages/shell/src/ui/plate/PlateParts.tsx`)';

const NOT_UNDER = "draw the status chip under its owner";

/** What one page draws as words where a glyph and a number belong. */
export function glyphProblems(f: FrameFacts): readonly GlyphProblem[] {
  const s = screenOf(f);
  const out: GlyphProblem[] = [];
  const words = (message: string) => out.push({ message, fix: AS_WORDS });
  for (const intent of s.intents) {
    if (intent.chips.length === 0) words(`the intent of ${intent.of} has no chip`);
    for (const c of intent.chips) {
      if (c.glyph === null) words(`an intent chip of ${intent.of} has no glyph: "${c.text}"`);
      if (c.n !== null && !c.text.includes(String(c.n))) words(`a ${c.noun} of ${intent.of} does not show its ${c.nWord} ${c.n}: "${c.text}"`);
      if (c.n !== null && c.times !== null && c.times > 1 && !c.text.includes(String(c.times))) words(`a ${c.noun} of ${intent.of} does not show its ${c.times} ${c.timesWord}: "${c.text}"`);
    }
  }
  for (const st of s.statuses) {
    if (st.shown === null && st.count !== "none") out.push({ message: `the status ${st.status} of ${st.owner} shows no count`, fix: NO_COUNT });
    if (st.under !== null && st.under.length > 0) {
      const cx = st.box.x + st.box.w / 2;
      if (!st.under.some((o) => cx >= o.x - 1 && cx <= o.x + o.w + 1)) out.push({ message: `the status ${st.status} of ${st.ownerName} is not drawn under it`, fix: NOT_UNDER });
    }
  }
  return out;
}

const check: Check = {
  id: "screen.glyphs",
  rows: ["L74"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "an intent or status drawn as words; the fight reads" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.intent-as-words", "screen.status-without-count", "screen.v2-intent-as-words"],
  needs:
    'every status chip under a figure draws its count, but one the game\'s words state on or off (`Words.statusCounts` none), which draws its glyph alone and says so on the chip with `data-status-count="none"`; the shell\'s `StatusChip` (`yard/packages/shell/src/ui/plate/PlateParts.tsx`) writes it from `StatusChip.shown`, and a chip a client draws itself writes it too.',
  reads: ["facts"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let chips = 0;
    let statuses = 0;
    for (const page of got.set.pages()) {
      const s = screenOf(page.facts);
      chips += s.intents.reduce((n, i) => n + i.chips.length, 0);
      statuses += s.statuses.length;
      for (const p of glyphProblems(page.facts)) faults.push(pageFault("screen.glyph", page, p.message, "L74", p.fix));
    }
    return gateVerdict(check.id, ctx, got.set, faults, [`${chips} intent chips and ${statuses} status chips read`]);
  },
};

export default check;
