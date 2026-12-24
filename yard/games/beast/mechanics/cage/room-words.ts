// The numbers and sentences of SCP-3125's room that stand round the owner's own (2026-12-22, the coordinator), read by the
// content's traits and by the rules, so this file imports nothing.
//
// What was asked for stays as it was asked for: the five spiders, 25 a hit and 5 more a turn, 55 push, the part's fives, a
// card gone for each card played, and all of them hitting at once.

/**
 * The Block each card its field takes from his hand is worth to him. It was 5, the part's own.
 * 2026-12-24, as asked, in these words: "it probably shouldn't give *that* much block when it takes a card".
 */
export const FIELD_BLOCK = 2;

/** What he gets as he goes in, said word for word by the open door and by GO IN (gate.ts `mended`; 2026-12-24, as asked). */
export const HEALS_FIRST = "you're back to full health first";

/** What a loss in there costs, said word for word by the open door and by GO IN. */
export const LOST_THERE = "Lose in there, and you lose the night you just won.";

/** What each spider is to the one before it (types.ts `GateData.nerves`; 2026-12-24, as asked), said by the open door and by their own trait. */
export const HARDER_EACH = "harder to scare than the last";

/** The spiders' own rule, as their trait says it. */
export const FROM_THE_PORTAL = { name: "From the portal", says: `Each one that comes through is ${HARDER_EACH}.` } as const;
