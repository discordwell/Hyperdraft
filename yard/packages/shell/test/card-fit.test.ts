// A card face's words fit by the measure the checks make (ui/card/Card.tsx `wordsFit`, `wordsPast`). Regression (asks
// G2-fit-subpixel and G2-fit-input, the second game's G2, 2026-12-12): the fit read `scrollHeight` against
// `clientHeight`, both whole numbers, so Drystone Wall's words at 11 px stood 0.83 CSS px past their box and passed;
// `screen.clipping`, which reads the words' line boxes in window px, passed that face at 1920 by 1080 (0.99 px) and
// failed it at 2560 by 1440 (1.33 px). The fit now reads the same line boxes, in CSS px. The words as drawn, in the
// browser: gfx/input/fill.spec.ts and gfx/input/names.spec.ts.

import { describe, expect, it } from "vitest";
import { WORDS_PAST_FIT, fitText, wordsFit, wordsPast } from "../src/ui/card/Card.tsx";

type Rect = { left: number; right: number; top: number; bottom: number; width: number; height: number };
const rect = (left: number, top: number, width: number, height: number): Rect => ({ left, top, width, height, right: left + width, bottom: top + height });

/** A stand-in for a face's text box: its box, the line boxes of its words, and the whole numbers the page reports. */
function text(box: Rect, lines: readonly Rect[], whole: { scrollHeight: number; clientHeight: number; scrollWidth: number; clientWidth: number; offsetHeight: number }): HTMLElement {
  return {
    ...whole,
    getBoundingClientRect: () => box,
    ownerDocument: { createRange: () => ({ selectNodeContents: () => undefined, getClientRects: () => lines }) },
  } as unknown as HTMLElement;
}

const WHOLE = { scrollHeight: 50, clientHeight: 50, scrollWidth: 100, clientWidth: 100, offsetHeight: 50 };

describe("a card face's words against their box", () => {
  it("settles on the same fit from a full or hidden picture window", () => {
    // Feeding Frenzy+ in Mothlight's 96 × 134 Study grid alternated each render.
    // A sliver of art fits only if its six-pixel margin is mistakenly left off.
    const pic = { style: { height: "40px", marginBottom: "6px" } } as HTMLElement;
    const t = text(rect(0, 0, 100, 100), [], { ...WHOLE, scrollHeight: 88 });
    Object.defineProperties(t, {
      style: { value: { fontSize: "11px", lineHeight: "1.15" } },
      clientHeight: { get: () => 100 - parseFloat(pic.style.height) - parseFloat(pic.style.marginBottom) },
    });
    for (const [height, marginBottom] of [["40px", "6px"], ["0px", "0px"]] as const) {
      Object.assign(pic.style, { height, marginBottom });
      expect(fitText(t, pic, step => 40 - step * 10)).toMatchObject({ art: 4, fits: true });
      expect(pic.style).toEqual({ height, marginBottom });
    }
  });

  it("do not fit when a line box stands 0.83 CSS px past, though the whole numbers agree", () => {
    const t = text(rect(0, 0, 100, 50), [rect(0, 0, 90, 13), rect(0, 37.83, 80, 13)], WHOLE);
    expect(wordsPast(t)).toBeCloseTo(0.83, 2);
    expect(wordsFit(t)).toBe(false);
  });

  it("read the same in CSS px at every scale the face is drawn at, so a face that fits passes each check's line", () => {
    for (const k of [1, 1.2, 1.6]) {
      const at = (r: Rect): Rect => rect(r.left * k, r.top * k, r.width * k, r.height * k);
      const just = text(at(rect(0, 0, 100, 50)), [at(rect(0, 0, 90, 13)), at(rect(0, 37.25, 80, 13))], WHOLE);
      expect(wordsPast(just), `at ${k}`).toBeCloseTo(0.25, 2);
      expect(wordsFit(just), `at ${k}`).toBe(true);
    }
    // What the fit allows, drawn in the grid's largest window (a CSS px as 1.6), is under the names spec's 0.5 window
    // px and `screen.clipping`'s 1.
    expect(WORDS_PAST_FIT * 1.6).toBeLessThan(0.5);
  });

  it("do not fit past the box sideways, or by the whole numbers alone", () => {
    expect(wordsFit(text(rect(0, 0, 100, 50), [rect(0, 0, 104, 13)], WHOLE))).toBe(false);
    expect(wordsFit(text(rect(0, 0, 100, 50), [rect(0, 0, 90, 13)], { ...WHOLE, scrollHeight: 51 }))).toBe(false);
    expect(wordsFit(text(rect(0, 0, 100, 50), [rect(0, 0, 90, 13)], { ...WHOLE, scrollWidth: 101 }))).toBe(false);
  });

  it("read nothing past where the page lays nothing out", () => {
    const t = { ...WHOLE, getBoundingClientRect: () => rect(0, 0, 0, 0), ownerDocument: { createRange: () => ({ selectNodeContents: () => undefined }) } } as unknown as HTMLElement;
    expect(wordsPast(t)).toBe(0);
    expect(wordsFit(t)).toBe(true);
  });
});
