// Who waits with the act's boss (2026-12-22; dig on). What the noise told and a won fight ended before is not gone: it
// goes on ahead to the act's boss and comes in there. So no dig is free for being the last Work's, and a deck that ends
// its fights fast carries what it woke to the one fight that matters.
//
//   who    the first that the noise had told, or owed for the winning Work, as heavy as it was told
//   most   one: each after makes him heavier instead (2.10: heavier, not a crowd): by a level for one a fight's noise had
//          told; by health alone for one she dug on for (`Wait.more`), so all of its price is the number the page shows
//   when   with the boss, the start of `waitTurn`, never the first turn, shown from it as any told arrival is; in the next
//          fight he stands from its first turn, for the page she woke him on and the map both showed him
//   where  with the act's boss; or in the next fight she walks into, for one woken between fights (`sendAhead`'s room), who is
//          in as it opens. Where that is the boss's own fight, who waits there comes as many levels heavier as he had
//
// Why one: from six real decks at the Great Tor's door on Hard, six shuffles each, 36 of 36 were won with nobody waiting,
// 34 with one at any level from 1 to 9 (5 to 11 health more lost, by the level), and 31 with two or with three.

import type { Json, RunState } from "../../../../packages/core/src/index.ts";
import type { NoiseRun, NoiseTuning, Told, Wait, WaitRoom } from "../types.ts";
import { NOISE } from "../types.ts";

/** Who waits in a room of the act the run is in, or null. */
export function waitsIn(run: Pick<RunState, "act" | "mech">, room: WaitRoom = "boss", own: Json | null = run.mech?.[NOISE] ?? null): Wait | null {
  const r = own as unknown as NoiseRun | null;
  if (r === null || r.act !== run.act) return null;
  return (room === "boss" ? r.waits : r.next) ?? null;
}

/** He who waits once `others` have gone to join him: `grows` levels heavier for each past the first, and with what they had past their level's health. */
export const joined = (waits: Wait | null, others: readonly Wait[], grows = 1): Wait | null =>
  others.reduce<Wait | null>((w, x) => {
    if (w === null) return x;
    const more = (w.more ?? 0) + (x.more ?? 0);
    return { ...w, level: w.level + grows, ...(more > 0 ? { more } : {}) };
  }, waits);

/**
 * He who waits in the room of the fight that opens (`room`: the boss's own, or any other), told, with the turn he comes on.
 * 2026-12-22: one woken between fights came on turn 2 and struck on turn 3, and the test players on Hard had won most
 * plain fights by then, so waking him cost nothing. He stands there from the first turn, and strikes on the second.
 */
export function toldIn(t: Pick<NoiseTuning, "waitTurn">, run: Pick<RunState, "act" | "mech">, room: WaitRoom, own: Json | null): Told[] {
  const next = waitsIn(run, "next", own);
  const w = room === "next" ? next : joined(waitsIn(run, "boss", own), next === null ? [] : [next], next?.level);
  return w === null ? [] : [{ ...w, due: room === "next" ? 1 : t.waitTurn, waited: room }];
}
