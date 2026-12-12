// screen.harder-way (BRIEF 5.24, harness unit HJ-B): the run page's harder way, marked and its pay drawn. It fails its
// plant (the elite beside two plain fights, alike but for their names), passes the same page with the harder way marked
// and paid, fails a page that offers one way and nothing else, and reads the first game's own lead pins.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Game } from "../../types.ts";
import { loadGame } from "../../../cmd/check.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { Mutable } from "../../../plants/screen/base.ts";
import { GRID_NAMES } from "../facts.ts";
import harderWay, { waysOn, wordsOf } from "../harder-way.check.ts";
import unmarked, { harderWayFrame } from "../../../plants/screen/harder-way-unmarked.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, testRoot } from "./ctx.ts";
import { plantRoot } from "../../../plants/screen/base.ts";
import type { BaseFrame } from "../../../plants/screen/base.ts";

const onPage = (game: Game, f: BaseFrame<FrameFactsV2>) => harderWay.run(game, plantRoot(t.ctx, "unplanted", [f]));

let t: TestRoot;
let stub: Game;
beforeEach(async () => {
  t = testRoot("stub");
  stub = await loadGame("stub");
});
afterEach(() => t.remove());

describe("screen.harder-way", () => {
  it("fails its plant: the harder way neither marked nor its pay drawn", async () => {
    const made = await unmarked.make(stub, t.ctx);
    const v = await harderWay.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(new Set(faultsOf(v).map((f) => f.split(" ")[0]))).toEqual(new Set(["screen.harder-unmarked", "screen.harder-pay-undrawn"]));
    expect(v.faults![0]!.message).toMatch(/the harder way Scaffold elite draws no word or mark saying it is harder/);
  });

  it("passes the same page with the harder way marked and its pay drawn", async () => {
    const v = await onPage(stub, await harderWayFrame(stub, true));
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(GRID_NAMES.length);
  });

  it("fails a page that offers one way on and nothing else", async () => {
    const f = await harderWayFrame(stub, true);
    for (const size of GRID_NAMES) {
      const page = f.pages[size] as Mutable<FrameFactsV2>;
      const one = page.controls.filter((c) => c.attrs["action-key"]?.startsWith("follow:")).slice(0, 1);
      page.controls = [...page.controls.filter((c) => !c.attrs["action-key"]?.startsWith("follow:")), ...one] as Mutable<FrameFactsV2>["controls"];
      (page as unknown as { legal: string[] }).legal = [one[0]!.attrs["action-key"]!];
    }
    const v = await onPage(stub, f);
    expect(faultsOf(v).filter((x) => x.startsWith("screen.one-way"))).toHaveLength(GRID_NAMES.length);
    // Ask delve T7-pay-order: a pack that leaves the rule that goes straight on unstated makes the page the content's,
    // and the fault names the check that holds it before T7; a pack that states it (the scaffold's, since the HU check)
    // is the client's to mend.
    const { oneWay: _, ...unstated } = stub.content;
    const one = (await onPage({ ...stub, content: unstated } as typeof stub, f)).faults!.find((x) => x.code === "screen.one-way")!;
    expect(one.message).toMatch(/content\.board-ways, held at T4 and T5/);
    expect(one.fix).toMatch(/oneWay: "on"/);
    const stated = { ...stub, content: { ...stub.content, oneWay: "on" as const } };
    const mine = (await onPage(stated, f)).faults!.find((x) => x.code === "screen.one-way")!;
    expect(mine.message).not.toMatch(/content\.board-ways/);
    expect(mine.fix).toBe("go straight on with no page, or offer another way");
  });

  // Regression (ask delve T7-pay-title, 2026-12-11): the act 3 elite The Shield-bearer pays "The shield-bearer's
  // shield", drawn in a chip under its way; with the lead's title cut out of everything the way draws, the chip read
  // "s shield" and the pay read as not drawn.
  it("cuts the lead's title from the way's own control for its pay, and from all it draws for its mark", () => {
    const game = { content: { leads: { tor: { title: "The Shield-bearer" } } } } as unknown as Game;
    const way = { control: { aria: "Follow The Shield-bearer" }, lead: "tor", harder: true } as never;
    const box = { x: 0, y: 0, w: 10, h: 10 };
    const drawn = [{ box, words: "Follow The Shield-bearer", attrs: {} }, { box, words: "The shield-bearer's shield", attrs: {} }];
    const own = wordsOf(game, way, drawn, "own");
    for (const x of ["the", "shield", "bearer", "s"]) expect(own.has(x), x).toBe(true);
    expect(wordsOf(game, way, drawn).has("bearer")).toBe(false);
  });

  it("reads the first game's lead pins as ways on, its elite's as harder", async () => {
    const noir = await loadGame("four-dollars");
    const pin = (lead: string, text: string, attrs: Record<string, string>) => ({ text, aria: `Lead: x`, attrs: { pin: lead, ...attrs } }) as never;
    const ways = waysOn(noir, [pin("a1_9_big_sal", "30", { elite: "true" }), pin("a1_3_chalk_on_the_water_tower", "15", {})]);
    expect(ways.map((w) => [w.lead, w.harder])).toEqual([["a1_9_big_sal", true], ["a1_3_chalk_on_the_water_tower", false]]);
  });
});
