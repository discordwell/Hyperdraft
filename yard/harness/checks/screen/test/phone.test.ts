// The phone checks (the YARD kit, DESIGN 1.1; LN4011 to LN4014): the clean phone read passes all four; each plant fails
// its own check on its own code; a game drawn in the desk form alone, or on its own client, passes each with one plain
// finding; a set with no phone read is not trusted; and each check's verdict on the edges it names.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Check, Plant } from "../../types.ts";
import { baseFrame } from "../../../plants/screen/base.ts";
import { cleanIndex, cleanPages, plantPhoneRoot } from "../../../plants/screen/phone-base.ts";
import pressSize, { pressProblems } from "../phone-press-size.check.ts";
import noHover, { tipProblems } from "../phone-no-hover-only.check.ts";
import fits, { fitProblems } from "../phone-fits.check.ts";
import { clipping } from "../clipping.check.ts";
import turn, { turnProblems } from "../phone-turn.check.ts";
import press40 from "../../../plants/screen/phone-press-40.plant.ts";
import hoverTip from "../../../plants/screen/phone-hover-tip.plant.ts";
import titleTip from "../../../plants/screen/phone-title-tip.plant.ts";
import rowOverflow from "../../../plants/screen/phone-row-overflow.plant.ts";
import rowInList from "../../../plants/screen/phone-row-in-list.plant.ts";
import remount from "../../../plants/screen/phone-remount.plant.ts";
import pressBelowFold from "../../../plants/screen/phone-press-below-fold.plant.ts";
import wordsBelowFold from "../../../plants/screen/phone-words-below-fold.plant.ts";
import rowInPanel from "../../../plants/screen/phone-row-in-panel.plant.ts";
import nameCut from "../../../plants/screen/phone-name-cut.plant.ts";
import pictureFramed from "../../../plants/screen/phone-picture-framed.plant.ts";
import pictureFramedInList from "../../../plants/screen/phone-picture-framed-in-list.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onFrames, onPlant, testRoot } from "./ctx.ts";

let t: TestRoot;
beforeEach(() => {
  t = testRoot("stub");
});
afterEach(() => t.remove());

const CHECKS: readonly Check[] = [pressSize, noHover, fits, turn];
const codes = (faults: readonly { readonly code: string }[]): string[] => [...new Set(faults.map((f) => f.code))].sort();
const at844 = () => {
  const p = cleanPages()["844x390"]!;
  return { at: "f @phone 844x390", facts: p };
};

describe("the clean phone read", () => {
  it("passes every phone check, reading every phone page", async () => {
    const ctx = plantPhoneRoot(t.ctx, "clean");
    for (const c of CHECKS) {
      const v = await c.run(NO_GAME, ctx);
      expect(faultsOf(v), c.id).toEqual([]);
      expect(v.state, c.id).toBe("pass");
      expect(v.evidence, c.id).toMatch(/4 phone pages \(1 frames at 4 phone sizes, a touch context at pixel ratio 3\)/);
    }
  });
});

describe("each plant", () => {
  const cases: readonly [Check, Plant, string][] = [
    [pressSize, press40, "screen.phone-press-small"],
    [pressSize, pressBelowFold, "screen.phone-press-small"],
    [noHover, hoverTip, "screen.phone-hover-only"],
    [noHover, titleTip, "screen.phone-title-only"],
    [fits, rowOverflow, "screen.phone-scrolls-sideways"],
    [fits, rowInList, "screen.phone-outside"],
    [fits, rowInList, "screen.phone-box-scrolls"],
    [fits, wordsBelowFold, "screen.phone-text-small"],
    [fits, rowInPanel, "screen.phone-outside"],
    [fits, nameCut, "screen.phone-name-cut"],
    [fits, pictureFramed, "screen.phone-clipped"],
    [fits, pictureFramedInList, "screen.phone-clipped"],
    [turn, remount, "screen.phone-turn-remounted"],
  ];
  for (const [check, plant, code] of cases)
    it(`${plant.id} fails ${check.id} on ${code}`, async () => {
      const v = await onPlant(check, plant, t.ctx);
      expect(v.state).toBe("fail");
      expect(codes(v.faults ?? [])).toContain(code);
    });

  it("is caught by its own check alone", async () => {
    for (const [check, plant] of cases)
      for (const other of CHECKS.filter((c) => c !== check)) {
        const v = await onPlant(other, plant, t.ctx);
        expect(v.state, `${other.id} on ${plant.id}`).toBe("pass");
      }
  });
});

describe("a game drawn in the desk form alone", () => {
  it("passes each phone check with one plain finding, screen.no-phone-form", async () => {
    const ctx = plantPhoneRoot(t.ctx, "desk", undefined, "desk");
    for (const c of CHECKS) {
      const v = await c.run(NO_GAME, ctx);
      expect(v.state, c.id).toBe("pass");
      expect((v.faults ?? []).map((f) => f.code), c.id).toEqual(["screen.no-phone-form"]);
      expect(v.evidence, c.id).toMatch(/is drawn in the desk form alone/);
    }
  });

  it("passes so when a phone gets only the ask for a larger window, as the stub's does", async () => {
    const ctx = plantPhoneRoot(t.ctx, "desk-ask", undefined, "desk");
    const { readFileSync, writeFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const file = join(ctx.root, "loops", ".cache", "stub", "facts", "index.json");
    const index = JSON.parse(readFileSync(file, "utf8")) as { phone: { form: string | null } };
    index.phone.form = null;
    writeFileSync(file, JSON.stringify(index));
    for (const c of CHECKS) {
      const v = await c.run(NO_GAME, ctx);
      expect(v.state, c.id).toBe("pass");
      expect((v.faults ?? []).map((f) => f.code), c.id).toEqual(["screen.no-phone-form"]);
      expect(v.evidence, c.id).toMatch(/it drew no form, only the ask for a larger window/);
    }
  });

  it("names the first game's own client so too", async () => {
    const v = await onFrames(pressSize, t.ctx, [baseFrame("turnStart")]);
    expect(v.state).toBe("pass");
    expect((v.faults ?? []).map((f) => f.code)).toEqual(["screen.no-phone-form"]);
  });

  it("is not trusted with no phone read in its facts: they are from before the phone pass", async () => {
    const ctx = plantPhoneRoot(t.ctx, "none");
    const { readFileSync, writeFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const file = join(ctx.root, "loops", ".cache", "stub", "facts", "index.json");
    const index = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    delete index["phone"];
    writeFileSync(file, JSON.stringify(index));
    const v = await fits.run(NO_GAME, ctx);
    expect(v.state).toBe("untrusted");
    expect(v.evidence).toMatch(/no phone read/);
  });
});

describe("screen.phone-press-size", () => {
  const withPress = (hit: { w: number; h: number } | null, extra: Record<string, unknown> = {}) => {
    const p = at844();
    p.facts.phone.presses.push({ id: "control:x", tag: "button", acts: true, tip: "X", within: null, box: { x: 300, y: 100, w: 44, h: 44 }, hit: hit === null ? null : { ...hit, x: 322, y: 122 }, scrolls: false, disabled: false, under: hit === null ? "app div" : null, ...extra });
    return codes(pressProblems(p));
  };

  it("passes a side of 43.5, the floor less the measure's half-pixel step, and fails 43", () => {
    expect(withPress({ w: 64, h: 43.5 })).toEqual([]);
    expect(withPress({ w: 64, h: 43 })).toEqual(["screen.phone-press-small"]);
  });

  it("names an explainer inside a pressable thing, a card's uncovered spine, and a thing covered whole, each on its own code", () => {
    expect(withPress({ w: 22, h: 22 }, { within: "card:4" })).toEqual(["screen.phone-press-nested"]);
    expect(withPress({ w: 20, h: 90 }, { id: "card:7", acts: false, tip: null })).toEqual(["screen.phone-card-small"]);
    expect(withPress(null)).toEqual(["screen.phone-press-unreached"]);
  });

  it("leaves to screen.phone-fits a thing drawn wholly past the window", () => {
    expect(withPress({ w: 10, h: 10 }, { box: { x: 900, y: 100, w: 10, h: 10 } })).toEqual([]);
  });

  // The verifier's probe (round 2, 2026-12-19): a 40 px button at the end of the shop's list, laid out to scroll down,
  // stood wholly below the window at rest; the walker read it scrolled to, 40x40, and the check skipped it as drawn past
  // the window, so nothing a finger scrolls to was held to the floor.
  it("holds a thing a finger scrolls to, wholly below the window at rest, to the floor", () => {
    expect(withPress({ w: 40, h: 40 }, { box: { x: 375, y: 630, w: 40, h: 40 }, scrolls: true })).toEqual(["screen.phone-press-small"]);
    expect(withPress({ w: 22, h: 22 }, { box: { x: 375, y: 630, w: 22, h: 22 }, scrolls: true, within: "card:2002" })).toEqual(["screen.phone-press-nested"]);
    expect(withPress({ w: 120, h: 48 }, { box: { x: 375, y: 630, w: 120, h: 48 }, scrolls: true })).toEqual([]);
  });
});

describe("screen.phone-no-hover-only", () => {
  it("fails an anchor a finger did not open, one that opened another's words, one not reached, and a hold that acted", () => {
    const index = cleanIndex();
    const tries = index.tips[0]!.tries;
    tries.push({ id: "tip:Bleed", tip: "Bleed", by: "tap", reached: true, opened: null });
    tries.push({ id: "card:3", tip: "Strike", by: "hold", reached: true, opened: "Uncommon", lifted: null, acted: false });
    tries.push({ id: "tip:Far", tip: "Far", by: "tap", reached: false, opened: null });
    tries.push({ id: "move-on:end-turn~2", tip: "End turn", by: "hold", reached: true, opened: "End turn", lifted: null, acted: true });
    expect(codes(tipProblems({ index }))).toEqual(["screen.phone-hold-acts", "screen.phone-tip-other", "screen.phone-tip-unopened", "screen.phone-tip-unreached"]);
  });

  it("names a hover rule once, on the first page that shows it", async () => {
    const v = await noHover.run(NO_GAME, plantPhoneRoot(t.ctx, "rule", (pages) => {
      for (const p of Object.values(pages)) p.phone.hoverRules.push({ selector: ".a:hover .b", shows: ["opacity"], hides: 1 });
    }));
    expect((v.faults ?? []).filter((f) => f.code === "screen.phone-hover-only")).toHaveLength(1);
  });
});

describe("screen.phone-fits", () => {
  it("fails words and rules under the phone's floors, an ask, a box under the form's floor, a zoom and a thing past the box", () => {
    const p = at844();
    const like = p.facts.text[0]!;
    p.facts.text.push({ ...like, text: "Tiny", font: 10.5, kind: "screen" }, { ...like, text: "Deal 6.", font: 11.5, kind: "rules" });
    p.facts.phone.asks[0]!.shown = true;
    p.facts.phone.app = { ...p.facts.phone.app!, k: 0.8 };
    p.facts.phone.zoom = 1.25;
    p.facts.phone.outside.push({ id: "control:more", what: "control", box: { x: 840, y: 10, w: 40, h: 44 }, past: 36 });
    expect(codes(fitProblems(p))).toEqual(["screen.phone-asked", "screen.phone-outside", "screen.phone-rules-small", "screen.phone-scale", "screen.phone-text-small", "screen.phone-zoomed"]);
  });

  // The verifier's plant P4b (2026-12-19): a row too wide for the reward's list, laid out to scroll down, was cut by the
  // list and passed, because the walker let anything in a box that scrolls past the window.
  it("fails a row cut by a list on a side it was not laid out to scroll, and the list that scrolls sideways, naming the list", () => {
    const p = at844();
    p.facts.phone.outside.push({ id: "words:reward row far end", what: "words", box: { x: 742, y: 160, w: 122, h: 18 }, past: 20, in: "region:reward" });
    p.facts.phone.boxes.push({ id: "region:reward", axis: "x", by: 32, box: { x: 0, y: 48, w: 844, h: 294 } });
    const got = fitProblems(p);
    expect(codes(got)).toEqual(["screen.phone-box-scrolls", "screen.phone-outside"]);
    expect(got.map((f) => f.message)).toEqual([
      "words:reward row far end (words) is cut 20 px past the side of region:reward, a box not laid out to scroll that way",
      "region:reward scrolls sideways by 32 px, and it was laid out to scroll down alone",
    ]);
  });

  // The verifier's probe (round 2, 2026-12-19): 9 px words at the end of the shop's list, below its fold, were never
  // measured: the frame facts read the words in view alone.
  it("holds words a finger scrolls to, out of view at rest, to the phone's floors", () => {
    const p = at844();
    p.facts.phone.scrolledWords.push({ text: "small print at the end", kind: "screen", font: 8.94, in: "region:fence" }, { text: "Deal 6.", kind: "rules", font: 11.5, in: "region:fence" }, { text: "Strike", kind: "cards", font: 11, in: "region:fence" });
    const got = fitProblems(p);
    expect(codes(got)).toEqual(["screen.phone-rules-small", "screen.phone-text-small"]);
    expect(got.map((f) => f.message).sort()).toEqual([
      'rules "Deal 6." are drawn at 11.5 px, under the phone\'s 12 px, where a finger scrolls region:fence to them',
      'words "small print at the end" are drawn at 8.94 px, under the phone\'s 11 px, where a finger scrolls region:fence to them',
    ]);
  });

  // The kit verifier (round 2, 2026-12-19): phone pages carry the desk's frame facts, and no phone check read their
  // clipping; on the bench a card's name cut by its own box on the study page at phone sizes was named by nothing.
  it("holds a phone page to the desk's clipping verdict: a control cut by a frame, a card's name cut by its box", () => {
    const p = at844();
    const c = p.facts.controls[0]!;
    p.facts.controls[0] = { ...c, clip: "ancestor", seen: { ...c.box, w: c.box.w - 20 } };
    p.facts.cards[0] = { ...p.facts.cards[0]!, title: { words: "Strike", broken: [], cut: true } };
    const got = fitProblems(p);
    expect(codes(got)).toEqual(["screen.phone-clipped", "screen.phone-name-cut"]);
    expect(got.find((f) => f.code === "screen.phone-name-cut")!.message).toMatch(/^the card name "Strike" is cut by its box at /);
  });

  // The kit verifier's probe (round 3, 2026-12-19): on the bench's shop, a list laid out to scroll down, the price (a
  // picture with words: role img and a tip) stood 2 px above the list's fold at rest. A finger scrolls to it, and the
  // phone walker reads it so; the desk's verdict tried pictures before its scroller rule and failed it as cut by a frame.
  // The kit verifier, round 1 of the mend (2026-12-20): the mend let any picture with a scrolling box round it pass, so a
  // price cut to 2 px by a plain frame inside the shop's list passed too. Only one the walker found below the fold does.
  it("lets a picture in a list stand across the list's fold, where the phone walker scrolls to it; one a plain frame in the list cuts fails; the desk's verdict is as it was", () => {
    const p = at844();
    const c = p.facts.controls[0]!;
    const box = { x: 300, y: 600, w: 80, h: 44 };
    const picture = (seen: number, scroller: boolean) => ({ ...c, i: 9, id: "label:Remove a card for 75 gold", tag: "span", role: "img", kind: "focusable" as const, text: "75", aria: "Remove a card for 75 gold", attrs: { tip: "Remove a card: 75 gold" }, moveOn: null, box, seen: { x: 300, y: 600, w: 80, h: seen }, clip: "ancestor" as const, scroller });
    // The walker's press of it: below the fold (`scrolls`, read where a finger scrolls the list to it), or in view.
    const press = (scrolls: boolean) => ({ id: "tip:Remove a card: 75 gold", tag: "span", acts: false, tip: "Remove a card: 75 gold", within: null, box, hit: { w: 80, h: 44, x: 340, y: 300 }, scrolls, disabled: false, under: null });
    const slot = p.facts.controls.length;
    const at = p.facts.phone.presses.length;
    p.facts.phone.presses.push(press(true));
    for (const seen of [2, 30]) {
      p.facts.controls[slot] = picture(seen, true);
      expect(codes(fitProblems(p)), `${seen} px above the fold`).toEqual([]);
    }
    // The desk's verdict, on the same facts: a picture under 24 px left in view still fails there.
    p.facts.controls[slot] = picture(2, true);
    expect(clipping(p.facts).faults.map((f) => f.message)).toEqual(['the picture "75" is cut by a frame around it (300,600 to 380,644, seen 300,600 to 380,602), and less than 24 by 24 px of it is left to point at']);
    // A plain frame inside the list cuts it: the walker found it in view, cut by no box that scrolls.
    p.facts.phone.presses[at] = press(false);
    expect(codes(fitProblems(p)), "a plain frame in the list").toEqual(["screen.phone-clipped"]);
    // A picture a frame that is no scroller cuts, with no list round it, is cut on a phone too.
    p.facts.controls[slot] = picture(2, false);
    expect(codes(fitProblems(p))).toEqual(["screen.phone-clipped"]);
  });

  it("holds rules at 12 and other words at 11", () => {
    const p = at844();
    const like = p.facts.text[0]!;
    p.facts.text.push({ ...like, text: "Eleven", font: 11, kind: "screen" }, { ...like, text: "Twelve", font: 12, kind: "rules" });
    expect(codes(fitProblems(p))).toEqual([]);
  });
});

describe("screen.phone-turn", () => {
  it("fails a turn with no ask, a live page under it, an ask left after, and a run moved", () => {
    const t0 = cleanIndex().turns[0]!;
    expect(codes(turnProblems({ ...t0, upright: { ask: "small", words: "Too small.", shown: true, appInert: false } }))).toEqual(["screen.phone-turn-live", "screen.phone-turn-unasked"]);
    expect(codes(turnProblems({ ...t0, back: { ...t0.back, ask: "turn" } }))).toEqual(["screen.phone-turn-stuck"]);
    expect(codes(turnProblems({ ...t0, back: { ...t0.back, revision: 4, kind: "reward" } }))).toEqual(["screen.phone-turn-moved"]);
    expect(codes(turnProblems({ ...t0, back: { ...t0.back, sameStage: false } }))).toEqual(["screen.phone-turn-remounted"]);
  });

  it("fails a game's view drawn again inside the kept app, and lets a few new elements pass", () => {
    const t0 = cleanIndex().turns[0]!;
    const view = turnProblems({ ...t0, back: { ...t0.back, kept: { of: 143, kept: 3 } } });
    expect(codes(view)).toEqual(["screen.phone-turn-remounted"]);
    expect(view[0]!.message).toMatch(/140 of the page's 143 elements are new/);
    expect(codes(turnProblems({ ...t0, back: { ...t0.back, kept: { of: 143, kept: 140 } } }))).toEqual([]);
  });
});
