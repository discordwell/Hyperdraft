// The screen checks on pages drawn on the shell (facts version 2, X5): read through the same adapter as the first
// game's pages (screen.ts), each check passes the contract page's frames as drawn (harness/plants/screen/
// base-v2.json.gz, walked by the shell's walker) and fails its v2 plant on the planted page alone.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import clipping from "../clipping.check.ts";
import glyphs from "../glyphs.check.ts";
import pendingChoice from "../pending-choice.check.ts";
import resizeSweep from "../resize-sweep.check.ts";
import wordsFight from "../words-at-rest-fight.check.ts";
import wordsOther from "../words-at-rest.check.ts";
import { screenOf } from "../screen.ts";
import { SWEEP_BASE_V2_FILE, baseFrameV2, plantRecord, sweepBase } from "../../../plants/screen/base.ts";
import v2Clipped from "../../../plants/screen/v2-clipped-move-on.plant.ts";
import v2LabelCut from "../../../plants/screen/v2-label-cut.plant.ts";
import v2Covered from "../../../plants/screen/v2-cards-covered.plant.ts";
import v2Intent from "../../../plants/screen/v2-intent-as-words.plant.ts";
import v2Jump from "../../../plants/screen/v2-resize-jump.plant.ts";
import v2Page from "../../../plants/screen/v2-words-page.plant.ts";
import v2Wall from "../../../plants/screen/v2-words-wall.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot()));
afterEach(() => t.remove());

const all = () => [baseFrameV2("fight"), baseFrameV2("choice"), baseFrameV2("between")];

describe("the adapter on a shell page", () => {
  it("reads the page contract: a fight at rest, its pending choice, the cards in reach, statuses under their plates", () => {
    const fight = screenOf(baseFrameV2("fight").pages["1440x900"]!);
    expect([fight.version, fight.fight, fight.pending]).toEqual([2, true, null]);
    expect(fight.intents.map((i) => [i.of, i.chips.map((c) => [c.glyph, c.n, c.times])])).toEqual([["e1", [["attack", 6, 2]]]]);
    expect(fight.statuses.map((s) => [s.owner, s.status, s.shown, s.under?.length])).toEqual([["e1", "weak", 2, 1], ["hero", "guard", 5, 1]]);
    const choice = screenOf(baseFrameV2("choice").pages["1440x900"]!);
    expect([choice.pending, choice.reach.map((c) => c.name)]).toEqual(["discard", ["Strike", "Guard", "Lunge"]]);
    expect(screenOf(baseFrameV2("between").pages["1440x900"]!).fight).toBe(false);
  });
});

describe("each check passes the contract page as drawn", () => {
  it("at every size of the grid", async () => {
    for (const check of [clipping, glyphs, pendingChoice, wordsFight, wordsOther]) {
      const v = await onFrames(check, t.ctx, all(), `v2-${check.id}`);
      expect(v.state, `${check.id}: ${v.evidence}`).toBe("pass");
      expect(v.examined, check.id).toBe(15);
    }
    expect((await resizeSweep.run(NO_GAME, plantRecord(t.ctx, "v2-sweep", sweepBase(SWEEP_BASE_V2_FILE)))).state).toBe("pass");
  });
});

describe("each check fails its v2 plant, on the planted page alone", () => {
  it("screen.clipping: a move-on control half past the edge", async () => {
    const v = await onPlant(clipping, v2Clipped, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.clipped contract/fight @1024x768"]);
    expect(v.faults![0]!.message).toMatch(/^"END" stands past the window's right edge/);
  });

  // Regression (2026-12-08, the X5 check): END TURN drawn 72 px wide with its overflow hidden read "END T" on the stub,
  // whole inside the window, and every screen check passed it.
  it("screen.clipping: a move-on control whole in the window with its words cut inside it", async () => {
    const v = await onPlant(clipping, v2LabelCut, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.clipped contract/fight @1440x900"]);
    expect(v.faults![0]!.message).toMatch(/has its words cut inside it/);
  });

  it("screen.glyphs: an intent chip in words", async () => {
    const v = await onPlant(glyphs, v2Intent, t.ctx);
    expect(v.faults!.map((f) => f.message)).toEqual(['an intent chip of e1 has no glyph: "Attacks you twice"', 'a chip of e1 does not show its number 6: "Attacks you twice"', 'a chip of e1 does not show its 2 times: "Attacks you twice"']);
  });

  it("screen.pending-choice: a tray over the cards in reach", async () => {
    const v = await onPlant(pendingChoice, v2Covered, t.ctx);
    expect(new Set(faultsOf(v))).toEqual(new Set(["screen.hand-covered contract/choice @1440x900"]));
    expect(v.faults!.map((f) => f.message)).toContain("card Strike is covered during the discard choice (by <div in planted-tray>)");
  });

  it("screen.words-at-rest-fight: a wall of words on the fight", async () => {
    const v = await onPlant(wordsFight, v2Wall, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.words-at-rest contract/fight @1440x900", "screen.words-at-rest contract/fight @1440x900"]);
    expect(v.faults![1]!.message).toMatch(/^a block of 40 words/);
  });

  it("screen.words-at-rest: a page between fights over its game's budget", async () => {
    const v = await onPlant(wordsOther, v2Page, t.ctx);
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/^contract\/between @1920x1080: \d+ words on reward over 20/)]);
  });

  it("screen.resize-sweep: a jump in the fight's sweep", async () => {
    const v = await onPlant(resizeSweep, v2Jump, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.every((f) => f.code === "screen.resize-jump" || f.code === "screen.resize-fresh")).toBe(true);
  });
});
