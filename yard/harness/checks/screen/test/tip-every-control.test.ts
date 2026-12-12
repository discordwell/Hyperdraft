// `screen.tip-every-control` (ask T7-tip-every-control, the second game's slice, 2026-12-11): a page whose every control
// a player can press anchors a tooltip passes; a control with none, or with a tooltip of no words, fails on its own code;
// a control under a panel, hidden, or a tooltip's own bare anchor is not read; a page the walker read before it read
// tooltips is named as such.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Mutable } from "../../../plants/screen/base.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import type { FrameFactsV2 } from "../facts.ts";
import check, { tipProblems } from "../tip-every-control.check.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, onFrames, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

/** The contract page's fight with every control tipped, then `change` made, at 1440 by 900. */
function fight(change: (p: Mutable<FrameFactsV2>) => void = () => {}): ReturnType<typeof baseFrameV2> {
  const f = baseFrameV2("fight");
  for (const [size, p] of Object.entries(f.pages)) {
    const page = p as Mutable<FrameFactsV2>;
    for (const c of page.controls) c.tip = { at: "own", title: "Go", line: "Goes on." };
    if (size === "1440x900") change(page);
  }
  return f;
}
const at = (f: ReturnType<typeof baseFrameV2>): FrameFactsV2 => f.pages["1440x900"] as FrameFactsV2;
const codes = (f: ReturnType<typeof baseFrameV2>): string[] => tipProblems(at(f)).problems.map((p) => p.code);
const end = (p: Mutable<FrameFactsV2>) => p.controls.find((c) => c.moveOn !== null)!;

describe("screen.tip-every-control", () => {
  it("passes a page whose every control anchors a tooltip, read on every page", async () => {
    const v = await onFrames(check, t.ctx, [fight()]);
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/[1-9]\d* controls read on 5 pages drawn on the shell/);
  });

  it("fails a control with no tooltip, and one whose tooltip has no words, each on its own code", () => {
    expect(codes(fight((p) => void (end(p).tip = null)))).toEqual(["screen.tip-missing"]);
    expect(codes(fight((p) => void (end(p).tip = { at: "inside", title: " ", line: "" })))).toEqual(["screen.tip-empty"]);
  });

  it("reads a tooltip round the control or inside it over its middle as its own", () => {
    expect(codes(fight((p) => void (end(p).tip = { at: "around", title: "End turn", line: "Your foes act." })))).toEqual([]);
    expect(codes(fight((p) => void (end(p).tip = { at: "inside", title: "Strike", line: "Deal 6." })))).toEqual([]);
  });

  it("does not read a control under a panel, hidden, drawn with no size, or a tooltip's own bare anchor", () => {
    expect(codes(fight((p) => void ((end(p).tip = null), (end(p).inert = true))))).toEqual([]);
    expect(codes(fight((p) => void ((end(p).tip = null), (end(p).shown = false))))).toEqual([]);
    expect(codes(fight((p) => void ((end(p).tip = null), (end(p).box.w = 0))))).toEqual([]);
    expect(codes(fight((p) => void ((end(p).tip = null), (end(p).kind = "focusable"))))).toEqual([]);
  });

  it("names a page read by a walker that read no tooltip, once a page", () => {
    const f = baseFrameV2("fight");
    expect(tipProblems(at(f)).problems.map((p) => p.code)).toEqual(["screen.tip-unread"]);
  });

  it("says the fault's fix and the row it holds", async () => {
    const v = await onFrames(check, t.ctx, [fight((p) => void (end(p).tip = null))]);
    expect(v.state).toBe("fail");
    expect(v.faults![0]).toMatchObject({ code: "screen.tip-missing", row: "B5.4-tip-every-control" });
    expect(v.faults![0]!.fix).toMatch(/useTip/);
  });
});
