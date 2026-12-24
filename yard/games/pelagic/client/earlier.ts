// A play as a build before 2026-12-24 took it. Nobody was asked then whose place a newcomer takes on a full floor: a ghost
// or a fry went, else the smallest, and the play did not say so. A run begun in such a build goes on in this one, and UNDO
// and "Why did I lose?" step through its plays again: each is read as the one that made room then. Regression (the lead,
// 2026-12-24): this build refused such a play, so its run came back with nothing to undo.
//
// Only a step reads a play so. What a card can do now is asked without it (turn.tsx `ahead`), so the page never offers it.

import { actText, howText, isRefused, parseAct, parseHow } from "../mechanics/how.ts";
import { FALL } from "../mechanics/types.ts";

const PLAY = /^(play:\d+(?::e\d+)?)(?:>(.+))?$/;
const ACT = `mech:${FALL}:`;

/** The key of a play or an ink that does not say whose place is taken, as it was meant then; null for any other key. */
export function asEarlier(key: string): string | null {
  const play = PLAY.exec(key);
  if (play !== null) {
    const how = parseHow(play[2] ?? "");
    return isRefused(how) || how.way.way === "guest" || how.place !== undefined || how.least === true ? null : `${play[1]}>${howText({ ...how, least: true })}`;
  }
  const act = key.startsWith(ACT) ? parseAct(key.slice(ACT.length)) : null;
  return act === null || isRefused(act) || act.act !== "ink" || act.places !== undefined || act.least === true ? null : `${ACT}${actText({ ...act, least: true })}`;
}
