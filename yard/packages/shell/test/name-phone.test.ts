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
import { keptNameSteps, nameBox, nameSteps, phoneNameSteps } from "../src/ui/card/name.ts";
import { PHONE } from "../src/theme/css.ts";

describe("a card title's steps on a phone", () => {
  it("never go under 11 px; a word is tightened twice, then has a row of its own, before it breaks", () => {
    for (const narrow of [true, false])
      for (const words of [true, false]) {
        const steps = phoneNameSteps(narrow, words, PHONE.text);
        for (const s of steps) expect(s.px, `${narrow} ${words}`).toBeGreaterThanOrEqual(PHONE.text);
        const desk = nameSteps(narrow, words).filter((n) => n.px >= PHONE.text && n.track === undefined);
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

  // Regression (a game's lead, 2026-12-23): 16 asked for on a card under 136 px wide took the whole page down.
  it("are sizes at or over whatever least a game asks for", () => {
    for (const least of [12, 15, 16, 18, 24])
      for (const narrow of [true, false])
        for (const words of [true, false]) {
          const steps = phoneNameSteps(narrow, words, least), said = `${least} ${narrow} ${words}`;
          expect(steps.length, said).toBeGreaterThanOrEqual(8);
          for (const s of steps) expect(s.px, said).toBeGreaterThanOrEqual(least);
          for (const s of steps) expect(nameBox(s).maxHeight, said).toBeGreaterThan(0);
        }
    expect(phoneNameSteps(true, false, 16).at(-1)).toEqual({ px: 16, wrap: true, three: true, syllables: true, own: true, track: "-0.05em" });
  });

  // Regression (Mothlight, 2026-12-25): "Drink the Lamp Dry" in a hand of eight stood on one line at every step, and was cut.
  it("end on two lines and then on a broken word, whatever least a game asks for", () => {
    for (const least of [11, 12, 15, 16, 18, 24])
      for (const narrow of [true, false]) {
        const steps = phoneNameSteps(narrow, true, least), said = `${least} ${narrow}`;
        expect(steps.some((s) => s.wrap && s.syllables === undefined), said).toBe(true);
        expect(steps.at(-1), said).toMatchObject({ wrap: true, syllables: true });
      }
  });

  // Regression (the bench at 1024 by 768, 2026-12-22): in a hand of five "Cowcatcher+" stood as "COWCATCHER / +".
  it("keep an upgrade's + on the last word", () => {
    const name = renderToStaticMarkup(createElement(TitleWords, { title: "Rivet Gun", step: nameSteps(true, true).at(-1)!, plus: "+" }));
    expect(name).toMatch(/Gun<span data-plus="true">\u2060\+<\/span><\/span>$/);
  });

  // Regression (2026-12-23): where a game keeps its names at a size, a word was broken in its middle before a smaller size was tried.
  it("break a word only when it stands whole at no size, whatever size a game keeps, where the game asks for whole words", () => {
    for (const least of [12, 14, 15.5, 18])
      for (const narrow of [true, false])
        for (const words of [true, false]) {
          const steps = keptNameSteps(narrow, words, least, true), breaks = steps.findIndex((s) => s.syllables === true), said = `${least} ${narrow} ${words}`;
          expect(steps.slice(breaks).every((s) => s.syllables === true), said).toBe(true);
          expect(steps[breaks - 1], said).toMatchObject({ px: 9, three: true, track: "-0.05em" });
          expect(steps.slice(0, breaks).every((s, i) => i === 0 || s.px <= steps[i - 1]!.px), said).toBe(true);
        }
  });

  // Regression (2026-12-22, a game's lead): "Cannon-ball+" in a full hand at a desk, where the word stood whole in letters a
  // little closer.
  it("set the letters closer at a desk only where the word would break next, and break none before that", () => {
    for (const narrow of [true, false])
      for (const words of [true, false]) {
        const steps = nameSteps(narrow, words);
        const breaks = steps.findIndex((s) => s.syllables === true);
        const close = steps.findIndex((s) => s.track !== undefined);
        expect(steps.slice(close, breaks).map((s) => [s.px, s.track])).toEqual([[11, "0em"], [10, undefined], [10, "0em"], [10, "-0.05em"], [9, "0em"], [9, "-0.05em"]]);
        expect(steps.slice(0, close).every((s) => s.track === undefined) && steps.slice(breaks).every((s) => s.syllables === true)).toBe(true);
      }
  });
});
