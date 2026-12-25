// Why a card cannot be played, as a player's screen says it: in at most six plain words, beside the card. The core gives
// the reason as a sentence, for the text game, with the rule it follows at its end, " (rule 71)"; a screen names no rule's
// number (WORDS rule 7). Regression (the Her Mark 4b look, finding 2): Act 2's first case, Section Four, has no enemies,
// and every attack in a fresh hand said "it targets an enemy and none is on the board (rule 71)".

import type { CardView, HandCardView } from "@yard/core";
import { cardNow, cardWords } from "../shared/ui/card/words.ts";

/** The core's reason without the rule it cites at its end. */
export function plainWhy(why: string): string {
  return why.replace(/ \(rules? [^()]*\)$/, "");
}

/** Every reason the core gives in this game (engine/encounter.ts `cannotPlay`, and the drink's and the rooms' own), and what the page says of it. */
const SAID: readonly (readonly [RegExp, string])[] = [
  [/^it is not your turn$/, "It is not your turn."],
  [/^finish the choice on the screen first$/, "Finish the choice first."],
  [/^finish the scry first$/, "Finish the scry first."],
  [/^take one of the cards you look at first$/, "Take one of the cards first."],
  [/^you have played \d+ cards this turn$/, "No more plays this turn."],
  [/^it is not in your hand$/, "It is not in your hand."],
  [/^it has been played this turn$/, "Already played this turn."],
  [/^Junk cannot be played$/, "Junk cannot be played."],
  [/^it cannot be played$/, "It cannot be played."],
  [/^it costs (\d+) energy to hit and you have \d+$/, "It costs $1 to hit now."],
  [/^it costs (\S+)(?: energy)? and you have (\S+)$/, "It costs $1, you have $2."],
  [/^it needs a target, and none can be aimed at now$/, "Nobody can be aimed at now."],
  [/^there is nobody here he can take$/, "Nobody here he can take."],
  [/^nobody can get you out of this one$/, "Nobody gets you out of this."],
  [/^you refuse another drink at Drunk \d+$/, "You are too drunk to drink."],
  [/^nobody here has enough health to pin it on$/, "Nobody here has enough health."],
  [/^you have used some of your spend limit this turn$/, "You have already spent this turn."],
  [/^you can spend nothing this turn anyway$/, "You cannot spend this turn anyway."],
  [/^It is being read out\..*$/, "It is being read out."],
];

/** The core's reasons that are nobody to play it on. */
const NOBODY = /^(?:it targets an enemy|it needs a target|nobody )/;

/**
 * A hand card's explanation, and first why it cannot be played where there is nobody to play it on: its cost and its marks
 * are on its face, and this is not. Regression (six fights on Hard, 2026-12-25): Hush Money at the Toll.
 */
export function handWords(face: CardView | HandCardView, paired: boolean, mark?: { readonly title: string; readonly line: string }) {
  const words = cardWords(face, cardNow(face, paired), mark);
  return "why" in face && face.why !== null && NOBODY.test(face.why) ? { ...words, line: `${cannotPlay(face)} ${words.line}` } : words;
}

/** Why this card cannot be played now. */
export function cannotPlay(face: Pick<HandCardView, "why" | "type"> | null): string {
  if (face === null || face.why === null) return "You cannot play this now.";
  const why = plainWhy(face.why);
  // One word for it would be wrong of half of them: a blow wants somebody to hit, the rest somebody to work on.
  if (why === "it targets an enemy and none is on the board") return face.type === "attack" ? "Nobody to hit." : "Nobody here to use it on.";
  for (const [is, said] of SAID) if (is.test(why)) return why.replace(is, said);
  return `${why.charAt(0).toUpperCase()}${why.slice(1).replace(/\.$/, "")}.`;
}
