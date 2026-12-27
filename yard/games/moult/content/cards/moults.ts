// The cards that make her moult, wait for her to moult, or count what she has shed.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { atLeast, card, cracked, does, draw, exactly, hit, just, lasts, numb, on, own, rule, scale, some, someHit, sweep } from "./kit.ts";

/** Health each moult after the first in a turn costs, where a card lets her moult as often as she likes. */
const STRAIN = [3, 2] as const;
export const strain = (up: number): number => STRAIN[up > 0 ? 1 : 0];
export const oftens = (start: string): [string, string] => [`${start} all you like, for no energy. After the first in a turn, each costs ${STRAIN[0]} health.`, `${start} all you like, for no energy. After the first in a turn, each costs ${STRAIN[1]} health.`];

export const moultCards: CardDef[] = [
  card("eyes", "Another One Under It", "starter", 1, (up) => [does(up ? "eyesHalf" : "eyes", 12)], ["The next time you moult, gain #0 Shell straight after.", "The next time you moult, gain back half the Shell you shed, #0 at least."]),
  card("stretch", "Have a Stretch", "common", 1, (up) => [draw(just(own(up ? "stretchFar" : "stretch")))], ["Draw a card for every 3 Shell you shed this turn%0.", "Draw a card for every 3 Shell you shed this turn or lost to foes last turn%0."], { needs: (up) => ({ is: atLeast(own(up ? "stretchFar" : "stretch"), 1), why: up ? "You have not shed or lost 3 Shell." : "You have not shed 3 Shell this turn." }) }),
  // New (the owner's order, 2026-12-24).
  card("windback", "Get My Wind Back", "common", 0, (up) => [does("wind", up ? 7 : 10)], "Your next moult gives 1 energy and a card for every #0 Shell instead of Might.", { gone: true, needs: () => ({ is: exactly(own("winded"), 0), why: "Your next moult gives energy already." }) }),
  card("first", "Small Claw First", "common", 0, (up) => [hit(3, up ? scale(own("moultsNow"), 1) : 1)], ["Deal #0 damage. When you moult, take this back from the discard pile.", "Deal #0 damage, and again for each moult this turn*0. When you moult, take this back from the discard pile."], { returns: true }),
  card("swing", "Come Out Swinging", "common", 1, (up) => [sweep(5, up ? scale(own("moultsNow"), 1, 2) : scale(own("moulted"), 1))], ["Deal #0 damage to every foe. If you moulted this turn, do it again*0.", "Deal #0 damage to every foe, and twice more for each moult this turn*0."]),
  card("split", "Split the Back", "uncommon", 0, (up) => [up ? does("moultAt", 3) : does("moult")], ["Moult.", "Moult, at 1 Might for every #0 Shell%mightAtThree."], { moults: true }),
  card("halfway", "When You've Finished", "uncommon", 1, (up) => [does("halfway", up ? 2 : 1)], ["When the foes' turn ends, moult. Shell they knocked off you this turn counts too.", "When the foes' turn ends, moult. Shell they knocked off you this turn counts twice."]),
  lasts("attention", "That Got Your Attention", "uncommon", 0, () => [], (up) => [on("comes", [does("gets", 1)]), ...(up ? [rule("unwinds")] : [])], ["When a foe that was not attacking comes for you, gain 1 energy and draw a card.", "When a foe that was not attacking comes for you, gain 1 energy and draw a card. A blow it was winding up never comes."]),
  card("skin", "Skin and All", "uncommon", 0, (up) => [does("skin", up ? 1 : 3)], ["Moult and keep your Shell, which gives no more Might this turn. Lose #0 health.", "Moult and keep your Shell, which gives no more Might this turn. Lose #0 health."], { moults: true, needs: (up) => ({ is: atLeast(own("health"), up ? 2 : 4), why: "You would not live through it." }) }),
  lasts("skinoff", "Flung Skin", "uncommon", 1, () => [], (up) => [on("moulted", [cracked(1, "allEnemies"), ...(up ? [numb(1, "allEnemies")] : [])])], ["When you moult, every foe is Cracked #t0.0.", "When you moult, every foe is Cracked #t0.0 and Numb #t0.1."]),
  card("half", "Back Half First", "uncommon", 1, (up) => [does("shedHalf", up ? 3 : 5)], ["Shed half your Shell for Might%halfAtFive. Nobody smells it.", "Shed half your Shell, at 1 Might for every #0%halfAtThree. Nobody smells it."], { needs: (up) => ({ is: atLeast(own(up ? "halfAtThree" : "halfAtFive"), 1), why: "Half your Shell is not enough for 1 Might." }) }),
  card("holdit", "Nobody In There", "uncommon", 2, (up) => [does("decoy", up ? 2 : 1)], ["The next time you are hit, moult first. The hit lands on your old shell.", "The next time you are hit, moult first. The hit lands on your old shell, and the foe takes the Shell in it as damage."]),
  lasts("spall", "Burst Out of It", "uncommon", 1, () => [], (up) => [on("moulted", [sweep(7, up ? 2 : 1)])], ["When you moult, deal #t0.0 damage to every foe.", "When you moult, deal #t0.0 damage to every foe, twice."]),
  card("lot", "The Lot", "rare", 3, (up) => [up ? sweep(just(own("shedFight"))) : hit(just(own("shedFight")))], ["Deal damage equal to all the Shell you have shed this fight%0.", "Deal every foe damage equal to all the Shell you have shed this fight%0."], someHit(own("shedFight"), "You have shed no Shell this fight.")),
  lasts("cant", "Can't Keep a Thing On", "rare", 1, () => [], (up) => [on("given", [does("moultAgain", up ? 3 : 5)])], ["When a card you play gives Shell, you moult at once, for no energy.", "When a card you play gives Shell, you moult at once, for no energy, at 1 Might for every #t0.0 Shell."]),
  lasts("paper", "One After Another", "rare", 1, () => [], (up) => [rule("often", strain(up)), rule("freeMoult")], oftens("Moult")),
  card("tomorrow", "Feel It Tomorrow", "rare", 1, (up) => [does("tomorrow", up ? 2 : 1)], ["Damage to your health this turn waits until your next turn ends. Moult before then and it stays in the old shell.", "Damage to your health this turn waits until your next turn ends. Moult before then and every foe takes it instead."]),
];
