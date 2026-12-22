// SCP-914, the Clockworks (2026-12-22): it copies what is put to it. Before, its first move put a Wrong Copy out whatever
// he played, and on Hard turns 2 and 3, with two copies there and its two hardest settings, were two thirds of the room.

import type { Foe } from "./foe.ts";

/** The setting of its dial that copies, and the move it makes there once a card has been aimed at it, by their names (content/act2/things.ts). */
export const EVEN = "1:1";
export const COPIES = "A Wrong Copy";

export const scp914: Foe = {
  // 2026-12-22, the coordinator's words: "a copy walks out on 1:1 only if you aimed at the machine that turn".
  says: () => "On 1:1 it copies: aim at it that turn and a Wrong Copy walks out.",
  more: [
    "Its move changes on its sign as you aim, so you see it before your turn ends. However many cards you aim, one copy walks out.",
    "Leave it alone on 1:1 and it only mends. Noise and Fright on every loose thing are not aimed at it.",
    "Take its move and no copy walks out.",
    "Its dial turns one setting a turn, so 1:1 comes round again on turn 6.",
  ],
  puts: { move: COPIES, when: (x) => x.move !== null && x.me.own?.["aimed"] === 1 },
  starts: (x) => void delete x.me.own,
  at: {
    aim: (x, { mine }) => {
      if (!mine || x.move !== EVEN) return;
      x.me.own = { aimed: 1 };
      x.show(COPIES);
    },
  },
  after: (x) => void delete x.me.own,
};
