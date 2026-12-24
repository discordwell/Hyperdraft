// How many cards a won fight's own card reward shows, where the defining module counts them by how the fight was fought
// (Mechanic.offer; beast, 2026-12-22: the choice he gets is the cage he filled).

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Game, Mechanic } from "../../src/index.ts";
import { encSim } from "../../src/engine/lookup.ts";
import { playCase } from "../../src/run/leads.ts";
import { fightOffer, rewardAction, rewardActions } from "../../src/run/rewards.ts";
import { resetFakes } from "./fakes.ts";
import { C, mkAct, mkCase, sim, win, world } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

/** A game whose defining module gives as many cards as the turn a fight stands at, or gives no count of its own. */
function game(counts: boolean): Game {
  const g = world({ cases: [mkCase("x"), mkCase("hard", { tier: "elite" })], leads: [], acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["x"], boss: "boss2" })] });
  const m = (g.rules as { readonly mechanics?: Game["rules"]["mechanics"] }).mechanics;
  const offer: Mechanic["offer"] = { now: (es) => es.enc.turn, span: () => ({ least: 1, most: 9 }), says: "One for each turn." };
  return { ...g, rules: { ...g.rules, mechanics: { ...m, defining: { ...m?.defining, ...(counts ? { offer } : {}) } } } } as Game;
}

/** Wins `c` on `turn`, the cards taken off the reward's page past any relic, beside what the fight said it would give. */
function won(g: Game, c: string, turn: number, soured = false): { readonly said: number; readonly given: number } {
  const s = sim(g);
  s.state.run.day = 5;
  playCase(s, C(c), soured);
  encSim(s).enc.turn = turn;
  const said = fightOffer(encSim(s));
  win(s);
  const relic = rewardActions(g, s.state).find((a) => a.t === "takeRelic");
  if (relic !== undefined) rewardAction(s, relic);
  return { said, given: s.state.screen.screen !== "reward" ? 0 : rewardActions(g, s.state).filter((a) => a.t === "takeCard").length };
}

describe("a fight's own card reward (Mechanic.offer)", () => {
  it.each([[1], [2], [4]])("shows the number the module gave the fight as it was won, and the fight says it before: %i", (turn) => {
    expect(won(game(true), "x", turn)).toEqual({ said: turn, given: turn });
  });

  it("keeps the fight's number behind a relic chosen first", () => {
    expect(won(game(true), "hard", 2)).toEqual({ said: 2, given: 2 });
  });

  it("is the economy's `offerSize` where the module says nothing", () => {
    expect(won(game(false), "x", 5)).toEqual({ said: 3, given: 3 });
  });

  it("is none for a fight that pays no card", () => {
    expect(won(game(true), "x", 4, true)).toEqual({ said: 0, given: 0 });
  });
});
