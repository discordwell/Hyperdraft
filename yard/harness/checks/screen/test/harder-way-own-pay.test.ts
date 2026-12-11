// screen.harder-way reads a module's own pay (ask T7-pay-module, 2026-12-11; delve's T7 round 10). A harder fight whose
// only extra is what its module pays (ore) and whose way draws that pay's words passes; the same way drawing nothing of
// it fails with the words it should draw; a module that says nothing leaves the fault as it was ("pays nothing beyond a
// plain way").

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../types.ts";
import { loadGame } from "../../../cmd/check.ts";
import type { FrameFactsV2 } from "../facts.ts";
import { GRID_NAMES } from "../facts.ts";
import harderWay from "../harder-way.check.ts";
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
