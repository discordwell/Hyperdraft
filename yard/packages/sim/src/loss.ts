// What a death is worth to a search beside a fight that stands badly. A leaf (eval.ts) has one price for a death and none
// that a state the run lives in cannot fall under: a boss of three thousand health, or a number of his that grows each
// turn, put living on thousands under it. The search then took the line that died soonest: it laid nothing before the King
// in Gold where a full row lived (2026-12-24, Delve!), and a third of the turns before Only Skating's last bosses began so.
//
// Two things keep a death the worst there is. Whatever a state the run lives in is worth, it is worth more than one it does
// not. And a search begun where the fight already stands low prices a death lower too, so that a blow or two more off the
// foe does not pay for one.

import type { EvalWeights } from "./eval.ts";

/** How far over a death's worth the worth of a state the run lives in starts to bend. */
const BEND = 50;

/** `v`, the worth of a state the run lives in, as it is down to BEND over `loss`, then bent toward it without reaching it: low states keep their order. */
export function aboveTheLoss(v: number, loss: number): number {
  const bend = loss + BEND;
  return v >= bend ? v : loss + BEND ** 2 / (BEND + bend - v);
}

/** A search's numbers with a death at least half its price under what the fight is worth (`worth`, by the weights it is given) as the search begins. */
export function lossUnder<P extends { readonly weights: EvalWeights }>(params: P, worth: (w: EvalWeights) => number): P {
  const { loss } = params.weights;
  const under = worth({ ...params.weights, loss: Number.NEGATIVE_INFINITY }) + loss / 2;
  return under >= loss ? params : { ...params, weights: { ...params.weights, loss: under } };
}
