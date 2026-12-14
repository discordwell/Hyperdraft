// The loss plateau in the turn's tree (harness unit HX-b; ask beast T5-end-turn-full-hand, the HW check's "Not held" 1).
// The probe, 2026-12-14 (60 Hard runs of the third game by its measuring player, 1,183 turns): at seed 1000024 fight 7
// turn 1, on 2 health with 9 plays in hand, the search held 134 plans and every one valued -1000, a loss with health
// clamped at 0, so all tied; the stable sort kept the first plan found, ending the turn, and the player ended it with
// nothing played where a search five times as wide found four cards that live (-671). HT-a ranked a losing row of the
// module's payload by how far it falls short; the cards played before the turn's end met the same plateau. Under the
// probes switch (the harness's measuring rungs), a losing leaf ranks by the health it would have needed.
//
// The plant, on the scaffold's pack: a Brute hits 30 into 20 health; each Guard gives 5 Block, so only all three Guards
// live (15 Block, 5 health left); two Strikes come first in the hand, so the first ties the beam keeps are Strikes.

import { describe, expect, it } from "vitest";
import { actionId, caseId, cardId, enemyId, indexById } from "@yard/core";
import type { CaseDef, EnemyDef, Game, GameState } from "@yard/core";
import type { EncounterSetup } from "../src/index.ts";
import { T2_DEFAULTS, encounterState, searchTurn } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const BRUTE: EnemyDef = {
  id: enemyId("scaffold_brute"),
  name: "Brute",
  acts: [1],
  role: "regular",
  hp: 200,
  pattern: { actions: [{ id: actionId("maul"), name: "Maul", effect: [{ op: "attack", amount: 30, times: 1 }], how: "fist" }], opener: [], then: { kind: "cycle", order: [actionId("maul")] }, swaps: [] },
  triggers: [],
};
const STRIKE = cardId("scaffold_strike");
const GUARD = cardId("scaffold_guard");
const first = scaffold.content.cases[caseId("scaffold_first")]!;
const BRUTE_CASE: CaseDef = { ...first, id: caseId("scaffold_brute"), name: "Brute", enemies: [{ enemy: BRUTE.id, cast: null, ownStep: null }], beats: [{ steps: [{ ...first.beats[0]!.steps[0]!, goals: [{ goal: "defeat", enemy: BRUTE.id }] }] }] };
const game: Game = { ...scaffold, content: { ...scaffold.content, enemies: { ...scaffold.content.enemies, ...indexById([BRUTE]) }, cases: { ...scaffold.content.cases, ...indexById([BRUTE_CASE]) } } } as Game;

function start(): GameState {
  const setup: EncounterSetup = { caseId: BRUTE_CASE.id, difficulty: "regular", soured: false, deck: [STRIKE, STRIKE, GUARD, GUARD, GUARD].map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 20 };
  return encounterState(game, setup, 7);
}
const cardsOf = (s: GameState, plays: readonly { readonly t: string; readonly card?: unknown }[]) => plays.map((p) => (p.t === "play" ? s.run.deck[p.card as never]?.card : p.t));

describe("the loss plateau in the turn's tree", () => {
  it("with the probes the narrow search plays the three Guards that live, not an empty turn", () => {
    const s = start();
    expect(s.screen.screen === "encounter" && s.screen.enc.piles.hand.length).toBe(5);
    const r = searchTurn(game, s, { ...T2_DEFAULTS, beam: 1, maxNodes: 40, probes: true }, { steps: 0 });
    expect(cardsOf(s, r.plans[0]!.plays)).toEqual([GUARD, GUARD, GUARD]);
    expect(r.plans[0]!.value).toBeGreaterThan(T2_DEFAULTS.weights.loss);
  });

  it("without them it searches as it did: the switch's absence is today's search", () => {
    const s = start();
    const r = searchTurn(game, s, { ...T2_DEFAULTS, beam: 1, maxNodes: 40 }, { steps: 0 });
    expect(r.plans[0]!.value).toBe(T2_DEFAULTS.weights.loss);
  });
});
