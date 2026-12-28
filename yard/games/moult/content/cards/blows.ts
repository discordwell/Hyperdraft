// The cards that hit, and the ones that make her or a foe hit harder or softer.

import type { CardDef, Count } from "../../../../packages/core/src/index.ts";
import { card, comesBack, cracked, does, draw, hit, just, lasts, leaking, might, numb, on, own, rule, scale, shell, some } from "./kit.ts";

const each: Count = { count: "enemies" };

export const blowCards: CardDef[] = [
  card("cut", "Cut", "starter", 1, (up) => [hit(up ? scale(own("might"), 6) : 6)], ["Deal #0 damage.", "Deal #0 damage.{ Might counts twice.}"]),
  card("crusher", "Crusher", "starter", 2, (up) => [hit(scale(own("might"), 14, up ? 4 : 2))], ["Deal #0 damage.{ Might counts three times.}", "Deal #0 damage.{ Might counts five times.}"]),
  card("joint", "Find the Joint", "common", 1, (up) => [does("pierce", 7, true), ...(up ? [cracked(1)] : [])], ["Deal #0 damage past Shell.", "Deal #0 damage past Shell. It is Cracked #1."]),
  card("nut", "Headbutt", "common", 1, (up) => [hit(7, up ? scale(own("aimCracked"), 1) : 1), cracked(2), cracked(2, "player")], ["Deal #0 damage. You are both Cracked #1.", "Deal #0 damage, @2 if it was already Cracked. You are both Cracked #1."]),
  // New (the owner's order, 2026-12-24). Soft is what makes it hers: moult, and the foe comes for you with the great blow still drawn back.
  card("backswing", "Catch Him on the Backswing", "common", 1, (up) => [hit(scale(own("aimNext"), 6, up ? 2 : 1))], ["Deal #0 damage. If you are Soft, add the blow the foe shows for next turn.", "Deal #0 damage. If you are Soft, add twice the blow the foe shows for next turn."]),
  card("twomoves", "Have Another Go", "common", 0, (up) => [does(up ? "bothMovesAll" : "bothMoves", 1, up === 0)], ["A foe makes its next two moves this turn. If it does, it makes none next turn.", "Every foe makes its next two moves this turn. Each one that does makes none next turn."], { moves: true }),
  card("grip", "Hold of a Leg", "common", 2, (up) => [hit(6), does(up ? "holdMore" : "hold", 6, true)], ["Deal #0 damage. It takes #1 more at the end of every turn until you play another attack.", "Deal #0 damage. It takes #1 at the end of every turn, ^1 more each time, until you play another attack."]),
  card("show", "Show the Claw", "common", 1, (up) => [numb(1, up ? "allEnemies" : "chosen"), shell(5)], ["A foe is Numb #0. Gain #1 Shell.", "Every foe is Numb #0. Gain #1 Shell."]),
  card("comeon", "Come On, Then", "common", 0, (up) => [does("smell"), draw(just(up ? own("hitsComing") : each))], ["Every foe attacks you this turn, whatever it was going to do. Draw a card for each.", "Every foe attacks you this turn, whatever it was going to do. Draw a card for each hit that is coming%1."], { holds: "They are all coming already." }),
  card("wait", "Wait Your Turn", "common", (up) => (up ? 0 : 1), () => [does("putOff", 1, true)], "A foe makes no move this turn. Its next blow is doubled.", { waits: true }),
  card("notyet", "Not Yet", "common", 0, (up) => [...(up ? [shell(just({ count: "inHand" }, 3))] : []), does("endTurn")], ["End your turn. Keep your hand and your energy.", "End your turn. Keep your hand and your energy, and gain 3 Shell for each card you keep%0."]),
  card("backout", "Put My Back Out", "uncommon", 1, (up) => [hit(scale(own("might"), 7, 4)), does(up ? "mightHalf" : "mightGone")], ["Deal #0 damage.{ Might counts five times, and then you lose it all.| You lose all your Might.}", "Deal #0 damage.{ Might counts five times, and then you lose half of it.| You lose half your Might.}"]),
  card("pickin", "Lobster Pick", "uncommon", 1, (up) => [cracked(up ? 2 : 1), hit(4, just(own("aimCracks")))], "A foe is Cracked #0. Then hit it for #1, @1 for each Cracked on it."),
  card("behind", "And the One Behind Him", "uncommon", 2, (up) => [hit(16), does("spill", up ? 2 : 1)], ["Deal #0 damage. Damage left over from a kill goes into the next foe.", "Deal #0 damage. Damage left over from a kill goes into the next foe, doubled."]),
  lasts("busy", "A Slap in Passing", "uncommon", 1, () => [], (up) => [on("skill", [does(up ? "jabAll" : "jab", 1)])], ["When you play a card that is not an attack, hit the nearest foe for #t0.0.{ Might adds to it.}", "When you play a card that is not an attack, hit every foe for #t0.0.{ Might adds to it.}"]),
  card("door", "Too Big for Your Shell", "rare", 2, (up) => [might(just(own("might"), up ? 2 : 1)), does("holdsAtMost", 15)], ["Double your Might. Your shell holds #1 at most from now on.", "Triple your Might. Your shell holds #1 at most from now on."], some(own("might"), "You have no Might.")),
  card("same", "Same Place Again", "common", 1, (up) => [hit(scale(own(up ? "metEver" : "metNow"), 5))], ["Deal =0 damage, 3 more for each time you have hit it this turn%0.", "Deal =0 damage, 3 more for each time you have hit it this turn and 2 more for each time this fight%0."]),
  card("stick", "Stick Him and Wait", "common", 1, (up) => [hit(3), leaking(2), does(up ? "waitsTwice" : "waits", 3, true)], ["Deal #0 damage. It is Leaking #1, or 5 if you play no other attack this turn.", "Deal #0 damage. It is Leaking #1. Play no other attack this turn and it gets 3 more, then all its Leaking doubles."]),
  card("stool", "Straight Off the Stool", "common", 1, (up) => [hit(9, scale(own("opens"), 1, up ? 2 : 1))], ["Deal #0 damage. If this is the first card you play this turn, it lands twice*0.", "Deal #0 damage. If this is the first card you play this turn, it lands three times*0."]),
  card("rap", "Keep Knocking", "common", 0, (up) => [hit(up ? scale(own("rapped"), 3, 4) : 3), comesBack, does("dearer")], ["Deal #0 damage. This comes back to your hand and costs 1 more this turn.", "Deal #0 damage. This comes back to your hand. This turn it deals 4 more and costs 1 more."]),
  card("over", "Get It Over With", "rare", (up) => (up ? 0 : 1), () => [hit(8), does("over")], "Deal #0 damage. Every foe makes its move now instead of after your turn."),
  lasts("mend", "That Won't Mend", "rare", 1, () => [], (up) => [rule("unhealed"), ...(up ? [rule("worse")] : [])], ["Cracked stays on a foe.", "Cracked stays on a foe. Each Cracked past the first adds a quarter to hits on it."]),
  card("slab", "Clear the Slab", "rare", 2, (up) => [does("slab", up ? 2 : 1)], ["Play every other card in your hand for nothing, each at the nearest foe.", "Play every other card in your hand twice, for nothing, each at the nearest foe."], some({ count: "inHand" }, "You have no other card.", 2)),
];
