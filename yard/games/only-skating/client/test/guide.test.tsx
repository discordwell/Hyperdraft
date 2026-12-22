// Scuff's guide to the first fight (guide.ts): a line for each thing to press, in the order it is pressed, gone when it is
// done, over a real first run; and nothing in any other fight unless Settings is asked for it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../../packages/core/src/index.ts";
import type { TutorialSeen } from "../../../../packages/shell/src/game.ts";
import { stepAt } from "../../../../packages/shell/src/wiki/Tutorial.tsx";
import { game } from "../../content/index.ts";
import { FIRSTS } from "../../content/map.ts";
import { NEWCOMER, STARTER, fight } from "../../content/keys.ts";
import { act, endTurn, fightOf, inHand, play } from "../../test/helpers/fight.ts";
import { tutorial } from "../guide.ts";
import type { Shape, SkateObs } from "../shape.tsx";

const seenOf = (s: GameState, key: string | null, again = false, aim: number | null = null) => ({ model: { aim }, obs: observe(game, s) as SkateObs, page: "fight", step: key === null ? null : { key }, input: "mouse", again }) as unknown as TutorialSeen<Shape>;
const idAt = (from: number, seen: TutorialSeen<Shape>): string | null => {
  const step = tutorial[stepAt(tutorial, from, seen)];
  return step === undefined || step.when?.(seen) === false ? null : step.id;
};
const plays = (s: GameState) => legalActions(game, s).filter((l) => l.action.t === "play");
const at = (id: string): number => tutorial.findIndex((t) => t.id === id);

describe("the first fight's guide", () => {
  it("moves on as each thing is done, and says when they start to hit", () => {
    let s = fightOf(game, fight(NEWCOMER), STARTER);
    expect(idAt(0, seenOf(s, null))).toBe("trick");
    s = play(game, s, inHand(game, s, "ollie")[0]!).state;
    expect(idAt(at("trick"), seenOf(s, "play"))).toBe("stack");
    for (let l = plays(s); l.length > 0; l = plays(s)) s = act(game, s, l[0]!.key).state;
    expect(idAt(at("stack"), seenOf(s, "play"))).toBe("ride");
    s = endTurn(game, s, "ride").state;
    expect(idAt(at("ride"), seenOf(s, "endTurn:ride"))).toBe("add");
    expect(tutorial[at("add")]!.says(seenOf(s, null))).toMatch(/hit this turn/);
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
