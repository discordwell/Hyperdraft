// Rule 129 for rolls drawn from a pool that earlier choices shrink: a new
// lead (leads already offered or closed leave the pool), the Fence's relics,
// an elite's relic and a bonus relic (owned relics leave the pool). "A choice
// you make never changes how an unrelated roll falls": when the member a
// choice removed is not the one the roll would land on, the roll must land on
// the same member. Unit: run layer (U5). Review finding R42.
//
// The real rng runs here (no rng fake), so the draws are the engine's own.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RelicId } from "../../src/index.ts";
import { leadId, relicId, seed } from "../../src/ids.ts";
import { encSim } from "../../src/engine/lookup.ts";
import { rollFenceStock } from "../../src/run/fence.ts";
import { newLeadArrives, playCase } from "../../src/run/leads.ts";
import { resetFakes } from "./fakes.ts";
import { C, mkCase, poolWorld, sim, win, world } from "./world.ts";

vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
/** The non-boss relics of the test world: the elite, bonus and Fence pools. */
const RELICS = ["rc1", "rc2", "ru1", "rr1"].map(relicId);

describe("rule 129: a roll from a shrinking pool lands where it would have", () => {
  it.fails("R42: a lead already offered, other than the one the day's roll lands on, does not change which lead arrives", () => {
    const game = poolWorld([4, 4, 4, 4, 4, 4]);
    const pool = ["p1", "p2", "p3", "p4", "p5", "p6"].map(leadId);
    let compared = 0;
    for (const n of SEEDS) {
      const arrives = (offered: readonly string[]) => {
        const s = sim(game, { seed: seed(n) });
        s.state.run.day = 3;
        s.state.run.offered = offered.map(leadId);
        newLeadArrives(s);
        return s.state.run.leads.at(-1)?.lead;
      };
      const a = arrives([]);
      if (a === undefined || !pool.includes(a)) continue; // day 3 brought an elite on this seed
      const other = pool.find((l) => l !== a)!;
      expect(arrives([other]), `seed ${n}: ${other} offered before`).toBe(a);
      compared++;
    }
    expect(compared).toBeGreaterThan(10);
  });

  it.fails("R42: owning a relic the Fence would not have stocked does not change the Fence's relics", () => {
    const game = world();
    for (const n of SEEDS) {
      const stock = (relics: readonly RelicId[]) => {
        const run = sim(game, { seed: seed(n) }).state.run;
        run.relics = [...relics];
        run.fenceVisits = 1;
        return rollFenceStock(game, run).relics.map((r) => r.relic);
      };
      const a = stock([]);
      const other = RELICS.find((r) => !a.includes(r))!;
      expect(stock([other]), `seed ${n}: holding ${other}`).toEqual(a);
    }
  });

  it.fails("R42: owning a relic other than the one an elite case pays does not change the elite's relic", () => {
    const game = world({ cases: [mkCase("sal", { tier: "elite" })] });
    for (const n of SEEDS) {
      const paid = (relics: readonly RelicId[]) => {
        const s = sim(game, { seed: seed(n) });
        s.state.run.relics = [...relics];
        s.state.run.day = 5;
        playCase(s, C("sal"), false);
        win(s);
        return s.state.run.relics.filter((r) => !relics.includes(r));
      };
      const a = paid([]);
      const other = RELICS.find((r) => !a.includes(r))!;
      expect(paid([other]), `seed ${n}: holding ${other}`).toEqual(a);
    }
  });

  it.fails("R42: owning a relic other than the one a bonus relic grant gives does not change the bonus relic", () => {
    const game = world({ cases: [mkCase("x")] });
    for (const n of SEEDS) {
      const paid = (relics: readonly RelicId[]) => {
        const s = sim(game, { seed: seed(n) });
        s.state.run.relics = [...relics];
        s.state.run.day = 5;
        playCase(s, C("x"), false);
        encSim(s).enc.bonusRewards.push({ grant: "relic", tier: "normal" });
        win(s);
        return s.state.run.relics.filter((r) => !relics.includes(r));
      };
      const a = paid([]);
      const other = RELICS.find((r) => !a.includes(r))!;
      expect(paid([other]), `seed ${n}: holding ${other}`).toEqual(a);
    }
  });
});
