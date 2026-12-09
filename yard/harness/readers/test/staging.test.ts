// The staging question and its advisory check (L78; the HD notes, 2026-12-09: "the staging question is not built"):
// options are the names of the casts the game declares, the answer is graded by the page's own cast, and the check lists
// a page the trusted readers read otherwise.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import staging from "../../checks/screen/staging.check.ts";
import misread, { CAST, stagingFrame } from "../../plants/screen/staging-misread.plant.ts";
import type { TestRoot } from "../../checks/screen/test/ctx.ts";
import { NO_GAME, onPlant, testRoot } from "../../checks/screen/test/ctx.ts";
import { plantRoot } from "../../plants/screen/base.ts";
import { declaredCast, stagingQuestion } from "../staging.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot("stub")));
afterEach(() => t.remove());

describe("the staging question", () => {
  it("offers every declared name and grades by the page's own cast", () => {
    const q = stagingQuestion([CAST, { actor: "the hero", on: ["the crow"], by: ["the landlady"] }]);
    expect(Object.values(q.fields["actor"]!)).toEqual(["the crow", "the dummy", "the hero", "the landlady", "cannot tell who acts"]);
    const page = stagingFrame().pages["1440x900"]!;
    expect(declaredCast(page)).toEqual(CAST);
    const k = (n: string) => Object.entries(q.fields["actor"]!).find(([, v]) => v === n)![0];
    expect(q.grade({ actor: k("the hero"), on: k("the dummy"), by: "nobody" }, page).reads).toBe(true);
    expect(q.grade({ actor: k("the dummy"), on: k("the hero"), by: "nobody" }, page).why).toMatch(/"the dummy" acting/);
    expect(q.grade({ actor: k("the hero"), on: k("the dummy"), by: k("the landlady") }, page).reads).toBe(false);
    expect(q.calibrate?.plants["stage-dark"]).toMatchObject({ field: "actor", value: "unclear" });
  });
});

describe("screen.staging", () => {
  it("lists a page the trusted readers read otherwise, as an advisory", async () => {
    const v = await onPlant(staging, misread, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults).toEqual([]);
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/the staging does not read \(3 of 3 trusted readers\): it reads as "the dummy" acting/)]);
    expect(staging.cls).toBe("advisory");
  });

  it("lists a game that declares no cast", async () => {
    const f = stagingFrame();
    for (const p of Object.values(f.pages)) delete (p as { game?: { staging?: unknown } }).game!.staging;
    const v = await staging.run(NO_GAME, plantRoot(t.ctx, "no-cast", [f]));
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/no frame tagged staging declares its cast/)]);
  });
});
