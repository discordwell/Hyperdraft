// The Diver's Stand Between (Her Mark 4d, item 5; the split's ruling 10): STORY v3 and the move's name say a Diver
// stands between Augie and Mayor Hale, so its 12 Block goes to Hale wherever the Diver stands. Built as "the enemy on
// its left", Sluice Gate Nine's second Diver shielded the first. Scripted on the real rules through `step`.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyId, GameState } from "@yard/core";
import { caseId, spendAction } from "@yard/core";
import { DIVER, MAYOR_HALE, SLUICE_GATE_NINE } from "@yard/content-noir";
import { act, flat, gameWith, noir, screen, start } from "./helpers.ts";

const DUCKS = Array<string>(12).fill("duck");
const gate = noir.content.cases[SLUICE_GATE_NINE]!;
const slot = (enemy: EnemyId) => ({ enemy, cast: null, ownStep: null });
/** The gate with its first wave only, in the order given. */
const room = (id: string, order: EnemyId[]): CaseDef => ({ ...gate, id: caseId(id), enemies: order.map(slot), waves: [] });
const asBuilt = room("verify_divers_as_built", [MAYOR_HALE, DIVER, DIVER]);
const hidden = room("verify_divers_left_of_hale", [DIVER, MAYOR_HALE, DIVER]);
const game = gameWith({ cases: [asBuilt, hidden] });

const blockOf = (s: GameState) => Object.fromEntries(screen(game, s).enemies.map((e) => [`${e.enemy}#${e.uid}`, e.block]));
/** Ends turn 1 spending nothing: the state after the enemies' turn, and each gain of Block in it, as "who#uid +n". */
function turn(id: CaseDef["id"]): { state: GameState; gains: string[] } {
  const s0 = start(game, { case: id, deck: DUCKS, hp: 500 });
  const names = Object.fromEntries(screen(game, s0).enemies.map((e) => [e.uid, `${e.enemy}#${e.uid}`]));
  const r = act(game, s0, spendAction([]));
  const gains = flat(r.events).flatMap((e) => (e.e === "block" && e.unit.unit === "enemy" && e.delta > 0 ? [`${names[e.unit.uid]} +${e.delta}`] : []));
  return { state: r.state, gains };
}

describe("Stand Between gives Mayor Hale the Block (ruling 10)", () => {
  it("both Divers' first move says so, part and words", () => {
    const view = screen(game, start(game, { case: SLUICE_GATE_NINE, deck: DUCKS, hp: 500 }));
    const divers = view.enemies.filter((e) => e.enemy === DIVER);
    expect(divers).toHaveLength(2);
    for (const d of divers) {
      expect(d.intent?.text).toBe("Stand Between: Mayor Hale gains 12 Block");
      expect(d.intent?.parts).toEqual([{ part: "block", amount: 12, to: "named", enemy: MAYOR_HALE, name: "Mayor Hale" }]);
    }
  });

  it("at Sluice Gate Nine as built, Hale takes both Divers' 12 and neither Diver takes any", () => {
    const { state, gains } = turn(asBuilt.id);
    expect(gains).toEqual(["mayor_hale#1 +12", "mayor_hale#1 +12"]);
    expect(blockOf(state)).toEqual({ "mayor_hale#1": 24, "diver#2": 0, "diver#3": 0 });
  });

  it("wherever the Diver stands: one at Hale's left gives him the Block too, which he loses as he acts (rule 72)", () => {
    const { state, gains } = turn(hidden.id);
    expect(gains).toEqual(["mayor_hale#2 +12", "mayor_hale#2 +12"]);
    expect(blockOf(state)).toEqual({ "diver#1": 0, "mayor_hale#2": 12, "diver#3": 0 });
  });
});
