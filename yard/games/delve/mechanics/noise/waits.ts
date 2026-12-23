// Who waits with the act's boss (2026-12-22; dig on). Who the winning Work woke is not gone: he goes on ahead to the act's
// boss and comes in there. So no dig is free for being the last Work's.
//
//   who    the first that a winning Work woke, or she woke digging on, as heavy as it woke him
//   most   one: each after makes him heavier instead (2.10: heavier, not a crowd): by a level for one a fight's noise
//          woke; by health alone for one she dug on for (`Wait.more`), so all of its price is the number the page shows
//   when   with the boss, the start of `waitTurn`, or as soon as the boss has lost half his health, in the middle of her Work
//          too (`comesForward`; 2026-12-23), whichever is first, shown from the fight's first frame; one hit that takes the
//          boss from over half to nothing ends the fight, and he never comes. In the next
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

/** One part in how many of this boss's health he who waits with him comes in at. */
export const waitPart = (t: Pick<NoiseTuning, "waitPart" | "waitPartOf">, boss: string): number => t.waitPartOf?.[boss] ?? t.waitPart;

/** The health of a boss at which, or under it, he who waits steps in front of him. */
export const lowAt = (t: Pick<NoiseTuning, "waitPart" | "waitPartOf">, boss: string, maxHp: number): number => Math.floor(maxHp / waitPart(t, boss));

/** What the boss has lost by then, in words: "half his health". */
export function lostWords(t: Pick<NoiseTuning, "waitPart" | "waitPartOf">, boss: string): string {
  const part = waitPart(t, boss);
  return part === 2 ? "half his health" : part === 3 ? "two thirds of his health" : `${part - 1} parts in ${part} of his health`;
}

/** When he steps in front of this boss, as every page says it (as asked, 2026-12-23): "on turn 2, or as soon as he has lost half his health". */
export const stepsInWords = (t: Pick<NoiseTuning, "waitTurn" | "waitPart" | "waitPartOf">, boss: string): string => `on turn ${t.waitTurn}, or as soon as he has lost ${lostWords(t, boss)}`;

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
