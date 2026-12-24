// The rules that hold while a Power or a relic is there, and the one of Round She Goes: what a card aims at one foe goes
// to every foe. It turns over the card's own data, so that the play, the card's words and what it shows while held are
// read from one thing.

import type { CardUid, Effect, EncSim, Op } from "../../../packages/core/src/index.ts";
import { faceNow, needsTarget, playCost, staticsOf } from "../../../packages/core/src/index.ts";
import type { Does, Rule } from "./kinds.ts";
import { WICK } from "./kinds.ts";

/** The numbers of a standing rule, one for each Power or relic that has it. */
export const rules = (es: EncSim, of: Rule): number[] => staticsOf(es, "mech").flatMap((s) => (s.id === WICK && s.of === of ? [s.n] : []));
export const holds = (es: EncSim, of: Rule): boolean => rules(es, of).length > 0;
export const countsAsOne = (es: EncSim, energy = es.enc.player.energy): boolean => energy === 1 || rules(es, "asOne").includes(energy);

/** Whether a card that leaves this much energy goes to every foe. */
export const beams = (es: EncSim, energy = es.enc.player.energy): boolean => rules(es, "beam").some((n) => countsAsOne(es, energy) || (n === 1 && energy === 2));
/** Whether this card of the hand is for one foe and, played now, would go to every foe. */
export function wouldBeam(es: EncSim, card: CardUid): boolean {
  const face = faceNow(es, card);
  if (face === null || !needsTarget(face) || beamed(face.effect) === face.effect || !holds(es, "beam")) return false;
  const left = es.enc.player.energy - playCost(es, card, face);
  return left >= 0 && beams(es, left);
}

const ALL: Partial<Record<Does, Does>> = { bleed: "bleedAll", eat: "eatAll" };
function toAll(op: Op): Op {
  switch (op.op) {
    case "delay":
    case "repeat":
      return { ...op, effect: op.effect.map(toAll) };
    case "if":
      return { ...op, then: op.then.map(toAll), else: op.else.map(toAll) };
    case "mech": {
      const { target, ...rest } = op, ev = target === undefined ? undefined : ALL[op.ev as Does];
      return ev === undefined ? op : { ...rest, ev };
    }
    case "damage":
    case "applyStatus":
    case "changeIntent":
    case "takeGrit":
      return op.target.sel === "chosen" ? { ...op, target: { sel: "allEnemies" } } : op;
    default:
      return op;
  }
}
/**
 * The same with every part that goes to the foe aimed at going to each of them. A number that reads that foe reads each in
 * turn. What it gives you comes once and reads the one aimed at. Prism hands on what one foe has, so it reaches them all as it is.
 */
export const beamed = (effect: Effect): Effect => (effect.some((op) => op.op === "mech" && op.ev === ("spread" satisfies Does)) ? effect : effect.map(toAll));
