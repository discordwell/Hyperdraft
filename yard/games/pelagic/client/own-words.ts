// The words that are this game's own, which nobody knows from elsewhere: Shoal, Stung, Rise. A tooltip explains them
// (meant.ts), and they alone are bold on a card; "joins", "strikes" and "follower" read as the sentence they stand in. It is a
// list, because how many cards carry a word does not tell: Vent stands on 18 of 177 and Stung on 16, kin on 9 and mana on 11.

import { TERM } from "../content/term-ids.ts";

/** By term id, the first to be said where a tooltip has not room for all. */
export const OWN_WORDS: readonly string[] = [TERM.shoal, TERM.stung, TERM.rise, TERM.guest, TERM.act, TERM.young, TERM.through, TERM.quick, TERM.dazzled, TERM.gulp, TERM.vent, TERM.fry, TERM.pup, TERM.ghost, TERM.held, TERM.shell, TERM.glow, TERM.drift, TERM.heat, TERM.copy, TERM.look, TERM.stones, TERM.ink];

const OWN: ReadonlySet<string> = new Set(OWN_WORDS);

/** Whether a term (packages/wiki `CompiledTerm.id`) is one of them. */
export const isOwnWord = (id: string): boolean => OWN.has(id);
