// SCP-3198 (2026-12-24): a whole task force as high as a hand, that takes everybody for giants and shoots the nearest. While
// somebody big stands in front of it, it works for him; with nobody there it shoots at him.

import type { ThingView } from "../../types.ts";
import type { Foe, FoeSelf } from "./foe.ts";

/** The Fright its shots give the one in front of it. */
export const SHOT = 5;

/** The nearest loose one in front of it in the row that is none of its own; undefined with nobody there. */
function inFront({ s, uid }: Pick<FoeSelf, "s" | "uid">, row: readonly ThingView[]): ThingView | undefined {
  const at = row.findIndex((th) => th.uid === uid);
  return row.slice(0, at).filter((th) => !s.inCage.includes(th.uid) && th.enemy !== row[at]!.enemy).at(-1);
}

export const scout: Foe = {
  about: "A whole task force, shrunk while it was hunting SCP-682. It takes everybody for giants, and shoots.",
  says: () => `It shoots the one in front of it for ${SHOT} Fright, and you only when nobody is there.`,
  more: [
    "That is the nearest loose one in front, and never another of its own kind.",
    "Whoever breaks at its shots runs into the cage at once, and wants bars at your next door.",
    "It looks as its move comes, after your door has shut.",
  ],
  shoots: (x) => {
    const to = x.inside ? undefined : inFront(x, x.row);
    return to === undefined ? null : { on: to.uid, n: SHOT };
  },
  blow: (x, as) => (inFront(x, x.port.things()) === undefined ? as : { amount: 0, times: 1 }),
  acts: (x) => {
    const to = inFront(x, x.port.things());
    if (to === undefined) return false;
    x.sign("shoots", { thing: to.uid }, SHOT);
    x.kit.frighten(to.uid, SHOT);
    x.kit.runIn();
    return true;
  },
};
