// Who waits with the act's boss (2026-12-22; dig on). What the noise told and a won fight ended before is not gone: it
// goes on ahead to the act's boss and comes in there. So no dig is free for being the last Work's, and a deck that ends
// its fights fast carries what it woke to the one fight that matters.
//
//   who    the first that the noise had told, or owed for the winning Work, as heavy as it was told
//   most   one: each after makes him heavier instead (2.10: heavier, not a crowd): by a level for one a fight's noise had
//          told, by the course's `digOnLevels` for one she dug on for
//   when   the start of `waitTurn`, never the first turn, shown from it as any told arrival is
//
// Why one: from six real decks at the Great Tor's door on Hard, six shuffles each, 36 of 36 were won with nobody waiting,
// 34 with one at any level from 1 to 9 (5 to 11 health more lost, by the level), and 31 with two or with three.

import type { Json, RunState } from "../../../../packages/core/src/index.ts";
import type { NoiseRun, NoiseTuning, Told, Wait } from "../types.ts";
import { NOISE } from "../types.ts";

/** Who waits with the boss of the act the run is in, or null. */
export function waitsIn(run: Pick<RunState, "act" | "mech">, own: Json | null = run.mech?.[NOISE] ?? null): Wait | null {
  const r = own as unknown as NoiseRun | null;
  return r !== null && r.act === run.act ? (r.waits ?? null) : null;
}

/** He who waits once `more` have gone to join him, `grows` levels heavier for each past the first. */
export const joined = (waits: Wait | null, more: readonly Wait[], grows = 1): Wait | null => more.reduce<Wait | null>((w, x) => (w === null ? x : { ...w, level: w.level + grows }), waits);

/** He who waits as the boss's fight opens with him: told, with the turn he comes on. */
export const toldAtBoss = (t: Pick<NoiseTuning, "waitTurn">, w: Wait | null): Told[] => (w === null ? [] : [{ ...w, due: t.waitTurn, waited: true }]);
