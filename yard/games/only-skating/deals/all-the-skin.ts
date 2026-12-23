// All the Skin You've Got: four hundred health for the whole run, and every trick costs some of it (mechanics/line/boards.ts).
// Nothing heals her: a Rest, the way between the acts, a card, a part or a god's gift.

import type { Content, DealFile } from "../../../packages/core/src/index.ts";

export const allTheSkin = (base: Content): DealFile => ({
  name: "All the Skin You've Got",
  face: "Four hundred health. Every trick costs three, and nothing gives it back.",
  sets: {
    "economy.maxHp": 400,
    "economy.restHeal": 0,
    "economy.bossHealMissing.regular": 0,
    "economy.bossHealMissing.hard": 0,
    ...Object.fromEntries(base.acts.flatMap((a, i) => (a.healsIn === undefined ? [] : (["regular", "hard"] as const).map((d) => [`acts.${i}.healsIn.${d}`, 0])))),
  },
  leaves: ["salad_grind", "bail_money", "thin_soles"],
});
