// Words by the hand that plays (the YARD kit, last-train-phone, 2026-12-19): a sentence that names a mouse's gesture
// ("Drag a card", "Press it") says a finger's where the player last played by touch, and stays as it was for a mouse
// or the keys. "Drag", the caboose's count, is a word of the rules and never changes; only the gesture's words do.

import type { InputKind } from "../../../../packages/shell/src/app/input.ts";

/** A free flatcar's words: how a card is put on it, and what it does there. */
export const FREE_FLATCAR_LINE = {
  mouse: "Drag a card from your hand onto it.",
  touch: "Tap a card in your hand, then this carriage, or slide the card onto it.",
} as const;

/** A free flatcar's tooltip line for the hand that plays. */
export function freeFlatcarLine(kind: InputKind): string {
  return `${kind === "touch" ? FREE_FLATCAR_LINE.touch : FREE_FLATCAR_LINE.mouse} The card couples when you end the turn, then activates by itself as each turn starts.`;
}

/** A marked card's way back to the hand. */
export const TAKE_BACK = { mouse: "Press it to take it back, or drag it to another carriage.", touch: "Tap it to take it back, or slide it to another carriage." } as const;

/** What a hand card says while the game waits for you to choose a card from the hand. */
export const CHOOSE_LINE = { tap: "Tap it to choose it.", press: "Press it to choose it.", no: "You can't choose it now." } as const;

/**
 * What a card's tab in a phone's hand says: how it is taken from there. A finger's hold prints the card's own words under
 * it (ui/Tip.tsx `CardSection`), which the tab has no room for; a mouse's hover does not, so its line begins with them.
 * Regression (played at 844 by 390, 2026-12-22): a hold read "Play: Deal 6 damage." twice. `owes`: the health it takes
 * now (words.tsx `owesLine`), which its own words do not say. `known`: he has played cards before, and is told no more how.
 */
export const heldTabLine = (text: string, can: boolean, kind: InputKind, owes = "", known = false): string =>
  [kind === "touch" ? "" : text, owes, !can ? "It can't be played or laid now." : known ? "" : "Tap it, then where it goes, or slide it there."].filter((x) => x !== "").join(" ");

/**
 * A hand card's words for a finger (fight.tsx `handLine`'s, the tap first): how it is played (a tap on it, then a tap on
 * its foe or the open ground) and laid (the same onto a free flatcar), and once it is picked up, where to tap.
 */
export function touchHandLine(p: { readonly plays: number; readonly target: string | null; readonly lays: number; readonly aimed: boolean; /** Where it can be laid: "an empty carriage"; `any`, a loaded one too (Swing Coupling). */ readonly place: string; readonly any: boolean }, couples: string, highball: string): string {
  if (p.plays === 0 && p.lays === 0) return "It can't be played or laid now.";
  const at = p.plays === 0 ? null : p.target ?? "the open ground";
  const there = p.any ? "a carriage" : p.place;
  if (p.aimed) return `Now tap ${at ?? there}${at !== null && p.lays > 0 ? ` or ${there}` : ""}, or tap the card again to put it back.`;
  const play = at === null ? "" : `Tap it, then ${at}, to play it, or slide it there.`;
  const lay = p.lays === 0 ? "" : at === null ? `Tap it, then ${p.place}, or slide it there: ${couples}` : ` Or put it on ${p.place} the same way: ${couples}`;
  return `${play}${lay}${highball}`;
}
