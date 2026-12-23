// The Hall Moth (2026-12-22): one scare is no longer one thing in the cage, so the bars for all of them come first. In the
// Yard on Hard (2026-12-23) the last of them in hangs in the gap of the door too, where a door he holds never closes on it,
// so health buys all but one. With every moth slipping out, a player who held each door died in 2 to 6 rooms of 12.

import type { CageState } from "../../types.ts";
import type { Foe } from "./foe.ts";
import { IS_OUT, WORN_OUT } from "./words.ts";

/** The moth in the gap of the cage's open door, by uid: the last of them that ran in, where they slip a door (`CaseData.slips`); undefined with none in there. */
export const inTheGap = (s: Pick<CageState, "inCage" | "foes">): number | undefined => s.inCage.findLast((uid) => s.foes?.[String(uid)]?.ask === "moth" && s.foes[String(uid)]!.slips === true);

export const moth: Foe = {
  // Why it flies in, in one sentence (as asked, 2026-12-23: one with 3 of 8 Fright ran in too, and a player had no idea why).
  says: () => "It flies into the cage right behind anything that runs in, however little Fright it has, so have the bars up first.",
  slipsSays: "It flies in behind anything that runs in. The last moth in slips out of a door you hold.",
  more: [
    "It brings no extra push.",
    "It flies in behind another moth too, so one scared moth brings every loose one, front to back.",
    "One that something holds back stays out, and flies in behind the next thing that runs in once it is let go.",
    "Each moth is a run-in of its own.",
    "In the Yard on Hard the last one in hangs in the gap of the cage's door. A door you hold costs its health all the same, and keeps everything else in there.",
    IS_OUT,
    WORN_OUT,
  ],
  follows: () => true,
  slips: (x, door) => (door.held && inTheGap(x.s) === x.uid ? "slips" : null),
};
