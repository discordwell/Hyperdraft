// Fox Shield (2026-12-22, a man since 2026-12-24): the row matters, because whoever stands behind his shield waits for him.

import type { Foe } from "./foe.ts";

export const hands: Foe = {
  says: () => "The one behind his shield can't run in until he does.",
  more: [
    "He holds the next loose one behind him. While that one is held, more Fright on him once he has broken is extra push, and he still makes his moves.",
    "As the shield runs in, the one it held runs in right behind him if he has broken.",
    "A Fox Shield can hold a Fox Shield, who holds the next.",
    "One who gets out of the cage holds again.",
  ],
  waits: (x, th) => !x.inside && x.row.slice(x.row.findIndex((t) => t.uid === x.uid) + 1).find((t) => !x.s.inCage.includes(t.uid))?.uid === th.uid,
};
