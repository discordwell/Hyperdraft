// What the people who made this game tell a player beside its rules, in the form every game's wiki reads (packages/wiki/src/hints.ts). (The owner, 24 December 2026: "If it provides gameplay hints I think that's actually good.")
// A hint that is not true is worse than none (the lead, that day). So behind each line of `helps`, `ways` and `pairs` stands where it comes from, and what rests on nothing is not here:
//   rules: read out of play/grid/shadow. turn one: the table in duel.md of what a captain asks in turn one. plans: the count of 24 December in play/grid/shadow/COUNTS.md, every captain against decks of five plans. COUNTS, foes.md, duel.md: what was counted before. strangers: what people did who had never seen it.
// Whoever changes a captain, a card or a rule reads his line here again. No line holds a number: it stands in a table and would change there and not here (test/plan.test.ts).
// A foe's id: a captain's is that of his match, a small foe's is its kind.

import type { Hints } from "../../../packages/wiki/src/hints.ts";

export const hints: Hints = {
  play: [
    "Each turn you lay cards, send the ships that are already out, and press End turn. Then your orders and his happen together.",
    "Send the ships first. It costs nothing, and a ship without work is a turn given away.",
    "The hard part is her weight: a swing comes a turn after you order it, so you always steer for where she should be in two turns.",
    "He gives his orders before you give yours. Read them, stop what would hurt, and hit where he will be.",
    "His armor eats what comes one at a time, so let several things reach the same side in the same turn.",
    "A run is three maps, and at the end of each waits a captain you have to beat.",
    "You begin with a plain deck and can add a card or a part at most stops. Take what works with what you already have.",
    "What she loses in one fight is still missing in the next, so look where you can be mended before you choose your way.",
  ],
  ways: [],
  mistakes: [
    "You lay new cards and forget the ships that are out. Look at each of them every turn before you look at your hand.", // COUNTS 23 Dec 09:19: whoever forgets them passes act 1 once in 24 runs, the same player who sends them on 19 times
    "You hit two foes a little, and both are whole again next turn. Send everything at one of them until it breaks, and then go on to the next.", // rules: size. strangers
    "You order a swing when you already need it. Order it a turn before, while he is still on his way.", // rules
    "You lay guns in the first turn, and nobody comes past them. Lay ships first, and guns on the side where you see him coming.", // duel.md: of 100 guns laid 35 go off, he keeps away from her side; on turn one a ship first is always right
    "You send torpedoes from far away, and they run past him. Wait until he is near, or send one from the bow when he lies straight ahead.", // COUNTS 23 Dec 11:08: a hit comes after one turn or hardly ever, and out of the tube twice as many hit as out of the bays
    "You leave one small ship of his at your stern because it looks harmless. She has no armor there, so drive it off before you do anything else.", // rules. strangers: two of four lost most of their hull that way
    "You leave a flight out until its fuel is gone, and it is lost. Bring it aboard the turn before, and one order sends it out again with a full tank.", // rules. strangers
    "You refuse cards in the first act to keep the deck small. Take one every time there, because with so few cards each one more helps.", // COUNTS 23 Dec 07:35: with twelve cards four more save over two hull a match, from seventeen on none does anything
    "You save steel for later, and it does nothing in a fight. Buy a part early, and it works in every fight after that.", // rules. sailor.mjs
    "You show him your bow for the whole match, until its armor is gone. Turn a long side to him in between, for the armor there does not wear.", // rules: strips. COUNTS 23 Dec 07:23
  ],
  // Counted, and nothing else is here: duel.md, "Two things together", 23 December, in brackets the hull each saves a match and how far that may be off. Both were refitted there.
  pairs: {
    magazine: { cards: ["destroyer", "slow", "spread"], line: "It counts for each torpedo by itself. A Spread is several of them, and a Destroyer sends one after the other all fight long." }, // 2.6, 2.2, 1.8 (1.0)
    ram: { cards: ["ahead", "grapple"], line: "Full Burn brings her bow to him before he can turn away, and a Grapple keeps him where he is until it is there." }, // 1.9, 1.5 (1.0)
    again: { cards: ["drones"], line: "Everything that is out works twice, and Drones are more than one flight for a single card." }, // 1.8 (0.7)
    deck2: { cards: ["corvette", "drones"], line: "Both stay out for the whole fight and never need a way home, so the places it gives are never empty." }, // 1.7, 1.4 (0.8)
    lead: { cards: ["drones"], line: "It hits harder for every other ship beside it, and Drones are more than one flight for a single card." }, // 1.6 (0.9)
  },
  helps: {
    // ---- the small foes
    flight: "Send Fighters to it as soon as it is there. They take it out the same turn, and until then it picks off your small ships.", // rules: clears, prey
    torpedoBoat: "Send a Corvette or two flights after it, and keep something in the lane of its torpedo until they are there.", // rules: its size. foes.md
    gunboat: "It comes up on the side with fewer loaded guns. Let your ships wait on that side, and strike it with all of them when it arrives.", // rules: its mind in foes.mjs, its size
    monitor: "Order a swing in the turn in which its line appears. A turn later is too late.", // rules: told three ends ahead, and she lies elsewhere only if she has swung before the last. foes.md: whoever never swings pays over ten hull
    minelayer: "It stays right ahead of her. Send a Corvette and a flight at it together, and swing if a mine already lies in her way.", // rules: its place, its size, inWay
    screen: "Send your ships round it to whoever it covers. It stops shots and torpedoes, and no ships.", // rules: it only lies in the line
    boarder: "Send a Corvette to each before it has lain at a bay for long. With a Deck Guard they can do nothing at all.", // rules: its size, and aim() with `rail`
    breaker: "Swing away before it reaches her. She cannot crush it, and to break it nearly all you have must strike it in one turn.", // rules: tough, its size. foes.md: whoever never swings pays about five hull, who swings none
    chaser: "Nothing of hers shoots backward, so send a Corvette and a flight back to it in the same turn.", // rules: its size. foes.md: whoever keeps all ships beside her pays three hull, who does not none
  },
};
