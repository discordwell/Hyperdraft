// The cards that use the shell she has left behind.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { atLeast, card, comesBack, cracked, does, draw, heal, hit, just, kill, lasts, own, rule, scale, when } from "./kit.ts";

const lies = { needs: () => ({ is: atLeast(own("cast"), 1), why: "You have no old shell." }) };

export const castCards: CardDef[] = [
  // 2026-12-24, the players' words: it, Push It Over, Drag One Over, Straight Off the Stool and Slip were hardly ever worth taking to the strongest hand there is (1 to 3 in 40 offered). It comes back on the plain side too.
  card("claw", "The Old Claw Will Do", "common", 0, (up) => [does("chip", 6), hit(up ? 10 : 7), when(atLeast(own("cast"), 1), comesBack)], "Take #0 Shell off your old shell. Deal #1 damage. If there is Shell left in it, this comes back to your hand.", lies),
  card("worry", "He Can Have That", "common", 1, (up) => [does(up ? "baitHurt" : "bait", 1, true)], ["This turn a foe goes for your old shell instead of you, and eats it all. Not one that ate last turn.", "This turn a foe goes for your old shell instead of you, and eats it all. Not one that ate last turn. It takes half the Shell in it as damage%castHalf."], { ...lies, bait: true }),
  card("clout", "Clout Him With It", "common", 1, (up) => [hit(scale(own(up ? "cast" : "castThirds"), 5))], ["Deal =0 damage, 1 more for every 3 Shell in your old shell%0.", "Deal =0 damage, 1 more for each Shell in your old shell%0."]),
  // Whoever died last, in this fight or the one before: the big one is killed last, and is brought along.
  card("drag", "Drag One Over", "common", 1, (up) => [does(up ? "dragAll" : "drag", just(own("felled")))], ["Stand the last foe you killed in front of you, with a fifth of its full health as Shell%0.", "Stand the last foe you killed in front of you, with a fifth of its full health as Shell%0 and all the Shell of your old shell%cast."]),
  // 2026-12-24 (the owner: "optimal play being unfun where people cycle through their decks to pick the right card"): it healed by the Shell alone, so a good hand kept the last foe alive for it. Now it undoes the last blow and no more.
  card("eat", "Eat the Old Shell", "uncommon", 0, () => [heal(just(own("bitten"))), does("eat")], "Heal what you lost since your last turn%0, up to the Shell in your old shell. Eat it.", { ...lies, gone: (up) => up === 0 }),
  card("tryon", "Try His On", "uncommon", 1, (up) => [hit(8), when(kill, does("tryOn", up ? 2 : 1))], ["Deal #0 damage. If that kills it, its shell lies there as your old shell, with 1 Shell for each health it started with.", "Deal #0 damage. If that kills it, its shell lies there as your old shell, with 2 Shell for each health it started with."]),
  card("stand", "Stand It Up", "uncommon", (up) => (up ? 0 : 1), () => [does("stand")], "Your old shell stands in front of you with all its Shell%lying.", { needs: () => ({ is: atLeast(own("lying"), 1), why: "No old shell lies behind you." }) }),
  card("topple", "Push It Over", "uncommon", 0, (up) => [does("topple"), ...(up ? [cracked(2, "allEnemies")] : [])], ["Push your old shell over. Every foe takes the Shell in it as damage%0.", "Push your old shell over. Every foe takes the Shell in it as damage%0 and is Cracked #1."], { type: "attack", ...lies }),
  card("climb", "Climb Back In", "uncommon", 1, (up) => [does(up ? "wearKeep" : "wear")], ["Wear your old shell again, with as much of its Shell as fits%0.", "Wear your old shell again, with as much of its Shell as fits%0. It is still there as well."], lies),
  lasts("inside", "One Inside the Other", "uncommon", 0, () => [], (up) => [rule("nest"), ...(up ? [rule("nestKnocked")] : [])], ["A shell you shed takes in all the Shell of the one before it.", "A shell you shed takes in all the Shell of the one before it. Shell knocked off you goes into it as well."]),
  card("rope", "Lend a Hand", "rare", 2, (up) => [does("stand"), does("rope", up ? 2 : 1)], ["Stand your old shell up. While it stands, your attacks hit twice.", "Stand your old shell up. While it stands, your attacks hit twice. Shell you shed goes on to it."], { needs: () => ({ is: atLeast(own("anyCast"), 1), why: "You have no old shell." }) }),
  card("loaded", "Leave the Claw In It", "rare", 1, (up) => [does("stand"), does("putsIn", up ? 9 : 1)], ["Stand your old shell up with an attack from your hand in it. The foe that breaks it takes that attack.", "Stand your old shell up with any attacks from your hand in it. The foe that breaks it takes them all."], { needs: () => ({ is: atLeast(own("anyCast"), 1), why: "You have no old shell." }) }),
  card("shutin", "Shut Him In It", "rare", 1, (up) => [does("shutIn", up ? 2 : 1, true)], ["Shut a foe in your old shell%cast. Until it breaks, the foe hits nothing else, and nothing hits it.", "Shut a foe in your old shell%cast. Until it breaks, the foe hits nothing else, and you may still hit it."], lies),
];
