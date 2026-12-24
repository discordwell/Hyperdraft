// The numbers and sentences of SCP-3125's room that stand round the owner's own (2026-12-22, the coordinator), read by the
// content's traits and by the rules, so this file imports nothing.
//
// Over 20 doors of players' winning runs on Hard with 30 health or more, a careful player came through the room at 1 and a
// blind one at 2: the part hit for 15, 25 and 25 while its field left three cards a turn against 138 nerve, and spiders left
// loose hit for 25, 55 and 90 together. What the owner wrote stays as he wrote it: the five spiders, 125 nerve, 25 a hit and
// 5 more a turn, 55 push, the part's fives, a card gone for each card played.

/**
 * The Block each card its field takes from his hand is worth to him. It was 5, the part's own.
 * 2026-12-24, as asked, in these words: "it probably shouldn't give *that* much block when it takes a card".
 */
export const FIELD_BLOCK = 2;

/** How many of the spiders that are loose reach him in a turn, the first in first. */
export const REACHES = 1;

/** What he gets as he goes in, said word for word by the open door and by GO IN (gate.ts `mended`; 2026-12-24, as asked). */
export const HEALS_FIRST = "you're back to full health first";

/** What a loss in there costs, said word for word by the open door and by GO IN. */
export const LOST_THERE = "Lose in there, and you lose the night you just won.";

/** The spiders' own rule, as their trait says it. */
export const BEHIND = {
  name: "One at a Time",
  says: "Only the one in front reaches you. The others wait behind it, count up all the same, and step up as it goes in.",
} as const;

/** What a spider says on a turn it waits; `hit` is what it would hit for now. */
export const waitsBehind = (hit: number): string => `Another one is in front of it, so it makes no move. It counts up all the same, and would hit for ${hit} now.`;
