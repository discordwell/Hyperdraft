// The Hod-carriers of The Low Gallery, on Hard (2026-12-25, as asked: "he asks another question before he hits harder"). The Great
// Digger before them comes up in her Work, and only the Guard she has by then meets his blow. One Brace on block 1 met it every
// time: 8 of 14 recorded fights cost at most 5 health. So while the Digger is under they fill the blocks left of his hole with
// stones, laid on this Work or not. She sees the hole and the stones before WORK, and answers a turn ahead: with nothing left
// standing there is room for Guard on the block of the hole itself, and with the Hod-carrier felled no stone falls.

import type { Foe, FoeCtx } from "./foe.ts";
import { drops, hod } from "./hod.ts";

/** The block the King's Digger is under, from 0; undefined while he is up or gone. */
const holeOf = ({ c, es }: FoeCtx): number | undefined => es.enc.enemies.map((e) => c.foes?.[e.uid]).find((f) => f?.ask === "delver2" && f.under === true)?.at;

export const filler: Foe = {
  ...hod,
  says: (hard) => (hard ? "He drops a stone on every block you leave empty, and on every block left of the Great Digger's hole." : hod.says(hard)),
  // The Digger stands in front of him, so he has gone under before this turn comes.
  acts: (x) => drops(x, x.hard ? holeOf(x) : undefined),
};
