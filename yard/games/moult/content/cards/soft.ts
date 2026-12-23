// The cards that want her Soft.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { card, does, draw, energy, hit, isSoft, just, lasts, might, next, on, own, rule, scale, some, turnStart, when } from "./kit.ts";

export const softCards: CardDef[] = [
  card("slip", "Slip", "common", 1, (up) => [does("slip", up ? 2 : 1)], ["Only while Soft. The next hit on you misses.", "Only while Soft. The next two hits on you miss."], { needs: () => ({ is: isSoft, why: "You are not Soft." }) }),
  card("left", "Lead With the Left", "common", 0, (up) => [hit(3, up ? 2 : 1), when(isSoft, draw(1))], ["Deal #0 damage. If you are Soft, draw a card.", "Deal #0 damage twice. If you are Soft, draw a card."]),
  card("chin", "Take It on the Chin", "common", 0, (up) => [draw(up ? scale(own("hitsComing"), 3) : 3), does("chin")], ["Draw #0 cards. This turn every hit on you goes past Shell.", "Draw =0 cards, 1 more for each hit that is coming%0. This turn every hit on you goes past Shell."], { holds: "They all go past your Shell already." }),
  card("count", "On One Knee", "common", 1, (up) => [does(up ? "countsTimes" : "counts", 2)], ["If you end this turn Soft, next turn you have #0 more energy and draw #0 more cards.", "If you end this turn Soft, next turn you have twice the energy and draw twice the cards."]),
  card("drop", "Drop Your Left", "uncommon", 0, (up) => [does("drop", 1, true), draw(up ? just(own("aimEights")) : 2), energy(1)], ["Double what a foe is about to hit you for. Draw #1 cards and gain #2 energy.", "Double what a foe is about to hit you for. Draw a card for every 8 it now shows%1, and gain #2 energy."], { atBlow: true, ...some(own("coming"), "Nothing is about to hit you.") }),
  card("under", "Under His Arm", "uncommon", 1, (up) => [hit(8), when(isSoft, does("slip")), ...(up ? [next(does("fetch"))] : [])], ["Deal #0 damage. If you are Soft, the next hit on you misses.", "Deal #0 damage. If you are Soft, the next hit on you misses. This comes back to your hand next turn."]),
  lasts("stripped", "Stripped", "uncommon", 2, () => [], (up) => [turnStart([energy(1), draw(1), ...(up ? [does("twice")] : [])], isSoft)], ["Each turn you start Soft, gain #t0.0 energy and draw #t0.1 card.", "Each turn you start Soft, gain #t0.0 energy and draw #t0.1 card, and your first attack hits twice."]),
  lasts("teneral", "Teneral", "rare", 2, () => [], (up) => [rule("softCheap", 1), ...(up ? [rule("softFree", 1)] : [])], ["While you are Soft your attacks cost 1 less.", "While you are Soft your attacks cost 1 less, and the first one each turn costs nothing."]),
  card("legs", "Through His Legs", "rare", 2, (up) => [does(up ? "turnedMight" : "turned", 1, true)], ["Only while Soft. This turn a foe's hits land on itself.", "Only while Soft. This turn a foe's hits land on itself, with your Might added to each."], { atBlow: true, needs: () => ({ is: isSoft, why: "You are not Soft." }) }),
  lasts("set", "Don't Let It Set", "rare", 1, () => [], (up) => [rule("noShell"), rule("most", 3), ...(up ? [on("hurt", [might(1)])] : [])], ["You gain no more Shell. No hit takes more than 3 health.", "You gain no more Shell. No hit takes more than 3 health, and each one that takes any gives you #t0.0 Might."]),
];
