// screen.harder-way reads a module's own pay (ask T7-pay-module, 2026-12-11; delve's T7 round 10). A harder fight whose
// only extra is what its module pays (ore) and whose way draws that pay's words passes; the same way drawing nothing of
// it fails with the words it should draw; a module that says nothing leaves the fault as it was ("pays nothing beyond a
// plain way").

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../types.ts";
import { loadGame } from "../../../cmd/check.ts";
import type { FrameFactsV2 } from "../facts.ts";
import { GRID_NAMES } from "../facts.ts";
import harderWay, { stopPay } from "../harder-way.check.ts";
import { harderWayFrame } from "../../../plants/screen/harder-way-unmarked.plant.ts";
import { elitePaysPlain } from "../../../plants/fights/elite-pays-plain.plant.ts";
import { paysOre } from "../../../test/pays-ore.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, testRoot } from "./ctx.ts";
import { plantRoot } from "../../../plants/screen/base.ts";
import type { BaseFrame, Mutable } from "../../../plants/screen/base.ts";

/** The marked harder way's page, its harder way drawing `text`. */
async function page(game: Game, text: string): Promise<BaseFrame<FrameFactsV2>> {
  const f = await harderWayFrame(game, true);
  for (const size of GRID_NAMES) {
    const p = f.pages[size] as Mutable<FrameFactsV2>;
    p.controls = p.controls.map((c) => (c.attrs["elite"] === "true" ? { ...c, text } : c)) as Mutable<FrameFactsV2>["controls"];
  }
  return f;
}

let t: TestRoot;
let plain: Game;
beforeEach(async () => {
  t = testRoot("stub");
  plain = elitePaysPlain(await loadGame("stub"));
});
afterEach(() => t.remove());

const codes = async (game: Game, f: BaseFrame<FrameFactsV2>) => {
  const v = await harderWay.run(game, plantRoot(t.ctx, "unplanted", [f]));
  return { v, codes: [...new Set(faultsOf(v).map((x) => x.split(" ")[0]))] };
};

describe("screen.harder-way and a module's own pay", () => {
  it("passes a harder way that draws the ore its module pays", async () => {
    const game = paysOre(plain, 3);
    const got = await codes(game, await page(game, "+3 stub ore"));
    expect(got.codes).toEqual([]);
    expect(got.v.state).toBe("pass");
  });

  it("fails a harder way that does not draw it, naming the words", async () => {
    const game = paysOre(plain, 3);
    const got = await codes(game, await page(game, "Harder"));
    expect(got.codes).toEqual(["screen.harder-pay-undrawn"]);
    expect(got.v.faults![0]!.message).toMatch(/does not draw what it pays beyond a plain way \(3 stub ore\)/);
  });

  it("still fails where the module says nothing: the fight pays nothing a word could draw", async () => {
    const got = await codes(plain, await page(plain, "+3 stub ore"));
    expect(got.codes).toEqual(["screen.harder-pay-undrawn"]);
    expect(got.v.faults![0]!.message).toMatch(/pays nothing beyond a plain way that a word could draw/);
  });
});

// Ask A1-map-module-pay: on a run travelled on a map, the stop's pay was built with no module's part, so a harder fight's
// ore was never read as what it pays beyond a plain stop.
describe("a map stop's pay", () => {
  it("counts what its modules pay, so the words of the ore are what the harder stop pays beyond a plain one", async () => {
    const { payWords } = await import("../../../../packages/sim/src/index.ts");
    const game = paysOre(plain, 3);
    const harder = stopPay({ id: "2b", kind: "elite", pays: { gold: 30, relic: false, card: true, takes: [] }, modules: [{ what: "ore", n: 3, words: "3 stub ore" }] }, true)!;
    const plainStop = stopPay({ id: "2a", kind: "fight", pays: { gold: 15, relic: false, card: true, takes: [] } }, true)!;
    expect(harder.pay.own).toEqual([{ what: "ore", n: 3, words: "3 stub ore" }]);
    const beyond = payWords(game, harder.pay).filter((t) => !payWords(game, plainStop.pay).includes(t));
    expect(beyond).toContain("3 stub ore");
  });
});
