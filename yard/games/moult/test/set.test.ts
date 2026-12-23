// Don't Let It Set: no hit takes more than 2 health the turn it is played, and 1 more each turn after that. What the card
// says while it is in play, what her tag shows and what a blow takes are one number.

import { expect, it } from "vitest";
import type { CaseId } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { viewOf } from "../mechanics/moult.ts";

const fight = () => {
  let state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 10 }, () => ({ card: "set", upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  state.run.hp = state.run.maxHp = 200;
  const enc = () => { if (state.screen.screen !== "encounter") throw new Error("the fight is over"); return state.screen.enc; };
  enc().player.block = 0;
  const act = (kind: "play" | "endTurn"): number => {
    const hp = state.run.hp, went = step(game, state, legalActions(game, state).find((l) => l.action.t === kind)!.action);
    if (!went.ok) throw new Error("not done");
    state = went.state;
    return hp - state.run.hp;
  };
  /** What the card in play says, and what stands on its tag. */
  const said = () => { const o = observe(game, state).screen; if (o.view !== "encounter") throw new Error("the fight is over"); return { says: Number(/more than (\d+) health/.exec(o.habits.at(-1)!.text)![1]), tag: viewOf(o)!.most!.n }; };
  return { act, said, enc };
};

it("a hit takes what the card in play says, and 1 more each turn", () => {
  const f = fight(), took: number[] = [];
  f.act("play");
  for (let turn = 0; turn < 5; turn++) {
    f.enc().enemies[0]!.statuses.grit = 30;
    expect(f.said()).toEqual({ says: 2 + turn, tag: 2 + turn });
    took.push(f.act("endTurn"));
  }
  // The Watchman hits once on a turn, or not at all.
  expect(took.filter((n) => n > 0).length).toBeGreaterThan(2);
  took.forEach((n, turn) => expect([0, 2 + turn]).toContain(n));
});

it("a second one played begins again at 2", () => {
  const f = fight();
  f.act("play");
  f.act("endTurn");
  f.act("endTurn");
  expect(f.said().tag).toBe(4);
  f.act("play");
  expect(f.said()).toEqual({ says: 2, tag: 2 });
});

it("a card that gives Shell says 0 while it is in play", () => {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", deck: ["set", "plate", "plate", "plate", "plate"].map((card) => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  const plate = (from: typeof state): string => { const o = observe(game, from).screen; if (o.view !== "encounter") throw new Error("no fight"); return o.hand.find((c) => (c.card as string) === "plate")!.text; };
  expect(plate(state)).toBe("Gain 7 Shell.");
  const went = step(game, state, legalActions(game, state).find((l) => l.action.t === "play" && (state.run.deck[(l.action as { card: number }).card as never] as { card: string }).card === "set")!.action);
  if (!went.ok) throw new Error("not done");
  expect(plate(went.state)).toBe("Gain 0 Shell.");
});
