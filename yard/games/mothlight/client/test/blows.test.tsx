import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, playerView, step } from "../../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fight, play, withEnergy } from "../../test/table.ts";
import client from "../index.tsx";
import type { Shape } from "../engine.tsx";

/** Every beat a step is told in, and when its cue comes and ends. */
function told(state: GameState, key: string, level: MotionLevel = "light"): readonly { readonly b: Beat; readonly at: number; readonly end: number }[] {
  const legal = legalAction(game, state, key), r = step(game, state, legal!.action);
  if (!r.ok) throw new Error(key);
  const before = client.engine.observe(state), obs = client.engine.observe(r.state);
  const { cues } = layoutReplay<Shape>(playerView(state), { shown: r.events, panels: [] }, { engine: client.engine, cues: client.cues, obs, before, timing: { level, reach: () => 0 } }, "normal");
  return cues.flatMap(({ beats, at, dur }) => beats.map((b) => ({ b, at, end: at + dur })));
}
const own = (b: Beat): string | null => (b.beat === "own" ? b.move : null);
const wall = Array.from({ length: 10 }, () => "fold"), hp = (s: GameState, n: number) => { s.run.hp = s.run.maxHp = n; return s; };

// Found 2026-12-23: a foe that died of its Bleeding as its turn came was counted out of the row, so the next stood still and the last struck twice.
it("has each foe strike in its own turn, after one that died as its own came", () => {
  const bled = play(fight(["salt", ...wall], { room: "1_market", foes: [2, 40, 40] }), "play:1:e1");
  expect(told(bled, "endTurn:").flatMap(({ b }) => (b.beat === "attack" ? [b.who] : []))).toEqual(["e2", "e3"]);
  const whole = fight(wall, { room: "1_market", foes: [60, 40, 40] });
  expect(told(whole, "endTurn:").flatMap(({ b }) => (b.beat === "attack" ? [b.who] : []))).toEqual(["e1", "e2", "e3"]);
});
