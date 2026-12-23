// The examiner's clipboard, as data: until which turn its item can be done, and what doing it pays. One pay is drawn for
// each fight, of those that are worth something to this ship.

import type { Clipboard } from "../fight/index.ts";
import type { AnyUse } from "./verbs.ts";

export const CLIPBOARD = {
  last: { fight: 5, hard: 5, boss: 6 },
  pays: {
    fight: [[{ v: "gold", n: 20 }], [{ v: "heal", n: 8 }], [{ v: "loud", n: 2 }]],
    hard: [[{ v: "upgrade", n: 1 }], [{ v: "gold", n: 35 }], [{ v: "loud", n: 2 }]],
    boss: [[{ v: "heal", n: 14 }], [{ v: "loud", n: 3 }]],
  },
} as const satisfies Clipboard & { readonly pays: Record<string, readonly (readonly AnyUse[])[]> };
