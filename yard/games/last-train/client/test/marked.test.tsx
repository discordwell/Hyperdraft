// The cars the foes will go for are bracketed where they stand (ask T7-early-named; packet: the fight brackets each in
// lemon): the fight's observation says which they are (`FightObs.aimed`), and the stage scene hands each car's figure to
// the shell (game.ts `StageScene.marked`), which draws the brackets on every stage and its fallback. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/marked.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { card, fight, fitting } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fightStart } from "../../players/record.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { stageScene } from "../scene.tsx";
import type { LtState, Model } from "../shape.tsx";
import { FIG } from "../shape.tsx";

const box = (() => {
  const r = boxFor({ w: 1440, h: 900 }, "desk", true);
  if (!r.ok) throw new Error("no box");
  return r.box;
})();

/** A Heeler's fight whose first bite goes for the back carriage, with a card laid on each of these flatcars. */
function laidOn(flatcars: readonly number[], relics: readonly FittingKey[] = [], berths: Readonly<Record<string, CardKey>> = {}): LtState {
  const deck: readonly CardKey[] = ["brace", "brace", "headbutt", "headbutt", "headbutt", "armour_plate"];
  const inner = fightStart(game, { caseId: fight("a2_committee"), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), berths, hp: 60, maxHp: 80, flatcars: 4, seed: 11 });
  let s: LtState = { inner, lays: [], seam: [] };
  for (const n of flatcars) {
    const key = client.engine.legal(client.engine.observe(s)).map((l) => l.key as string).find((k) => k.startsWith("lay:") && k.endsWith(`@${n}`))!;
    const r = client.engine.step(s, key as never);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  return s;
}

function modelOf(s: LtState): Model {
  const obs = engine.observe(s);
  return { obs, shown: null, view: engine.present(s), legal: obs.legal, aim: null, rest: null, seamAt: 0, shell: undefined as never };
}

describe("the carriages the foes will go for", () => {
  it("are said by the fight and bracketed on the stage, each by its carriage's figure, and none while there is none", () => {
    const none = modelOf(laidOn([]));
    expect(none.obs!.fight!.aimed).toEqual([]);
    expect(stageScene(none, box)?.marked).toBeUndefined();
    // Both Committee Men go for the front carriage: the one laid nearest the engine, the moment it is laid.
    const one = modelOf(laidOn([3]));
    expect(one.obs!.fight!.aimed).toEqual([3]);
    expect(stageScene(one, box)?.marked).toEqual([FIG.car(3)]);
    expect(modelOf(laidOn([3, 2])).obs!.fight!.aimed).toEqual([2]);
  });

  // Regression (a player's run, 2026-12-22): on turn 1 a card a Berth had coupled wore no brackets though two foes aimed
  // at it, and an Armour Plate there gave no Block: the aims were counted before the Berths couple on.
  it("are there on a fight's first turn, a Berth's card coupled, and an Armour Plate counts them", () => {
    const s = laidOn([], [], { berth_1: "armour_plate" });
    const m = modelOf(s);
    expect(m.obs!.fight!.aimed).toEqual([1]);
    expect(stageScene(m, box)?.marked).toEqual([FIG.car(1)]);
    const screen = m.obs!.inner.screen;
    // 2, and 3 for the one carriage they go for.
    expect(screen.view === "encounter" ? screen.block : null).toBe(5);
  });
});
