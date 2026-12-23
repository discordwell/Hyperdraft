// Money is a symbol (docs/yard/four-dollars/fights.md, part 9): in a case that says so (rooms/rule.ts CaseRoom `gold`),
// that much gold puts 1 on a step, any time in your turn and as often as you like, or once a turn, or once for each man you've met, where it says so. In one that says `health`, a pint of
// yours does, each dearer than the last and only so many; in one that says `energy`, what energy you have left. It is the module's one act (core mechanic.ts Acts), `buy:<step>`.

import type { EncSim, StepKey, StepState } from "@yard/core";
import { dollars, inPurse, mechState, openSteps, paysGold, pointOf, stepSize, workStep } from "@yard/core";
import { caseModule } from "./module.ts";
import { ruleOf } from "./rooms/index.ts";
import { roomOf } from "./rooms/rule.ts";
import { countsFor, payThoseDue } from "./spend.ts";

const PREFIX = "buy:";

/** What a symbol is bought with. */
export type Pays = "gold" | "health" | "energy";

/** So much of it, in words: "$15", "2 energy". */
const priceSaid = (pays: Pays, n: number): string => (pays === "gold" ? dollars(n) : `${n} ${pays}`);

/** What you have of each to pay with: the last of your health is not for sale. */
const HAVE: Readonly<Record<Pays, (es: EncSim) => number>> = { gold: (es) => es.run.gold, health: (es) => es.run.hp - 1, energy: (es) => es.enc.player.energy };

/** The open steps that take it now, what one symbol costs on them and in what, and how many more it buys where that has an end; null in a case where nothing buys any. */
export function forSale(es: EncSim): { readonly pays: Pays; readonly price: number; readonly enough: boolean; readonly steps: readonly StepState[]; readonly onceATurn?: true; readonly left?: number } | null {
  const { gold, health, energy } = roomOf(es);
  const open = openSteps(es.enc.progress).filter((s) => !s.filled && s.placed < (stepSize(s.def) ?? 0));
  const at = (pays: Pays, price: number, steps: readonly StepState[] = open) => ({ pays, price, enough: HAVE[pays](es) >= price, steps });
  if (gold?.onceATurn === true && es.enc.turnState.bought === true) return null;
  const { enemies, defeated, down = [], goldPaid = 0 } = es.enc;
  const left = gold?.onceEach === true ? enemies.length + defeated.length + down.length - Math.floor(goldPaid / gold.price) : undefined;
  if (left === 0) return null;
  if (gold !== undefined) return { ...at("gold", gold.price, open.filter((s) => gold.steps === undefined || gold.steps.includes(s.key))), ...(gold.onceATurn === true ? { onceATurn: true } : {}), ...(left === undefined ? {} : { left }) };
  if (energy !== undefined) return paysGold(es.game) ? at("gold", energy.price * pointOf(es.game)) : at("energy", energy.price);
  const given = es.enc.pints ?? 0;
  return health === undefined || given >= health.most ? null : at("health", health.price + health.rises * given);
}

export const buyAct = (key: StepKey): string => `${PREFIX}${key}`;

export function buyMenu(es: EncSim): string[] {
  const s = forSale(es);
  return s === null || !s.enough ? [] : s.steps.map((x) => buyAct(x.key));
}

const stepOf = (es: EncSim, payload: string): StepState | undefined => forSale(es)?.steps.find((x) => buyAct(x.key) === payload);

export function buyProblem(es: EncSim, payload: string): string | null {
  const s = forSale(es);
  if (s === null || stepOf(es, payload) === undefined) return "nothing you could pay with is a symbol there now";
  return s.enough ? null : `that is ${priceSaid(s.pays, s.price)}, and you have ${priceSaid(s.pays, HAVE[s.pays](es))}`;
}

/** "pay $15 toward Get Mrs. Sabo her flour". */
export const buyName = (es: EncSim, payload: string): string => `pay ${priceSaid(forSale(es)?.pays ?? "gold", forSale(es)?.price ?? 0)} toward ${stepOf(es, payload)?.def.name ?? payload.slice(PREFIX.length)}`;

/** What it costs goes, one symbol stands on the step, and Augie walks to it; whoever called settles what that fills. */
export function buy(es: EncSim, payload: string): void {
  const { enc, run, log } = es;
  const sale = forSale(es);
  const s = stepOf(es, payload);
  if (s === undefined || sale === null || !sale.enough) throw new Error(`case: ${payload} is not for sale`);
  if (sale.pays === "gold") {
    run.gold -= sale.price;
    enc.turnState.bought = true;
    enc.goldPaid = (enc.goldPaid ?? 0) + sale.price;
    log.emit({ e: "gold", delta: -sale.price, after: run.gold });
    inPurse(es);
  } else if (sale.pays === "energy") {
    enc.player.energy -= sale.price;
    log.emit({ e: "energy", delta: -sale.price, after: enc.player.energy });
  } else {
    enc.pints = (enc.pints ?? 0) + 1;
    run.hp -= sale.price;
    log.emit({ e: "hp", unit: { unit: "player" }, delta: -sale.price, after: run.hp, cause: "damage" });
  }
  const had = s.placed;
  s.placed = Math.min(stepSize(s.def) ?? 0, had + countsFor(es, s.def.payroll, 1));
  enc.turnState.placed = true;
  log.emit({ e: "placed", step: s.key, optional: false, n: s.placed - had, after: s.placed });
  workStep(es, s.key);
  ruleOf(es)?.bought?.(es, mechState(es, caseModule), s.key);
  payThoseDue(es, s.def.payroll, had, s.placed);
}
