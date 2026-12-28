// The cards that spend her limbs, or count the ones she has lost.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { card, does, draw, energy, hit, just, lasts, might, on, own, rule, scale, shell, some } from "./kit.ts";

const missing = own("limbsLost");

export const limbCards: CardDef[] = [
  card("arm", "Leave Him the Arm", "common", 0, (up) => [does("limb"), hit(9, up ? scale(own("already"), 1) : 1)], ["Lose a limb. Deal #1 damage.", "Lose a limb. Deal #1 damage, and again if you were already missing one*1."], { limb: true }),
  card("eatone", "Eat One of Your Own", "common", 0, (up) => [does("limb"), energy(just(missing)), ...(up ? [draw(just(missing))] : [])], ["Lose a limb. Gain 1 energy for each limb you are missing%1.", "Lose a limb. For each limb you are missing%1, gain 1 energy and draw a card."], { limb: true }),
  card("four", "All Four at Once", "common", 1, (up) => [hit(1, just(own(up ? "limbsFight" : "limbsLeft")))], ["Hit for #0 damage with each limb you have*0.", "Hit for #0 damage with each limb you have, and again for each limb lost this fight*0."]),
  card("better", "Rather the Arm", "common", (up) => (up ? 1 : 0), (up) => [does(up ? "betterAll" : "better"), ...(up ? [draw(1)] : [])], ["The next hit that would take health off you this turn takes a limb instead.", "Every hit that would take health off you this turn takes a limb instead, while you have one to spare. Draw #1 card."], { limb: true }),
  card("chew", "Something to Chew", "uncommon", 1, (up) => [up ? does("feedAll") : does("feed", 1, true)], ["Lose a limb. A foe eats it instead of making its move, unless you moult after. Not one that ate last turn. A boss eats two.", "While you have limbs to spare, every foe eats one instead of making its move, unless you moult after. Not one that ate last turn. A boss eats two."], { limb: true, fed: true }),
  card("one", "Down to the One Claw", "uncommon", 2, (up) => [hit(8, scale(missing, 1)), ...(up ? [draw(just(missing))] : [])], ["Deal #0 damage, and again for each limb you are missing*0.", "Deal #0 damage, and again for each limb you are missing*0. Draw a card for each."]),
  card("after", "The Arm as Well", "uncommon", 0, (up) => [does("limb"), does("again", up ? just(missing) : 1)], ["Lose a limb. Your next attack this turn happens twice.", "Lose a limb. Your next attack this turn happens once more for each limb you are missing%1."], { limb: true }),
  // New (the owner's order, 2026-12-24).
  lasts("newone", "You Should See the New One", "common", 1, () => [], (up) => [on("regrown", [might(up ? just(own("limbsLeft")) : 2)])], ["When a limb grows back, gain #t0.0 Might.", "When a limb grows back, gain 1 Might for each limb you have%t0.0."]),
  lasts("plenty", "One Is Plenty", "uncommon", 1, () => [], (up) => [rule("handless", up ? 2 : 1)], ["For each limb you are missing, draw a card more each turn instead of one fewer.", "For each limb you are missing, draw 2 cards more each turn instead of one fewer."]),
  lasts("holding", "Still Holding", "uncommon", 1, () => [], (up) => [on("limb", [does(up ? "gripMight" : "grip", 4)])], ["A limb you lose stays shut on a foe: #t0.0 damage at the end of each turn.", "A limb you lose stays shut on a foe: #t0.0 damage at the end of each turn.{ Might adds to it.}"]),
  lasts("milk", "Milk Claws", "rare", 1, () => [], (up) => [rule("milk", up ? 2 : 1)], ["When you moult, each hit of your next attack lands twice.", "When you moult, each hit of your next two attacks lands twice."]),
  lasts("twogrew", "Two Grew Back", "rare", 1, () => [], (up) => [rule("grows", up ? 2 : 1)], ["The first time you moult each turn, grow one more limb.", "The first time you moult each turn, grow two more limbs."]),
  lasts("miss", "Shan't Miss It", "rare", 1, () => [], (up) => [on("gone", [draw(up ? 3 : 2)])], "When you lose a limb, an old shell, or a card for the fight, draw #t0.0 cards."),
];
