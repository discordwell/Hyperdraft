// Election Night (fights.md 30): three men who step down one after another, each with a step that sends him off. Beat one
// with your hands, and the next has learned to take a punch; fill his step, and the next one's asks more.

import type { EncSim, EnemyId, StepKey } from "@yard/core";
import { callWave, mulBps, progressSteps, stepSize } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The men in the order they step down: the first is in the room as it opens, and each of the others is one of the case's waves. */
type Data = { readonly men: readonly { readonly enemy: EnemyId; readonly step: StepKey }[]; readonly takesBps: number; readonly more: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** The one who takes less from your hits. */
type Learned = { readonly tough: EnemyId | null };

const isTough = (es: EncSim, s: Learned | null, uid: number): boolean => s !== null && es.enc.enemies.some((e) => e.uid === uid && e.enemy === s.tough);

export const learnsRule: RoomRule<Learned | null> = {
  id: "learns",
  stepFilled: (es, _s, key) => {
    const { men, more } = dataOf(es);
    const at = men.findIndex((m) => m.step === key);
    const steps = progressSteps(es.enc.progress);
    const step = steps.find((x) => x.key === key);
    if (at === -1 || step === undefined) return;
    // One whose step is full before his turn never steps down.
    if (at > 0 && es.enc.waves[at - 1]!.came === 0) es.enc.waves[at - 1]!.came = 1;
    // What the one after him takes from it, unless that one is dealt with already.
    const next = men[at + 1];
    if (next !== undefined && steps.some((x) => x.key === next.step && !x.filled)) {
      if (step.placed < (stepSize(step.def) ?? 0)) keep(es, { tough: next.enemy });
      else rewriteStep(es, { step: "key", key: next.step }, { grow: more }, null);
    }
    // Somebody he called in may still be there, and the next one steps down all the same.
    if (!es.enc.enemies.some((e) => men.some((m) => m.enemy === e.enemy))) callWave(es);
  },
  foes: {
    takes: (es, s, foe, amount) => (isTough(es, s, foe) ? mulBps(amount, dataOf(es).takesBps) : amount),
    traits: (es, s, foe) => (isTough(es, s, foe) ? [{ id: "takes_half", name: "Learned from the last one", says: "You beat the last one with your hands, so your hits do half to him." }] : []),
  },
};
