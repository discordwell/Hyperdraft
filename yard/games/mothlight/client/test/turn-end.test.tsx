import { expect, it } from "vitest";
import { legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { turnEndOf } from "../turn-end.ts";

const hpOf = (s: GameState) => s.run.hp;

// 2026-12-22: the number by the button left out Bleeding, and was wrong at one end of turn in eight.
it("says the health that ending the turn costs, Bleeding with it", () => {
  let ends = 0;
  let bled = 0;
  const wrong: string[] = [];
  for (let n = 1; n <= 40; n++) {
    let s = newRun(game, { seed: seed(n), difficulty: "hard" });
    // A player who plays the first card that can be played, walks on, and never falls: every act's foes are met.
    for (let k = 0; k < 700 && s.screen.screen !== "over"; k++) {
      const legal = observe(game, s).legal;
      const pick = legal.find((l) => l.action.t === "play") ?? legal[(k * 7 + n) % legal.length]!;
      const act = legalAction(game, s, pick.key)!;
      const said = act.action.t === "endTurn" ? turnEndOf(s) : null;
      const r = step(game, s, act.action);
      if (!r.ok) throw new Error(`refused ${pick.key}`);
      if (said !== null && r.state.screen.screen === "encounter" && r.state.screen.enc.outcome === null) {
        ends++;
        if (said.bleeds > 0) bled++;
        const lost = hpOf(s) - hpOf(r.state);
        if (lost !== said.lost || lost !== said.hits + said.bleeds + said.candle) wrong.push(`seed ${n}: said ${said.lost} = ${said.hits}+${said.bleeds}+${said.candle}, lost ${lost}`);
      }
      s = r.state.screen.screen === "over" ? r.state : { ...r.state, run: { ...r.state.run, hp: Math.max(r.state.run.hp, r.state.run.maxHp) } };
    }
  }
  expect(ends).toBeGreaterThan(200);
  expect(bled).toBeGreaterThan(10);
  expect(wrong).toEqual([]);
});
