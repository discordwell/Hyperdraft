// The cards that use the shell she has left behind.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { atLeast, card, comesBack, cracked, does, draw, heal, hit, just, kill, lasts, own, rule, scale, when } from "./kit.ts";

const lies = { needs: () => ({ is: atLeast(own("cast"), 1), why: "You have no old shell." }) };

export const castCards: CardDef[] = [
  card("claw", "The Old Claw Will Do", "common", 0, (up) => [does("chip", 10), hit(7), ...(up ? [when(atLeast(own("cast"), 1), comesBack)] : [])], ["Take #0 Shell off your old shell. Deal #1 damage.", "Take #0 Shell off your old shell. Deal #1 damage. If there is Shell left in it, this comes back to your hand."], lies),
  card("worry", "He Can Have That", "common", 1, (up) => [does(up ? "baitHurt" : "bait", 1, true)], ["This turn a foe goes for your old shell instead of you, and eats it all. Not one that ate last turn.", "This turn a foe goes for your old shell instead of you, and eats it all. Not one that ate last turn. It takes half the Shell in it as damage%castHalf."], { ...lies, bait: true }),
  card("clout", "Clout Him With It", "common", 1, (up) => [hit(scale(own(up ? "cast" : "castThirds"), 5))], ["Deal =0 damage, 1 more for every 3 Shell in your old shell%0.", "Deal =0 damage, 1 more for each Shell in your old shell%0."]),
  card("drag", "Drag One Over", "common", 1, (up) => [does(up ? "dragAll" : "drag", 9)], ["Stand a dead beast's shell in front of you, with #0 Shell in it.", "Stand a dead beast's shell in front of you, with #0 Shell in it and all the Shell in your old one%cast."]),
  card("eat", "Eat the Old Shell", "uncommon", 0, (up) => [heal(just(own(up ? "castThirds" : "castFours"))), does("eat")], ["Heal 1 for every 4 Shell in your old shell%0. Eat it.", "Heal 1 for every 3 Shell in your old shell%0. Eat it."], { ...lies, gone: true }),
  card("tryon", "Try His On", "uncommon", 1, (up) => [hit(8), when(kill, does("tryOn", up ? 2 : 1))], ["Deal #0 damage. If that kills it, its shell lies there as your old shell, with 1 Shell for each health it started with.", "Deal #0 damage. If that kills it, its shell lies there as your old shell, with 2 Shell for each health it started with."]),
  card("stand", "Stand It Up", "uncommon", (up) => (up ? 0 : 1), () => [does("stand")], "Your old shell stands in front of you with all its Shell%lying.", { needs: () => ({ is: atLeast(own("lying"), 1), why: "No old shell lies behind you." }) }),
  card("topple", "Push It Over", "uncommon", (up) => (up ? 0 : 1), () => [does("topple")], "Push your old shell over. Every foe takes the Shell in it as damage%0.", { type: "attack", ...lies }),
  card("climb", "Climb Back In", "uncommon", 1, (up) => [does(up ? "wearKeep" : "wear")], ["Wear your old shell again, with all its Shell%0.", "Wear your old shell again, with all its Shell%0. It is still there as well."], lies),
  lasts("inside", "One Inside the Other", "uncommon", 0, () => [], (up) => [rule("nest"), ...(up ? [rule("nestKnocked")] : [])], ["A shell you shed takes in all the Shell of the one before it.", "A shell you shed takes in all the Shell of the one before it. Shell knocked off you goes into it as well."]),
  card("rope", "Lend a Hand", "rare", 2, (up) => [does("stand"), does("rope", up ? 2 : 1)], ["Stand your old shell up. While it stands, your attacks hit twice.", "Stand your old shell up. While it stands, your attacks hit twice. Shell you shed goes on to it."], { needs: () => ({ is: atLeast(own("anyCast"), 1), why: "You have no old shell." }) }),
  card("loaded", "Leave the Claw In It", "rare", 1, (up) => [does("stand"), does("putsIn", up ? 9 : 1)], ["Stand your old shell up with an attack from your hand in it. The foe that breaks it takes that attack.", "Stand your old shell up with any attacks from your hand in it. The foe that breaks it takes them all."], { needs: () => ({ is: atLeast(own("anyCast"), 1), why: "You have no old shell." }) }),
  card("shutin", "Shut Him In It", "rare", 1, (up) => [does("shutIn", up ? 2 : 1, true)], ["Shut a foe in your old shell%cast. Until it breaks, the foe hits nothing else, and nothing hits it.", "Shut a foe in your old shell%cast. Until it breaks, the foe hits nothing else, and you may still hit it."], lies),
];
