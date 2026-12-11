// The turn search's kill probe (HT-a item 1): a row that ends the fight pays only once it is whole, and its first cards
// can rank below a guard's on the leaf, so a narrow beam drops it. The plant, on the X4 fixture's cairn: three strikes
// fell the foe this turn (3, 6 and 9: 18), and a heavy guard is worth more than any strike until the third is laid, so a
// beam of 1 keeps a guard in every row and never fells it. The probe grows the rows again ranked by the foes' health
// left, and finds the felling row; the leaf takes it, as it takes any better row.

import { describe, expect, it } from "vitest";
import { actionId, caseId, cardId, encSim, enemyId, indexById } from "@yard/core";
import type { CardDef, CaseDef, EnemyDef, Game, GameState } from "@yard/core";
import { createLog } from "@yard/core";
import type { EncounterSetup } from "../src/index.ts";
import { EVAL_WEIGHTS, NO_CONTEXT, encounterState, evaluate, growUnderBeam, leafValue, simOf } from "../src/index.ts";
import { endTurnThroughEnemyTurn, payloadsOf } from "@yard/core";
import { fixture } from "./contract/fixture.ts";

const OGRE: EnemyDef = {
  id: enemyId("scaffold_ogre"),
  name: "Ogre",
  acts: [1],
  role: "regular",
  hp: 18,
  pattern: { actions: [{ id: actionId("club"), name: "Club", effect: [{ op: "attack", amount: 20, times: 1 }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("club")] }, swaps: [] },
  triggers: [],
};
const GUARD = cardId("scaffold_guard");
const STRIKE = cardId("scaffold_strike");
const base = fixture.content.cases[caseId("scaffold_first")]!;
const OGRE_CASE: CaseDef = { ...base, id: caseId("scaffold_ogre"), name: "Fixture Ogre", enemies: [{ enemy: OGRE.id, cast: null, ownStep: null }], beats: [] };
const guard = fixture.content.cards[GUARD]! as CardDef;
const game: Game = {
  ...fixture,
  content: {
    ...fixture.content,
    cards: { ...fixture.content.cards, [GUARD]: { ...guard, mech: { cairn: { heft: 5 } } } as CardDef },
    enemies: { ...fixture.content.enemies, ...indexById([OGRE]) },
    cases: { ...fixture.content.cases, ...indexById([OGRE_CASE]) },
  },
  rules: { ...fixture.rules, mechanics: { defining: fixture.rules.mechanics.defining } },
};

function start(hp = 60): GameState {
  const setup: EncounterSetup = { caseId: OGRE_CASE.id, difficulty: "regular", soured: false, deck: [STRIKE, STRIKE, STRIKE, GUARD].map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp };
  return encounterState(game, setup, 7);
}

describe("the kill probe", () => {
  const s = start();

  it("the plant: at a beam of 1 the leaf's own growth keeps a guard and never fells the foe", () => {
    const es = encSim({ game, state: s, log: createLog(false) });
    expect(es.enc.piles.hand.length).toBe(4);
    const won = new Set<string>();
    const best = growUnderBeam(es, payloadsOf(game).search, false, 1, (p) => {
      const leaf = simOf(game, s);
      endTurnThroughEnemyTurn(leaf, p);
      if (leaf.enc.outcome === "victory") won.add(p);
      return evaluate(leaf, EVAL_WEIGHTS);
    });
    expect(won.has(best!.payload)).toBe(false);
  });

  it("with it, the leaf at a beam of 1 takes the row that fells the foe this turn", () => {
    const leaf = leafValue(game, s, EVAL_WEIGHTS, { steps: 0 }, false, NO_CONTEXT, 1, true);
    const after = simOf(game, s);
    endTurnThroughEnemyTurn(after, leaf.payload);
    expect(after.enc.outcome).toBe("victory");
    expect(payloadsOf(game).cards(leaf.payload)).toHaveLength(3);
  });

  it("where every row short of the felling one loses to the club, the probe still grows toward the felling row", () => {
    // At 10 health the Ogre's club kills through any stack short of felling him: every short row loses alike.
    const s10 = start(10);
    const leaf = leafValue(game, s10, EVAL_WEIGHTS, { steps: 0 }, false, NO_CONTEXT, 1, true);
    const after = simOf(game, s10);
    endTurnThroughEnemyTurn(after, leaf.payload);
    expect(after.enc.outcome).toBe("victory");
  });
});
