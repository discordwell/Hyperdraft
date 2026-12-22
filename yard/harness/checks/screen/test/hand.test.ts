// `screen.a-click-keeps-the-card` (LN4015): the clean record of a hand passes; each plant fails on its own code; a record
// of another game is not trusted, and one not made is said with the command that makes it; and a fault met on many hands
// is said once a card, with how many.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Plant } from "../../types.ts";
import check, { HAND_CODES, handFaults } from "../a-click-keeps-the-card.check.ts";
import { HAND_FIGHT, cleanHand, faultOn, plantHandRoot } from "../../../plants/screen/hand-base.ts";
import clickSpends from "../../../plants/screen/click-spends-card.plant.ts";
import letGo from "../../../plants/screen/let-go-plays-card.plant.ts";
import placeGone from "../../../plants/screen/picked-place-gone.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot("stub")));
afterEach(() => t.remove());

describe("a click keeps the card", () => {
  it("passes the clean record, and says how many cards were walked each way", async () => {
    const v = await check.run(NO_GAME, plantHandRoot(t.ctx, "clean"));
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(4);
    expect(v.evidence).toMatch(/mouse \(chromium at 1440x900\): 2 cards on 1 fights.*finger \(webkit at 750x340\): 2 cards/);
  });

  const cases: readonly [Plant, string[]][] = [
    [clickSpends, [`screen.click-spends-card ${HAND_FIGHT} (mouse at 1440x900)`]],
    [letGo, [`screen.let-go-spends-card ${HAND_FIGHT} (finger at 750x340)`]],
    [placeGone, [`screen.picked-place-unshown ${HAND_FIGHT} (mouse at 1440x900)`, `screen.picked-place-unshown ${HAND_FIGHT} (finger at 750x340)`]],
  ];
  for (const [plant, want] of cases)
    it(`fails ${plant.what}`, async () => {
      const v = await onPlant(check, plant, t.ctx);
      expect(v.state).toBe("fail");
      expect(faultsOf(v)).toEqual(want);
    });

  it("is advice: it holds no stage, and each kind of fault has a code of its own", () => {
    expect(check.cls).toBe("advisory");
    expect(check.holds.stage).toBe(false);
    const codes = Object.values(HAND_CODES).map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("says a card's fault once a way, with how many hands had it", () => {
    const w = cleanHand("mouse");
    const x = { walker: "plant", form: "phone" as const, ways: [w], ms: 0 };
    faultOn(x, "mouse", "Guard", { kind: "click-spends", what: "played" });
    w.frames.push({ ...structuredClone(w.frames[0]!), frame: "plant/another" });
    expect(handFaults(w).map((f) => [f.path, f.message])).toEqual([[`${HAND_FIGHT} (mouse at 1440x900)`, "Guard: played (2 hands)"]]);
  });

  it("does not trust a record of another game, and names the pass that makes one", async () => {
    const ctx = plantHandRoot(t.ctx, "clean");
    expect((await check.run(NO_GAME, { ...t.ctx, root: `${ctx.root}/none` })).evidence).toMatch(/pnpm gfx:hand --game stub/);
    const v = await check.run(NO_GAME, t.ctx);
    expect([v.state, v.examined]).toEqual(["untrusted", 0]);
  });

  it("fails a way that walked nothing, and is blind where no fight's hand was walked", async () => {
    const blind = await check.run(NO_GAME, plantHandRoot(t.ctx, "blind", (x) => {
      x.ways[1] = { ...x.ways[1]!, frames: [], blind: "WebKit would not start" };
    }));
    expect(blind.faults!.map((f) => f.code)).toEqual(["screen.hand-way-blind"]);
    const none = await check.run(NO_GAME, plantHandRoot(t.ctx, "none", (x) => {
      for (const w of x.ways) w.frames = [];
    }));
    expect(none.state).toBe("blind");
  });
});
