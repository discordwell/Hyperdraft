// The Hall Moth (2026-12-22): one scare is no longer one thing in the cage, so the bars for all of them come first. And the
// last of them in hangs in the gap of the door (2026-12-23), where a door he holds never closes on it, so health buys all
// but one. With every moth slipping out, a player who held each door died in 2 to 6 rooms of 12.

import type { CageState } from "../../types.ts";
import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

/** The moth in the gap of the cage's open door, by uid: the last of them that ran in; undefined with none in there. */
export const inTheGap = (s: Pick<CageState, "inCage" | "foes">): number | undefined => s.inCage.findLast((uid) => s.foes?.[String(uid)]?.ask === "moth");

export const moth: Foe = {
  says: () => "It flies in behind anything that runs in. The last moth in slips out of a door you hold.",
  more: [
    "It goes in whatever its Fright, and it gets no panic by going in.",
    "It flies in behind another moth too, so one scared moth brings every loose one, front to back.",
    "One that something holds back stays out, and flies in behind the next thing that runs in once it is let go.",
    "Each moth is a run-in of its own.",
    "The last one in hangs in the gap of the cage's door. A door you hold costs its health all the same, and keeps everything else in there.",
    IS_OUT,
    WORN_OUT,
  ],
  follows: () => true,
  slips: (x, door) => (door.held && inTheGap(x.s) === x.uid ? "slips" : null),
};
