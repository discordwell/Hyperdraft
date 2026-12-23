// The pictures of a scene and of the introduction (ui/Frame.tsx `SceneWindow`, app/Intro.tsx) stand on the window's own
// ground, each over the one before it.
// Regression (2026-12-23, an introduction filmed): the whole window came in anew with every picture, from nothing, so the
// page under it, the first fight, shone through before the first picture and between each two of them.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { IntroPanel } from "../src/app/Intro.tsx";
import type { MotionLevel } from "../src/game.ts";
import type { Pictured } from "../src/ui/Frame.tsx";
import { ScenePanel, pictured } from "../src/ui/Frame.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const at = { rect: { x: 12, y: 60, w: 1000, h: 600 }, radius: 12 };
const go = (): void => {};
const scene = (level: MotionLevel): string => render(testStore().store, createElement(ScenePanel, { at, picture: { picture: "scene/two", lines: [{ by: null, text: "Two." }] }, n: 1, of: 3, level, onGo: go }));
const intro = (level: MotionLevel): string => {
  const { store } = testStore();
  const screens = [{ picture: "panel/1", lines: ["1."] }, { picture: "panel/2", lines: ["2."] }] as const;
  return render(store, createElement(IntroPanel, { intro: { who: "You", doing: "Going round.", screens }, at: 1, box: { size: { w: 1024, h: 720 }, scale: 1, offset: { x: 0, y: 0 }, fx: 1, fy: 1 }, level, onGo: go, onSkip: go, frame: at }));
};

describe("a scene's pictures", () => {
  it.each([["a scene", scene], ["the introduction", intro]] as const)("%s: the window stands whole on its own ground, and its picture and its words come in on it", (_, page) => {
    for (const level of ["off", "light", "lively"] as const) {
      const m = page(level);
      const [window] = tagsWith(m, { "data-region": "scene" });
      expect(window, level).toContain("background:var(--ground)");
      expect(window, level).not.toContain("animation");
      expect(m.split("animation:yard-comes").length - 1, level).toBe(level === "off" ? 0 : 2);
    }
  });

  // Regression (the Beast's ending, 2026-12-23): the controls came in anew with every picture, and a press on CONTINUE was
  // lost while it had only just come.
  it.each([["a scene", scene, "scene-continue"], ["the introduction", intro, "intro-continue"]] as const)("%s: what goes on from a picture stands beside its words, and does not come in with them", (_, page, go) => {
    const m = page("lively");
    const [lines] = tagsWith(m, { "data-scene-lines": "" });
    expect(lines).toContain("animation:yard-comes");
    // Out of the words' element by the time the control is there.
    const from = m.indexOf(lines!), between = m.slice(from, m.indexOf(`data-control="${go}"`));
    const open = between.split("<div").length - between.split("</div").length;
    const row = between.lastIndexOf('<div class="row"');
    expect(row).toBeGreaterThan(0);
    const before = between.slice(0, row);
    expect(before.split("<div").length - before.split("</div").length, `${open}`).toBe(0);
  });

  it("the picture that stood stays under the next until that is there, and never two of them", () => {
    const [one, two, three] = ["one", "two", "three"].map((picture, n) => ({ n, picture }));
    const first: Pictured = { now: one!, under: null };
    expect(pictured(first, one!, 300)).toEqual(first);
    const second = pictured(first, two!, 300);
    expect(second).toEqual({ now: two, under: one });
    // Drawn again while it comes in, it is the same; gone on from in that time, only the last one stands under the next.
    expect(pictured(second, two!, 300)).toEqual(second);
    expect(pictured(second, three!, 300)).toEqual({ now: three, under: two });
    // At motion off the next one is there at once.
    expect(pictured(first, two!, 0)).toEqual({ now: two, under: null });
  });
});
