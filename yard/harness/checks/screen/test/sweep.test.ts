// The resize sweep's three tests (BUILD.md S2: "A planted jump on resize fails each of the sweep's three tests"), on a
// real sweep of the fight screen and on small screens made here.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import resizeSweep from "../resize-sweep.check.ts";
import type { SweepRecord, SweepSample, SweepScreen } from "../sweep.ts";
import { MOVE_PER_PX, MOVE_TOL, blankFrames, failedTests, jumps, staleLayouts } from "../sweep.ts";
import { plantRecord, sweepBase } from "../../../plants/screen/base.ts";
import resizeBlank from "../../../plants/screen/resize-blank.plant.ts";
import resizeStale from "../../../plants/screen/resize-stale.plant.ts";
import resizeJump from "../../../plants/screen/resize-jump.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot()));
afterEach(() => t.remove());

const sample = (i: number, vw: number, vh: number, boxes: SweepSample["boxes"], blank: boolean | null = false): SweepSample => ({ i, vw, vh, view: "encounter||||", blank, boxes });
const screen = (samples: SweepSample[], stops: SweepScreen["stops"] = []): SweepScreen => ({ name: "toy", samples, stops, error: null });

describe("the three tests", () => {
  it("holds a box to the layout's rate times the window's change, and fails a jump", () => {
    // The trunk's run bar at 1280 by 720: 39 px for a window 20 by 23 larger is scaling, not a pop.
    const scaling = screen([sample(0, 1280, 720, { "c:menu": [1188, 0, 41, 27] }), sample(1, 1300, 743, { "c:menu": [1225, 0, 43, 28] })]);
    expect(jumps(scaling)).toEqual([]);
    const allow = MOVE_PER_PX * (20 + 23) + MOVE_TOL;
    const thrown = screen([sample(0, 1280, 720, { "c:menu": [1188, 0, 41, 27] }), sample(1, 1300, 743, { "c:menu": [1188 - allow - 41, 0, 41, 27] })]);
    expect(jumps(thrown).map((f) => f.test)).toEqual(["jump"]);
  });

  it("reads a card whose size steps as a jump", () => {
    // The trunk's card reward across 1280 wide: 200x273 to 241x331 in one frame, its edges 78 px against 49.
    const popped = screen([sample(0, 1254, 725, { "c:take": [753, 218, 200, 273] }), sample(1, 1280, 720, { "c:take": [790, 179, 241, 331] })]);
    expect(jumps(popped)).toHaveLength(1);
  });

  it("reads a box by its edges: one that grows a step to the right jumps though its centre moves less than allowed", () => {
    // The window grows 26 by 5 (49 px allowed); the box's right edge moves 80, its centre 40.
    const grown = screen([sample(0, 1254, 725, { "c:panel": [100, 100, 200, 200] }), sample(1, 1280, 720, { "c:panel": [100, 100, 280, 200] })]);
    expect(jumps(grown)).toHaveLength(1);
  });

  it("does not compare two frames of different views, or a box one of them lacks", () => {
    const a = sample(0, 1280, 720, { "c:x": [0, 0, 10, 10] });
    const b = { ...sample(1, 1290, 720, { "c:x": [900, 0, 10, 10], "c:y": [0, 0, 1, 1] }), view: "encounter|prologue panel 1|||" };
    expect(jumps(screen([a, b]))).toEqual([]);
    expect(jumps(screen([a, sample(1, 1290, 720, {}), sample(2, 1300, 720, { "c:x": [900, 0, 10, 10] })]))).toEqual([]);
  });

  it("fails a blank frame, and a stop that differs from the fresh page or draws other boxes", () => {
    expect(blankFrames(screen([sample(0, 1024, 768, {}, true), sample(1, 1030, 770, {}, null)]))).toHaveLength(1);
    const at = (boxes: SweepSample["boxes"]) => sample(-1, 1440, 900, boxes);
    const stops = [{ size: "1440x900", resized: at({ "c:a": [10, 10, 50, 20], "c:b": [0, 0, 5, 5] }), fresh: at({ "c:a": [12, 10, 50, 20], "c:c": [0, 0, 5, 5] }) }];
    const f = staleLayouts(screen([], stops)).map((x) => x.text);
    expect(f).toHaveLength(3);
    expect(f.join("\n")).toMatch(/drawn but not on a fresh page: c:b/);
    expect(f.join("\n")).toMatch(/missing that a fresh page draws: c:c/);
    expect(f.join("\n")).toMatch(/c:a stands at 10,10 50x20 after resizing and at 12,10 50x20 on a fresh page/);
  });
});

describe("screen.resize-sweep", () => {
  it("passes the real sweep of the fight screen, whose live plants each failed their own test", async () => {
    const base = sweepBase();
    expect(failedTests(base.screens[0]!)).toEqual([]);
    expect(base.plants.map((p) => [p.plant, failedTests(p.sweep)])).toEqual([
      ["resize-blank", ["blank"]],
      ["resize-stale", ["fresh"]],
      ["resize-jump", ["jump"]],
    ]);
    const v = await resizeSweep.run(NO_GAME, plantRecord(t.ctx, "unplanted", base));
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/live plants: resize-blank fails blank; resize-stale fails fresh; resize-jump fails jump/);
  });

  it("fails each planted jump on its own test and no other", async () => {
    const codes = async (p: typeof resizeBlank) => [...new Set(((await onPlant(resizeSweep, p, t.ctx)).faults ?? []).map((f) => f.code))];
    expect(await codes(resizeBlank)).toEqual(["screen.resize-blank"]);
    expect(await codes(resizeStale)).toEqual(["screen.resize-fresh"]);
    expect(await codes(resizeJump)).toEqual(["screen.resize-jump"]);
  });

  it("fails a sweep blind to its planted fault, or one that planted none", async () => {
    const base = sweepBase();
    const clean = base.screens[0]!;
    const blind: SweepRecord = { ...base, plants: base.plants.map((p) => (p.aims === "jump" ? { ...p, sweep: clean } : p)) };
    const v = await resizeSweep.run(NO_GAME, plantRecord(t.ctx, "blind", blind));
    expect(v.faults!.map((f) => f.code)).toEqual(["screen.resize-blind"]);
    const none = await resizeSweep.run(NO_GAME, plantRecord(t.ctx, "none", { ...base, plants: [] }));
    expect(none.faults!.map((f) => f.code)).toEqual(["screen.resize-unplanted", "screen.resize-unplanted", "screen.resize-unplanted"]);
  });

  it("fails a sweep that skipped a size of the grid", async () => {
    const base = sweepBase();
    const s = base.screens[0]!;
    const v = await resizeSweep.run(NO_GAME, plantRecord(t.ctx, "short", { ...base, screens: [{ ...s, stops: s.stops.filter((x) => x.size !== "2560x1440") }] }));
    expect(v.faults!.map((f) => f.message)).toEqual(["fight has no stop at 2560x1440"]);
  });

  it("is blind with no record, and untrusted on a record of another client build", async () => {
    const none = await resizeSweep.run(NO_GAME, t.ctx);
    expect(none.state).toBe("blind");
    expect(none.evidence).toBe("no resize record for four-dollars: run pnpm gfx:input --game four-dollars (its resize sweep writes loops/.cache/four-dollars/resize/record.json)");
    const ctx = plantRecord(t.ctx, "stale-build", sweepBase());
    mkdirSync(join(ctx.root, "packages", "client", "dist"), { recursive: true });
    writeFileSync(join(ctx.root, "packages", "client", "dist", "index.html"), "<!doctype html><title>another build</title>");
    const v = await resizeSweep.run(NO_GAME, ctx);
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/run `node loops\/resize.ts --game four-dollars`/);
  });

  // Regression (2026-12-08, the X5 check): a record is read only as the game it names.
  it("is untrusted on a record that names another game", async () => {
    const v = await resizeSweep.run(NO_GAME, plantRecord(t.ctx, "other-game", { ...sweepBase(), game: "stub" }));
    expect([v.state, v.evidence]).toEqual(["untrusted", "the record is stub's sweep, not four-dollars's: run pnpm gfx:input --game four-dollars"]);
    expect((await resizeSweep.run(NO_GAME, plantRecord(t.ctx, "same-game", { ...sweepBase(), game: "four-dollars" }))).state).toBe("pass");
  });

  it("reads the record of the game it is run on, and is blind to a game with no client", async () => {
    const ctx = plantRecord(t.ctx, "per-game", sweepBase());
    expect(existsSync(join(ctx.root, "loops", ".cache", "four-dollars", "resize", "record.json"))).toBe(true);
    expect((await resizeSweep.run(NO_GAME, ctx)).state).toBe("pass");
    // The same record is the first game's alone: another game's sweep is its own folder's.
    const anchor = await resizeSweep.run(NO_GAME, { ...ctx, gameId: "anchor" });
    expect([anchor.state, anchor.examined, anchor.evidence]).toEqual(["blind", 0, "anchor has no client: yard/games/anchor/game.json names none, so no page of it is drawn"]);
  });
});
