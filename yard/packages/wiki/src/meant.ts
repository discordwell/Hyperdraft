// The signs a page draws over a foe, as the wiki's tables of turns have them (registry.ts `Meant`): the page's own chips,
// each with its own sentence without the name of the move, and whose health its number takes.
//
// Browser-safe: it imports types only.

import type { Meant } from "./registry.ts";

/** A sign as a page draws it: what stands beside it, how often, and what is said where it is pointed at (the shell's `IntentChip`). */
export type SignChip = { readonly glyph: string; readonly n: number | null; readonly times: number; readonly tip: string };

const sentence = (tip: string, move: string): string => {
  const said = (tip.startsWith(`${move}: `) ? tip.slice(move.length + 2) : tip).trim();
  return `${said.charAt(0).toUpperCase()}${said.slice(1)}`;
};

/** What a page says beside a chip's own: `null` leaves the sign out of the wiki's table. */
export type More = Partial<Pick<Meant, "at" | "hurts" | "tone" | "say" | "n" | "times">>;

/** The chips of one move. A hit (`hit`) takes the player's health, unless `more` says otherwise of it. */
export function meantOf(chips: readonly SignChip[], move: string, more: (c: SignChip) => More | null = () => ({})): readonly Meant[] {
  return chips.flatMap((c): Meant[] => {
    const own = more(c);
    if (own === null) return [];
    const { glyph, n, times, tip } = c;
    return [{ glyph, n, times, say: sentence(tip, move), ...(glyph === "hit" ? { hurts: "you", tone: "hurts" } : {}), ...own }];
  });
}
