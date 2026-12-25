// On a slow line a run he asks for on the title begins once the first beat of its opening is here: the title stands until
// then, the choice he pressed filling, for as long as a beat waits for its pictures at most. Nothing else is fetched
// meanwhile. Regression (a first visit on a line of 90 KB a second, 2026-12-24): the title gave way to three seconds of
// black before the first panel.

import { slowLine } from "../../../../shell/src/art/line.ts";
import type { Newest } from "../../../../shell/src/app/newest.ts";
import type { Fills } from "../../run/fills.ts";
import { ahead } from "../assets/ahead.ts";
import { filesOf, firstBeatKeys } from "../assets/next.ts";
import { STORY_PATIENCE_MS, makeReady, waitedFor } from "../assets/ready.ts";
import type { ClientProfile } from "../session/profile.ts";
import { openingAsked } from "./opening-first.ts";
import { OPENING, STAGE } from "./parts.ts";

/** Whether an opening that begins now has the line to itself: a slow one, that has not brought the stage yet. */
export const opensAlone = (): boolean => STAGE.got() === null && slowLine();

/** `begin`, the way a run begins (newest.ts), with the first beat waited for. `fills`: the button he pressed, as it fills. */
export function onFirstBeat(begin: Newest["begin"], profile: () => ClientProfile, fills: () => Fills): Newest["begin"] {
  return (run, here) => {
    // The next run from the end of the last has no opening.
    if (run.again || !opensAlone()) return begin(run, here);
    const filling = fills();
    const pictures = filesOf(firstBeatKeys(profile()), 1);
    const wants = [OPENING.load(), ...pictures.map(makeReady)];
    let left = wants.length;
    filling.lacks(left);
    for (const it of wants) void it.then(() => filling.lacks(--left), () => {});
    openingAsked();
    let over = () => {};
    void ahead.hold(new Promise<void>((r) => (over = r)));
    let back = false;
    const first = Promise.race([Promise.allSettled(wants), new Promise((r) => setTimeout(r, STORY_PATIENCE_MS))]);
    const off = begin(run, () => void first.then(() => {
      if (back) return;
      waitedFor(pictures);
      here();
    }));
    // Taken back, or begun: the store calls this as the run begins, too.
    return () => {
      back = true;
      off();
      filling.ends();
      over();
    };
  };
}
