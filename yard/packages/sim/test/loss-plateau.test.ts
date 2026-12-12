// The loss plateau (HT-a item 1; the brief: "the plateau where laying nothing scores as well as starting a row"). On the
// second game the five worst turns a search five times as wide beat at a beam of 60 were "Work, laying no card" against
// a row that lives: every short row loses with health clamped at 0, so each ties with laying nothing, and the beam kept
// the first ties. The plant, on the X4 fixture's cairn: a Brute hits 30 into 20 health; one guard stacked takes 2, two
// take 6, three take 12, so only the whole stack of three lives. A losing row now ranks by how far it falls short.

import { describe, expect, it } from "vitest";
import { actionId, caseId, cardId, enemyId, endTurnThroughEnemyTurn, indexById, payloadsOf } from "@yard/core";
import type { CardDef, CaseDef, EnemyDef, Game, GameState } from "@yard/core";
import type { EncounterSetup } from "../src/index.ts";
import { EVAL_WEIGHTS, NO_CONTEXT, encounterState, leafValue, simOf } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

const BRUTE: EnemyDef = {
  id: enemyId("scaffold_brute"),
  name: "Brute",
  acts: [1],
  role: "regular",
  hp: 200,
  pattern: { actions: [{ id: actionId("maul"), name: "Maul", effect: [{ op: "attack", amount: 30, times: 1 }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("maul")] }, swaps: [] },
  triggers: [],
};
const GUARD = cardId("scaffold_guard");
const base = fixture.content.cases[caseId("scaffold_first")]!;
const BRUTE_CASE: CaseDef = { ...base, id: caseId("scaffold_brute"), name: "Fixture Brute", enemies: [{ enemy: BRUTE.id, cast: null, ownStep: null }], beats: [] };
const guard = fixture.content.cards[GUARD]! as CardDef;
const game: Game = {
  ...fixture,
  content: {
    ...fixture.content,
    cards: { ...fixture.content.cards, [GUARD]: { ...guard, mech: { cairn: { heft: 2 } } } as CardDef },
    enemies: { ...fixture.content.enemies, ...indexById([BRUTE]) },
    cases: { ...fixture.content.cases, ...indexById([BRUTE_CASE]) },
  },
  rules: { ...fixture.rules, mechanics: { defining: fixture.rules.mechanics.defining } },
};

function start(): GameState {
  const setup: EncounterSetup = { caseId: BRUTE_CASE.id, difficulty: "regular", soured: false, deck: [GUARD, GUARD, GUARD].map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 20 };
  return encounterState(game, setup, 7);
}

describe("the loss plateau", () => {
  it("at a beam of 1 the leaf lays the whole stack that lives, not nothing", () => {
    const s = start();
    const leaf = leafValue(game, s, EVAL_WEIGHTS, { steps: 0 }, false, NO_CONTEXT, 1, true);
    expect(payloadsOf(game).cards(leaf.payload)).toHaveLength(3);
    const after = simOf(game, s);
    endTurnThroughEnemyTurn(after, leaf.payload);
    expect(after.enc.outcome).toBe(null);
    expect(after.run.hp).toBeGreaterThan(0);
  });
});
