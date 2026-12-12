// mechanic.contract's probe plays the risk module's cards (asks beast T4-probe-dares and T4-probe-held): its walks started
// from the starter, which holds no dare card, so a throw planted in the dare's card passed the gate. Two walks now start
// with every card the risk module reads in the deck. Regression on the third game's pack, read only: the planted throw
// fails the gate (it passed before).

import { describe, expect, it } from "vitest";
import type { Ctx, Game, Plan } from "../checks/types.ts";
import check from "../checks/mechanic/contract.check.ts";
import { game as beast } from "../../games/beast/content/index.ts";
import { plan } from "../../games/beast/bible/plan.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "beast", plan: plan as unknown as Plan, root: "/nowhere", stamp: STAMP, workers: 1, plant: null };

describe("the contract's probe and the risk module's cards", () => {
  it("fails a throw planted in the risk module's card operation", async () => {
    const g = beast as unknown as Game;
    const risk = g.rules.mechanics.risk!;
    const throwing = { ...risk, cardOp: { ...risk.cardOp!, apply: () => { throw new Error("planted: the risk module's card throws"); } } };
    const v = await check.run({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, risk: throwing } } }, ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.message)).toEqual(["planted: the risk module's card throws"]);
  }, 120_000);
});
