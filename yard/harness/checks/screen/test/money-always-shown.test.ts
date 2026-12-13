// screen.money-always-shown (LN294, BRIEF 5.40; the owner, playing the second game whole: "I can't see my money
// anywhere"): a page of a run whose state holds money draws it, marked as the money, inside the window. It fails its
// plant, passes the money drawn as the client template's bar draws it, fails it drawn outside the window, reads no page
// whose run holds none, and fails a game whose economy holds money while no page states it.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import shown from "../money-always-shown.check.ts";
import hidden from "../../../plants/screen/money-hidden.plant.ts";
import type { Game } from "../../types.ts";
import type { BaseFrame, Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

/** The base fight page holding `gold` money, its number drawn at `x` (inside the window at 8) or not at all. */
function withMoney(gold: number, x: number | null): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight");
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    p.frame = { ...p.frame, id: `money-${gold}-${x}` };
    p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), truth: { ...(p.game?.truth ?? {}), gold } };
    p.numbers = p.numbers.filter((n) => n.field !== "gold") as Mutable<FrameFactsV2>["numbers"];
    if (x !== null) p.numbers.push({ text: String(gold), shown: gold, field: "gold", engine: gold, box: { x, y: 8, w: 40, h: 20 } });
  }
  return { ...f, id: `money-${gold}-${x}`, hash: `${f.hash}-money-${gold}-${x}` };
}

describe("screen.money-always-shown", () => {
  it("fails its plant: the run holds money and no page draws it", async () => {
    const v = await onPlant(shown, hidden, t.ctx);
    expect([v.state, codes(v)]).toEqual(["fail", ["screen.money-unshown"]]);
    expect(v.faults![0]!.message).toBe("the run holds 40 money and the fight page draws no number marked as it");
  });

  it("passes the money drawn as the template's bar draws it, and fails it drawn outside the window", async () => {
    expect(faultsOf(await shown.run(NO_GAME, plantRoot(t.ctx, "drawn", [withMoney(40, 8)])))).toEqual([]);
    const out = await shown.run(NO_GAME, plantRoot(t.ctx, "outside", [withMoney(40, 5000)]));
    expect(codes(out)).toEqual(["screen.money-unshown"]);
    expect(out.faults![0]!.message).toMatch(/drawn outside the window/);
  });

  it("reads no page whose run holds no money, and fails a game whose economy holds money with no page that states it", async () => {
    expect(faultsOf(await shown.run(NO_GAME, plantRoot(t.ctx, "none", [withMoney(0, null)])))).toEqual([]);
    const paid = { content: { economy: { startGold: 99, gold: { normal: 15, elite: 30, boss: 100 } } } } as unknown as Game;
    expect(codes(await shown.run(paid, plantRoot(t.ctx, "unstated", [baseFrameV2("fight")])))).toEqual(["screen.money-unstated"]);
  });
});
