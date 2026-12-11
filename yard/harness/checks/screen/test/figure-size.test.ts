// screen.figure-size (HP's check, 2026-12-10, "Still not held": a framed stage too small to read passed every check
// while its words, cards and controls fit). It fails its plant (figures a tenth of the screen's height), passes figures
// that fill the figure band, reads the band from the art check's own measure, and is blind on pages that record no stage.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import sized, { FIGURE_BAND, FIGURE_LEAST } from "../figure-size.check.ts";
import shrunk, { stagedFight } from "../../../plants/screen/figures-shrunk.plant.ts";
import { baseFrameV2, plantRoot } from "../../../plants/screen/base.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const codes = (v: { faults?: readonly { code: string }[] }) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

describe("screen.figure-size", () => {
  it("holds the figure band the art check reads a composed screen by (tools/art/check/measure.py)", () => {
    const py = readFileSync(join(import.meta.dirname, "../../../../tools/art/check/measure.py"), "utf8");
    expect(py).toContain(`BAND_ROWS = (${FIGURE_BAND.top}, ${FIGURE_BAND.bottom})`);
    expect(py).toMatch(new RegExp(`W, H = \\d+, ${FIGURE_BAND.rows}\\b`));
    expect(FIGURE_LEAST).toBeCloseTo(450 / 1080 / 2, 6);
  });

  it("fails a stage whose figures stand a tenth of the screen's height", async () => {
    const v = await onPlant(sized, shrunk, t.ctx);
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["screen.figures-small"]);
    expect(v.faults![0]!.message).toMatch(/stands \d+ px, 10% of the screen's height, under 20.8%/);
  });

  it("passes figures that stand most of the band, and one tall figure among small ones", async () => {
    const v = await sized.run(NO_GAME, plantRoot(t.ctx, "tall", [stagedFight("tall", 0.39)]));
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
  });

  it("examines nothing on pages that record no stage, under its least of one: the runner reads that as blind", async () => {
    const v = await sized.run(NO_GAME, plantRoot(t.ctx, "none", [baseFrameV2("fight")]));
    expect(v.examined).toBe(0);
    expect(v.evidence).toMatch(/no fight page at rest records its stage's figures/);
    expect(sized.least?.({} as never)).toBe(1);
  });
});
