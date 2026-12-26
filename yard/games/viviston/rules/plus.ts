// Whether a part was made better, seen wherever its name stands.
// The owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not. Little + next to the card title!" Exact wish: it stays through later changes.

import type { Way } from "./types.ts";

/** One way made better: +. Both ways: ++. As it was taken: nothing. */
export type Plus = "" | "+" | "++";
/** The sign behind the name of a part. A fight keeps both ways in `way`, a deck in `both`. */
export const plusOf = ({ way, both }: { readonly way?: Way | "both" | null | undefined; readonly both?: true | undefined }): Plus => (way == null ? "" : way === "both" || both === true ? "++" : "+");

/** A part that was made better gets 1 stronger every so many days: it is what time buys on the road (asked for so by the lead, 2026-12-26). */
export const FEEDS = 10;
export const grewBy = (c: { readonly fed?: number | undefined }): number => Math.floor((c.fed ?? 0) / FEEDS);

/** Words in which parts are named, in pieces, so that the sign can have a colour of its own: a word that has one stands by itself, with its sign. A number that is gained ("+9") has none. */
export function signed(text: string): readonly { readonly text: string; readonly plus: Plus }[] {
  const all: { text: string; plus: Plus }[] = []; let from = 0;
  for (const m of text.matchAll(/(\S*[^\s+])(\+{1,2})(?!\w)/g)) { all.push({ text: text.slice(from, m.index), plus: "" }, { text: m[1]!, plus: m[2] as Plus }); from = m.index + m[0].length; }
  return [...all, { text: text.slice(from), plus: "" as const }].filter((q) => q.text !== "");
}
