// screen.intro-pictured (BRIEF 5.24, harness units HN-B and the HN check): the run opens on two or more pictured
// screens. It fails its plant (one page of words), passes the intro of three screens the intro gate's plants start from,
// fails an intro of one screen, and fails a game with no intro. A screen drawn as its stand-in is screen.intro-read's.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import pictured from "../intro-pictured.check.ts";
import textOnly from "../../../plants/screen/intro-text-only.plant.ts";
import type { BaseFrame, Mutable } from "../../../plants/screen/base.ts";
import { introScreenFrames } from "../../../plants/screen/intro-base.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

/** The first screen's frame alone, declaring an intro of that one screen. */
function oneScreen(): BaseFrame<FrameFactsV2> {
  const f = introScreenFrames()[0]!;
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) p.game = { ...p.game!, intro: { ...p.game!.intro!, screens: p.game!.intro!.screens!.slice(0, 1) } };
  return f;
}

describe("screen.intro-pictured", () => {
  it("fails an intro of one page of words", async () => {
    const v = await onPlant(pictured, textOnly, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["screen.intro-words-only"]);
  });

  it("passes an intro of three screens, and counts each screen's words", async () => {
    const v = await onFrames(pictured, t.ctx, introScreenFrames());
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/the intro: 3 screens; words a screen 1: 9, 2: 7, 3: 10/);
  });

  it("fails an intro of one screen", async () => {
    const v = await onFrames(pictured, t.ctx, [oneScreen()]);
    expect(codes(v)).toEqual(["screen.intro-one-screen"]);
  });

  it("fails a game whose frames hold no intro", async () => {
    const v = await onFrames(pictured, t.ctx, [baseFrameV2("fight")]);
    expect(codes(v)).toEqual(["screen.no-intro"]);
  });
});
