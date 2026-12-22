// Money is a symbol (docs/yard/four-dollars/fights.md, part 9): in a case that says so (rooms/rule.ts CaseRoom `gold`),
// that much gold puts 1 on a step, any time in your turn and as often as you like. It is the module's one act
// (core mechanic.ts Acts), `buy:<step>`.

import type { EncSim, StepKey, StepState } from "@yard/core";
import { openSteps, stepSize, workStep } from "@yard/core";
import { roomOf } from "./rooms/rule.ts";

const PREFIX = "buy:";

/** The open steps that take gold now, and what one symbol costs on them; null in a case where money buys nothing. */
export function forSale(es: EncSim): { readonly gold: number; readonly steps: readonly StepState[] } | null {
  const g = roomOf(es).gold;
  if (g === undefined) return null;
  const steps = openSteps(es.enc.progress).filter((s) => !s.filled && s.placed < (stepSize(s.def) ?? 0) && (g.steps === undefined || g.steps.includes(s.key)));
  return { gold: g.price, steps };
}

export const buyAct = (key: StepKey): string => `${PREFIX}${key}`;

export function buyMenu(es: EncSim): string[] {
  const s = forSale(es);
  return s === null || es.run.gold < s.gold ? [] : s.steps.map((x) => buyAct(x.key));
}

const stepOf = (es: EncSim, payload: string): StepState | undefined => forSale(es)?.steps.find((x) => buyAct(x.key) === payload);

export function buyProblem(es: EncSim, payload: string): string | null {
  const s = forSale(es);
  if (s === null || stepOf(es, payload) === undefined) return "gold buys nothing there now";
  return es.run.gold < s.gold ? `that is ${s.gold} gold, and you have ${es.run.gold}` : null;
}

/** "pay 15 gold toward Get Mrs. Sabo her flour". */
export const buyName = (es: EncSim, payload: string): string => `pay ${forSale(es)?.gold ?? 0} gold toward ${stepOf(es, payload)?.def.name ?? payload.slice(PREFIX.length)}`;

/** The gold goes, one symbol stands on the step, and Augie walks to it; whoever called settles what that fills. */
export function buy(es: EncSim, payload: string): void {
  const { enc, run, log } = es;
  const price = forSale(es)?.gold ?? 0;
  const s = stepOf(es, payload);
  if (s === undefined || run.gold < price) throw new Error(`case: ${payload} is not for sale`);
  run.gold -= price;
  enc.goldPaid = (enc.goldPaid ?? 0) + price;
  log.emit({ e: "gold", delta: -price, after: run.gold });
  s.placed += 1;
  enc.turnState.placed = true;
  log.emit({ e: "placed", step: s.key, optional: false, n: 1, after: s.placed });
  workStep(es, s.key);
}
