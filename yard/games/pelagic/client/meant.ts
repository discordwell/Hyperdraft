// What the marked words of a card mean, for the tooltip of the card itself. Nobody aims at a word of 16 px to have it
// explained: they point at the card. In the hand (hand.tsx) that stands over how it is played; wherever a card is only read,
// offered, bought, practised or left at home it is all the tooltip says, for the rest is seen. Regression (a stranger's
// whole run, 2026-12-23): "Buy Krill: 50 catch. It joins the gang's deck." stood there, and what Shoal and fry are did not.

import type { TipExtra, TipProps } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import type { CompiledTerms } from "../../../packages/wiki/src/registry.ts";
import { findTerms } from "../../../packages/wiki/src/registry.ts";
import { TERM } from "../content/term-ids.ts";
import { THING } from "./shape.tsx";

/** Each term a card's words name, in their order: its line, "Vent 2" with the card's own number. */
function linesOf(terms: CompiledTerms, text: string): ReadonlyMap<string, string> {
  const lines = new Map<string, string>();
  for (const { term, start, end } of findTerms(terms, text)) {
    const n = /^\D*?\s(\d+)/.exec(text.slice(start, end + 4))?.[1];
    if (!lines.has(term.id)) lines.set(term.id, n === undefined ? `${term.name}: ${term.short}` : `${term.name}: ${term.short}`.replace(/\bN\b/g, n));
  }
  return lines;
}

/** Words that stand on every other card, and in the water itself: pointed at, each says what it means. */
const EVERYDAY: ReadonlySet<string> = new Set([TERM.creature, TERM.follower, TERM.kin, TERM.hunter, TERM.foe, TERM.body, TERM.size, TERM.floor, TERM.join, TERM.sink, TERM.leave, TERM.fall, TERM.strike, TERM.trick, TERM.source, TERM.mana, TERM.spent, TERM.draw, TERM.round]);

/** What the marked words of a card in the hand mean, a line each, over how it is played: three that are its own, or two of every day where it has none. */
export function meant(terms: CompiledTerms | null, text: string): string {
  if (terms === null) return "";
  const was = MEANT.get(text);
  if (was !== undefined) return was;
  const lines = [...linesOf(terms, text)];
  const own = lines.filter(([id]) => !EVERYDAY.has(id)).slice(0, 3);
  const all = (own.length > 0 ? own : lines.slice(0, 2)).map(([, line]) => `${line}\n`).join("");
  MEANT.set(text, all);
  return all;
}
const MEANT = new Map<string, string>();

/** The words only some cards carry and nobody knows from elsewhere, the first to be said where there is not room for all. */
const OWN = [TERM.shoal, TERM.stung, TERM.rise, TERM.guest, TERM.act, TERM.young, TERM.through, TERM.quick, TERM.dazzled, TERM.gulp, TERM.vent, TERM.fry, TERM.pup, TERM.ghost, TERM.held, TERM.shell, TERM.glow, TERM.drift, TERM.heat, TERM.copy, TERM.grows, TERM.look, TERM.stones, TERM.ink] as const;
/** How many lines they may take in a tooltip, how wide it is for them, and about how many letters stand on one. */
const [LINES, WIDE, LETTERS] = [5, 400, 41];

/** What the words that are a card's own mean, a line each, as many as are read at a glance; "" for a card with none. */
export function ownWords(terms: CompiledTerms | null, text: string): string {
  if (terms === null) return "";
  const was = SAYS.get(text);
  if (was !== undefined) return was;
  const lines = linesOf(terms, text);
  const says = new Set<string>();
  let room = LINES;
  for (const id of OWN) {
    const takes = Math.ceil((lines.get(id)?.length ?? 0) / LETTERS);
    if (takes === 0 || (says.size > 0 && takes > room)) continue;
    says.add(id);
    room -= takes;
  }
  const all = [...lines].filter(([id]) => says.has(id)).map(([, line]) => line).join("\n");
  SAYS.set(text, all);
  return all;
}
const SAYS = new Map<string, string>();

/**
 * The tooltip of a card that is read: what its own words mean, under its name; none for one with no such word, but held
 * (a right click, a finger) with the way to its page. `title`: what a press on it does, where the page does not show that.
 * `small`: its face is too small to read, and its words come first. `why`: why it does nothing now, where it has no such words: a press on it says that too. `extra`: what is drawn under them.
 */
export function useCardTip(card: { readonly card: string; readonly name: string; readonly text: string }, o: { readonly title?: string; readonly small?: boolean; readonly why?: string; readonly extra?: TipExtra } & Pick<NonNullable<Parameters<typeof useTip>[1]>, "focusOpens" | "focusable" | "acts"> = {}): TipProps {
  const { title, small = false, why = "", extra, ...opts } = o;
  const own = ownWords(useTerms(), card.text);
  const line = [small ? card.text : "", own || why].filter((x) => x !== "").join("\n");
  return useTip({ title: title ?? card.name, line, extra: { key: "", node: null, wide: WIDE, ...extra } }, { ...opts, page: THING.card(card.card), hovers: line !== "" || title !== undefined });
}
