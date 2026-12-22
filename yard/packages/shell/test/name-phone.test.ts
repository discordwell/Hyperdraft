// A card title's sizes on a phone (ui/card/name.ts `phoneNameSteps`): none under 11 px, and past the last step at 11 of
// whole words, the same with the display face's tracking taken out and then tightened, so a word too wide for its line
// still stands whole; then those three on a row of the title's own under the cost, and last with a word broken there
// (the browser's measure of it, beside a cost as wide as a game's badge, is gfx/input/names-phone.touch.spec.ts).
// Regression (shell-mend, 2026-12-20; the bench's `screen.phone-fits`, beast-phone's second player): an upgraded
// "Scaffold Brace" on a 96 px face printed "BRACI" on the study page at every phone size, and shop names were cut.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TitleWords } from "../src/ui/card/Card.tsx";
import { nameBox, nameSteps, phoneNameSteps } from "../src/ui/card/name.ts";
import { PHONE } from "../src/theme/css.ts";

describe("a card title's steps on a phone", () => {
  it("never go under 11 px; a word is tightened twice, then has a row of its own, before it breaks", () => {
    for (const narrow of [true, false])
      for (const words of [true, false]) {
        const steps = phoneNameSteps(narrow, words, PHONE.text);
        for (const s of steps) expect(s.px, `${narrow} ${words}`).toBeGreaterThanOrEqual(PHONE.text);
        const desk = nameSteps(narrow, words).filter((n) => n.px >= PHONE.text);
        expect(steps.slice(0, desk.length - 1)).toEqual(desk.slice(0, -1));
        expect(steps.slice(desk.length - 1).map((s) => [s.track, s.syllables, s.own])).toEqual([
          ["0em", undefined, undefined],
          ["-0.05em", undefined, undefined],
          [undefined, undefined, true],
          ["0em", undefined, true],
          ["-0.05em", undefined, true],
          [undefined, true, true],
          ["0em", true, true],
          ["-0.05em", true, true],
        ]);
        expect(nameBox(steps.at(-1)!).letterSpacing).toBe("-0.05em");
      }
  });

  // Regression (the bench at 1024 by 768, 2026-12-22): in a hand of five "Cowcatcher+" stood as "COWCATCHER / +".
  it("on the desk stand one word whole at 10 px before breaking it, and keep an upgrade's + on the last word", () => {
    for (const narrow of [true, false]) {
      const steps = nameSteps(narrow, false);
      expect(steps.findIndex((s) => s.px === 10 && s.syllables !== true)).toBeLessThan(steps.findIndex((s) => s.syllables === true));
    }
    const name = renderToStaticMarkup(createElement(TitleWords, { title: "Rivet Gun", step: nameSteps(true, true).at(-1)!, plus: true }));
    expect(name).toMatch(/Gun<span data-plus="true">\u2060\+<\/span><\/span>$/);
  });

  it("leave the desk's steps untracked", () => {
    for (const narrow of [true, false]) for (const s of nameSteps(narrow, true)) expect(nameBox(s).letterSpacing).toBeUndefined();
  });
});
