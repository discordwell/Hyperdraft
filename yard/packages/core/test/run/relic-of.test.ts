// A choice between relics a room named before it was played (`RewardGrant` relicOf; the Beast's one-hand rooms,
// 2026-12-22): it comes as the reward's own relic choice, one action for each.

import { beforeEach, describe, expect, it, vi } from "vitest";
import { encSim } from "../../src/engine/lookup.ts";
import { playCase } from "../../src/run/leads.ts";
import { rewardAction, rewardActions } from "../../src/run/rewards.ts";
import { resetFakes } from "./fakes.ts";
import { C, mkAct, mkCase, relics, sim, win, world } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

const [A, B] = [relics[0]!.id, relics[1]!.id];

/** The relic actions of the page after a fight that granted a choice of the two, with `held` in the run already. */
function offered(held: readonly (typeof A)[]): readonly string[] {
  const g = world({ cases: [mkCase("x")], leads: [], acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["x"], boss: "boss2" })] });
  const s = sim(g);
  s.state.run.day = 5;
  playCase(s, C("x"), false);
  encSim(s).enc.bonusRewards.push({ grant: "relicOf", relics: [A, B] });
  s.state.run.relics.push(...held);
  win(s);
  // The fight's own cards come first; the relics after them.
  rewardAction(s, { t: "skipCard" });
  if (s.state.screen.screen !== "reward") return [];
  return rewardActions(g, s.state).map((a) => (a.t === "takeRelic" ? `take ${a.relic}` : a.t));
}

describe("a choice between named relics", () => {
  it("is one action for each", () => {
    expect(offered([])).toEqual([`take ${A}`, `take ${B}`, "leaveRelic"]);
  });

  it("leaves out one he holds", () => {
    expect(offered([A])).toEqual([`take ${B}`, "leaveRelic"]);
  });

  it("is no page at all once he holds both", () => {
    expect(offered([A, B])).toEqual([]);
  });
});
