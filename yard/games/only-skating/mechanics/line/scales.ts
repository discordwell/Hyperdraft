// What a card grows with (core `scales`; `mechanic.scales`, `mechanic.scales-said`): its reader's count and its clauses',
// by the names the registry gives them (`effects.ts` `COUNTS`), and nothing for a card that counts nothing. The words a
// card says a count with are in the same row, so the statement and the card's words read one table; `SCALES_SAID` is that
// table as the plan states it (bible/plan.ts `scalesSaid`).

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { CardLine, CountKey } from "../types.ts";
import { cardFxOf, cardLineOf } from "./data.ts";
import { COUNTS, fxScales } from "./effects.ts";

/** Each count's name in `scales`. */
export const scaleOf = (k: CountKey): string => COUNTS[k].scale;

/** Each count by its name in `scales`, with the words a card says it with: a phrase, or a pattern where a sentence may open on it. */
export const SCALES_SAID: Readonly<Record<string, string | RegExp>> = Object.fromEntries(
  (Object.keys(COUNTS) as CountKey[]).map((k) => {
    if (k === "spent") return [COUNTS[k].scale, /\bfor (?:each(?=[.,]|$)|each card(?! left)|every \d+\b(?! (?:Block you hold|spins in your line)))|\bthat (?:many|much)\b(?! coin)/i];
    // Coin for a wound is said as one amount.
    if (k === "lost") return [COUNTS[k].scale, /\bfor each health you lose\b|\bthat much coin\b/i];
    if (k === "spins") return [COUNTS[k].scale, /\bfor each spin in (?:your line|it)\b|\bfor every \d+ spins in your line\b/i];
    // A sentence that has just named the line says "it".
    if (k === "tricksInLine") return [COUNTS[k].scale, /\bfor each trick in (?:the line|it)\b/i];
    // What is put on the bar for each thing there names it once: "put a spin in your line for each grind in it".
    // And where the whole bar has just been made one kind: "turn every symbol in your line into grinds, each adding 1 to the multiplier".
    if (k === "flips" || k === "grinds" || k === "hands") {
      const one = COUNTS[k].said.replace(/^for each | in your line$/g, "");
      return [COUNTS[k].scale, new RegExp(`\\bfor each ${one} in (?:your line|it)\\b|\\byour line into ${one}s, each\\b`, "i")];
    }
    if (k === "block") return [COUNTS[k].scale, /\b(?:the|\d+) Block you hold\b|\bdouble your Block\b/i];
    return [COUNTS[k].scale, COUNTS[k].noun === true ? new RegExp(`\\b${COUNTS[k].said}\\b`, "i") : COUNTS[k].said];
  }),
);

/** The counts a card's line data grows with, its reader's first; none for a card that counts nothing. */
export function dataScales(d: CardLine | null): readonly string[] {
  if (d === null) return [];
  return [...new Set([...(d.reader === undefined ? [] : [COUNTS[d.reader.count].scale]), ...fxScales((d.fx ?? []).flat())])];
}

/** The counts a card grows with, by name, over both its tiers. */
export function lineScales(game: Game, card: CardDef): readonly string[] {
  if (card.type === "junk") return [];
  const d = cardLineOf(game, card);
  return d === null ? fxScales((cardFxOf(card)?.fx ?? []).flat()) : dataScales(d);
}
