// The Thing in the White Room (2026-12-22): it wants one more day, so its big push has to be met by tomorrow's bars.
//
// No Fright panics it before it is in (2026-12-22): it asks for bars by tomorrow, and a deck that frightens the whole
// room had its own noise put on that push all night, with no way to stop it.
//
// `me.n` is the days it still waits: 1 once its nerve is gone, 0 from his next turn's start. `own.free`: that turn's first
// card is being played, so it runs in with that card.

import type { Foe, FoeCtx } from "./foe.ts";

const ready = (x: FoeCtx): boolean => !x.inside && x.me.own?.["free"] === undefined && x.kit.frightOf(x.th) >= x.th.nerve;

export const white: Foe = {
  says: () => "When its nerve goes, it waits until tomorrow and runs in with your next turn's first card.",
  more: [
    "Until then it stays out of the cage, and it still makes its moves.",
    "No Fright panics it until it's in the cage: what goes past its nerve before that is gone.",
    "It runs in as that first card is done, whatever the card is. If you play no card that turn, it goes on waiting.",
    "That card is the one that ran it in: Lights Flicker as your first card puts up bars equal to its push.",
    "If it gets out of the cage, it waits again the next time its nerve goes.",
  ],
  passes: (x) => (x.inside ? undefined : null),
  waits: (x, th) => th.uid === x.uid && x.me.own?.["free"] === undefined,
  at: {
    turnStart: (x) => {
      if (ready(x)) x.me.n = 0;
    },
    frightened: (x, p) => {
      if (!p.mine || x.me.n !== undefined || !ready(x)) return;
      x.me.n = 1;
      x.sign("tomorrow", { thing: x.uid });
    },
    beforeLoud: (x) => {
      if (x.me.n !== 0) return;
      delete x.me.n;
      x.me.own = { free: 1 };
    },
    ran: (x, p) => {
      if (!p.mine) return;
      delete x.me.n;
      delete x.me.own;
    },
  },
};
