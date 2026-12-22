// Which frames the explanation pass walks (loops/explain-facts.ts `walkFrames`): the frames at rest in order, each that
// shows in reach a spot no frame before it showed, and the first of each kind of page that draws cards behind a control
// (a click's via); never a frame held mid-play, drawn with Names on, or busy; the intro walked. And the sample's rule,
// said in words as the index says it.

import { describe, expect, it } from "vitest";
import type { MarksRead } from "../packages/shell/gfx/marks.ts";
import { SIZE_GRID } from "../harness/targets.ts";
import { EVERY, SAMPLE_RULE, SOME, TIPS, walkFrames, wordSizes } from "./explain-facts.ts";
import { PHONE } from "./phone-facts.ts";

const marks = (...keys: string[]): MarksRead => ({ version: 1, sentences: [], unmarked: [], symbols: [], cards: { faces: 0, picks: 0 }, spots: keys.map((key) => ({ key, kind: "word", page: null, name: key })), canvases: 0 });
const job = (id: string, tags: string[] = []) => ({ f: { id, tags, save: null }, hash: id });

describe("the frames the ways walk", () => {
  it("takes each frame that shows a spot none before it showed, in order", () => {
    const jobs = [job("a"), job("b"), job("c"), job("d")];
    const m: Record<string, MarksRead> = { a: marks("word:t:block"), b: marks("word:t:block"), c: marks("word:t:block", "thing:r:bell"), d: marks() };
    expect(walkFrames(jobs, (j) => m[j.f.id]!, () => null).map((j) => j.f.id)).toEqual(["a", "c"]);
  });

  it("walks no frame held mid-play, drawn with Names on, or busy, and walks the intro", () => {
    const jobs = [job("moment", ["moment:play"]), job("staging", ["staging"]), job("names", ["names:on"]), job("busy"), job("intro", ["intro"])];
    const got = walkFrames(
      jobs,
      (j) => marks(`word:${j.f.id}`),
      (j) => ({ kind: "fight", busy: j.f.id === "busy", over: null }),
    );
    expect(got.map((j) => j.f.id)).toEqual(["intro"]);
  });

  // bench-wiki's first pass (harness-words, 2026-12-20): its shop, every card on it seen on the reward before, was not
  // walked, so the removal behind REMOVE A CARD was never pressed through its via.
  it("takes the first frame of each kind of page that draws cards behind a control, though it shows no new spot", () => {
    const jobs = [job("reward"), job("fence"), job("fence-2"), job("forge")];
    const kind: Record<string, string> = { reward: "reward", fence: "service", "fence-2": "service", forge: "rest" };
    const behind: Record<string, number> = { reward: 0, fence: 4, "fence-2": 4, forge: 2 };
    const got = walkFrames(
      jobs,
      () => marks("pick:Scaffold Strike"),
      (j) => ({ kind: kind[j.f.id]!, busy: false, over: null }),
      (j) => behind[j.f.id]!,
    );
    expect(got.map((j) => j.f.id)).toEqual(["reward", "fence", "forge"]);
  });

  // Regression (harness-words verify r2, on beast): "Forfeit owed", drawn on the rest under its Go on and on the seam
  // under the scene's picture, claimed those frames, where no walk could take it, and was never shown.
  it("takes a spot on the first frame that draws it in reach, not one that draws it out of reach", () => {
    const tip = (hid: boolean) => ({ key: "tip:Forfeit owed", kind: "tip" as const, page: null, name: "Forfeit owed", ...(hid ? { hid: true as const } : {}) });
    const jobs = [job("rested"), job("seam"), job("fight"), job("fight-2")];
    const m: Record<string, MarksRead> = { rested: { ...marks(), spots: [tip(true)] }, seam: { ...marks(), spots: [tip(true)] }, fight: { ...marks(), spots: [tip(false)] }, "fight-2": { ...marks(), spots: [tip(false)] } };
    expect(walkFrames(jobs, (j) => m[j.f.id]!, () => null).map((j) => j.f.id)).toEqual(["fight"]);
  });

  it("says its sample in the numbers it walks by", () => {
    expect(SAMPLE_RULE).toContain(`up to ${EVERY.most} a way`);
    expect(SAMPLE_RULE).toContain(`at most ${SOME.each} meanings of each kind of thing`);
    expect(SAMPLE_RULE).toContain(`the anchors with no mark by a hover and a finger's tap, every one, a finger's tap where nothing is closing the first ${TIPS.closes} a way`);
  });

  // Regression (harness-words verify r2, on beast): the anchors of words with no mark were walked at most 40 a way, so 132
  // of beast's 172 were never shown, and a dead tooltip on any of them gave no fault.
  it("shows every anchor of words with no mark, with no cap a way", () => {
    expect([TIPS.each, TIPS.most]).toEqual([Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]);
  });
});

// Regression (harness-words verify r3, its plant K5): Draw drawn plain at rest on a desk under 1300 px wide passed, the
// words at rest read at 1440 by 900 and at the first phone size alone.
describe("the sizes words at rest are read at", () => {
  const grid = SIZE_GRID.map(([width, height]) => ({ width, height }));
  const said = (a: ReturnType<typeof wordSizes>) => a.map((x) => `${x.form} ${x.size.width}x${x.size.height}`);
  it("reads every desk size of the run but the full one, and every phone size for a game in the phone form", () => {
    expect(said(wordSizes(grid, "desk"))).toEqual(["desk 1024x768", "desk 1280x720", "desk 1920x1080", "desk 2560x1440"]);
    expect(said(wordSizes(grid, "phone"))).toEqual([...said(wordSizes(grid, "desk")), ...PHONE.map((p) => `phone ${p.width}x${p.height}`)]);
    expect(PHONE.length).toBeGreaterThan(1);
  });
  it("reads only the desk sizes the run was given", () => {
    expect(said(wordSizes([{ width: 1024, height: 768 }, { width: 1440, height: 900 }], "desk"))).toEqual(["desk 1024x768"]);
  });
});
