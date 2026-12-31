// Back for More (`encore`): every foe but Velvet and what's in her gets up once, and each landing of a fight counts twice the one before it
// (mechanics/line/boards.ts).

import type { Content, DealFile } from "../../../packages/core/src/index.ts";
import { getsUpSays, getsUpTrait } from "../mechanics/line/habits.ts";

/** Three kinds of trick keep nobody down here, so those who say of themselves that they do say it no more. */
const saysOfGettingUp = (base: Content): DealFile["sets"] =>
  Object.fromEntries(Object.entries(base.enemies).flatMap(([id, e]) => (e.traits ?? []).flatMap((t, i) => (t.id === getsUpTrait.id ? [[`enemies.${id}.traits.${i}.says`, getsUpSays("half his health", false)]] : []))));

export const encore = (base: Content): DealFile => ({
  name: "Back for More",
  face: "Everybody you fell gets up once. Every landing counts double the one before.",
  sets: saysOfGettingUp(base),
});
