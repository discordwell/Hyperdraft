// `screen.dress` (ask T6-video-bar): a page dressed as loudly as the shell's frame lets a game dress it passes, and each
// step past the line fails on its own code: a dress part that passes for a control, a dress word the counter skips, a
// line said over the stage that covers the fight's parts or runs long, a control that ends the turn with no words.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import type { Page } from "../../../plants/screen/dress-base.ts";
import { SIZE, dressedFight } from "../../../plants/screen/dress-base.ts";
import check, { dressProblems } from "../dress.check.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, onFrames, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (f: FrameFactsV2): string[] => dressProblems(f).map((p) => p.code);
const page = (change: (p: Page) => void): FrameFactsV2 => dressedFight("test", change).pages[SIZE] as FrameFactsV2;

describe("screen.dress", () => {
  it("passes the contract page's frames as they are, and the fight dressed loudly", async () => {
    const v = await onFrames(check, t.ctx, [baseFrameV2("fight"), baseFrameV2("choice"), baseFrameV2("between"), baseFrameV2("map"), dressedFight("dressed")]);
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/5 dress parts and 1 lines said over a stage read/);
  });

  it("fails each step past the line on its own code", () => {
    expect(codes(page((p) => void p.dress.push({ part: "item", box: { x: 0, y: 0, w: 1, h: 1 }, shown: true, words: "Subscribe", kinds: ["screen"], pressable: ["it is a control, or holds one"] })))).toEqual(["screen.dress-pressable"]);
    expect(codes(page((p) => void (p.dress[1]!.kinds = ["tooltip"])))).toEqual(["screen.dress-uncounted"]);
    expect(codes(page((p) => void (p.captions[0]!.over = ["intent:e1", "plate:e1"])))).toEqual(["screen.caption-over"]);
    expect(codes(page((p) => void (p.captions[0]!.tokens = 13)))).toEqual(["screen.caption-long"]);
    expect(codes(page((p) => void ((p.controls.find((c) => c.moveOn !== null) as Mutable<FrameFactsV2["controls"][number]>).said = "")))).toEqual(["screen.unsaid-control"]);
  });

  it("reads a dress part hidden from view, a caption under a panel and a disabled end turn as nothing to fault", () => {
    expect(codes(page((p) => void p.dress.push({ part: "item", box: { x: 0, y: 0, w: 1, h: 1 }, shown: false, words: "Subscribe", kinds: ["tooltip"], pressable: ["it is a control, or holds one"] })))).toEqual([]);
    expect(codes(page((p) => void ((p.page.over = "drawer:deck"), (p.captions[0]!.over = ["card:3"]))))).toEqual([]);
    expect(codes(page((p) => void ((p.controls.find((c) => c.moveOn !== null)!.disabled = true), ((p.controls.find((c) => c.moveOn !== null) as Mutable<FrameFactsV2["controls"][number]>).said = ""))))).toEqual([]);
  });

  it("says each fault's fix and names the row it holds", async () => {
    const v = await onFrames(check, t.ctx, [dressedFight("plant/over", (p) => void (p.captions[0]!.over = ["intent:e1"]))]);
    expect(v.state).toBe("fail");
    expect(v.faults![0]).toMatchObject({ code: "screen.caption-over", row: "L61-dress", path: `plant/over @${SIZE}` });
    expect(v.faults![0]!.fix).toMatch(/clear of every intent/);
  });
});
