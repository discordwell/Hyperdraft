// A play, and an end of the turn, as a build before 2026-12-24 took them. Nobody was asked then whose place a newcomer takes on a full floor: a ghost
// or a fry went, else the smallest, and the play did not say so. A run begun in such a build goes on in this one, and UNDO
// and "Why did I lose?" step through its plays again: each is read as the one that made room then. Regression (the lead,
// 2026-12-24): this build refused such a play, so its run came back with nothing to undo.
//
// Nor was she asked which strike of the hunter's a Dazzle halves: each lay on the next one to come. This build's END TURN
// says where they lie (turn.tsx `endDraft`), so one that says nothing of them is an earlier build's. Read by the rule of now
// it came to other numbers, and the way back that no longer led to where the run stood was dropped (2026-12-24).
//
// Only a step reads a play so. What a card can do now is asked without it (turn.tsx `ahead`), so the page never offers it.

import type { GameState } from "../../../packages/core/src/index.ts";
import { actText, howText, isRefused, parseAct, parseHow } from "../mechanics/how.ts";
import { hunterRef } from "../mechanics/fall/block.ts";
import { staticOf } from "../mechanics/fall/floor.ts";
import { fallOf } from "../mechanics/state.ts";
import { FALL, parsePayload, payloadText } from "../mechanics/types.ts";
import { quiet } from "./turn.tsx";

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

/** The end of a turn that says of no Dazzle on the hunter where it lies, as it was meant then; null for any other. `lit`: how many of its strikes they lie on. */
export function endAsEarlier(payload: string, lit: number): string | null {
  const p = parsePayload(payload);
  return lit === 0 || "refused" in p || p.light !== undefined ? null : payloadText({ ...p, light: Array.from({ length: lit }, (_, i) => hunterRef(i)) });
}

/**
 * Bosun, practised, could strike and still guard only in a turn a trick was played in, and a save of such a turn says so of
 * him. His card says it of every turn now, so nothing is kept of it: else the fight stepped through again comes to another
 * state than the one saved, and "Why did I lose?" would begin where that stands. `inner`: a copy of the saved one, changed in place.
 */
export function stillGuards(inner: GameState): GameState {
  const es = quiet(inner), s = fallOf(es);
  for (const f of s?.followers ?? []) if (f.wake && staticOf(es, s!, f, "still_guards") > 0) f.wake = false;
  return inner;
}
