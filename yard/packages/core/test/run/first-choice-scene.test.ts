// The scene a run's first choice plays (content `FirstChoice.scene`): as the choice opens, over its page, and not as the run
// comes to the scene's row. The Beast, 2026-12-23: a player took one of Nan's trophies, and only then met her, saying
// "Take one." On the stub map with a scene on its second row, whose act the fixture's module counts (stops.ts).

import { describe, expect, it } from "vitest";
import type { Game, GameState, RowScene } from "../../src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../src/index.ts";
import { BY, STOP_RULES, stopsGame, yardOf } from "./stops.ts";

const MEETS: RowScene = { id: "meets", act: 1, row: 1, panels: [[{ when: [], panel: "panel.meets", says: [] }]], does: { id: BY, payload: "scene" } };
const withChoice = (scene?: string): Game => {
  const base = stopsGame({ rules: { ...STOP_RULES, scenes: [MEETS] } });
  return { ...base, content: { ...base.content, firstChoice: { at: "firstFight", cards: Object.values(base.content.cards).filter((c) => c.type !== "junk").slice(0, 2).map((c) => c.id), ...(scene === undefined ? {} : { scene }) } } } as Game;
};
const start = (g: Game, n: number): GameState => newRun(g, { seed: seed(n), difficulty: "regular" });
const go = (g: Game, s: GameState): GameState => {
  const legal = legalActions(g, s);
  const r = step(g, s, (legal.find((l) => l.action.t !== "mech") ?? legal[0]!).action);
  if (!r.ok) throw new Error("refused");
  return r.state;
};
const showing = (g: Game, s: GameState): readonly string[] => (observe(g, s).run.map?.scenes ?? []).map((x) => x.id);
const isOpening = (g: Game, s: GameState): boolean => {
  const { screen } = observe(g, s);
  return screen.view === "reward" && screen.opening === true;
};
/** Where the scene showed on each step it did, from a run's start to its fourth day. */
function shownAt(g: Game, n: number): string[] {
  const out: string[] = [];
  for (let s = start(g, n); s.screen.screen !== "over" && s.run.day < 4; s = go(g, s)) if (showing(g, s).length > 0) out.push(isOpening(g, s) ? "the first choice" : `day ${s.run.day}`);
  return out;
}

describe("the scene of a run's first choice", () => {
  it("plays once, as the choice opens, and does its act there", () => {
    const g = withChoice("meets");
    for (const n of [1, 2, 3]) {
      expect(shownAt(g, n)).toEqual(["the first choice"]);
      let s = start(g, n);
      while (!isOpening(g, s)) {
        expect(yardOf(s.run).scenes).toBe(0);
        s = go(g, s);
      }
      expect(yardOf(s.run).scenes).toBe(1);
      // A save taken on it opens on it again, and goes on.
      const saved = JSON.parse(JSON.stringify(s)) as GameState;
      expect(showing(g, saved)).toEqual(["meets"]);
      expect(showing(g, go(g, saved))).toEqual([]);
    }
  });

  it("plays at its row in a game whose choice names none", () => {
    for (const n of [1, 2, 3]) expect(shownAt(withChoice(), n)).toEqual([expect.stringMatching(/^day /)]);
  });

  it("must be one of the map's", () => {
    expect(() => shownAt(withChoice("nobody"), 1)).toThrow("firstChoice plays nobody");
  });
});
