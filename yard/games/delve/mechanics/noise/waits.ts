// Who waits with the act's boss (2026-12-22; dig on). What the noise told and a won fight ended before is not gone: it
// goes on ahead to the act's boss and comes in there. So no dig is free for being the last Work's, and a deck that ends
// its fights fast carries what it woke to the one fight that matters.
//
//   who    what the fight's own noise had told, or owed for the winning Work, as heavy as it was told
//   most   `waitMost` of them; one more makes the lightest come a level heavier (2.10: heavier, not a crowd)
//   when   one at a time from `waitFirst`, never on the first turn, shown from it as any told arrival is

import type { Json, RunState } from "../../../../packages/core/src/index.ts";
import type { NoiseRun, NoiseTuning, Told, Wait } from "../types.ts";
import { NOISE } from "../types.ts";

/** Who waits with the boss of the act the run is in, the first to come in first. */
export function waitsIn(run: Pick<RunState, "act" | "mech">, own: Json | null = run.mech?.[NOISE] ?? null): readonly Wait[] {
  const r = own as unknown as NoiseRun | null;
  return r !== null && r.act === run.act ? (r.waits ?? []) : [];
}

/** Those who wait with `more` come to them. */
export function joined(t: Pick<NoiseTuning, "waitMost">, waits: readonly Wait[], more: readonly Wait[]): readonly Wait[] {
  const out = [...waits];
  for (const w of more) {
    if (out.length < t.waitMost) {
      out.push(w);
      continue;
    }
    const lightest = out.reduce((a, x, i) => (x.level < out[a]!.level ? i : a), 0);
    out[lightest] = { ...out[lightest]!, level: out[lightest]!.level + 1 };
  }
  return out;
}

/** Those who wait, as the boss's fight opens with them: told, each with the turn it comes on. */
export const toldAtBoss = (t: Pick<NoiseTuning, "waitFirst" | "waitEvery">, waits: readonly Wait[]): Told[] =>
  waits.map((w, i) => ({ kind: w.kind, level: w.level, due: t.waitFirst + i * t.waitEvery, waited: true }));
