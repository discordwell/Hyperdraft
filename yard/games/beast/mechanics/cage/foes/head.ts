// The Head of the Table (2026-12-22, turned round the same day: with everyone made to wait for it, minding its rule cost
// more than not): it goes in last. While any other thing is loose it stays out, and nobody waits for it.

import type { Foe } from "./foe.ts";

export const head: Foe = {
  // The coordinator's words, 2026-12-22.
  says: () => "It goes in last: while anyone else is loose it waits, and Fright past its nerve is panic.",
  more: [
    "As the last of the others runs in, it goes in right behind them if it's at its nerve. If it isn't, it runs in at its nerve like anyone else.",
    "One that comes in later is somebody else, and it waits for that one too. So is one that's hiding.",
    "While it waits it still makes its moves.",
  ],
  // Two of them never wait for each other: neither would ever go in.
  waits: (x, th) => th.uid === x.uid && !x.inside && x.row.some((o) => o.uid !== x.uid && !x.s.inCage.includes(o.uid) && x.s.foes?.[o.uid]?.ask !== x.me.ask),
  at: {
    ran: (x, p) => {
      if (!p.mine && !x.inside && x.kit.frightOf(x.th) >= x.th.nerve) x.kit.goIn(x.uid);
    },
  },
};
