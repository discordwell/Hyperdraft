// The cards that hit, and the ones that make her or a foe hit harder or softer.

import type { CardDef, Count } from "../../../../packages/core/src/index.ts";
import { card, cracked, does, draw, hit, just, might, numb, own, scale, shell } from "./kit.ts";

const each: Count = { count: "enemies" };

export const blowCards: CardDef[] = [
  card("cut", "Cut", "starter", 1, (up) => [hit(up ? scale(own("might"), 6) : 6)], ["Deal #0 damage.", "Deal #0 damage. Might counts twice."]),
  card("crusher", "Crusher", "starter", 2, (up) => [hit(scale(own("might"), 14, up ? 4 : 2))], ["Deal #0 damage. Might counts three times.", "Deal #0 damage. Might counts five times."]),
  card("joint", "Find the Joint", "common", 1, (up) => [does("pierce", 7, true), ...(up ? [cracked(1)] : [])], ["Deal #0 damage past Shell.", "Deal #0 damage past Shell. He is Cracked #1."]),
  card("nut", "Put the Nut on Him", "common", 1, (up) => [hit(7, up ? scale(own("aimCracked"), 1) : 1), cracked(2), cracked(2, "player")], ["Deal #0 damage. You are both Cracked #1.", "Deal #0 damage, twice if he was already Cracked. You are both Cracked #1."]),
  card("dead", "Till the Hand Goes Dead", "common", 1, (up) => [hit(up ? scale(own("numb"), 15, 5) : 15), numb(2, "player")], ["Deal #0 damage. You are Numb #1.", "Deal =0 damage, and 5 more for each Numb on you%0. You are Numb #1."]),
  card("grip", "Don't Let Go", "common", 2, (up) => [hit(6), does(up ? "holdMore" : "hold", 6, true)], ["Deal #0 damage. Do it again at the end of every turn until you play another attack.", "Deal #0 damage. Do it again at the end of every turn, #1 more each time, until you play another attack."]),
  card("show", "Show the Claw", "common", 1, (up) => [numb(1, up ? "allEnemies" : "chosen"), shell(5)], ["A foe is Numb #0. Gain #1 Shell.", "Every foe is Numb #0. Gain #1 Shell."]),
  card("comeon", "Come On, Then", "common", 0, (up) => [does("smell"), draw(just(up ? own("hitsComing") : each))], ["Every foe goes for you this turn. Draw a card for each.", "Every foe goes for you this turn. Draw a card for each hit that is coming%1."]),
  card("notyet", "Not Yet", "common", 0, (up) => [...(up ? [shell(just({ count: "inHand" }, 3))] : []), does("endTurn")], ["End your turn. Keep your hand and your energy.", "End your turn. Keep your hand and your energy, and gain 3 Shell for each card you keep%0."]),
  card("backout", "Put My Back Out", "uncommon", 1, (up) => [hit(scale(own("might"), 7, 4)), does(up ? "mightHalf" : "mightGone")], ["Deal #0 damage. Might counts five times, and then you lose it all.", "Deal #0 damage. Might counts five times, and then you lose half of it."]),
  card("door", "Too Big for the Door", "rare", 2, (up) => [might(just(own("might"), up ? 2 : 1)), does("holdsAtMost", 10)], ["Double your Might. Your shell holds #1 at most from now on.", "Triple your Might. Your shell holds #1 at most from now on."]),
];
