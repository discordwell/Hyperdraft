// The cards that use the shell she has left behind.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { atLeast, card, comesBack, cracked, does, draw, energy, hit, just, kill, lasts, own, rule, scale, when } from "./kit.ts";

const lies = { needs: () => ({ is: atLeast(own("cast"), 1), why: "No cast lies there." }) };

export const castCards: CardDef[] = [
  card("claw", "Break a Claw Off It", "common", 0, (up) => [does("chip", 10), hit(7), ...(up ? [when(atLeast(own("cast"), 1), comesBack)] : [])], ["Take #0 Shell off the cast. Deal #1 damage.", "Take #0 Shell off the cast. Deal #1 damage. If the cast has any left, this comes back to your hand."], lies),
  card("worry", "Let Him Worry It", "common", 1, (up) => [does(up ? "baitHurt" : "bait", 1, true)], ["A foe goes for the cast this turn instead of you, and leaves nothing of it.", "A foe goes for the cast this turn instead of you, and leaves nothing of it. He takes half of what was in it as damage%castHalf."], lies),
  card("clout", "Clout Him With It", "common", 1, (up) => [hit(scale(own(up ? "cast" : "castThirds"), 5))], ["Deal =0 damage, and 1 more for every 3 Shell in the cast%0.", "Deal =0 damage, and 1 more for every Shell in the cast%0."]),
  card("drag", "Drag One Over", "common", 1, (up) => [does(up ? "dragAll" : "drag", 9)], ["Stand a dead beast's shell in front of you, with #0 Shell in it.", "Stand a dead beast's shell in front of you, with #0 Shell in it, and what is in your cast as well%cast."]),
  card("eat", "Eat the Cast", "uncommon", 0, (up) => [energy(just(own("castTens"))), ...(up ? [draw(just(own("castTens")))] : []), does("eat")], ["Gain 1 energy for every 10 Shell in your cast%0. Eat it.", "Gain 1 energy and draw a card for every 10 Shell in your cast%0. Eat it."], lies),
  card("tryon", "Try His On", "uncommon", 1, (up) => [hit(8), when(kill, does("tryOn", up ? 2 : 1))], ["Deal #0 damage. If it kills, his shell is your cast, with 1 Shell for each health he started with.", "Deal #0 damage. If it kills, his shell is your cast, with 2 Shell for each health he started with."]),
  card("stand", "Stand It Up", "uncommon", (up) => (up ? 1 : 2), () => [does("stand")], "Your cast stands in front of you with all its Shell%cast.", lies),
  card("topple", "Topple", "uncommon", 1, (up) => [does("topple", up ? 2 : 1)], ["Push your standing cast over. Every foe takes the Shell left in it as damage%0.", "Push your standing cast over. Every foe takes twice the Shell left in it as damage%0."], { type: "attack", needs: () => ({ is: atLeast(own("standing"), 1), why: "No cast is standing." }) }),
  card("climb", "Climb Back In", "uncommon", 1, (up) => [does(up ? "wearKeep" : "wear"), cracked(2, "player")], ["Wear the cast again, with all its Shell%0. You are Cracked #1.", "Wear the cast again, with all its Shell%0. The cast is still there. You are Cracked #1."], lies),
  lasts("inside", "One Inside the Other", "uncommon", 1, () => [], (up) => [rule("nest"), ...(up ? [rule("nestKnocked")] : [])], ["A new cast keeps the Shell of the one before it.", "A new cast keeps the Shell of the one before it. Shell they knock off you goes into it as well."]),
  card("rope", "Rope Its Arm to Yours", "rare", 2, (up) => [does("stand"), does("rope", up ? 2 : 1)], ["Stand the cast up. While it stands, your attacks hit twice.", "Stand the cast up. While it stands, your attacks hit twice, and what you shed goes on to it."], { needs: () => ({ is: atLeast(own("anyCast"), 1), why: "There is no cast to stand up." }) }),
  card("shutin", "Shut Him In It", "rare", 2, (up) => [does("shutIn", up ? 2 : 1, true)], ["Shut a foe in the cast%cast. Until it has broken all the Shell it hits nothing else, and nothing hits it.", "Shut a foe in the cast%cast. Until it has broken all the Shell it hits nothing else, and you may still hit it."], lies),
];
