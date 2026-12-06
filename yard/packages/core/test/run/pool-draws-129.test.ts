// Rule 129 for rolls drawn from a pool that earlier choices change: a new
// lead and day 2's leads (leads already offered or closed leave the pool),
// the Fence's cards and relics, an elite's relic, a bonus relic and a boss
// relic choice (owned relics leave the pool), and a card offer (a card
// missing from the content; rule 124's rarity is rolled apart). A cast name
// drawn from closed cases is in engine/cast-129.test.ts. "A choice you make never changes how an
// unrelated roll falls": a candidate leaving the pool changes the draw only
// where it would have been drawn. Unit: run layer (U5). Review finding R42.
//
// The real rng runs here (no rng fake), so the draws are the engine's own.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CardId, Game, RelicId } from "../../src/index.ts";
import { leadId, relicId, seed } from "../../src/ids.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { encSim } from "../../src/engine/lookup.ts";
import { rollFenceStock } from "../../src/run/fence.ts";
import { newLeadArrives, openingLeads, playCase } from "../../src/run/leads.ts";
import { rollCardOffer } from "../../src/run/rewards.ts";
import { overSeeds, expectStable } from "../stable-draw.ts";
import { resetFakes } from "./fakes.ts";
import { C, cards, mkAct, mkCase, mkLead, poolWorld, sim, win, world } from "./world.ts";

vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

/** The non-boss relics of the test world: the elite and bonus pools, and with rf1 the Fence's. */
const RELICS = ["rc1", "rc2", "ru1", "rr1"].map(relicId);
const FENCE_RELICS = [...RELICS, relicId("rf1")];
const BOSS_RELICS = ["rb1", "rb2", "rb3", "rb4"].map(relicId);
const POOL = ["p1", "p2", "p3", "p4", "p5", "p6"].map(leadId);
/** The cards a reward or the Fence offers: every common, uncommon and rare. */
const OFFERED = cards.filter((c) => c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare").map((c) => c.id);

/** The game without one card in its content, so no offer can draw it. */
function withoutCard(game: Game, card: CardId | null): Game {
  if (card === null) return game;
  const rest = Object.fromEntries(Object.entries(game.content.cards).filter(([id]) => id !== card));
  return { ...game, content: { ...game.content, cards: rest as Game["content"]["cards"] } };
}

describe("rule 129: a draw from a pool lands where it would have when another candidate leaves", () => {
  it("R42: a lead already offered changes the day's new lead only when it is the one drawn", () => {
    const game = poolWorld([4, 4, 4, 4, 4, 4]);
    overSeeds((n) =>
      expectStable(`seed ${n}`, POOL, (gone) => {
        const s = sim(game, { seed: seed(n) });
        // Day 10 never brings an elite on Regular (rule 121), so the day's lead is drawn from the pool.
        s.state.run.day = 10;
        s.state.run.offered = gone === null ? [] : [gone];
        newLeadArrives(s);
        return s.state.run.leads.map((l) => l.lead);
      }),
    );
  });

  it("R42: a lead already offered changes day 2's leads only where it would have been drawn", () => {
    const game = poolWorld([4, 4, 4, 4, 4, 4]);
    overSeeds((n) =>
      expectStable(`seed ${n}`, POOL, (gone) => {
        const s = sim(game, { seed: seed(n) });
        s.state.run.day = 2;
        s.state.run.offered = gone === null ? [] : [gone];
        openingLeads(s);
        return s.state.run.leads.map((l) => l.lead).filter((l) => POOL.includes(l));
      }),
    );
  });

  // Rule 149's fallback once the pool is spent: a street lead not already on
  // the board. fixes-check.md found no test pinned it (a draw that always took
  // the first street lead passed every test here).
  it("R42: a street lead on the board changes the street fallback only when it is the one drawn", () => {
    const STREET = ["s1", "s2", "s3", "s4", "s5"].map(leadId);
    const game = world({
      cases: STREET.map((id) => mkCase(id, { street: true })),
      leads: STREET.map((id) => mkLead(id, { kind: "street", lifespan: 2 })),
      acts: [mkAct({ pool: [], street: STREET })],
    });
    overSeeds((n) =>
      expectStable(`seed ${n}`, STREET, (gone) => {
        const s = sim(game, { seed: seed(n) });
        s.state.run.day = 10;
        s.state.run.leads = gone === null ? [] : [{ lead: gone, lastDay: 11, soured: false }];
        newLeadArrives(s);
        return s.state.run.leads.map((l) => l.lead).filter((l) => l !== gone);
      }),
    );
  });

  it("R42: an owned relic changes the Fence's relics only where it would have been stocked", () => {
    const game = world();
    overSeeds((n) =>
      expectStable(`seed ${n}`, FENCE_RELICS, (gone) => {
        const run = sim(game, { seed: seed(n) }).state.run;
        run.relics = gone === null ? [] : [gone];
        run.fenceVisits = 1;
        return rollFenceStock(game, run).relics.map((r) => r.relic);
      }),
    );
  });

  it("R42: a card missing from the pool changes the Fence's cards only where it would have been stocked", () => {
    const game = world();
    overSeeds((n) =>
      expectStable(`seed ${n}`, OFFERED, (gone) => {
        const g = withoutCard(game, gone);
        const run = sim(g, { seed: seed(n) }).state.run;
        run.fenceVisits = 1;
        return rollFenceStock(g, run).cards.map((c) => c.offer.card);
      }),
    );
  });

  // Ruling 23 (2026-12-04): the elite's relic is a choice of two, drawn on rule 100's stream.
  it("R42: an owned relic changes an elite's relic choice only where it is one drawn", () => {
    const game = world({ cases: [mkCase("sal", { tier: "elite" })] });
    overSeeds((n) =>
      expectStable(`seed ${n}`, RELICS, (gone) => {
        const s = sim(game, { seed: seed(n) });
        const held: RelicId[] = gone === null ? [] : [gone];
        s.state.run.relics = [...held];
        s.state.run.day = 5;
        playCase(s, C("sal"), false);
        win(s);
        const screen = s.state.screen;
        return screen.screen === "reward" && screen.queue[0]?.choice === "eliteRelic" ? screen.queue[0].options : [];
      }),
    );
  });

  it("R42: an owned relic changes a bonus relic only when it is the one drawn", () => {
    const game = world({ cases: [mkCase("x")] });
    overSeeds((n) =>
      expectStable(`seed ${n}`, RELICS, (gone) => {
        const s = sim(game, { seed: seed(n) });
        const held: RelicId[] = gone === null ? [] : [gone];
        s.state.run.relics = [...held];
        s.state.run.day = 5;
        playCase(s, C("x"), false);
        encSim(s).enc.bonusRewards.push({ grant: "relic", tier: "normal" });
        win(s);
        return s.state.run.relics.filter((r) => !held.includes(r));
      }),
    );
  });

  it("R42: an owned boss relic changes the boss relic choice only where it would have been offered", () => {
    // A boss that is not the last act's (rule 102, run-whole.md R9: the last boss pays nothing).
    const game = world({ cases: [mkCase("cold2", { act: 2 }), mkCase("boss2", { tier: "boss", act: 2 })], acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["cold2"], boss: "boss2" })] });
    overSeeds((n) =>
      expectStable(`seed ${n}`, BOSS_RELICS, (gone) => {
        const s = sim(game, { seed: seed(n) });
        s.state.run.relics = gone === null ? [] : [gone];
        s.state.run.day = 12;
        playCase(s, C("boss"), false);
        win(s);
        const screen = s.state.screen;
        if (screen.screen !== "reward" || screen.queue[0]?.choice !== "bossRelic") throw new Error("no boss relic choice on screen");
        return screen.queue[0].options;
      }),
    );
  });

  it("R42: a card missing from the pool changes a card offer only where it would have been offered", () => {
    const game = world();
    const key = rngKeys.offer(encounterKey(C("x"), null));
    overSeeds((n) =>
      expectStable(`seed ${n}`, OFFERED, (gone) => {
        const g = withoutCard(game, gone);
        return rollCardOffer(g, sim(g, { seed: seed(n) }).state.run, key, "elite").map((o) => o.card);
      }),
    );
  });

  it("the draws are fair: over many seeds each candidate is drawn about as often", () => {
    const game = poolWorld([4, 4, 4, 4, 4, 4]);
    const count = new Map<string, number>();
    const runs = 6000;
    for (let n = 1; n <= runs; n++) {
      const s = sim(game, { seed: seed(n) });
      s.state.run.day = 10;
      newLeadArrives(s);
      const lead = s.state.run.leads[0]!.lead;
      count.set(lead, (count.get(lead) ?? 0) + 1);
    }
    // 1000 expected each; 4.5 standard deviations is about 130.
    for (const id of POOL) expect(Math.abs((count.get(id) ?? 0) - runs / POOL.length), id).toBeLessThan(130);
  });
});
