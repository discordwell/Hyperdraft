// A second one of a card the fight named (`RewardGrant` deck with `of`; the Beast's Copy Room, 2026-12-22): its page
// offers that card and no other, or leaves the deck as it is.

import { beforeEach, describe, expect, it, vi } from "vitest";
import { encSim } from "../../src/engine/lookup.ts";
import type { CardUid } from "../../src/ids.ts";
import { playCase } from "../../src/run/leads.ts";
import { studyAction, studyActions } from "../../src/run/off-duty.ts";
import { rewardAction } from "../../src/run/rewards.ts";
import { resetFakes } from "./fakes.ts";
import { C, mkAct, mkCase, sim, win, world } from "./world.ts";

vi.mock("../../src/rng.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).rngFakes }));
vi.mock("../../src/engine/encounter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).encounterFakes }));
vi.mock("../../src/engine/damage.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).damageFakes }));
vi.mock("../../src/engine/log.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).logFakes }));
vi.mock("../../src/engine/interpreter.ts", async (orig) => ({ ...(await orig<object>()), ...(await import("./fakes.ts")).interpreterFakes }));

beforeEach(resetFakes);

/** The run on the page after a fight that granted a second one of its nth card, or of none. */
function paid(nth: number | null) {
  const g = world({ cases: [mkCase("x")], leads: [], acts: [mkAct({ boss: "boss" }), mkAct({ act: 2, coldOpens: ["x"], boss: "boss2" })] });
  const s = sim(g);
  s.state.run.day = 5;
  playCase(s, C("x"), false);
  const uid = nth === null ? null : (Number(Object.keys(s.state.run.deck)[nth]) as CardUid);
  encSim(s).enc.bonusRewards.push({ grant: "deck", does: "copy", n: 1, of: uid === null ? [] : [uid] });
  win(s);
  rewardAction(s, { t: "skipCard" });
  return { g, s, uid, kinds: () => Object.values(s.state.run.deck).map((c) => c.card as string).sort() };
}

describe("a second one of a named card", () => {
  it("offers that card alone, and adds one more of it", () => {
    const { g, s, uid, kinds } = paid(1);
    const before = kinds();
    expect(studyActions(g, s.state)).toEqual([{ t: "copyCard", card: uid }, { t: "finishStudy" }]);
    studyAction(s, { t: "copyCard", card: uid! });
    expect(kinds()).toEqual([...before, s.state.run.deck[uid!]!.card as string].sort());
    expect(s.state.screen.screen).not.toBe("study");
  });

  it("is no page at all where the fight named none", () => {
    expect(paid(null).s.state.screen.screen).not.toBe("study");
  });
});
