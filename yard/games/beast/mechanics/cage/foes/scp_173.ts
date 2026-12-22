// SCP-173 (2026-12-22): it moves when nobody looks. Before, any card aimed at it took its next move, which a good player
// did anyway to scare it in, so its rule changed no turn. Now it is the last card that counts, so the order of his turn does.

import type { Foe } from "./foe.ts";

/** What it does on turn one, by its name (content/act1/things.ts): nothing, so there is no move for a look to hold back. */
export const STANDS = "Stand in the Light";

export const scp173: Foe = {
  // 2026-12-22, the coordinator's words, "end your turn with your last card aimed at it, or it moves", in twenty.
  says: () => "It can't move while you look at it: aim your last card of the turn at it, or it moves.",
  more: [
    "Its sign is crossed out while the last card you played was aimed at it, and whole again once you play anything else.",
    "Only a card aimed at it is a look. Last One In, a door and a card's Loud are not.",
    "Take its move with a prize and it stays taken, whatever you play next.",
    "It only stands there on turn one, and it comes a step nearer each time it moves.",
  ],
  starts: (x) => void delete x.me.lostBy,
  at: {
    aim: (x, { mine }) => {
      if (mine) x.me.own = { aimed: 1 };
    },
  },
  done: (x) => {
    const looks = x.me.own?.["aimed"] === 1;
    delete x.me.own;
    if (!looks && x.me.lostBy === "watched") {
      delete x.me.lostBy;
      x.port.resume(x.uid);
    } else if (looks && x.move !== null && x.move !== STANDS && x.port.hesitate(x.uid)) {
      x.me.lostBy = "watched";
      x.port.emit("watched", 0, x.uid);
    }
  },
  after: (x) => {
    if (x.move !== STANDS) x.me.steps = (x.me.steps ?? 0) + 1;
  },
};
