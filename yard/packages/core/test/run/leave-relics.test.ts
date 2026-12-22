// Every relic choice, and what a prize stop holds, can be left where the game says so (asks delve G2-keepsake-leave, beast
// T5-trophy-leave; content `leaveRelics` "any"): an elite's and a boss's relic choice list `leaveRelic` beside each relic,
// a stop's things beside each thing, and leaving takes none.
// Absent, only a prize stop's choice can be left, as the first game plays.

import { describe, expect, it } from "vitest";
import type { Game, GameState, RelicId } from "../../src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const game = noir as unknown as Game;
const any: Game = { ...game, content: { ...game.content, leaveRelics: "any" } };

/** A run standing on a reward page whose open choice is `choice` of two relics. */
function offered(g: Game, choice: "eliteRelic" | "bossRelic"): GameState {
  const s = cloneState(newRun(g, { seed: seed(2), difficulty: "regular" }));
  const options = Object.keys(g.content.relics).slice(0, 2) as RelicId[];
  return { ...s, screen: { screen: "reward", queue: [{ choice, options }], later: [], followUps: [], bossClosed: false } };
}

describe("a relic choice", () => {
  for (const choice of ["eliteRelic", "bossRelic"] as const) {
    it(`of a ${choice === "eliteRelic" ? "harder fight" : "boss"} can be left, taking none, where the game says every one can`, () => {
      const s = offered(any, choice);
      expect(legalActions(any, s).map((l) => l.action.t)).toContain("leaveRelic");
      const r = step(any, s, { t: "leaveRelic" });
      expect(r.ok && r.state.run.relics).toEqual(s.run.relics);
    });

    it(`of a ${choice === "eliteRelic" ? "harder fight" : "boss"} cannot be left in the first game's play`, () => {
      const s = offered(game, choice);
      expect(legalActions(game, s).map((l) => l.action.t)).not.toContain("leaveRelic");
      expect(step(game, s, { t: "leaveRelic" }).ok).toBe(false);
    });
  }
});

describe("the things of a stop", () => {
  const held = (g: Game): GameState => ({ ...cloneState(newRun(g, { seed: seed(2), difficulty: "regular" })), screen: { screen: "reward", queue: [{ choice: "thing", options: [{ gives: "gold", n: 50 }] }], later: [], followUps: [], bossClosed: false } });

  it("can be left, taking none, where the game says every choice can", () => {
    const s = held(any);
    expect(legalActions(any, s).map((l) => l.action.t)).toEqual(["takeThing", "leaveRelic"]);
    const r = step(any, s, { t: "leaveRelic" });
    expect(r.ok && r.state.screen.screen).not.toBe("reward");
    expect(r.ok && r.state.run.gold).toBe(s.run.gold);
  });

  it("wait while work on the deck is looked at: back is to all of them, and a card worked on is the one taken", () => {
    const options = [{ gives: "gold", n: 50 }, { gives: "deck", does: "upgrade", n: 2 }] as const;
    const s: GameState = { ...held(any), screen: { screen: "reward", queue: [{ choice: "thing", options: [...options] }], later: [], followUps: [], bossClosed: false } };
    const act = (from: GameState, t: string): GameState => {
      const legal = legalActions(any, from).find((l) => l.key.startsWith(t));
      const r = step(any, from, legal!.action);
      if (!r.ok) throw new Error(`${t} refused`);
      return r.state;
    };
    const looked = act(s, "takeThing:1");
    expect(looked.screen).toMatchObject({ screen: "study", left: 2, back: true });
    const back = act(looked, "finishStudy");
    expect(back.screen).toEqual(s.screen);
    expect(act(back, "takeThing:0").run.gold).toBe(s.run.gold + 50);
    const worked = act(act(back, "takeThing:1"), "upgrade");
    expect(worked.screen).toMatchObject({ screen: "study", left: 1 });
    expect(act(worked, "finishStudy").screen.screen).not.toBe("reward");
  });

  it("cannot be left in the first game's play", () => {
    expect(step(game, held(game), { t: "leaveRelic" }).ok).toBe(false);
  });
});
