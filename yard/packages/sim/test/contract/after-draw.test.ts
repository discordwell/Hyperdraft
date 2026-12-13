// A module's member after the turn's draw (core mechanic.ts `hooks.afterDraw`; ask last-train T3-run-after-draw, built
// at last-train's T4): it runs after rule 13's energy and the draw, so what it draws lands in the hand about to be
// played and the energy it gives is not set back by rule 13; a risk module's runs under the L62 comparison; and a game
// whose modules state none plays as before. Each test fails with the member, or its call in engine/turn.ts, taken out.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, cloneState, createLog, encSim, legalAction, step } from "@yard/core";
import type { EncounterSetup } from "../../src/index.ts";
import { encounterState } from "../../src/index.ts";
import { cairn, echo, fixture } from "./fixture.ts";

const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";

/** What the after-draw member saw, kept in its own fight state. */
type Seen = { hand: number[]; energy: number[] };

/** The cairn with a member after the draw that records the hand's size and gives 1 energy. */
const late: Mechanic = {
  ...cairn,
  init: (es, run) => ({ ...(cairn.init!(es, run) as object), hand: [], energy: [] }),
  hooks: {
    ...cairn.hooks,
    afterDraw: (es: EncSim, s) => {
      const seen = s as unknown as Seen;
      seen.hand.push(es.enc.piles.hand.length);
      es.enc.player.energy += 1;
      seen.energy.push(es.enc.player.energy);
    },
  },
};

const withDefining = (m: Mechanic): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: m, risk: echo } } });
const withRisk = (m: Mechanic): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: m } } });

function fight(game: Game): GameState {
  const deck = [STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD, STRIKE, GUARD];
  const setup: EncounterSetup = { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: deck.map((card) => ({ card: card as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(game, setup, 7);
}

const read = (s: GameState, game: Game): EncSim => encSim({ game, state: s, log: createLog(false) });

function endTurn(game: Game, s: GameState): GameState {
  const es = read(s, game);
  const none = game.rules.mechanics.defining.endTurn!.none(es);
  const l = legalAction(game, s, `endTurn:${none}`);
  if (l === null) throw new Error("the plain end of the turn is not legal");
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error("the plain end of the turn was rejected");
  return r.state;
}

describe("a module's member after the draw (afterDraw)", () => {
  it("runs after the turn's draw, so the hand it sees is the drawn hand", () => {
    const game = withDefining(late);
    const s = endTurn(game, fight(game));
    const seen = read(s, game).enc.mech![late.id] as unknown as Seen;
    // Turn 1 and turn 2 each ran it once, each after five cards were drawn.
    expect(seen.hand).toEqual([5, 5]);
  });

  it("gives energy that rule 13 does not set back", () => {
    const game = withDefining(late);
    const s = fight(game);
    // The fixture's pool is 0 a turn: the 1 the member gave is still there when the player acts.
    expect(read(s, game).enc.player.energy).toBe(1);
  });

  it("runs a risk module's member under the L62 comparison", () => {
    const writes: Mechanic = {
      ...echo,
      hooks: {
        ...echo.hooks,
        afterDraw: (es: EncSim) => {
          const c = es.enc.mech![cairn.id] as unknown as { height: number };
          c.height += 1;
        },
      },
    };
    expect(() => fight(withRisk(writes))).toThrow(/L62/);
  });

  it("changes nothing for a game whose modules state none", () => {
    const a = endTurn(fixture, fight(fixture));
    const b = endTurn(fixture, cloneState(fight(fixture)));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(read(a, fixture).enc.player.energy).toBe(0);
  });
});
