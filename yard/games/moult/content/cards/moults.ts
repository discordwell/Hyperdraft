// The cards that make her moult, wait for her to moult, or count what she has shed.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { atLeast, card, does, draw, hit, just, lasts, on, own, scale, someHit, sweep } from "./kit.ts";

export const moultCards: CardDef[] = [
  card("eyes", "Crab's Eyes", "starter", 1, (up) => [does(up ? "eyesHalf" : "eyes", 12)], ["The next time you moult, gain #0 Shell straight after.", "The next time you moult, gain half of what you shed straight after, and #0 at least."]),
  card("stretch", "Have a Stretch", "common", 0, (up) => [draw(just(own(up ? "stretchFar" : "stretch")))], ["Draw 1 card for every 6 Shell you shed this turn%0.", "Draw 1 card for every 6 Shell you shed this turn or had knocked off you last turn%0."], { needs: (up) => ({ is: atLeast(own(up ? "stretchFar" : "stretch"), 1), why: up ? "You have not shed or lost 6 Shell." : "You have not shed 6 Shell this turn." }) }),
  card("first", "Small Claw First", "common", 0, (up) => [hit(3, up ? scale(own("moultsNow"), 1) : 1)], ["Deal #0 damage. When you moult, this comes back to your hand.", "Deal #0 damage, and again for each moult this turn*0. When you moult, this comes back to your hand."], { returns: true }),
  card("swing", "Come Out Swinging", "common", 1, (up) => [sweep(5, up ? scale(own("moultsNow"), 1, 2) : scale(own("moulted"), 1))], ["Deal #0 damage to every foe. If you moulted this turn, do it again.", "Deal #0 damage to every foe, and twice more for each moult this turn*0."]),
  card("split", "Split the Back", "uncommon", 0, (up) => [up ? does("moultAt", 3) : does("moult")], ["Moult.", "Moult, at 1 Might for every #0 Shell%mightAtThree."], { moults: true }),
  card("half", "Back Half First", "uncommon", 1, (up) => [does("shedHalf", up ? 3 : 5)], ["Shed half your Shell for Might%halfAtFive. Nobody smells it.", "Shed half your Shell, at 1 Might for every #0%halfAtThree. Nobody smells it."], { needs: (up) => ({ is: atLeast(own(up ? "halfAtThree" : "halfAtFive"), 1), why: "Half your Shell is not enough for 1 Might." }) }),
  card("holdit", "Leave Him Holding It", "uncommon", 2, (up) => [does("decoy", up ? 2 : 1)], ["The next time you are hit, moult first. The hit lands on the empty shell.", "The next time you are hit, moult first. The hit lands on the empty shell, and the shell falls on him for all that was in it."]),
  lasts("spall", "Spall", "uncommon", 1, () => [], (up) => [on("moulted", [sweep(7, up ? 2 : 1)])], ["When you moult, deal #t0.0 damage to every foe.", "When you moult, deal #t0.0 damage to every foe, twice."]),
  card("lot", "The Lot", "rare", 3, (up) => [up ? sweep(just(own("shedFight"))) : hit(just(own("shedFight")))], ["Deal damage equal to all the Shell you have shed this fight%0.", "Deal every foe damage equal to all the Shell you have shed this fight%0."], someHit(own("shedFight"), "You have shed no Shell this fight.")),
  lasts("cant", "Can't Keep a Thing On", "rare", 2, () => [], (up) => [on("shell", [does("moultAgain", up ? 3 : 5)])], ["Whenever you gain Shell, moult, for nothing.", "Whenever you gain Shell, moult, for nothing, at 1 Might for every #t0.0 Shell."]),
];
