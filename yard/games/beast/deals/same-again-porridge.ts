// Written from beast-deals 2 and its critic's reading (2026-12-22). The rule, that a found card is gone once played and
// makes a starter better, is mechanics/cage/deals.ts.

import type { CardFace, DealFile, Op, TuningValue } from "../../../packages/core/src/index.ts";
import { KIND_KEYS, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { isStarter } from "../mechanics/cage/deals.ts";

/** How much more a starter does: the number to turn. Too strong, one and a half; too weak, two and a half. */
export const TIMES = 2;

/** One operation's number, and what it is here: a calm leaves half as much panic, and a Loud number stays as it is. */
function more(op: Op): readonly [string, number] | null {
  if (op.op === "block" && typeof op.amount === "number") return ["amount", op.amount * TIMES];
  if (op.op !== "mech" || typeof op.n !== "number" || op.n === 0 || op.ev === "loud") return null;
  // Duck's number is the share of its panic each thing keeps: a half kept twice over is a quarter.
  return ["n", op.ev === "calm" ? Math.round(100 * (op.n / 100) ** TIMES) : op.n * TIMES];
}

const TIERS = ["base", "upgraded"] as const;

function faceSets(path: string, face: CardFace, starter: boolean): [string, TuningValue][] {
  if (!starter) return face.keywords.includes("exhaust") ? [] : [[`${path}.keywords`, [...face.keywords, "exhaust"]]];
  return face.effect.flatMap((op, i) => {
    const m = more(op);
    return m === null ? [] : [[`${path}.effect.${i}.${m[0]}`, m[1]] as [string, TuningValue]];
  });
}

export const SAME_AGAIN_PORRIDGE: DealFile = {
  name: "Same Again Porridge",
  face: "Surprise!, Put Up Bars, Duck and Hello, Everybody! do twice as much, no louder. Any other card you play is gone for good, and the next of these four you play is made better.",
  sets: Object.fromEntries(
    KIND_KEYS.flatMap((k) => {
      const def = cardDefOf(k);
      return TIERS.flatMap((t) => faceSets(`cards.${kindId(k)}.${t}`, def[t], isStarter(def.id)));
    }),
  ),
};
