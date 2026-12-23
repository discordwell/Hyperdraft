// The phone's own rules for the game's parts, drawn with the frame on every page: every thing whose tap says what it is (the
// forge's head, a gain's mark, the ending's counts, a run's line) is a finger's size; the stage's line at 13 px, over the
// stage's top, so the figures under it stay in sight on a phone's short stage.

import { TAP } from "./rect.tsx";

export const PHONE_CSS = [
  `[data-form="phone"] :is([data-rested], [data-kit-taken], [data-slept], [data-healed], [data-won-gold], [data-dug-metal], [data-paid], [data-gave-much], [data-count], [data-stat]) { min-height: ${TAP}px; min-width: ${TAP}px; justify-content: center; box-sizing: border-box; }`,
  // The forge's head never shrinks under its words: its least height stood in for its words' own in a short panel, and
  // its line lay over the first raise (verify-r1).
  `[data-form="phone"] [data-region="forge"] > [role="img"] { min-height: ${TAP}px; flex: none; }`,
  `[data-form="phone"] [data-phone-forge] [data-region="forge"] > [role="img"] { max-width: 146px; flex-wrap: nowrap; }`,
  `[data-form="phone"] [data-phone-forge] [data-region="forge"] > [role="img"] > span { white-space: normal; font-size: 12px; line-height: 1.25; }`,
  // The next fight's line, whose tap says what waits there.
  `[data-form="phone"] [data-next-fight] { min-height: ${TAP}px; }`,
  `[data-form="phone"] [data-stage-line] { justify-content: flex-start !important; }`,
  `[data-form="phone"] [data-region="ending"] { gap: 8px !important; padding: 8px 12px !important; }`,
  `[data-form="phone"] [data-region="ending"] > div { padding: 10px 16px !important; gap: 8px !important; }`,
  // A won run's wagers on a phone 300 px high (views.tsx `Ending`, its `low`): the slab is all the room over her belt.
  `[data-form="phone"] [data-region="ending"]:has(> [data-low]) { padding: 2px 4px !important; }`,
  `[data-form="phone"] [data-region="ending"] > [data-low] { padding: 6px 10px !important; gap: 6px !important; }`,
  `[data-form="phone"] [data-ending]:not(:has([data-region="deals"])) button { font-size: 14px !important; padding: 0 14px !important; }`,
  `[data-form="phone"] [data-region="ending"] p { font-size: 15px !important; }`,
  `[data-form="phone"] [data-stage-line] * { font-size: 13px !important; line-height: 1.3 !important; }`,
].join("\n");
