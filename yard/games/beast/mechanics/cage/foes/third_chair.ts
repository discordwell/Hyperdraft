// Fox Breacher (2026-12-22, a man since 2026-12-24): doors are his trade, so one that shuts without him is paid for at once.

import type { Foe } from "./foe.ts";

/** What each ram hits for, always, as its sentence says it: a hit of its own number, as Law's Left Hand's cut is. */
const RAM = { regular: 5, hard: 8 } as const;
const ram = (hard: boolean): number => (hard ? RAM.hard : RAM.regular);

export const thirdChair: Foe = {
  says: (hard) => `Every time a door shuts without him, he rams you at once for ${ram(hard)}.`,
  more: [
    "Any door: one you held, one a card shut in the middle of your turn, or A Hundred Days.",
    "Block stops it. It's always that much: getting out doesn't make it harder, and Starstruck doesn't make it softer.",
    "In the cage he rams nobody, and a door that shuts nobody in brings no ram. It takes no move of his, so a prize doesn't stop it.",
  ],
  shut: (x) => {
    if (x.inside) return;
    x.sign("rams", { thing: x.uid }, ram(x.hard));
    x.strikeFlat(ram(x.hard));
  },
};
