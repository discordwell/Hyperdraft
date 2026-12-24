// Down in the Third and He Can't Talk With His Jaw Broke (fights.md 15 and 10): a step that needs somebody on his feet.
// When he is out of it, felled or over the ropes, the step asks something else, and what the case pays is read from who
// stood as it closed.

import type { EncSim, EnemyId, FallenFoe, StepDef } from "@yard/core";
import { stepKey } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who, the step that needs him, and what it asks without him. */
type NeedsHim = { readonly who: EnemyId; readonly step: string; readonly to: StepDef };

/** Somebody is out of it: the step that needed him, if it was he, asks something else (a rule's own `foes.gone`). */
export function withoutHim(es: EncSim, was: FallenFoe): void {
  const { who, step, to } = roomOf(es).rule as unknown as NeedsHim;
  if (was.was.enemy === who) rewriteStep(es, { step: "key", key: stepKey(step) }, to, null);
}

export const onceGone: RoomRule = {
  id: "once_gone",
  foes: { gone: (es, _s, _foe, was) => withoutHim(es, was) },
  // `rounds`: it is a bout of so many, one a turn, and the short line says which this is.
  observe: (es) => {
    const { rounds } = roomOf(es).rule as unknown as { readonly rounds?: number };
    if (rounds === undefined) return null;
    return { short: es.enc.turn <= rounds ? `This is round ${es.enc.turn}` : "The bout is over", sign: es.enc.turn <= rounds ? { n: `${es.enc.turn}/${rounds}` } : { off: true } };
  },
};
