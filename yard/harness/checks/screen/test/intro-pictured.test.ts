// screen.intro-pictured (BRIEF 5.24, harness unit HN-B): the run opens on two or more pictured pages. It fails its plants
// (one page of words; two pages of stand-ins), passes two pages each with its own picture, fails a page of the intro
// with no frame, and fails a game with no intro.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import pictured from "../intro-pictured.check.ts";
import textOnly from "../../../plants/screen/intro-text-only.plant.ts";
import standIn from "../../../plants/screen/intro-stand-in.plant.ts";
import { picturedIntroFrames } from "../../../plants/screen/intro-base.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import { GRID_NAMES } from "../facts.ts";
import type { TestRoot } from "./ctx.ts";
import { faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

describe("screen.intro-pictured", () => {
  it("fails an intro of one page of words", async () => {
    const v = await onPlant(pictured, textOnly, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["screen.intro-one-page", "screen.intro-unpictured"]);
    expect(v.faults![0]!.message).toMatch(/the intro is 1 page of words with no picture/);
  });

  it("fails two pages that draw stand-ins", async () => {
    const v = await onPlant(pictured, standIn, t.ctx);
    expect(codes(v)).toEqual(["screen.intro-stand-in"]);
    expect(v.faults).toHaveLength(2 * GRID_NAMES.length);
  });

  it("passes two pages, each with a picture of the game's own", async () => {
    const v = await onFrames(pictured, t.ctx, picturedIntroFrames(true));
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/the intro: 2 pages, 2 recorded/);
  });

  it("fails a page of the intro that was never recorded", async () => {
    const v = await onFrames(pictured, t.ctx, picturedIntroFrames(true).slice(0, 1));
    expect(codes(v)).toEqual(["screen.intro-page-unrecorded"]);
  });

  it("fails a game whose frames hold no intro", async () => {
    const v = await onFrames(pictured, t.ctx, [baseFrameV2("fight")]);
    expect(codes(v)).toEqual(["screen.no-intro"]);
  });
});
