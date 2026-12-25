// SCP-7566 (2026-12-24): a land squid that wears a door. It wants one that shut easily, so the bars have to fit the push: its cage
// wants noise or fewer bars, where every other only wants more bars.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

/** The most bars to spare a door may have and still hold it. */
export const SPARE = { regular: 4, hard: 1 } as const;
const spare = (hard: boolean): number => (hard ? SPARE.hard : SPARE.regular);

export const squid: Foe = {
  about: "A land squid that wears a door. It does the knocking itself.",
  says: (hard) => `If a door shuts with more than ${hard ? `${SPARE.hard} bar` : `${SPARE.regular} bars`} to spare, it puts that door on and walks out.`,
  more: [
    "Bars to spare are the bars that count at the door less the whole push in the cage, its own push too. Noise at anything in the cage is extra push, so it uses up spare bars.",
    "Two of them in there go by the same bars, so both walk out or both stay in.",
    "A door you hold has none to spare, so it stays in. A Hundred Days holds it whatever the bars.",
    IS_OUT,
    WORN_OUT,
    "The door uses up the bars even if nobody stays in.",
  ],
  bars: (hard) => ({ spare: spare(hard) }),
  slips: (x, door) => (!door.held && door.bars - door.push > spare(x.hard) ? "wearsDoor" : null),
};
