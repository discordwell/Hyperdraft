// Mole Rat (2026-12-22, a man since 2026-12-24): he comes out through any gap, so the bars have to fit the push. His cage wants noise or
// fewer bars, where every other cage only wants more bars.
// No room deals him since 2026-12-24 (SCP-7566 has his rule); he is here for the runs saved with him in them.

import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

/**
 * The most bars to spare a door may have and still hold it. Until later the same day it was 6 and 4: a door seldom had that
 * many to spare, and not reading it cost 4 health. At 1, 20 Hard fights in its three rooms: 2 to 4 health for a player who
 * reads it, 5 to 12 more for one who does not.
 */
const MOST = { regular: 4, hard: 1 } as const;
const most = (hard: boolean): number => (hard ? MOST.hard : MOST.regular);

export const crawler: Foe = {
  says: (hard) => `If a door shuts with more than ${most(hard) === 1 ? "1 bar" : `${most(hard)} bars`} to spare, he slips out between them.`,
  more: [
    "Bars to spare are the bars that count at the door less the whole push in the cage, his own push too. Noise at anything in the cage is extra push, so it uses up spare bars.",
    "A door you hold has none to spare, so he stays in. A Hundred Days holds him whatever the bars.",
    IS_OUT,
    WORN_OUT,
    "The door uses up the bars even if nobody stays in.",
  ],
  bars: (hard) => ({ spare: most(hard) }),
  slips: (x, door) => (!door.held && door.bars - door.push > most(x.hard) ? "slips" : null),
};
