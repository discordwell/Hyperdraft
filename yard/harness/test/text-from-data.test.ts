// engine.text-from-data (row L52): no card, relic or foe's move carries rules text written beside its effect. It fails
// its plant on the stub, passes the stub and the first game, and finds such text wherever it stands under a card.

import { beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import check, { authoredText } from "../checks/engine/text-from-data.check.ts";
import plant, { WRITTEN } from "../plants/engine/card-text-authored.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nonexistent", stamp: STAMP, workers: 0, plant: null };
let stub: Game;
let first: Game;
beforeAll(async () => {
  stub = await loadGame("stub");
  first = await loadGame("four-dollars");
}, 120_000);

describe("engine.text-from-data", () => {
  it("fails its plant: a card's rules text written by hand", async () => {
    const made = await plant.make(stub, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["engine.text-authored"]);
    expect(v.faults![0]!.message).toContain(WRITTEN);
  });

  it("passes the stub and the first game", async () => {
    for (const g of [stub, first]) {
      const v = await check.run(g, ctx);
      expect([v.state, v.faults]).toEqual(["pass", []]);
      expect(v.examined).toBeGreaterThan(0);
    }
  });

  it("finds rules text on a face and in a list, and reads a name as a name", () => {
    expect(authoredText({ a: { name: "Strike", base: { description: "Hit." }, steps: [{ rules: "x" }] } }, "cards").map((x) => x.path)).toEqual(["cards.a.base.description", "cards.a.steps[0].rules"]);
  });
});
