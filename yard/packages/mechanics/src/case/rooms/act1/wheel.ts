// Taken for a Ride (fights.md 22): the wheel is the case's optional step. Grabbed, everybody in the car is hurt, you too,
// and it can be grabbed again, asking one more each time. With the driver down nobody holds it: the car hits something as
// each of your turns ends, and the way out is the brake.

import type { EncSim, EnemyId, StepDef } from "@yard/core";
import { stepKey } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { resolveAtOnce } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who drives, what the wheel does to everybody, and the step that needs him, with what it asks once he is down. */
type Data = { readonly driver: EnemyId; readonly hurts: number; readonly step: string; readonly to: StepDef };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const driven = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === dataOf(es).driver);

/** What the wheel asks more each time it has been grabbed. */
const ONE_MORE = 1;

/** The turn the car last hit something. */
type Grab = { readonly on: number };

/** The car hits something: everybody in it is hurt, and your Block counts. */
function crash(es: EncSim, amount: number): void {
  keep(es, { on: es.enc.turn });
  resolveAtOnce(es, [{ op: "damage", amount, times: 1, target: { sel: "allEnemies" } }, { op: "damage", amount, times: 1, target: { sel: "player" } }], { src: "case" });
}

export const wheelRule: RoomRule<Grab | null> = {
  id: "the_wheel",
  hooks: {
    turnStart: (es) => {
      const wheel = es.enc.progress.optional;
      if (wheel === null || !wheel.filled || !driven(es)) return;
      es.enc.progress.optional = { def: { ...wheel.def, goal: { ...wheel.def.goal, count: wheel.def.goal.count + ONE_MORE } }, placed: 0, filled: false };
    },
    turnEnd: (es, s) => {
      if (!driven(es) && s?.on !== es.enc.turn) crash(es, dataOf(es).hurts);
    },
  },
  hears: { crash: { apply: (es, _s, n) => crash(es, n), text: (n) => `${n} to everyone in the car, you too` } },
  foes: {
    gone: (es, _s, _foe, was) => {
      if (was.was.enemy !== dataOf(es).driver) return;
      rewriteStep(es, { step: "key", key: stepKey(dataOf(es).step) }, dataOf(es).to, null);
      // There is no wheel to grab from him.
      if (es.enc.progress.optional?.filled === false) es.enc.progress.optional = null;
    },
  },
  // `regrows`: once filled it comes back asking this much more (the sign of it on the step: client band.ts).
  observe: (es) => (driven(es) ? { regrows: ONE_MORE } : { short: `Nobody's driving: ${dataOf(es).hurts} to all` }),
};
