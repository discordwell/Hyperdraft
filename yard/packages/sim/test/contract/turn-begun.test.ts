// A module's member once all a turn starts with is done (core mechanic.ts `hooks.turnBegun`; Mothlight, 2026-12-22): it runs
// after the turn-start triggers and the effects stored for the turn, and before the first play; and a game whose modules
// state none plays as before. Each test fails with the member, or its call in engine/turn.ts, taken out.

import { describe, expect, it } from "vitest";
import type { Effect, EffectSource, EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, cloneState, createLog, encSim, legalAction, legalActions, step } from "@yard/core";
import type { EncounterSetup } from "../../src/index.ts";
import { encounterState } from "../../src/index.ts";
import { cairn, echo, fixture } from "./fixture.ts";

const STRIKE = "scaffold_strike";
const GUARD = "scaffold_guard";

/** What the member saw, kept in its own fight state: your Block as each turn is about to be played. */
type Seen = { block: number[] };

/** The cairn with a member that records your Block once the turn has begun. */
const told: Mechanic = {
  ...cairn,
  init: (es, run) => ({ ...(cairn.init!(es, run) as object), block: [] }),
  hooks: { ...cairn.hooks, turnBegun: (es: EncSim, s) => void (s as unknown as Seen).block.push(es.enc.player.block) },
};

const withDefining = (m: Mechanic): Game => ({ ...fixture, rules: { ...fixture.rules, mechanics: { defining: m, risk: echo } } });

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

const saw = (s: GameState, game: Game): readonly number[] => (read(s, game).enc.mech![told.id] as unknown as Seen).block;
/** Stores these for the start of the next turn, in this order. */
function stored(s: GameState, ...effects: readonly Effect[]): GameState {
  const to = cloneState(s);
  if (to.screen.screen !== "encounter") throw new Error("no fight");
  const source: EffectSource = { src: "case" }, { delayed, turn } = to.screen.enc;
  delayed.push(...effects.map((effect) => ({ effect, source, turn: turn + 1 })));
  return to;
}
const block = (amount: number): Effect => [{ op: "block", amount, target: { sel: "player" } }];

describe("a module's member once the turn has begun (turnBegun)", () => {
  it("runs once a turn, after the effects stored for it", () => {
    const game = withDefining(told);
    const s = endTurn(game, stored(fight(game), block(3), block(4)));
    expect(saw(s, game)).toEqual([0, 7]);
  });

  it("waits for a choice one of them stops for, and for what was stored after it", () => {
    const game = withDefining(told);
    let s = endTurn(game, stored(fight(game), block(3), [{ op: "scry", n: 1 }], block(4)));
    expect(read(s, game).enc.pending).not.toBeNull();
    expect(saw(s, game)).toEqual([0]);
    while (read(s, game).enc.pending !== null) {
      const r = step(game, s, legalActions(game, s)[0]!.action, { events: false });
      if (!r.ok) throw new Error("the answer was rejected");
      s = r.state;
    }
    expect(saw(s, game)).toEqual([0, 7]);
  });

  it("changes nothing for a game whose modules state none", () => {
    const s = endTurn(fixture, stored(fight(fixture), [{ op: "scry", n: 1 }]));
    expect(read(s, fixture).enc.pending!.stack.some((f) => f.done?.done === "turnBegun")).toBe(false);
  });
});
