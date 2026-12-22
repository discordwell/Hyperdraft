// The Head of the Table (2026-12-22): nobody goes into the cage before it does, and then everyone who is ready goes too.

import type { Foe } from "./foe.ts";

export const head: Foe = {
  says: () => "Until it runs in, nobody else can, and then everyone at their nerve goes in with it.",
  more: [
    "While it's loose, a thing whose nerve is gone waits. More Fright on it is panic, and it still makes its moves.",
    "A thing that comes in later waits too.",
    "As the Head of the Table runs in, everything at its nerve runs in right behind it, front to back. The rest stay loose.",
    "If it gets out of the cage, everyone waits for it again.",
  ],
  waits: (x, th) => !x.inside && th.uid !== x.uid,
  at: {
    ran: (x, p) => {
      if (p.mine) for (const th of x.kit.loose()) if (x.kit.frightOf(th) >= th.nerve) x.kit.goIn(th.uid);
    },
  },
};
