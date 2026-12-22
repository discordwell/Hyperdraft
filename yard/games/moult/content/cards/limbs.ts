// The cards that spend her limbs, or count the ones she has lost.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { card, does, draw, energy, hit, just, lasts, on, own, rule, scale, shell, some } from "./kit.ts";

const missing = own("limbsLost");

export const limbCards: CardDef[] = [
  card("arm", "Leave Him the Arm", "common", 0, (up) => [does("limb"), hit(9, up ? scale(own("already"), 1) : 1)], ["Lose a limb. Deal #1 damage.", "Lose a limb. Deal #1 damage, and again if you were already missing one."], { limb: true }),
  card("eatone", "Eat One of Your Own", "common", 0, (up) => [does("limb"), energy(just(missing)), ...(up ? [draw(just(missing))] : [])], ["Lose a limb. Gain 1 energy for each limb you are missing%1.", "Lose a limb. Gain 1 energy and draw a card for each limb you are missing%1."], { limb: true }),
  card("four", "Get All Four In", "common", 1, (up) => [hit(1, just(own(up ? "limbsFight" : "limbsLeft")))], ["Hit once with each limb you have, for #0 damage*0.", "Hit once with each limb you have, and once for each limb you have lost this fight, for #0 damage*0."]),
  card("better", "Better the Arm", "common", 0, (up) => [does(up ? "betterAll" : "better")], ["The next hit that would take health off you this turn takes a limb instead.", "Every hit that would take health off you this turn takes a limb instead, while you have one to spare."], { limb: true }),
  card("fifth", "A Claw Too Many", "common", 1, (up) => [does("sprout", up ? 2 : 1)], ["Grow a fifth limb. It goes when you next moult.", "Grow two more limbs. They go when you next moult."]),
  card("makedo", "Make Do", "uncommon", 1, (up) => [draw(just(missing, up ? 3 : 2))], ["Draw 2 cards for each limb you are missing%0.", "Draw 3 cards for each limb you are missing%0."], some(missing, "You have all your limbs.")),
  card("chew", "Something to Chew", "uncommon", 1, (up) => [up ? does("feedAll") : does("feed", 1, true)], ["Lose a limb. A foe eats it instead of making its move.", "Every foe eats a limb of yours instead of making its move, as far as they go."], { limb: true }),
  card("one", "Down to the One Claw", "uncommon", 2, (up) => [hit(8, scale(missing, 1)), ...(up ? [draw(just(missing))] : [])], ["Deal #0 damage, and again for each limb you are missing*0.", "Deal #0 damage, and again for each limb you are missing*0. Draw a card for each."]),
  card("after", "Throw the Arm After It", "uncommon", 0, (up) => [does("limb"), does("again", up ? just(missing) : 1)], ["Lose a limb. Your next attack this turn happens twice.", "Lose a limb. Your next attack this turn happens once more for each limb you are missing%1."], { limb: true }),
  lasts("holding", "Still Holding", "uncommon", 1, () => [], (up) => [on("limb", [does(up ? "gripMight" : "grip", 4)])], ["A limb you lose stays shut on a foe: #t0.0 damage at the end of each turn.", "A limb you lose stays shut on a foe: #t0.0 damage at the end of each turn. Might adds to it."]),
  lasts("milk", "Milk Claws", "rare", 2, () => [], (up) => [rule("milk", up ? 2 : 1)], ["When you moult, your next attack hits once more for each limb that grows back.", "When you moult, your next two attacks hit once more for each limb that grows back."]),
  lasts("twogrew", "Two Grew Back", "rare", 2, () => [], (up) => [rule(up ? "twoLimbs" : "spareLimb")], ["When you moult with limbs lost, one more grows back than you lost.", "When you moult, every limb you lost grows back as two."]),
  lasts("miss", "Shan't Miss It", "rare", 1, () => [], (up) => [on("gone", [draw(1), ...(up ? [shell(3)] : [])])], ["When a limb, a cast or a card is gone, draw a card.", "When a limb, a cast or a card is gone, draw a card and gain #t0.1 Shell."]),
];
