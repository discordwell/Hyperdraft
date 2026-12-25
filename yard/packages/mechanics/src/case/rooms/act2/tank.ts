// Air (fights.md 47): one store of energy for the whole dive. Nothing refills it but what gives you energy anywhere, and
// from the first deck down you may start up as any turn ends. You are at the top as the next one starts, so whoever is down
// there has one more go at you, with the trunk in your arms or without. Whoever stays longer than a dive takes breathes the
// tank empty, whoever else is down there and whatever gives him energy: 1 as a turn starts, then 2, then 3, and where there
// is not that much left he is hauled up with what he has. Where the dive goes deeper (`below`), every turn takes some from
// the moment a certain deck is done.

import type { EncSim, StepKey } from "@yard/core";
import { caseDef, changeEnergy, paysGold, progressSteps } from "@yard/core";
import { closeNow } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the tank holds, the step that must be done before the way up is open, the first turn that takes a breath as it starts, and what every turn takes `below` a step once it is done. */
type Data = { readonly energy: number; readonly up: StepKey; readonly thins: number; readonly below?: { readonly step: StepKey; readonly takes: number } };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** You are on your way `up`; and the turn that did the step every turn takes air `below`. */
type Dive = { readonly up?: true; readonly below?: number };
const isUnseen = (x: ReturnType<typeof progressSteps>[number]): boolean => !x.filled || x.over === true;

/** What turn `turn` takes out of the tank as it starts. */
function takes(es: EncSim, s: Dive | null, turn: number): number {
  const { thins, below } = dataOf(es);
  return Math.max(0, turn - thins + 1, below !== undefined && s?.below !== undefined && turn > s.below ? below.takes : 0);
}
/** Whether there is not that much left. Where cards are paid for in gold the tank is no purse of his: it lasts as long as a full one would. */
function runsOut(es: EncSim, s: Dive | null, turn: number): boolean {
  const n = takes(es, s, turn);
  if (n === 0 || !paysGold(es.game)) return n > es.enc.player.energy;
  let all = 0;
  for (let t = 1; t <= turn; t++) all += takes(es, s, t);
  return all > dataOf(es).energy;
}

/** What a breath left is worth to a test player, in health: about what a card of that cost does. */
const A_BREATH = 2;
/** And each deck you came up without seeing: a card, or a relic. One where every turn takes air holds more. */
const LEFT_BELOW = 8;
const LEFT_DEEPEST = 12;
function leftBelow(es: EncSim): number {
  const { below } = dataOf(es), steps = progressSteps(es.enc.progress);
  const deepest = below === undefined ? steps.length : steps.findIndex((x) => x.key === below.step) + 1;
  return steps.reduce((n, x, i) => n + (!isUnseen(x) ? 0 : i < deepest ? LEFT_BELOW : LEFT_DEEPEST), 0);
}

/** The last deck wants two turns: what it holds, by how much of their air is still in the tank. */
function keptForBelow(es: EncSim): number {
  const { below } = dataOf(es);
  if (below === undefined || paysGold(es.game)) return 0;
  const two = 2 * below.takes;
  return (LEFT_DEEPEST * Math.min(es.enc.player.energy, two)) / two;
}

/** What is left, and once a turn takes some of it, what the next one takes. */
function leftNow(es: EncSim, s: Dive | null): string {
  const { energy } = es.enc.player, next = es.enc.turn + 1, n = takes(es, s, next);
  if (runsOut(es, s, next)) return "Last of the air: up next turn";
  if (paysGold(es.game)) return `$${energy} left for the dive`;
  return n > 0 ? `${energy} energy, next turn takes ${n}` : `${energy} energy left for the dive`;
}

export const tankRule: RoomRule<Dive | null> = {
  id: "tank",
  keepsEnergy: () => true,
  holds: () => true,
  hears: { goes_up: { apply: (es) => keep(es, { up: true }), text: () => "you go up with what you have" } },
  hooks: {
    turnStart: (es, s) => {
      const { turn } = es.enc;
      if (s?.up === true) return closeNow(es);
      if (runsOut(es, s, turn)) {
        // Hauled up from above the first deck he has seen nothing, and nobody pays for that.
        if (!progressSteps(es.enc.progress).some((x) => x.key === dataOf(es).up && x.filled)) es.enc.unpaid = true;
        return closeNow(es);
      }
      if (!paysGold(es.game)) changeEnergy(es, -takes(es, s, turn));
      if (turn !== 1) return;
      // Where cards are paid for in gold there is only his own.
      if (!paysGold(es.game)) changeEnergy(es, dataOf(es).energy);
      es.enc.progress.optional = null;
    },
  },
  stepFilled: (es, s, step) => {
    const def = caseDef(es.game.content, es.enc.caseId).optional;
    if (step === dataOf(es).up && def !== null) es.enc.progress.optional = { def, placed: 0, filled: false };
    if (!progressSteps(es.enc.progress).some(isUnseen)) keep(es, { up: true });
    else if (step === dataOf(es).below?.step) keep(es, { ...s, below: es.enc.turn });
  },
  carries: true,
  // A dive the next turn has no air for is as over as one he comes up from himself; and whoever goes below keeps air for it.
  value: (es, s) => (s?.up === true || runsOut(es, s, es.enc.turn + 1) ? -leftBelow(es) : A_BREATH * es.enc.player.energy + keptForBelow(es)),
  // The breaths left, for the picture (his bubbles, and the glass that fogs), and what the next turn takes, for the energy's own sign.
  observe: (es, s) => {
    const next = es.enc.turn + 1, n = takes(es, s, next), goesUp = s?.up === true || runsOut(es, s, next);
    return { short: s?.up === true ? "Going up" : leftNow(es, s), sign: { n: es.enc.player.energy }, air: { n: es.enc.player.energy, of: dataOf(es).energy, ...(n > 0 && !goesUp && !paysGold(es.game) ? { takes: n } : {}) } };
  },
};
