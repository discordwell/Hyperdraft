// What a slot says its foe makes before its own order (content `EnemySlot.opensWith`), on the contract's fixture: the
// moves in their order, once, then the kind's order from its start; the hover says such a move stands in the order's place.

import { describe, expect, it } from "vitest";
import type { ActionId, CaseDef, Game, GameState } from "../../src/index.ts";
import { caseId, cloneState, createLog, enemyDef, newRun, observe, seed, startEncounter, step } from "../../src/index.ts";
import { fixture } from "../../../sim/test/contract/fixture.ts";

const ID = caseId("scaffold_first");
const kase = fixture.content.cases[ID]!;
const kind = enemyDef(fixture.content, kase.enemies[0]!.enemy);
const order = kind.pattern.then.kind === "cycle" ? kind.pattern.then.order : [];
const last = order.at(-1)!;

function opened(opensWith: readonly ActionId[]): { readonly game: Game; readonly s: GameState } {
  const first: CaseDef = { ...kase, enemies: [{ ...kase.enemies[0]!, opensWith }, ...kase.enemies.slice(1)] };
  const game: Game = { ...fixture, content: { ...fixture.content, cases: { ...fixture.content.cases, [ID]: first } } };
  const s: GameState = { ...cloneState(newRun(game, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: ID, soured: false, street: null });
  s.run.hp = s.run.maxHp = 9999;
  return { game, s };
}

describe("a slot that says what its foe opens with", () => {
  it("has it make those moves once, in order, and then its own order from the start", () => {
    expect(order.length).toBeGreaterThan(1);
    const { game, s: start } = opened([last, last]);
    const nameOf = (id: ActionId) => kind.pattern.actions.find((a) => a.id === id)!.name;
    let s = start;
    for (const move of [last, last, ...order]) {
      const { screen } = observe(game, s);
      expect(screen.view === "encounter" ? screen.enemies[0]!.intent!.name : null).toBe(nameOf(move));
      const r = step(game, s, { t: "endTurn", payload: "" });
      if (!r.ok) throw new Error(r.rejected.reason);
      s = r.state;
    }
  });

  it("refuses a move the kind does not have", () => {
    expect(() => opened(["nobody_1" as ActionId])).toThrow(/no nobody_1 to open with/);
  });
});
