// The frames pass (gfx/run.ts). Regression (ask delve T5-frames-reload, 2026-12-11): one frame whose page threw (a
// blank Drive Home page) failed every frame drawn after it on that worker's page, 26 of 37, where fresh pages failed 3.
// A frame that leaves its page broken has the page loaded again before the next.

import { describe, expect, it } from "vitest";
import type { Shot } from "../run.ts";
import { controlsMissing, frameProblems, threw } from "../run.ts";

const shot = (over: Partial<Shot>): Shot => ({ frame: "f", size: "1440x900", file: null, ms: 1, problems: [], failed: null, ...over });

describe("a frame that leaves its page broken", () => {
  it("is one whose page threw or that did not load; a frame with other faults leaves the page as it is", () => {
    expect(threw(shot({ problems: ["page: page: Cannot read properties of undefined (reading 'kind')"] }))).toBe(true);
    expect(threw(shot({ failed: "page.evaluate: Target closed" }))).toBe(true);
    expect(threw(shot({ problems: ["control: end is legal and its control [data-move-on=end] is not on the fight page", "off-screen: x stands off the window (0,0 to 1,1)"] }))).toBe(false);
  });
});

// Regression (ask beast T7-moment-truth, 2026-12-11): a frame held where a Surprise!'s blow lands was held to the step's
// last observation, after its Loud number popped one more Fright on every loose thing, so "fright:e1 shows 5, the engine
// says 6" failed every staging frame whatever the page drew; and the next turn's plays had no control yet.
describe("a frame held at a step's moment", () => {
  const got = { said: [], loads: [], page: ["truth: fright:e1 shows 5, the engine says 6", "words: 31 words at rest"], missing: ["play:8 is legal and its control [data-action-key=play:8] is not on the fight page"] };
  it("is not held to the step's last numbers or its next controls; every other fault stands", () => {
    expect(frameProblems({ tags: ["moment:endTurn:hold"] }, got)).toEqual(["words: 31 words at rest"]);
    expect(frameProblems({ tags: ["page:fight"] }, got)).toEqual(["truth: fright:e1 shows 5, the engine says 6", "words: 31 words at rest", "control: play:8 is legal and its control [data-action-key=play:8] is not on the fight page"]);
  });
});

// The owner, 2026-12-19 (LN539), on a shop's card removal: "should only show your deck when you click and should allow
// you to back out". Delve's phone run failed at its shop: "removeCard:4 is legal and its control
// [data-action-key="removeCard:4"] is not on the service page", where the removals are drawn once take-out is pressed.
// A click's gesture names the control that opens it (page.ts `Gesture.behind`), and the frames pass reads that.
describe("a legal action whose control stands behind a click", () => {
  const at = '[data-action-key="removeCard:4"]';
  const behind = '[data-control="remove-card"]';
  const read = (on: boolean, drawn: readonly number[] | null) => ({ kind: "service", controls: [{ key: "removeCard:4", at, on, behind: drawn === null ? null : { sel: behind, drawn } }] });
  it("is not missing while a control that opens it is drawn, or while it is open", () => {
    expect(controlsMissing(read(false, [0]))).toEqual([]);
    expect(controlsMissing(read(false, [1]))).toEqual([]);
    expect(controlsMissing(read(true, []))).toEqual([]);
  });
  // The kit verifier, round 1, 2026-12-20: an opener drawn hidden (display none) passed the frames pass, which counted
  // it on the page for being in it; no player can press it.
  it("is missing, by name, when neither it nor an opener is drawn (an opener in the page but hidden is none); with no opener, as before", () => {
    expect(controlsMissing(read(false, []))).toEqual([`removeCard:4 is legal and neither its control ${at} nor ${behind}, which opens it, is drawn on the service page (in it, with a box, and not hidden)`]);
    expect(controlsMissing(read(false, null))).toEqual([`removeCard:4 is legal and its control ${at} is not on the service page`]);
  });
});
