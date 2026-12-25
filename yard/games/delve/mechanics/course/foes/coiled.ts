// The Coiled Shell-Beast alone in its room, on Hard (2026-12-24, as asked: "one who is only open every other turn"). In each
// turn it makes its Spines it is shut from the start of her Work, and not even the first card laid gets in. So the great blow
// waits a turn, and what is laid meanwhile breaks rings or stands on Guard. Seven recorded fights cost 9 health, four of them at
// most 5: one card in each of two Works felled it. The same Works played with this cost 18.

import type { Foe } from "./foe.ts";
import { RING, shell } from "./shell.ts";

/** The move it is shut for (content/act2/foes.ts), every other one of its order. */
const SHUT_FOR = "Spines";

export const coiled: Foe = {
  ...shell,
  says: (hard) => (hard ? `Only the first card laid to strike it each Work gets in, and on the turns of its ${SHUT_FOR} none does. Every other breaks a ring: ${RING[1]} off its blow.` : shell.says(hard)),
  brief: (hard) => (hard ? `Only the first card laid to strike it gets in, and on the turns of its ${SHUT_FOR} none does; every other breaks a ring, ${RING[1]} off its blow.` : shell.brief!(hard)),
  wholeKind: true,
  readies: (x) => {
    shell.readies!(x);
    if (x.hard && x.move === SHUT_FOR) x.me.closed = true;
    else delete x.me.closed;
  },
};
