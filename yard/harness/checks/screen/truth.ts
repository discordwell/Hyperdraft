// Screen truth (the second game's slice, 2026-12-09, ask T7-screen-truth): what a page draws held to what the state
// holds, where `screen.glyphs` reads only what is drawn. Its verifier dropped a figure's status chips, drew a lost move
// as the move, set an intent's number one off and drew a laid card as a lift no rule allowed, and every check passed.
//
// The facts carry, beside what is drawn, what the state holds (loops/held.ts): the page's legal action keys, and each
// figure's statuses and intent, from the game (a shell page's `__yard.facts().figures`, by the ids its plates and intent
// rows carry) or, on the first game's own client, from the chassis's observation. Three faults:
//
// - a status the state holds (any count but 0) that the page does not draw under its figure, or draws with another count;
// - an intent the state holds that is not drawn, or whose numbers differ in count, value or times (a hidden intent is
//   held as unread and needs only its row); on a shell page also a chip whose glyph the state does not hold, or a held
//   chip not drawn;
// - a control drawn enabled with an action key (`data-action-key`) that is not one of the page's legal keys.
//
// Statuses and intents are read on a fight at rest; controls on every page. A page whose facts say nothing of the
// state (no hooks, or a game that states no figures) is counted as not compared, and the check says how many.

import type { FrameFacts } from "./facts.ts";
import { isV2, screenOf } from "./screen.ts";

/** An intent chip as the state holds it: its glyph (a shell game's glyph id; the chassis's part on the first game's client), number and times. */
export type HeldChip = { readonly glyph: string; readonly n: number | null; readonly times: number };

/** A figure as the state holds it, by the id its plate, status chips and intent row carry. */
export type FigureHeld = {
  readonly figure: string;
  /** Every status by its id (`data-status`), with its count; a count of 0 is not held. */
  readonly statuses: Readonly<Record<string, number>>;
  /** Its intent, or null when it has none. `unread`: the intent is hidden from the player, drawn as one stamp. */
  readonly intent: { readonly unread: boolean; readonly chips: readonly HeldChip[] } | null;
};

/** What a fact file says the state holds: null where it says nothing. */
export function heldOf(f: FrameFacts): { readonly legal: readonly string[] | null; readonly figures: readonly FigureHeld[] | null } {
  const x = f as FrameFacts & { readonly legal?: readonly string[] | null; readonly held?: readonly FigureHeld[] };
  const figures = isV2(f) ? ((f.game as { readonly figures?: readonly FigureHeld[] } | null)?.figures ?? null) : (x.held ?? null);
  return { legal: x.legal ?? null, figures };
}

const chipText = (c: { readonly n: number | null; readonly times: number | null }): string => (c.times !== null && c.times > 1 ? `${c.times}×${c.n}` : String(c.n));

/** The page's faults: each a sentence naming the figure or control. */
export function truthProblems(f: FrameFacts): string[] {
  const s = screenOf(f);
  const { legal, figures } = heldOf(f);
  const out: string[] = [];
  if (legal !== null)
    for (const c of s.controls) {
      const key = c.attrs["action-key"];
      if (key === undefined || !c.shown || c.disabled || c.ariaDisabled || c.inert) continue;
      if (!legal.includes(key)) out.push(`the control ${c.id} is drawn to take ${key}, which is not a legal action here`);
    }
  if (figures === null || !s.fight) return out;
  for (const h of figures) {
    for (const [status, n] of Object.entries(h.statuses)) {
      if (n === 0) continue;
      const drawn = s.statuses.filter((x) => x.owner === h.figure && x.status === status);
      if (drawn.length === 0) out.push(`the status ${status} ${n} of ${h.figure} is held and not drawn`);
      else if (drawn.every((x) => x.shown !== null && x.shown !== Math.abs(n))) out.push(`the status ${status} of ${h.figure} is drawn as ${drawn[0]!.shown}, and the state holds ${n}`);
    }
    if (h.intent === null) continue;
    const row = s.intents.find((i) => i.of === h.figure);
    if (row === undefined) {
      out.push(`the intent of ${h.figure} is held and not drawn`);
      continue;
    }
    if (h.intent.unread) continue;
    const held = h.intent.chips.filter((c) => c.n !== null);
    const drawn = row.chips.filter((c) => c.n !== null);
    const differs = held.length !== drawn.length || held.some((c, i) => drawn[i]!.n !== c.n || (c.times > 1 && drawn[i]!.times !== c.times));
    if (differs) out.push(`the intent of ${h.figure} holds ${held.map(chipText).join(", ") || "no number"} and draws ${drawn.map(chipText).join(", ") || "no number"}`);
    if (s.version === 2) {
      const heldGlyphs = h.intent.chips.map((c) => c.glyph);
      for (const c of row.chips) if (c.glyph !== null && !heldGlyphs.includes(c.glyph)) out.push(`the intent of ${h.figure} draws a ${c.glyph} chip the state does not hold`);
      const drawnGlyphs = row.chips.map((c) => c.glyph);
      for (const g of heldGlyphs) if (!drawnGlyphs.includes(g)) out.push(`the intent of ${h.figure} holds a ${g} chip that is not drawn`);
    }
  }
  return out;
}
