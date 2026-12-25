// What ate last turn, a limb or a cast, eats nothing in this one: it makes its move, and the turn after it is hungry again. One hand
// fed a whole room every turn, and He Can Have That took whole moves from the Dowager, the Robber and Loy (five runs, 2026-12-23).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

type Play = Parameters<typeof legalActions>[1];
const enc = (state: Play) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
function facing(fight: string, card: string, upgraded = false, relics: readonly string[] = []): GameState {
  const state = newRun(game, { seed: seed(4), difficulty: "hard", deck: Array.from({ length: 5 }, () => ({ card, upgraded })) } as never);
  Object.assign(state.run, { act: Number(fight[1]), relics: [...relics], hp: 900, maxHp: 900 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  // Whoever comes in on Hard is left out: what is asked is what the one who stands there eats.
  Object.assign((state.screen as unknown as { enc: object }).enc, { waves: [] });
  return fed(state);
}
/** A cast lies behind her again, and she has energy. */
function fed(state: GameState): GameState {
  const now = structuredClone(state), it = enc(now);
  Object.assign(it.player, { energy: 9 });
  (it.mech!["moult" as never] as unknown as { cast: number }).cast = 30;
  return now;
}
/** Whom a card in her hand can be given to; or, of one that is not aimed, that it can be played. */
const takers = (state: GameState): readonly (number | null)[] => [...new Set(legalActions(game, state).flatMap(({ action: a }) => (a.t === "play" ? [(a.target ?? null) as number | null] : [])))];
function does(state: GameState, t: "play" | "endTurn" | "mech", target?: number): GameState {
  const done = step(game, state, legalActions(game, state).find(({ action: a }) => a.t === t && (target === undefined || (a.t === "play" && a.target === target)))!.action);
  if (!done.ok) throw new Error("refused");
  return done.state;
}
const moves = (state: GameState): readonly boolean[] => enc(state).enemies.map((e) => e.intent?.hesitate !== true);
const signs = (state: GameState): readonly string[][] => { const { screen } = observe(game, state); if (screen.view !== "encounter") throw new Error("no fight"); return screen.enemies.map((e) => (e.traits ?? []).map((t) => t.id as string).filter((id) => id === "busy" || id === "sated")); };
const why = (state: GameState): string | null => { const { screen } = observe(game, state); if (screen.view !== "encounter") throw new Error("no fight"); return (screen.hand[0] as { readonly why?: string | null }).why ?? null; };

describe.each([["worry", "a3_chair"], ["chew", "a3_chair"], ["worry", "a3_dowager"], ["chew", "a3_dowager"]] as const)("%s in %s", (card, fight) => {
  const start = facing(fight, card), [first, ...others] = enc(start).enemies.map((e) => e.uid as unknown as number);
  const ate = does(start, "play", first), next = fed(does(ate, "endTurn")), after = fed(does(next, "endTurn"));

  it("is taken, not taken the turn after, and taken again the turn after that", () => {
    expect([takers(start), takers(next), takers(after)]).toEqual([[first, ...others], others.length > 0 ? others : [], [first, ...others]]);
    expect([moves(ate)[0], moves(next)[0]]).toEqual([false, true]);
  });
  it("is said on whom ate, that turn and the next, and by the card where nobody here is hungry", () => {
    expect([signs(ate)[0], signs(next)[0], signs(after)[0]]).toEqual([["busy"], ["sated"], []]);
    expect(why(next)).toBe(others.length > 0 ? null : "It ate last turn.");
  });
});

it("Something to Chew+ passes by whoever ate last turn", () => {
  const start = facing("a3_chair", "chew", true), [first] = enc(start).enemies.map((e) => e.uid as unknown as number), all = does(start, "play");
  expect(moves(all)).toEqual([false, false]);
  expect([takers(fed(does(all, "endTurn"))), why(fed(does(all, "endTurn")))]).toEqual([[], "They ate last turn."]);
  // Only one of them ate.
  const one = fed(does(all, "endTurn"));
  (enc(one).mech!["moult" as never] as unknown as { ate: number[] }).ate = [first!];
  expect(moves(does(one, "play"))).toEqual([true, false]);
});

it("what a moult called off its food has not eaten", () => {
  const start = facing("a3_chair", "worry");
  Object.assign(enc(start).player, { block: 30 });
  const [first] = enc(start).enemies.map((e) => e.uid as unknown as number), called = does(does(start, "play", first), "mech");
  expect(signs(called)[0]).toEqual([]);
  expect(takers(fed(does(called, "endTurn")))).toContain(first);
});

// The Wallfish was fed behind its door and she moulted: it came out at her for 24, and its page said that in there it cannot smell her (a stranger, 2026-12-23).
// What cannot smell her was marked as held back while anything of hers was done, so that what ate there was not held back after it.
it("one behind its door eats there and does not come at a moult", () => {
  const start = facing("a1_wallfish", "chew"), foe = () => enc(start).enemies[0]!;
  Object.assign(foe(), { block: 55, intent: { ...foe().intent, action: "shut" } });
  Object.assign((enc(start).mech!["moult" as never] as unknown as { beasts: { foes: Record<number, object> } }).beasts.foes[foe().uid as unknown as number]!, { in: true, done: true });
  enc(start).player.block = 15;
  const ate = does(start, "play"), out = does(ate, "mech");
  const now = (state: GameState) => { const e = enc(state).enemies[0]!; return [e.intent!.action, e.intent!.hesitate]; };
  expect([now(ate), now(out)]).toEqual([["shut", true], ["shut", true]]);
  expect(enc(does(out, "endTurn")).enemies[0]!.hp).toBe(foe().hp);
});

// One Blackbeetle was dead and the other up without its head: Plate, Milk Claws and Stand It Up were refused with "It ate last turn." (a hand run, 2026-12-23).
it.each(["plate", "milk", "stand", "cut"])("with nobody left that she can touch, %s", (card) => {
  const start = facing("a2_beetles", card), it = enc(start), { foes } = (it.mech!["moult" as never] as unknown as { beasts: { foes: Record<number, object> } }).beasts;
  for (const e of it.enemies) Object.assign(foes[e.uid as unknown as number]!, { in: true, n: 2 });
  // An attack has nobody to land on; the others are played all the same.
  expect([why(start), takers(start)]).toEqual(card === "cut" ? ["it needs a target, and none can be aimed at now", []] : [null, [null]]);
});
