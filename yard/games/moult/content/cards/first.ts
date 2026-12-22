// What she starts with, and the first commons.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { blow, card, does, draw, each, energy, hit, just, lasts, numb, on, own, rule, scale, shell, sweep, when, atLeast, cracked, next, isSoft, either } from "./kit.ts";

export const firstCards: CardDef[] = [
  card("cut", "Cut", "starter", 1, (up) => [hit(up ? 9 : 6)], "Deal $0."),
  card("plate", "Plate", "starter", 1, (up) => [shell(up ? 9 : 6)], "Gain $0."),
  card("crusher", "Crusher", "starter", 2, (up) => [hit(scale(own("might"), 14, up ? 4 : 2))], "Deal $0."),
  card("joint", "Find the Joint", "common", 1, (up) => [does("pierce", 7, true), ...(up ? [cracked(1)] : [])], ["Deal 7 damage past Shell.", "Deal 7 damage past Shell. Apply $1."]),
  card("arm", "Leave Him the Arm", "common", 0, (up) => [does("limb"), hit(up ? scale(own("limbsLost"), 4, 5) : 9)], ["Lose a limb. Deal $1.", "Lose a limb. Deal $1."]),
  card("eyes", "Crab's Eyes", "starter", 1, (up) => [does("eyes", up ? 18 : 12)], ["The next time you moult, gain 12 Shell straight after.", "The next time you moult, gain 18 Shell straight after."]),
  card("brace", "Brace", "common", 2, (up) => [shell(just(blow, up ? 2 : 1))], "Gain $0."),
  card("claw", "Show the Claw", "common", 1, (up) => [numb(up ? 2 : 1), shell(5)], "Apply $0. Gain $1."),
  card("slip", "Slip", "common", 1, (up) => [does("slip", 1), either(isSoft, [does("slip", up ? 2 : 1)], [])], ["The next hit on you misses. If you are Soft, the next two miss.", "The next hit on you misses. If you are Soft, the next three miss."]),
  card("split", "Split the Back", "uncommon", 0, () => [does("moult")], "Moult.", { needs: () => ({ is: atLeast(own("shelled"), 1), why: "She has no Shell to climb out of." }) }),
  card("eat", "Eat the Cast", "uncommon", 0, (up) => [energy(scale(own("cast"), 0, 1)), does("eat")], "Gain 1 energy for every 10 Shell in your cast. Eat it."),
  card("stand", "Stand It Up", "uncommon", 2, () => [does("stand", 1)], "Your cast stands in front of you with all its Shell."),
  card("topple", "Topple", "uncommon", 1, (up) => [does("topple", up ? 2 : 1)], ["Push your standing cast over. Every foe takes the Shell left in it as damage.", "Push your standing cast over. Every foe takes twice the Shell left in it as damage."], { type: "attack" }),
  card("makedo", "Make Do", "uncommon", 1, (up) => [draw(scale(own("limbsLost"), up ? 3 : 2))], "Draw $0."),
  card("flurry", "Small Claw", "common", 1, (up) => [hit(3, up ? 4 : 3)], "Deal $0."),
  card("sweep", "Swing Wide", "common", 1, (up) => [sweep(up ? 10 : 7)], "Deal $0."),
  card("breath", "Get Your Breath", "common", 1, (up) => [draw(2), when(isSoft, energy(1), ...(up ? [draw(1)] : []))], ["Draw 2 cards. If you are Soft, gain 1 energy.", "Draw 2 cards. If you are Soft, draw another and gain 1 energy."]),
  lasts("spall", "Spall", "uncommon", 1, () => [], (up) => [on("moulted", [sweep(up ? 10 : 7)])], "Whenever you moult, deal $t0.0."),
  lasts("holding", "Still Holding", "uncommon", 1, () => [], (up) => [on("limb", [does("grip", up ? 6 : 4)])], ["Whenever you lose a limb, it stays shut on a foe: 4 damage at the end of each turn.", "Whenever you lose a limb, it stays shut on a foe: 6 damage at the end of each turn."]),
  lasts("teneral", "Teneral", "rare", 2, () => [], (up) => [rule("softCheap", 1), ...(up ? [on("dusk", [draw(0)])] : [])], "While you are Soft, your attacks cost 1 less."),
  card("doubled", "Too Big for the Door", "rare", 2, (up) => [each(1, { op: "gainGrit", n: just(own("might")) }), does("holdsAtMost", up ? 20 : 10)], ["Double your Might. For the rest of the fight your shell holds 10 at most.", "Double your Might. For the rest of the fight your shell holds 20 at most."]),
];
void next;
