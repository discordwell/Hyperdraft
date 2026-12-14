// Tier 0's Incoming check holds an end of the turn to its own plan whenever its payload is not the module's `none`,
// though it commits no card (ask only-skating T4-incoming-payload). The screen's Incoming is the turn ended on `none`;
// only-skating's landing commits no card and its `none` for an open line is a ride, which raises every hit, so a
// landing took less than Incoming showed and every Tier 0 walk of that game threw. The plant here is the cairn with a
// `none` that riles the foes (Grit, a hit bonus) and a plain end that does not: the check fails on the plain end if it
// reads the screen's Incoming, and holds it when it reads that payload's own plan.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, changeStacks, createLog, encSim, endTurnPlan, legalAction, observe } from "@yard/core";
import type { EncounterSetup } from "../../src/index.ts";
import { encounterState, tier0Step } from "../../src/index.ts";
import { cairn, echo, fixture } from "./fixture.ts";

const RILE = "rile";
const GRIT = 3;

/** The cairn whose turn that does least riles every foe (3 Grit), beside a listed plain end ("") that commits no card and riles no one. */
const riling: Mechanic = {
  ...cairn,
  hooks: {
    ...cairn.hooks,
    turnEnd: (es, s, end) => {
      if (end.payload !== RILE) return cairn.hooks!.turnEnd!(es, s, end);
      for (const e of es.enc.enemies) changeStacks(es, { unit: "enemy", uid: e.uid }, "grit", GRIT);
    },
  },
  endTurn: {
    ...cairn.endTurn!,
    none: () => RILE,
    menu: (es) => [RILE, ...cairn.endTurn!.menu(es)],
    problem: (es, payload) => (payload === RILE ? null : cairn.endTurn!.problem(es, payload)),
    name: (payload, card, f) => (payload === RILE ? "rile them" : cairn.endTurn!.name(payload, card, f)),
    cards: (payload) => (payload === RILE ? [] : cairn.endTurn!.cards(payload)),
  },
};

const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: riling, risk: echo } } };

function fight(): GameState {
  const deck = ["scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard", "scaffold_strike", "scaffold_guard"];
  const setup: EncounterSetup = { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(game, setup, 7);
}

const read = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });

describe("Tier 0's Incoming check on an end of the turn that commits no card", () => {
  it("holds a payload other than `none` to its own plan, not to the screen's Incoming", () => {
    const s = fight();
    expect(riling.endTurn!.none(read(s))).toBe(RILE);
    const shown = observe(game, s).screen;
    if (shown.view !== "encounter") throw new Error("not in a fight");
    const plain = endTurnPlan(game, s, "")!;
    // The plant is live: the screen's Incoming (a riled turn) is more than the plain end's own plan.
    expect(plain.total).toBeGreaterThan(0);
    expect(shown.incoming.total).toBe(plain.total + GRIT);
    const end = legalAction(game, s, "endTurn:")!;
    const r = tier0Step(game, s, end, false);
    expect(r.forecastChecked).toBe(true);
  });
});
