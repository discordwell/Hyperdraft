// SCP-173 (2026-12-22): it moves when nobody looks. Before, any card aimed at it took its next move, which a good player
// did anyway to scare it in, so its rule changed no turn. Now it is the last card that counts, so the order of his turn does.

import type { Foe } from "./foe.ts";

/** What it does on turn one, by its name (content/act1/things.ts): it winds up. */
export const STANDS = "Stand in the Light";

export const scp173: Foe = {
  // 2026-12-22, the coordinator's words, "end your turn with your last card aimed at it, or it moves", in twenty.
  says: () => "It can't move while you look at it: aim your last card of the turn at it, or it moves.",
  more: [
    "Its sign is crossed out while the last card you played was aimed at it, and whole again once you play anything else.",
    "Only a card aimed at it is a look. Last One In, a door and a card's Loud are not.",
    "Take its move with a prize and it stays taken, whatever you play next.",
    // 2026-12-22, a first-time player: it wound up all the same on turn one while they looked, and nothing marked it held.
    "On turn one it winds up, unless you look: then it does nothing, and it has to wind up next turn.",
    "It comes a step nearer each time it moves.",
  ],
  starts: (x) => {
    delete x.me.lostBy;
    delete x.me.own;
  },
  at: {
    aim: (x, { mine }) => {
      if (mine) x.me.own = { ...x.me.own, aimed: 1 };
    },
  },
  // `own.aimed`: the card being played was aimed at it. `own.winds`: what his look holds back is its winding up.
  done: (x) => {
    const { aimed, ...held } = x.me.own ?? {};
    x.me.own = held;
    const winds = x.move === STANDS;
    if (aimed === undefined && x.me.lostBy === "watched") {
      delete x.me.lostBy;
      delete x.me.own;
      x.port.resume(x.uid);
    } else if (aimed === 1 && x.move !== null && x.port.hesitate(x.uid)) {
      x.me.lostBy = "watched";
      if (winds) x.me.own = { winds: 1 };
      x.port.emit("watched", 0, x.uid);
    }
  },
  overnight: (x) => {
    if (x.me.lostBy === "watched" && x.me.own?.["winds"] === 1) x.port.showAgain(x.uid);
  },
  after: (x) => {
    if (x.move !== STANDS) x.me.steps = (x.me.steps ?? 0) + 1;
  },
};
