// The phone's own rules for the game's parts, drawn with the frame on every page: every thing whose tap says what it is (the
// forge's head, a gain's mark, the ending's counts, a run's line) is a finger's size; the stage's line at 13 px, over the
// stage's top, so the figures under it stay in sight on a phone's short stage.

import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { TAP } from "./rect.tsx";

/**
 * A marked word on a page is a finger high to a finger, as one in an explanation is (the shell's ui/Words.tsx `.kw-in`):
 * its line is 16 px, so a tap a little off it said nothing (the first act by finger, 2026-12-23). Opening
 * lines that scroll keep a word's reach inside its line's foot, which would be room to scroll into; the first morning's
 * three lines are cut at a finger's height, and a word there reaches to their foot.
 * On a card a word reaches no further to the right than itself. Regression (a run played by finger, 2026-12-24): what went
 * past a line's end counted as words too wide for the face, so a card with such a word last on a line, Set Aside's or Drive
 * Home's, was offered with no picture.
 */
const WORD_CSS = `[data-form="phone"] .kw:not(.kw-in, .kw-link) { position: relative; } [data-form="phone"] .kw:not(.kw-in, .kw-link)::after { content: ""; position: absolute; inset: -14px -6px; } [data-form="phone"] .card-text .kw::after { right: 0; } [data-form="phone"] [data-opening-lines=""] .kw::after { bottom: 0; } [data-form="phone"] [data-opening-lines="morning"] .kw::after { bottom: -28px; } [data-pair-says="finger"] .kw { pointer-events: auto; }`;

export const PHONE_CSS = [
  `[data-form="phone"] :is([data-kit-taken], [data-slept], [data-healed], [data-won-gold], [data-won-ore], [data-gave-much], [data-count], [data-stat]) { min-height: ${TAP}px; min-width: ${TAP}px; justify-content: center; box-sizing: border-box; }`,
  // The forge's head never shrinks under its words: its least height stood in for its words' own in a short panel, and
  // its line lay over the first raise (verify-r1).
  `[data-form="phone"] [data-region="forge"] > [role="img"] { min-height: ${TAP}px; flex: none; }`,
  `[data-form="phone"] [data-phone-forge] [data-region="forge"] > [role="img"] { max-width: 146px; flex-wrap: nowrap; }`,
  `[data-form="phone"] [data-phone-forge] [data-region="forge"] > [role="img"] > span { white-space: normal; font-size: ${asText(12)}; line-height: 1.25; }`,
  // The next fight's line, whose tap says what waits there.
  `[data-form="phone"] [data-next-fight] { min-height: ${TAP}px; }`,
  `[data-form="phone"] [data-stage-line] { justify-content: flex-start !important; }`,
  `[data-form="phone"] [data-region="ending"] { gap: 8px !important; padding: 8px 12px !important; }`,
  // Not the picture behind them. Regression (a player by finger, 2026-12-28): the credits' had a dark strip along the top and the left.
  `[data-form="phone"] [data-region="ending"] > div:not([data-region="backdrop"]) { padding: 10px 16px !important; gap: 8px !important; }`,
  // A won run's wagers on a phone 300 px high (views.tsx `Ending`, its `low`): the slab is all the room over her belt.
  `[data-form="phone"] [data-region="ending"]:has(> [data-low]) { padding: 2px 4px !important; }`,
  `[data-form="phone"] [data-region="ending"] > [data-low] { padding: 6px 10px !important; gap: 6px !important; }`,
  `[data-form="phone"] [data-ending] [data-region="why-lost"] button { font-size: ${asText(14)} !important; padding: 0 14px !important; }`,
  `[data-form="phone"] [data-region="ending"] p { font-size: ${asText(15)} !important; }`,
  // Three wagers on the lowest phone with the words at their largest need all of its height, or the ways on go down under her belt.
  `[data-form="phone"] [data-region="ending"] > [data-low]:has([data-deal]) { padding: 2px 10px !important; gap: 3px !important; }`,
  // On the slab the line that says there is no room for a run has the page's own one line, whatever size the words have.
  `[data-form="phone"] [data-region="ending"] :is([data-low], [data-ending="credits"]) [data-region="keep-refused"] > p { font-size: 14px !important; text-wrap: nowrap !important; }`,
  `[data-form="phone"] [data-stage-line] * { font-size: ${asText(13)} !important; line-height: 1.3 !important; }`,
  // The dark foot of an explanation's two stones lay on the tops of its first line. Regression (a phone's explanations held
  // through, 2026-12-24).
  `[data-form="phone"] [data-tip-head] { padding-bottom: 5px !important; }`,
  WORD_CSS,
].join("\n");
