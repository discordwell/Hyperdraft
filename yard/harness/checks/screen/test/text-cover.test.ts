// The two facts checks the HD check asked for (2026-12-09: every word at 5 px, and a dark veil over the hand that takes
// no pointer, passed every screen check and the trusted model readers): `screen.text-size` and `screen.hand-veiled`.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FrameFactsV2 } from "../facts.ts";
import { GRID_NAMES } from "../facts.ts";
import textSize, { floorAt, smallest } from "../text-size.check.ts";
import handVeiled, { veiled } from "../hand-veiled.check.ts";
import textTiny from "../../../plants/screen/text-tiny.plant.ts";
import namesTiny, { namedChoice } from "../../../plants/screen/names-tiny.plant.ts";
import wordsFight from "../words-at-rest-fight.check.ts";
import { plantRoot } from "../../../plants/screen/base.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { factsSubdir } from "../facts.ts";
import textContrast, { faintest } from "../text-contrast.check.ts";
import textFaint from "../../../plants/screen/text-faint.plant.ts";
import { baseFrame } from "../../../plants/screen/base.ts";
import cardsVeiled, { choiceWithCover, coverOfPage } from "../../../plants/screen/v2-cards-veiled.plant.ts";
import playVeiled, { playWithCover } from "../../../plants/screen/hand-veiled-play.plant.ts";
import { baseFrameV2 } from "../../../plants/screen/base.ts";
import { LIMITS } from "../../../targets.ts";
import type { CoverFacts } from "../../../../packages/shell/gfx/cover.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => void (t = testRoot("stub")));
afterEach(() => t.remove());

describe("screen.text-size", () => {
  it("holds a floor for every size of the grid, measured, and passes the base shell page at each", async () => {
    expect(LIMITS["screen.text-floor"].value.length).toBe(GRID_NAMES.length);
    for (const n of GRID_NAMES) expect(floorAt(n)).toBeGreaterThan(5);
    const v = await onFrames(textSize, t.ctx, [baseFrameV2("choice"), baseFrameV2("fight")]);
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/the smallest text by size: 1024x768 [\d.]+ px \(floor/);
  });

  it("fails every word at 5 px, at the size it was drawn", async () => {
    const v = await onPlant(textSize, textTiny, t.ctx);
    expect(v.state).toBe("fail");
    expect(faultsOf(v)).toEqual([expect.stringMatching(/^screen\.text-small .* @1024x768$/)]);
    expect(v.faults![0]!.message).toMatch(/the smallest words drawn are 5 px .* under the floor of [\d.]+ px at 1024x768/);
  });

  // Regression (the rest of ask T7-names-card-size, the second game's slice, 2026-12-10): a name on a card face drawn
  // under the floor with Names on, which no recorded frame showed, so the gate read only pages with Names off.
  it("fails a name drawn under the floor with Names on, and passes the same page with Names off and a name at the floor", async () => {
    const v = await onPlant(textSize, namesTiny, t.ctx);
    expect(v.state).toBe("fail");
    expect(faultsOf(v)).toEqual(["screen.text-small contract/choice+names @1024x768"]);
    expect(v.faults![0]!.message).toMatch(/the smallest words drawn with Names on are 6 px \("Guard"\), under the floor of 8 px at 1024x768/);
    expect(v.evidence).toMatch(/with Names on \(5 pages\): 1024x768 6 px/);
    expect(faultsOf(await onFrames(textSize, t.ctx, [baseFrameV2("choice")]))).toEqual([]);
    const atFloor = await textSize.run(NO_GAME, plantRoot(t.ctx, "names-at-floor", [baseFrameV2("choice")], [namedChoice(8)]));
    expect(faultsOf(atFloor)).toEqual([]);
  });

  it("fails a shell game's facts that hold no frame drawn with Names on, as written before the facts step recorded them", async () => {
    const ctx = plantRoot(t.ctx, "names-unrecorded", [baseFrameV2("choice")]);
    const file = join(ctx.root, factsSubdir(ctx.gameId), "index.json");
    const { names: _gone, ...index } = JSON.parse(readFileSync(file, "utf8")) as { names?: unknown };
    writeFileSync(file, JSON.stringify(index));
    expect(faultsOf(await textSize.run(NO_GAME, ctx))).toEqual([expect.stringMatching(/^facts\.no-names /)]);
  });

  it("leaves the pages drawn with Names on out of the words-at-rest budgets", async () => {
    const wordy = namedChoice(11);
    for (const p of Object.values(wordy.pages) as FrameFactsV2[]) {
      const run = p.text.find((x) => x.text === "Guard")!;
      (p as { text: FrameFactsV2["text"] }).text = [...p.text, ...Array.from({ length: 60 }, (_, k) => ({ ...run, text: `Name${k}`, tokens: [`Name${k}`] }))];
    }
    expect((await wordsFight.run(NO_GAME, plantRoot(t.ctx, "names-wordy", [baseFrameV2("choice")], [wordy]))).state).toBe("pass");
    expect((await wordsFight.run(NO_GAME, plantRoot(t.ctx, "names-wordy-as-a-frame", [baseFrameV2("choice"), wordy]))).state).toBe("fail");
  });

  it("reads only drawn words with a letter or a digit", () => {
    const page = baseFrameV2("choice").pages["1440x900"]! as FrameFactsV2;
    const tiny = { ...page, text: [...page.text, { ...page.text[0]!, text: "·", font: 2 }] } as FrameFactsV2;
    expect(smallest(tiny)!.px).toBe(smallest(page)!.px);
  });
});

// The HE builder's first intro panel (2026-12-09): dark words on a dark panel, and no check said so.
describe("screen.text-contrast", () => {
  it("passes the base pages of both walkers, the first game's and the shell's", async () => {
    for (const frames of [[baseFrameV2("choice"), baseFrameV2("fight")], [baseFrame("exhaust"), baseFrame("turnStart"), baseFrame("wave")]]) {
      const v = await onFrames(textContrast, t.ctx, frames);
      expect(faultsOf(v)).toEqual([]);
      expect(v.evidence).toMatch(/the faintest text [\d.]+:1 .* against a floor of [\d.]+:1; \d+ of \d+ runs not measured/);
    }
  });

  it("fails dark words on a dark ground, at the size they were drawn", async () => {
    const v = await onPlant(textContrast, textFaint, t.ctx);
    expect(v.state).toBe("fail");
    expect(faultsOf(v)).toEqual([expect.stringMatching(/^screen\.text-faint .* @1440x900$/)]);
    expect(v.faults![0]!.message).toMatch(/stand at 1\.2:1 against what is behind them, under the floor/);
  });

  // The first game's "IN PLAY" under a speech bubble that takes no pointer (2026-12-09): its contrast read 1, the
  // bubble's against itself. The facts step names such a run; the check holds it apart and says so.
  it("holds apart a faint run the facts step found under a layer, and names it", async () => {
    const f = baseFrameV2("choice");
    const page = f.pages["1440x900"]! as FrameFactsV2 & { textCovered?: { i: number; by: string }[] };
    const i = page.text.findIndex((t) => t.contrast !== null && /\p{L}/u.test(t.text));
    (page as { text: FrameFactsV2["text"] }).text = page.text.map((t, k) => (k === i ? { ...t, contrast: 1 } : t));
    expect(faintest(page)!.ratio).toBe(1);
    page.textCovered = [{ i, by: "<div in bubble>" }];
    expect(faintest(page)!.ratio).toBeGreaterThan(1);
    const v = await onFrames(textContrast, t.ctx, [f]);
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/1 faint runs drawn under a layer, not held to the floor: ".*" under <div in bubble>/);
  });

  it("reads only measured runs with a letter or a digit", () => {
    const page = baseFrameV2("choice").pages["1440x900"]! as FrameFactsV2;
    const with_ = { ...page, text: [...page.text, { ...page.text[0]!, text: "·", contrast: 1 }, { ...page.text[0]!, text: "unmeasured", contrast: null }] } as FrameFactsV2;
    expect(faintest(with_)!.ratio).toBe(faintest(page)!.ratio);
  });
});

describe("screen.hand-veiled", () => {
  // The HE check, 2026-12-09: a veil over the hand on a play turn was read by no check that takes no pointer.
  it("fails a dark veil over the hand on a play turn, on its plant", async () => {
    const v = await onPlant(handVeiled, playVeiled, t.ctx);
    expect(v.state).toBe("fail");
    expect(new Set(faultsOf(v).map((f) => f.split(" ")[0]))).toEqual(new Set(["screen.hand-veiled"]));
    expect(v.faults![0]!.message).toMatch(/shows 10% of itself on a play turn, under the floor/);
  });

  it("passes the base shell page's pending choice with its cards clear", async () => {
    const v = await onFrames(handVeiled, t.ctx, [choiceWithCover(), playWithCover()]);
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/15 cards in reach read under a pending choice, the least shown 1; 15 cards in reach read on a play turn, the least shown 1/);
  });

  it("fails a dark veil no hit test sees, on its plant", async () => {
    const v = await onPlant(handVeiled, cardsVeiled, t.ctx);
    expect(v.state).toBe("fail");
    const codes = new Set(faultsOf(v).map((f) => f.split(" ")[0]));
    expect([...codes]).toEqual(["screen.hand-veiled"]);
    expect(v.faults![0]!.message).toMatch(/shows 10% of itself during the \w+ choice, under the floor .* \(under <div in planted-veil>\)/);
  });

  it("fails a card drawn faint by its own opacity, and a page whose cover was never read", () => {
    const page = choiceWithCover().pages["1440x900"]! as FrameFactsV2 & { cover: CoverFacts };
    const faint = { ...page, cover: { cards: page.cover.cards.map((c, i) => (i === 0 ? { ...c, alpha: 0.1 } : c)) } };
    expect(veiled(faint).map((x) => x.code)).toEqual(["screen.hand-veiled"]);
    expect(veiled(faint)[0]!.message).toMatch(/its own opacity 0\.1/);
    const { cover: _none, ...unread } = page;
    expect(veiled(unread as FrameFactsV2).map((x) => x.code)).toEqual(["screen.cover-unread"]);
    // A play turn is read as a choice is: a page whose cover was never read fails; a page between fights is not read.
    const { cover: _read, ...fight } = baseFrameV2("fight").pages["1440x900"]! as FrameFactsV2 & { cover?: CoverFacts };
    expect(veiled(fight as FrameFactsV2).map((x) => x.code)).toEqual(["screen.cover-unread"]);
    expect(veiled(baseFrameV2("between").pages["1440x900"]! as FrameFactsV2)).toEqual([]);
    expect(coverOfPage(page, 0.5).cards.length).toBeGreaterThan(0);
  });
});

void NO_GAME;
