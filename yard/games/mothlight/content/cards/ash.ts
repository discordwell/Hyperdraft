// The ash: cards burned for good this fight, and what grows with the pile.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, sweep, block, draw, oil, status, grit, chooseAsh, when, atLeast, burns, ash, card, habit } from "./kit.ts";

export const ashCards: CardDef[] = [
  card("ember", "Live Ember", "uncommon", 1, up => [hit(ash(6, 5 + 2 * up))]),
  card("cinder", "Cinder Coat", "uncommon", 1, up => [block(ash(6, 3 + up))]),
  card("sunrise", "Daybreak", "rare", 2, up => [sweep(ash(16, 7 + up * 3))]),
  card("moult", "Moult", "common", 1, up => [chooseAsh(2), block(ash(5 + 3 * up, 3))]),
  card("kindling", "Kindling", "common", 0, up => [chooseAsh(1), draw(1 + up)], "exhaust"),
  card("hull", "Hollow Hull", "common", 1, up => [hit(10 + 4 * up), chooseAsh(1), draw(1)]),
  card("sootfall", "Sootfall", "common", 0, up => [status("shaken", 1, "allEnemies"), sweep(3 + 2 * up)], "exhaust"),
  card("char", "Charcoal", "common", 1, up => [status("bleeding", ash(2 + 2 * up, 1))], "exhaust"),
  card("shavings", "Lamp Shavings", "uncommon", 1, up => [draw(2), chooseAsh(2), when(atLeast(burns, 3), oil(1 + up))], "exhaust"),
  card("kiln", "Salt Kiln", "uncommon", 1, up => [chooseAsh(2), grit(ash(1 + up, 1))], "exhaust"),
  card("fireflies", "Fireflies", "uncommon", 2, up => [hit(4 + up, ash(2, 1))]),
  habit("tinder", "Tinderbox", "uncommon", 1, up => ({
    on: "turnStart", when: atLeast(burns, 3), effect: [draw(1 + up), block(6)],
  }), chooseAsh(2)),
  card("bonfire", "Beach Fire", "rare", 1, up => [chooseAsh(3), sweep(ash(5, 7 + 3 * up))], "exhaust"),
];
