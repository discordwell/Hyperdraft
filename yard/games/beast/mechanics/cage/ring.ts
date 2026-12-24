// The Doorman's ring of keys (2026-12-22; types.ts `ThingData.ring`): a key goes on it for each card he plays that stays at
// work for the fight, in both his forms, and unlocked he turns one each turn. Each key turned makes his hits harder than the
// one before did, so he gives a deck time to set up and then comes up after it. Runs with 45 health or more at his door won 36
// of 45, and what set those decks apart from the ones made of one kind was the cards at work: three or more in 60% against 19%.
// A flat key took nearly as much from a deck with one such card as from a deck with four, since his second form is a few
// turns long. gate.ts hangs and turns them.

import type { GateState } from "../types.ts";

/** How much harder the `nth` key he turns makes each of his hits. */
export const keyWorth = (step: number, nth: number): number => step * nth;

/** How much harder the first `turned` keys make each of his hits, all together. */
export const ringWorth = (step: number, turned: number): number => (step * turned * (turned + 1)) / 2;

/** How much harder the keys he will turn in the next `turns` turns make each of his hits, on top of those turned. */
export function ringAhead(step: number, gate: GateState | undefined, turns: number): number {
  if (gate?.stage !== "two") return 0;
  const { hung = 0, turned = 0 } = gate.ring ?? {};
  return ringWorth(step, Math.min(hung, turned + turns)) - ringWorth(step, turned);
}

const grows = (step: number): string => `his hits land ${keyWorth(step, 1)} harder, then ${keyWorth(step, 2)} more, then ${keyWorth(step, 3)} more`;

/** What the ring does, as his page says it. */
export const ringSays = (step: number): string => `He has a key for each card you have at work, and turns one each turn: ${grows(step)}.`;

/** The mark on his plate: in his first form what the keys on it will do, and unlocked what the next does. */
export const ringTip = (step: number, { hung, turned }: NonNullable<GateState["ring"]>, unlocked: boolean): string =>
  unlocked
    ? `${hung - turned} still to turn, one each turn. The next makes his hits land ${keyWorth(step, turned + 1)} harder.`
    : `${hung === 1 ? "1 key" : `${hung} keys`}, one for each card you have at work. Once he is unlocked he turns one each turn: ${grows(step)}.`;
