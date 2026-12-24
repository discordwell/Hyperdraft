// A move told of a turn before (core ActionDef.ahead) is worth stopping before its turn comes: EvalWeights.told prices each one that will still be made as the
// next turn opens. Without it no player gave a card early: what the move does to the case comes after the leaf (Harrow, 2026-12-24).

import { expect, it } from "vitest";
import { enemyId } from "@yard/core";
import type { EnemyDef } from "@yard/core";
import { action, onTheCase, stoppedBy } from "../../content-noir/src/dsl.ts";
import { caseOf, edit, enc, gameWith, start, symbolsGoal, testEnemies } from "../../content-noir/test/verify/helpers.ts";
import { EVAL_WEIGHTS, evaluate, simOf } from "../src/index.ts";

const drinks = action("drinks", "Have a Drink", [{ op: "addDrunk", n: 1 }]);
const man = (id: string, does: typeof drinks): EnemyDef => ({ ...testEnemies[0]!, id: enemyId(id), pattern: { actions: [does], opener: [], then: { kind: "cycle", order: [does.id] }, swaps: [] } });
const tells = man("verify_tells", onTheCase("boot", drinks)), springs = man("verify_springs", stoppedBy({ symbol: "boot" }, drinks));
const room = caseOf("told_room", { enemies: [tells.id, tells.id, springs.id], steps: [{ key: "it", goals: [symbolsGoal(9, "lens")] }] });
const game = gameWith({ cases: [room], enemies: [tells, springs] });

const costs = (hesitate: readonly number[]): number => {
  const s = edit(start(game, { case: "told_room", deck: Array<string>(10).fill("jab") }), (x) => { for (const i of hesitate) enc(x).enemies[i]!.intent!.hesitate = true; });
  return evaluate(simOf(game, s), { ...EVAL_WEIGHTS, told: 0 }) - evaluate(simOf(game, s), { ...EVAL_WEIGHTS, told: 5 });
};

it("each man about to do what he told of costs so much, and one who was stopped nothing", () => {
  expect(costs([])).toBeCloseTo(10);
  expect(costs([0])).toBeCloseTo(5);
  expect(costs([0, 1])).toBeCloseTo(0);
});
