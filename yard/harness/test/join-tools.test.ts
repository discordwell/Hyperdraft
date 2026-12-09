// The join's two tools that its job refused for want of them (the HD check, 2026-12-09): the art top-up and the model
// pilot in the browser. Their parts that need no image model and no browser: what a top-up paints, and what fails a
// pilot.

import { describe, expect, it } from "vitest";
import { TOPUP_MAX, topupOf } from "../cmd/art-topup.ts";
import type { PilotRecord } from "../../loops/pilot.ts";
import { pilotFaults, promptAt } from "../../loops/pilot.ts";

describe("the art top-up", () => {
  it("paints the keys still without a picture, model sheets first, at most a small batch", () => {
    const j = (key: string, status: string) => ({ key, status });
    const sheets = [j("sheet.hero", "real"), j("sheet.crow", "standin")];
    const jobs = [j("card.a", "real"), j("card.b", "drawn"), j("char.crow.idle", "standin"), j("card.c", "generated")];
    expect(topupOf(sheets, jobs, TOPUP_MAX).map((x) => x.key)).toEqual(["sheet.crow", "card.b", "char.crow.idle"]);
    expect(topupOf(sheets, jobs, 2).map((x) => x.key)).toEqual(["sheet.crow", "card.b"]);
  });
});

describe("the model pilot", () => {
  const record = (o: Partial<PilotRecord>): PilotRecord => ({ game: "x", model: "m", minutes: 1, actions: 10, pages: { fight: 8 }, fights: 2, services: 1, intro: true, ended: null, errors: [], refused: 0, steps: [], ...o });

  it("tells the model only the page and the legal actions, by number and name", () => {
    const p = promptAt([{ name: "end turn" }, { name: "play Strike" }]);
    expect(p).toContain("1. end turn\n2. play Strike");
    expect(p).toMatch(/`pick`, the number/);
  });

  it("fails on what is broken only: an error on the page, a refused action, a run that never started", () => {
    expect(pilotFaults(record({}))).toEqual([]);
    expect(pilotFaults(record({ fights: 0, services: 0, intro: false }))).toEqual([]);
    expect(pilotFaults(record({ errors: ["TypeError: x"] }))).toEqual([expect.stringMatching(/1 errors on the page/)]);
    expect(pilotFaults(record({ refused: 1, steps: [{ at: 1, page: "fight", over: null, action: "play Strike", note: "", refused: "the page took no step" }] }))).toEqual([expect.stringMatching(/play Strike \(the page took no step\)/)]);
    expect(pilotFaults(record({ actions: 0 }))).toEqual(["the run never left the title"]);
  });
});
