// What the marked words of a card mean, for the tooltip of the card itself. Nobody aims at a word of 16 px to have it
// explained: they point at the card. In the hand (hand.tsx) that stands over how it is played; wherever a card is only read,
// offered, bought, practised or left at home it is all the tooltip says, for the rest is seen. Regression (a stranger's
// whole run, 2026-12-23): "Buy Krill: 50 catch. It joins the gang's deck." stood there, and what Shoal and fry are did not.

import type { TipExtra, TipProps } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import type { CompiledTerms } from "../../../packages/wiki/src/registry.ts";
import { findTerms } from "../../../packages/wiki/src/registry.ts";
import { EVERYDAY } from "../content/everyday.ts";
import { moreOf } from "../content/more.ts";
import { withPlus } from "../mechanics/fall/say.ts";
import { THING } from "./shape.tsx";

/** Each term a card's words name, in their order: its line, "Vent 2" with the card's own number. */
function linesOf(terms: CompiledTerms, text: string): ReadonlyMap<string, string> {
  const lines = new Map<string, string>();
  for (const { term, start, end } of findTerms(terms, text)) {
    const n = /^\D*?\s(\d+)/.exec(text.slice(start, end + 4))?.[1];
    const says = `${term.name}: ${term.short}`;
    // Of "Vent all the food" no number is said: "Vent: Burn up food out of the heap."
    if (!lines.has(term.id)) lines.set(term.id, n === undefined ? says.replace(/^([^:]*) N:/, "$1:").replace("Burn up to N food", "Burn up food") : says.replace(/\bN\b/g, n));
  }
  return lines;
}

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

/** How many lines they may take in a tooltip, how wide it is for them, and about how many letters stand on one. */
const [LINES, WIDE, LETTERS] = [5, 400, 41];

/** What the words that are a card's own mean, a line each, as many as are read at a glance: keywords and marks before the rest. "" for a card with none. */
function ownWords(terms: CompiledTerms | null, text: string): string {
  if (terms === null) return "";
  const was = SAYS.get(text);
  if (was !== undefined) return was;
  const own = [...linesOf(terms, text)].filter(([id]) => !EVERYDAY.has(id));
  const rare = ([id]: readonly [string, string]): boolean => ["keyword", "status"].includes(terms.byId.get(id)!.kind);
  const says = new Set<string>();
  let room = LINES;
  for (const [id, line] of [...own.filter(rare), ...own.filter((x) => !rare(x))]) {
    const takes = Math.ceil(line.length / LETTERS);
    if (says.size > 0 && takes > room) continue;
    says.add(id);
    room -= takes;
  }
  const all = own.filter(([id]) => says.has(id)).map(([, line]) => line).join("\n");
  SAYS.set(text, all);
  return all;
}
const SAYS = new Map<string, string>();

/** A card by its name, and how often it is practised. */
type Named = { readonly name: string; readonly tier?: number };
/** What a card is called wherever its name stands without its face: with its + once it is practised (mechanics/fall/say.ts `withPlus`; the owner, 2026-12-24). */
export const called = (c: Named): string => withPlus(c.name, c.tier);

/**
 * The tooltip of a card that is read: what its own words mean, under its name; none for one with no such word, but held
 * (a right click, a finger) with the way to its page. `title`: what a press on it does, where the page does not show that.
 * `small`: its face is too small to read, and its words come first. `why`: why it does nothing now, where it has no such words: a press on it says that too. `also`: what comes with it. `extra`: what is drawn under them.
 */
export function useCardTip(card: Named & { readonly card: string; readonly text: string }, o: { readonly title?: string; readonly small?: boolean; readonly why?: string; readonly also?: string; readonly extra?: TipExtra } & Pick<NonNullable<Parameters<typeof useTip>[1]>, "focusOpens" | "focusable" | "acts" | "hovers"> = {}): TipProps {
  const { title, small = false, why = "", also = "", extra, ...opts } = o;
  const own = ownWords(useTerms(), card.text);
  const line = [small ? card.text : "", own || why, moreOf(THING.card(card.card)), also].filter((x) => x !== "").join("\n");
  return useTip({ title: title ?? called(card), line, extra: { key: "", node: null, wide: WIDE, ...extra } }, { hovers: line !== "" || title !== undefined, ...opts, page: THING.card(card.card) });
}
