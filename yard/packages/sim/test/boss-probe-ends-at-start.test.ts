// A lookahead's boss probe whose fight ends as it starts is read as that fight's end, as `step` reads it. Regression
// (beast A4, 2026-12-19): the "every fight ends" measure stopped about 12 minutes in with "rollout chose endTurn:press,
// which is not legal". P4's boss probe (lookahead.ts bossProbe) started the act's boss from a board day, and a forfeit
// the last fight had booked (the beast's dare) landed at the boss's first turn and felled the Beast: the fight was over
// as it started. `step` closes such a fight (core finishEndedEncounters); the probe started it outside `step` and did
// not, so its player was handed a fight with no legal action, named the end of the turn, and the measure threw.

import { describe, expect, it } from "vitest";
import { cloneState, dealHit, newRun, observe, seed } from "@yard/core";
import type { Game, GameState, Mechanic } from "@yard/core";
import { BOT_DEFAULTS, LOOKAHEAD_DEFAULTS, optionValues, publicModel, rolloutBot } from "../src/index.ts";
import { cairn, fixture } from "./contract/fixture.ts";

/** A toll more than any hero's health. */
const TOLL = 1_000_000;

/** Tolls landed, counted across the test (each a fight's first turn that met one). */
let landed = 0;

/**
 * The risk module of the test: a fight won books a toll, which lands at the next fight's first turn, as the beast's
 * dare lands a forfeit booked as the room cleared (games/beast/mechanics/dare). A fresh run owes none.
 */
const toll: Mechanic = {
  id: "toll",
  role: "risk",
  secondWay: false,
  writes: ["toll"],
  tuning: {},
  rules: [{ id: "toll.bill", text: "A fight won books a toll, which lands at the next fight's first turn." }],
  check: () => [],
  init: (_es, run) => ({ due: run === null ? 0 : (run as { owed: number }).owed }),
  run: {
    init: () => ({ owed: 0 }),
    close: (es) => ({ owed: es.enc.outcome === "victory" ? TOLL : 0 }),
  },
  hooks: {
    turnStart: (es, s) => {
      const t = s as { due: number };
      if (t.due === 0) return;
      const due = t.due;
      t.due = 0;
      landed++;
      dealHit(es, { src: "case" }, null, { unit: "player" }, due, false);
    },
  },
};

const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: toll } } };

/** The first board day of a fresh run: its one action walks into the day's fight. */
function board(): GameState {
  return { ...cloneState(newRun(game, { seed: seed(5), difficulty: "regular" })), screen: { screen: "board" } };
}

describe("a boss probe whose fight ends as it starts", () => {
  // Stays: the Beast: a measure stopped 12 minutes in with an error, 19 December 2026.
  it("reads the death at the boss's first turn, and its player is never handed the ended fight", () => {
    const s = board();
    const walk = observe(game, s).legal.find((l) => l.action.t === "walkBeat");
    if (walk === undefined) throw new Error("the fixture's first board day offers no walk into a fight");
    const p = { ...LOOKAHEAD_DEFAULTS, samples: 1, horizon: 0 };
    landed = 0;
    // The day's fight is won and books the toll; the probe then starts the act's boss, whose first turn lands it.
    const [v] = optionValues(game, publicModel(game, s), [walk.action], rolloutBot(game, BOT_DEFAULTS, p), p);
    expect(landed).toBe(1);
    // A death with the boss's foes all standing.
    expect(v!.values).toEqual([-p.death]);
  });
});
