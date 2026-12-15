// The census reads its first player taking every offer a module lets it leave and leaving every one (LN323, LN324;
// harness unit HY-b), on a game whose risk module offers a gift that leaves the hero on 1 health.

import { describe, expect, it } from "vitest";
import type { Game, Json, Mechanic, RunState, Sim } from "@yard/core";
import { Pool, knownGame, measureCensus, offersRead } from "../src/index.ts";
import type { CensusMeasured } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const gift: Mechanic = {
  id: "gift",
  role: "risk",
  secondWay: false,
  writes: ["gift"],
  tuning: {},
  rules: [{ id: "gift.offer", text: "Between fights a god offers a gift that leaves the hero on 1 health." }],
  check: () => [],
  init: () => null,
  hooks: {},
  hub: {
    menu: (_g: Game, run: RunState) => (run.hp > 1 ? [{ payload: "curse", name: "A Curse", price: "all but 1 health" }] : []),
    apply: (sim: Sim) => {
      sim.state.run.hp = 1;
      return null as unknown as Json;
    },
    leave: {},
  },
} as unknown as Mechanic;
const game = { ...scaffold, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, risk: gift } } } as Game;
const players = [{ name: "strongest", what: "the search", spec: { bot: "t2" as const } }];

describe("the census's offer arms", () => {
  it("are read where a module offers what the player may leave: taking every gift costs runs, and the judging player leaves it", async () => {
    const ref = { module: "test:census-offers", export: "game" };
    knownGame(ref, game);
    const runs = 12;
    const arms = await measureCensus({ pool: new Pool(0), ref, game, difficulty: "hard", players, cards: ["scaffold_heavy"], runs, seedPool: "dev", from: 0, per: 12, engine: [], payLine: 0, log: () => {} });
    expect(arms.map((a) => a.arm.id).filter((id) => id.includes("offers"))).toEqual(["strongest:offers:take", "strongest:offers:leave"]);
    const m: CensusMeasured = { tool: "discover:census", game: "gift", contentHash: "t", engineHash: "t", playerHash: "t", difficulty: "hard", players, seeds: { pool: "dev", from: 0, runs }, starter: [], deck: [], cards: [{ card: "scaffold_heavy", name: "Heavy" }], engine: [], arms, spent: { runs: 0, threadHours: 0 } };
    const o = offersRead(m)!;
    expect(o.take.score.mean).toBeLessThan(0);
    expect(o.sameAs.leave).toBe(runs);
    expect(o.sameAs.take).toBeLessThan(runs);
  }, 600_000);
});
