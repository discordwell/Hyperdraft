// The owner's first play is the slice (T7), and its gate holds the intro to two or three pictured screens, a picture not
// made yet drawn as its stand-in (BRIEF 5.24; the HN check's named-not-fixed 3, closed by HO). The HO check: the gate of
// T7 fails an intro of one page of words and passes two screens, one a stand-in, which the stop page names; the gate
// that fails a stand-in (screen.intro-read) is not T7's.

import { readFileSync, rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import pictured from "../../checks/screen/intro-pictured.check.ts";
import { openHarness } from "../../checks/registry.ts";
import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import { faultsOf, onFrames, onPlant, testRoot } from "../../checks/screen/test/ctx.ts";
import type { Mutable } from "../../plants/screen/base.ts";
import { plantRoot } from "../../plants/screen/base.ts";
import { introScreenFrames } from "../../plants/screen/intro-base.ts";
import textOnly from "../../plants/screen/intro-text-only.plant.ts";
import { writeStopPage } from "../write.ts";
import { HARNESS, hoursLater, runAtStop } from "./fixture.ts";

const t = testRoot("stub");
afterAll(() => t.remove());

/** The stub's intro cut to its first two screens, the second drawn as its stand-in. */
function twoScreens() {
  return introScreenFrames([1]).slice(0, 2).map((f) => {
    for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) p.game = { ...p.game!, intro: { ...p.game!.intro!, screens: p.game!.intro!.screens!.slice(0, 2) } };
    return f;
  });
}

describe("the slice's intro, at T7's gate", () => {
  it("is held by screen.intro-pictured at T7, and screen.intro-read (which fails a stand-in) only from G4", async () => {
    const { registry } = await openHarness(HARNESS);
    expect(registry.checks.get("screen.intro-pictured")!.stages).toContain("T7");
    expect(registry.checks.get("screen.intro-read")!.stages).not.toContain("T7");
  });

  it("fails one page of words", async () => {
    const v = await onPlant(pictured, textOnly, t.ctx);
    expect(v.state).toBe("fail");
    expect(faultsOf(v).join(" ")).toContain("screen.intro-words-only");
  });

  it("passes two screens, one a stand-in, and the stop page names the stand-in", async () => {
    const v = await onFrames(pictured, t.ctx, twoScreens(), "two");
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    const facts = plantRoot(t.ctx, "two-page", twoScreens()).root;
    const f = runAtStop(1, { game: "stub" });
    try {
      const html = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS, facts })).file, "utf8");
      expect(html).toContain("The intro's 2 screens draw one picture not made yet as a stand-in: screen 2 (panel/town).");
    } finally {
      f.remove();
      rmSync(facts, { recursive: true, force: true });
    }
  });
});
