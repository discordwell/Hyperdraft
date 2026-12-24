// More to work with from the first fight, and fights long enough to need it in the last ones. All of it is set here.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { enemies } from "../content/foes.ts";

/** How much more health every foe has: the catch, and the number to turn. `face` says it in words. */
const MORE_HEALTH = 1.5;

export const THE_LONG_NIGHT: DealFile = {
  name: "The Long Night",
  face: "Start with 3 extra relics. Every foe has 50% more health.",
  sets: Object.fromEntries(enemies.flatMap(({ id, hardBaseHp }): [string, number][] => (hardBaseHp === undefined ? [] : [[`enemies.${id}.hardBaseHp`, Math.round(hardBaseHp * MORE_HEALTH)]]))),
  rules: { startRelics: 3 },
};
