// The doors in the Doorman's coat (types.ts `ThingData.ring`): for each card he plays that stays at work for the fight one of
// the doors of the corridor in there opens, and light comes out of it, in both his forms; unlocked he reaches through one more
// each turn. Each he has reached through makes his hits harder than the one before did, so he gives a deck time to set up and
// then comes up after it. Runs with 45 health or more at his door won 36 of 45, and what set those decks apart from the ones
// made of one kind was the cards at work: three or more in 60% against 19%. As much for every door took nearly as much from a
// deck with one such card as from a deck with four, since his second form is a few turns long. gate.ts counts them.
//
// Until 2026-12-25 it was a ring of keys. The owner: "there are way too many keys; I know it's a game about locking SCPs up
// but I didn't particularly want keys." The rule is as it was, and so are its names in the code and in a saved fight: `ring`,
// `hung` the doors open, `turned` those he has reached through.

import type { GateState } from "../types.ts";

/** How much harder the `nth` door he reaches through makes each of his hits. */
export const keyWorth = (step: number, nth: number): number => step * nth;

/** How much harder the first `turned` doors make each of his hits, all together. */
export const ringWorth = (step: number, turned: number): number => (step * turned * (turned + 1)) / 2;

/** How much harder the doors he will reach through in the next `turns` turns make each of his hits, on top of those before. */
export function ringAhead(step: number, gate: GateState | undefined, turns: number): number {
  if (gate?.stage !== "two") return 0;
  const { hung = 0, turned = 0 } = gate.ring ?? {};
  return ringWorth(step, Math.min(hung, turned + turns)) - ringWorth(step, turned);
}

const grows = (step: number): string => `his hits land ${keyWorth(step, 1)} harder, then ${keyWorth(step, 2)} more, then ${keyWorth(step, 3)} more`;

/** What the doors do, as his page says it. */
export const ringSays = (step: number): string => `A door stands open in his coat for each card you have at work, and he reaches through one more each turn: ${grows(step)}.`;

/** The mark on his plate: in his first form what the open doors will do, and unlocked what the next does. */
export const ringTip = (step: number, { hung, turned }: NonNullable<GateState["ring"]>, unlocked: boolean): string =>
  unlocked
    ? `${hung - turned} still to reach through, one each turn. The next makes his hits land ${keyWorth(step, turned + 1)} harder.`
    : `${hung === 1 ? "1 door stands" : `${hung} doors stand`} open in his coat, one for each card you have at work. Once he is unlocked he reaches through one more each turn: ${grows(step)}.`;
