// A module's member as each card is drawn (core mechanic.ts `hooks.cardDrawn`; ask last-train T3-drawn-this-turn: the
// Dining Car pays on the third card drawn this turn after the opening draw, whoever drew it). It runs for every card of
// every draw, the turn's opening draw included, so a module counts the cards drawn after it from `afterDraw`; a risk
// module's runs under the L62 comparison; a game whose modules state none plays as before.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, createLog, encSim, legalAction, step } from "@yard/core";
import type { EncounterSetup } from "../../src/index.ts";
import { encounterState } from "../../src/index.ts";
import { cairn, echo, fixture } from "./fixture.ts";

const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";

type Seen = { drawn: number; after: number };

/** The cairn counting every card drawn, and the cards drawn since its turn's opening draw. */
const counting: Mechanic = {
  ...cairn,
  init: (es, run) => ({ ...(cairn.init!(es, run) as object), drawn: 0, after: 0 }),
  hooks: {
    ...cairn.hooks,
    afterDraw: (_es: EncSim, s) => void ((s as unknown as Seen).after = 0),
    cardDrawn: (_es: EncSim, s) => {
      const seen = s as unknown as Seen;
      seen.drawn++;
      seen.after++;
    },
  },
};

const withDefining = (m: Mechanic): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: m, risk: echo } } });
const read = (s: GameState, game: Game): EncSim => encSim({ game, state: s, log: createLog(false) });

function fight(game: Game): GameState {
  const deck = [STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD];
  const setup: EncounterSetup = { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(game, setup, 7);
}

describe("a module's member as each card is drawn (cardDrawn)", () => {
  it("runs once for each card of the opening draw, before afterDraw starts the turn's own count", () => {
    const game = withDefining(counting);
    const seen = read(fight(game), game).enc.mech![counting.id] as unknown as Seen;
    expect([seen.drawn, seen.after]).toEqual([5, 0]);
  });

  it("runs a risk module's member under the L62 comparison", () => {
    const writes: Mechanic = { ...echo, hooks: { ...echo.hooks, cardDrawn: (es: EncSim) => void ((es.enc.mech!["cairn"] as { height: number }).height = 9) } };
    const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: writes } } };
    expect(() => fight(game)).toThrow(/L62/);
  });

  it("changes nothing for a game whose modules state none", () => {
    const a = fight(fixture);
    const b = fight(withDefining({ ...cairn }));
    expect(JSON.stringify(read(a, fixture).enc.piles)).toBe(JSON.stringify(read(b, fixture).enc.piles));
    const l = legalAction(fixture, a, `endTurn:${fixture.rules.mechanics.defining.endTurn!.none(read(a, fixture))}`)!;
    expect(step(fixture, a, l.action, { events: false }).ok).toBe(true);
  });
});
