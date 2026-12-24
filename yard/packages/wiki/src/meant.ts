// The signs a page draws over a foe, as the wiki's tables of turns have them (registry.ts `Meant`): the page's own chips,
// each with its own sentence without the name of the move, and whose health its number takes.
//
// Browser-safe: it imports types only.

import type { TurnSign } from "./entries.ts";
import type { Meant } from "./registry.ts";

/** A sign over a foe as the wiki's tables of turns hold it, and its table of the page one was on. */
export const signOf = ({ glyph, n, times, say, at, tone }: Meant): TurnSign => ({
  sign: glyph, ...(n === null ? {} : { n: String(n) }), ...(times > 1 ? { times } : {}), ...(at === undefined ? {} : { at }), say, ...(tone === undefined ? {} : { tone }),
});

/** A sign as a page draws it: what stands beside it, how often, and what is said where it is pointed at (the shell's `IntentChip`). */
export type SignChip = { readonly glyph: string; readonly n: number | null; readonly times: number; readonly tip: string };

const sentence = (tip: string, move: string): string => {
  const said = (tip.startsWith(`${move}: `) ? tip.slice(move.length + 2) : tip).trim();
  return `${said.charAt(0).toUpperCase()}${said.slice(1)}`;
};

const TIMES = ["", "", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times", "nine times"];
/** A blow in the wiki's words, one for every game: "Hits you for 6, twice." */
export const hitsYou = (n: number, times: number, next = false): string => `Hits you for ${n}${times > 1 ? `, ${TIMES[times] ?? `${times} times`}` : ""}${next ? " next turn" : ""}.`;
/** What a page says of a blow after its number: "17 damage, twice. Gains 4 Block." */
const after = (tip: string): string => /[.] ([A-Z].*)$/.exec(tip)?.[1]?.replace(/^/, " ") ?? "";

/** What a page says beside a chip's own: `null` leaves the sign out of the wiki's table. */
export type More = Partial<Pick<Meant, "at" | "hurts" | "tone" | "say" | "n" | "times">>;

/** The chips of one move. A hit (`hit`) takes the player's health and says so in every game's one sentence, unless `more` says otherwise of it. */
export function meantOf(chips: readonly SignChip[], move: string, more: (c: SignChip) => More | null = () => ({})): readonly Meant[] {
  return chips.flatMap((c): Meant[] => {
    const own = more(c);
    if (own === null) return [];
    const { glyph, n, times, tip } = c;
    return [{ glyph, n, times, say: sentence(tip, move), ...(glyph === "hit" ? { hurts: "you", tone: "hurts", ...(n === null ? {} : { say: `${hitsYou(n, times)}${after(tip)}` }) } : {}), ...own }];
  });
}
