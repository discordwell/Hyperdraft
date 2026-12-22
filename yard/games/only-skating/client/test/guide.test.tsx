// Scuff's guide to the first fight (guide.ts): a line for each thing to press, in the order it is pressed, gone when it is
// done, over a real first run; and nothing in any other fight unless Settings is asked for it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import type { TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { stepAt } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { game } from "../../content/index.ts";
import { FIRSTS } from "../../content/map.ts";
import type { CardKey } from "../../content/keys.ts";
import { NEWCOMER, STARTER, fight } from "../../content/keys.ts";
import { act, endTurn, fightOf, inHand, play } from "../../test/helpers/fight.ts";
import { tutorial } from "../guide.ts";
import client from "../index.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { plantHand } from "./pack.tsx";

const seenOf = (s: GameState, key: string | null, again = false, aim: number | null = null) => ({ model: { aim }, obs: client.engine.observe(s) as SkateObs, page: "fight", step: key === null ? null : { key }, input: "mouse", again }) as unknown as TutorialSeen<Shape>;
const idAt = (from: number, seen: TutorialSeen<Shape>): string | null => {
  const step = tutorial[stepAt(tutorial, from, seen)];
  return step === undefined || step.when?.(seen) === false ? null : step.id;
};
const plays = (s: GameState) => legalActions(game, s).filter((l) => l.action.t === "play");
const at = (id: string): number => tutorial.findIndex((t) => t.id === id);

describe("the first fight's guide", () => {
  /** Her first turn with these cards played: the step the guide is at once it is spent, and the fight then. */
  const firstTurn = (cards: readonly CardKey[]): { readonly id: string | null; readonly s: GameState } => {
    let s = plantHand(fightOf(game, fight(NEWCOMER), STARTER), [...cards, "brace", "brace"], 3);
    expect(idAt(0, seenOf(s, null))).toBe("trick");
    for (const k of cards) s = play(game, s, inHand(game, s, k)[0]!).state;
    return { id: idAt(at("stack"), seenOf(s, "play")), s };
  };

  // Regression (2026-12-22): she said to ride on with 33 on the line and two troopers of 18, and it was worth 17 a turn on.
  it("says to land the line that drops one of them, and to ride only the one that does not", () => {
    for (const cards of [["ollie_flip", "nose_grab", "ollie_180"], ["ollie", "ollie", "ollie"]] as const) expect(firstTurn(cards).id, cards.join()).toBe("land");
    const weak = firstTurn(["nose_grab", "brace", "brace"]);
    expect(weak.id).toBe("ride");
    const s = endTurn(game, weak.s, "ride").state;
    expect(idAt(at("ride"), seenOf(s, "endTurn:ride"))).toBe("add");
    expect(tutorial[at("add")]!.says(seenOf(s, null))).toMatch(/hit this turn/);
  });

  it("goes on past a landing to what a ride costs, and ends there", () => {
    let s = firstTurn(["ollie", "ollie", "ollie"]).s;
    const land = legalActions(game, s).find((l) => l.key.startsWith("endTurn:land"))!;
    s = act(game, s, land.key).state;
    expect(idAt(at("land"), seenOf(s, land.key))).toBe("add");
    for (let l = plays(s); l.length > 0; l = plays(s)) s = act(game, s, l[0]!.key).state;
    expect(idAt(at("add"), seenOf(s, "play"))).toBe("choice");
    expect(idAt(at("choice"), seenOf(s, "endTurn:ride"))).toBeNull();
  });

  it("names a card of her hand that is a trick, where there is one", () => {
    const s = plantHand(fightOf(game, fight(NEWCOMER), STARTER), ["brace", "ollie", "ollie_flip", "boneless"]);
    expect(tutorial[0]!.says(seenOf(s, null))).toBe("Click Ollie Flip, then the stage. It goes on my line.");
  });

  it("waits while a card is up, for the stage says how it is played", () => {
    expect(idAt(0, seenOf(fightOf(game, fight(NEWCOMER), STARTER), null, false, 3))).toBeNull();
  });

  it("keeps each line short", () => {
    const seen = seenOf(fightOf(game, fight(NEWCOMER), STARTER), null);
    for (const t of tutorial) expect(t.says(seen).split(/\s+/).length, t.id).toBeLessThanOrEqual(16);
  });

  it("says nothing in any other fight, unless it is asked for again", () => {
    const s = fightOf(game, FIRSTS[0]!, STARTER);
    expect(idAt(0, seenOf(s, null))).toBeNull();
    expect(idAt(0, seenOf(s, null, true))).toBe("trick");
  });
});
