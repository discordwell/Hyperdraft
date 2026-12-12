// The screen checks on pages drawn on the shell (facts version 2, X5): read through the same adapter as the first
// game's pages (screen.ts), each check passes the contract page's frames as drawn (harness/plants/screen/
// base-v2.json.gz, walked by the shell's walker) and fails its v2 plant on the planted page alone.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import clipping from "../clipping.check.ts";
import covered from "../covered.check.ts";
import glyphs from "../glyphs.check.ts";
import pendingChoice from "../pending-choice.check.ts";
import resizeSweep from "../resize-sweep.check.ts";
import wordsFight from "../words-at-rest-fight.check.ts";
import wordsOther from "../words-at-rest.check.ts";
import { screenOf } from "../screen.ts";
import { SWEEP_BASE_V2_FILE, baseFrameV2, plantRecord, plantRoot, sweepBase } from "../../../plants/screen/base.ts";
import v2Clipped from "../../../plants/screen/v2-clipped-move-on.plant.ts";
import v2LabelCut from "../../../plants/screen/v2-label-cut.plant.ts";
import v2InkCut from "../../../plants/screen/v2-ink-cut.plant.ts";
import v2NameBroken from "../../../plants/screen/v2-name-broken.plant.ts";
import v2WordsPast from "../../../plants/screen/v2-card-words-past.plant.ts";
import v2Covered from "../../../plants/screen/v2-cards-covered.plant.ts";
import v2ControlCovered from "../../../plants/screen/v2-control-covered.plant.ts";
import v2Intent from "../../../plants/screen/v2-intent-as-words.plant.ts";
import v2Jump from "../../../plants/screen/v2-resize-jump.plant.ts";
import v2Page from "../../../plants/screen/v2-words-page.plant.ts";
import v2Wall from "../../../plants/screen/v2-words-wall.plant.ts";
import type { FrameFactsV2 } from "../facts.ts";
import type { Mutable } from "../../../plants/screen/base.ts";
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
    for (const check of [clipping, covered, glyphs, pendingChoice, wordsFight, wordsOther]) {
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

  // HG (ask T7-card-name-ink): a card title's capitals cut by its own line box, which nothing overflows by scrollHeight.
  it("screen.clipping: a card title whose letters' ink its line box cuts", async () => {
    const v = await onPlant(clipping, v2InkCut, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.clipped contract/fight @1024x768"]);
    expect(v.faults![0]!.message).toMatch(/have their letters' ink cut by a box around them/);
  });

  // Regression (ask T7-name-break, the third game's slice, 2026-12-11): "EVERYB / ODY / BACK IN" passed every check.
  it("screen.clipping: a card name broken inside a word", async () => {
    const v = await onPlant(clipping, v2NameBroken, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.name-broken contract/fight @1440x900"]);
    expect(v.faults![0]!.message).toMatch(/is broken inside a word \("Everybody"\)/);
  });

  // Regression (ask T7-names-width, the second game's slice, 2026-12-11): a face's words 4 to 12 px past its edge passed.
  it("screen.clipping: a card's words past its face sideways", async () => {
    const v = await onPlant(clipping, v2WordsPast, t.ctx);
    expect(faultsOf(v)).toEqual(["screen.card-words-past contract/fight @1440x900"]);
    expect(v.faults![0]!.message).toMatch(/stand 8 px past their box/);
  });

  // Regression (ask T7-words-past-slack, the third game's slice, 2026-12-12): on a page drawn larger than its design
  // size the shell's fit stands a card's words 0.58 and 0.78 px past their box, and each failed the gate. Under a
  // whole pixel nothing is cut; a pixel or more still fails.
  it("screen.clipping: a card's words a part of a pixel past their box pass, and a whole pixel fails", async () => {
    const past = (px: number) => {
      const f = baseFrameV2("fight");
      const page = f.pages["1440x900"] as Mutable<FrameFactsV2>;
      (page.cards[0] as { wordsPast?: number }).wordsPast = px;
      return f;
    };
    for (const px of [0.58, 0.78]) expect(faultsOf(await clipping.run(NO_GAME, plantRoot(t.ctx, `words-past-${px}`, [past(px)])))).toEqual([]);
    expect(faultsOf(await clipping.run(NO_GAME, plantRoot(t.ctx, "words-past-1", [past(1)])))).toEqual(["screen.card-words-past contract/fight @1440x900"]);
  });

  it("screen.clipping: reads the frames drawn with Names on as the others, and names them", async () => {
    const broken = baseFrameV2("fight");
    const named = { ...broken, id: "names/fight" };
    for (const p of Object.values(named.pages)) {
      const card = (p as unknown as { cards: { zone: string; title?: unknown }[] }).cards.find((c) => c.zone === "hand")!;
      card.title = { words: "Everybody Back In", broken: ["Everybody"], cut: false };
    }
    const v = await clipping.run(NO_GAME, plantRoot(t.ctx, "names", [baseFrameV2("fight")], [named]));
    expect(v.state).toBe("fail");
    expect(faultsOf(v)).toContain("screen.name-broken names/fight @1440x900 (Names on)");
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

  // The X5 check, 2026-12-08: a scratch game's choice buttons ran under UNDO and every check passed it.
  it("screen.covered: the button that ends the turn partly under UNDO", async () => {
    const v = await onPlant(covered, v2ControlCovered, t.ctx);
    expect(v.state).toBe("fail");
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/^contract\/fight @1440x900: "END" \(.*\) is partly under "↶" \(.*\): a press there lands on it$/)]);
  });

  it("screen.covered: not a row of like controls each laid over the next (a fan), nor a page under a drawer", async () => {
    const f = baseFrameV2("fight");
    const page = f.pages["1440x900"] as unknown as { controls: { i: number; box: { x: number }; coveredBy: unknown[] }[]; page: { over: string | null } };
    const end = page.controls[0]!;
    const next = { ...structuredClone(end), i: 99, box: { ...end.box, x: end.box.x + 20 } };
    end.coveredBy = [{ tag: "button", region: null, label: "END", control: 99, veil: false, overlay: null }];
    page.controls.push(next as never);
    expect((await onFrames(covered, t.ctx, [f], "v2-fan")).state).toBe("pass");
    // END under UNDO, as the plant lays it, on a page with a drawer over it.
    const g = baseFrameV2("fight");
    const p = g.pages["1440x900"] as unknown as { controls: { i: number; attrs: Record<string, string>; box: { x: number; y: number; w: number }; coveredBy: unknown[] }[]; page: { over: string | null } };
    const undo = p.controls.find((c) => c.attrs["control"] === "undo")!;
    const e = p.controls.find((c) => c !== undo)!;
    e.box = { ...e.box, x: undo.box.x - e.box.w / 2, y: undo.box.y };
    e.coveredBy = [{ tag: "button", region: null, label: "UNDO", control: undo.i, veil: false, overlay: null }];
    expect((await onFrames(covered, t.ctx, [g], "v2-covered-open")).state).toBe("fail");
    p.page.over = "drawer:deck";
    expect((await onFrames(covered, t.ctx, [g], "v2-covered-drawer")).state).toBe("pass");
  });

  // The X5b check, 2026-12-08: with a control wholly inside the one over it let off (as a control's own label is), every
  // test stayed green. A small control under a bigger one is the worst cover there is: no press reaches it at all.
  it("screen.covered: a control wholly under a bigger one", async () => {
    const g = baseFrameV2("fight");
    const p = g.pages["1440x900"] as unknown as { controls: { i: number; attrs: Record<string, string>; box: { x: number; y: number; w: number; h: number }; coveredBy: unknown[] }[] };
    const undo = p.controls.find((c) => c.attrs["control"] === "undo")!;
    const e = p.controls.find((c) => c !== undo)!;
    // UNDO grown over the other button, which stands wholly inside it.
    undo.box = { x: e.box.x - 10, y: e.box.y - 10, w: e.box.w + 20, h: e.box.h + 20 };
    e.coveredBy = [{ tag: "button", region: null, label: "UNDO", control: undo.i, veil: false, overlay: null }];
    const v = await onFrames(covered, t.ctx, [g], "v2-covered-whole");
    expect(v.state).toBe("fail");
    expect(v.entries!.map((x) => x.path)).toEqual([expect.stringMatching(/is partly under "↶"/)]);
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
