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
  about: "A whole task force, shrunk on a hunt. It takes everybody for giants, and shoots.",
  says: () => `It shoots the one in front of it for ${SHOT} Fright, and you only when nobody is there.`,
  more: [
    "That is the nearest loose one in front, and never another of its own kind.",
    "Whoever breaks at its shots runs into the cage at once.",
    "It looks as its move comes, after your door has shut.",
  ],
  shoots: (x) => {
    const to = x.inside ? undefined : inFront(x, x.row);
    return to === undefined ? null : { on: to.uid, n: SHOT };
  },
  // In the cage its sign says what it has for him: who stands in front of it once it is out, nobody knows yet.
  blow: (x, as) => (x.inside || inFront(x, x.port.things()) === undefined ? as : { amount: 0, times: 0 }),
  acts: (x) => {
    const to = inFront(x, x.port.things());
    if (to === undefined) return false;
    x.sign("shoots", { thing: to.uid }, SHOT);
    x.kit.frighten(to.uid, SHOT);
    x.kit.runIn();
    return true;
  },
};
