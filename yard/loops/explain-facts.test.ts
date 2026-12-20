// Which frames the explanation pass walks (loops/explain-facts.ts `walkFrames`): the frames at rest in order, each that
// shows a spot no frame before it showed; never a frame held mid-play, drawn with Names on, or busy; the intro walked.
// And the sample's rule, said in words as the index says it.

import { describe, expect, it } from "vitest";
import type { MarksRead } from "../packages/shell/gfx/marks.ts";
import { EVERY, SAMPLE_RULE, SOME, walkFrames } from "./explain-facts.ts";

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

  it("says its sample in the numbers it walks by", () => {
    expect(SAMPLE_RULE).toContain(`up to ${EVERY.most} a way`);
    expect(SAMPLE_RULE).toContain(`at most ${SOME.each} meanings of each kind of thing`);
  });
});
