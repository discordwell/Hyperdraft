// The numbers and sentences of SCP-3125's room that stand round the owner's own (2026-12-22, the coordinator), read by the
// content's traits and by the rules, so this file imports nothing.
//
// What was asked for stays as it was asked for: the five that come, 25 a hit and 5 more a turn, 55 push, the first one's
// fives, a card gone for each card played (two in the second fight), and all of them hitting at once.

/**
 * The Block each card its field takes from his hand is worth to him, in the first fight. It was 5, the first one's own.
 * 2026-12-24, as asked, in these words: "it probably shouldn't give *that* much block when it takes a card".
 */
export const FIELD_BLOCK = 2;

/** The same in the second fight, where it takes two: 1 each, so that a card played gives no more Block than in the first (2026-12-25, as asked). */
export const ROOMS_BLOCK = 1;

/** What is in there and how he meets it, said where he is asked whether he goes on (gate.ts `goesOn`, `mended`; 2026-12-24 and 25, as asked: "you should get a heal first", and two fights of their own). */
export const TWO_FIGHTS = "SCP-3125 fights you twice, each time from full health and with your whole deck.";

/** What a loss in there costs, said there too. */
export const LOST_THERE = "Lose in there, and you lose the night you just won.";

/** What the two ways come to, a sign each on the page (client/after.tsx `WAYS`) and a sentence each in the text game (gate.ts `goesOn`). */
export const COMES_TO = { enter: { won: "Win both: SCP-3125 is beaten", lost: "Lose one: the run is lost" }, leave: { won: "The run is won, now", stays: "SCP-3125 stays in there" } } as const;

/** What each limb is to the one before it (types.ts `WholeGate.nerves`; 2026-12-24, as asked), said by their own trait. */
export const HARDER_EACH = "harder to scare than the last";

/** What stands there in the first of the two fights, as its trait says it (2026-12-25, as asked: nobody says what kind of thing it is, only that all of these are parts of one). */
export const ONE_LIMB = { name: "One limb of it", says: "SCP-3125 is bigger than the room. What you see here is one of its limbs." } as const;

/** The same of those that come in the second, and their own rule. */
export const FROM_THE_PORTAL = { name: "One more limb", says: `All of them are SCP-3125's. Each one that comes through is ${HARDER_EACH}.` } as const;
