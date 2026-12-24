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

import { actText, howText, isRefused, parseAct, parseHow } from "../mechanics/how.ts";
import { hunterRef } from "../mechanics/fall/block.ts";
import type { FallPayload, StrikeRef } from "../mechanics/types.ts";
import { FALL, parsePayload, payloadText } from "../mechanics/types.ts";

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
 * Whether this is the end of a turn with the orders and cards of `draft`, wherever it says that the Dazzles lie: on strikes they may (`may`) or do (`lit`)
 * lie on, or nowhere. Until the evening of 2026-12-24 one that she had not moved went to another strike as she gave an order, so such an end says another than this build's.
 */
export function endsWithLight(payload: string, draft: FallPayload, { lit, may }: { readonly lit: readonly StrikeRef[]; readonly may: readonly StrikeRef[] }): boolean {
  const p = parsePayload(payload);
  if (lit.length === 0 || "refused" in p || payloadText({ ...p, light: [] }) !== payloadText({ ...draft, light: [] })) return false;
  return p.light === undefined || (p.light.length === lit.length && p.light.every((x) => lit.includes(x) || may.includes(x)));
}
