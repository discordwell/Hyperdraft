// A card title's sizes on a phone (ui/card/name.ts `phoneNameSteps`): none under 11 px, and past the last step at 11 of
// whole words, the same with the display face's tracking taken out and then tightened, so a word too wide for its line
// still stands whole; then those three on a row of the title's own under the cost, and last with a word broken there.
// Regression (shell-mend, 2026-12-20; the bench's `screen.phone-fits`, beast-phone's second player): an upgraded
// "Scaffold Brace" on a 96 px face printed "BRACI" on the study page at every phone size, and shop names were cut.

import { describe, expect, it } from "vitest";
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
          // Of several words: on one line of its own row first, so that the words under it keep the second.
          ...(words ? ([[undefined, undefined, true], ["0em", undefined, true], ["-0.05em", undefined, true]] as const) : []),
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
});
