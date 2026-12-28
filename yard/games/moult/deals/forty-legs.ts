// Soft, and glad of it: one great blow is a scratch, and six small ones are six. What no hit takes more of is mechanics/moult.ts `mostOf`, and the
// quarters of the road are mechanics/road.ts `partly`.

import type { DealFile } from "../../../packages/core/src/index.ts";

export const FORTY_LEGS: DealFile = {
  name: "Forty-legs' Shell",
  face: "You have 10 health, and no hit takes more than 1 of it.",
  sets: {
    // At 15 a first run won 21 of 38 in it on Regular and 8 in her own on the same starts: the harder they hit, the more it saves her (2026-12-28; own.md).
    "economy.maxHp": 10,
    "economy.healAfterCase.regular": 2,
    // Leaking is no hit, and four of it were ten health.
    "enemies.bet_hannaway.pattern.actions.0.effect.1.stacks": 1,
    "cards.jar_broth.base.effect.0.then.0.amount": 5,
    "cards.jar_broth.base.effect.0.else.0.amount": 2,
    "cards.jar_broth.upgraded.effect.0.then.0.amount": 5,
    "cards.jar_broth.upgraded.effect.0.else.0.amount": 2,
    "cards.jar_broth.mech.moult.says.0": "Heal 2, or 5 if you are Soft.",
    "cards.jar_broth.mech.moult.says.1": "Heal 2, or 5 if you are Soft.",
  },
  leaves: [
    // Paid for in health, of which there is a quarter.
    "skin", "left", "drop", "tight", "paper", "irons", "key", "shoehorn", "bolt",
    // They heal by the fight.
    "eat", "shirt", "moss",
    // What keeps a great blow off her health has nothing to do where a blow takes 1.
    "barely", "set", "better", "scab", "tomorrow", "peg", "apron",
  ],
};
