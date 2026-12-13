// A card face's words fit by the measure the checks make (ui/card/Card.tsx `wordsFit`, `wordsPast`). Regression (asks
// G2-fit-subpixel and G2-fit-input, the second game's G2, 2026-12-12): the fit read `scrollHeight` against
// `clientHeight`, both whole numbers, so Drystone Wall's words at 11 px stood 0.83 CSS px past their box and passed;
// `screen.clipping`, which reads the words' line boxes in window px, passed that face at 1920 by 1080 (0.99 px) and
// failed it at 2560 by 1440 (1.33 px). The fit now reads the same line boxes, in CSS px. The words as drawn, in the
// browser: gfx/input/fill.spec.ts and gfx/input/names.spec.ts.

import { describe, expect, it } from "vitest";
import { WORDS_PAST_FIT, fitText, windowGap, wordsFit, wordsPast } from "../src/ui/card/Card.tsx";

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

// Regression (ask G2-fit-rest, the second game's G2 round 2, 2026-12-12): the fit set the picture window's height for
// each step it tried and left the gap under the window as the face was drawn. The gap is 6 px under a window of any
// height and none under a window cut to nothing, so a face drawn at step 3 measured step 4 with 6 px too few and a face
// drawn at step 4 measured step 3 with 6 px too many: words that need between the two went 3, 4, 3, 4 until React
// stopped, and the page went blank. The fit's answer must not depend on the step the face is drawn at now.
describe("the fit of a face's words, from whichever step the face is drawn at", () => {
  const FACE = 100;
  const WINDOW = [40, 30, 20, 10, 0];
  /** A face 100 px tall whose words need `need` px, drawn now at picture step `drawn`. */
  function face(need: number, drawn: number): { text: HTMLElement; pic: HTMLElement } {
    const pic = { style: { height: `${WINDOW[drawn]}px`, marginBottom: `${windowGap(WINDOW[drawn]!)}px` } };
    const text = {
      style: { fontSize: "", lineHeight: "" },
      scrollHeight: need,
      get clientHeight() {
        return FACE - parseFloat(pic.style.height) - parseFloat(pic.style.marginBottom);
      },
      scrollWidth: 10,
      clientWidth: 10,
      offsetHeight: 10,
      ownerDocument: { createRange: () => ({}) },
    };
    return { text: text as unknown as HTMLElement, pic: pic as unknown as HTMLElement };
  }
  const fitFrom = (need: number, drawn: number) => {
    const f = face(need, drawn);
    const before = { ...f.pic.style };
    const got = fitText(f.text, f.pic, (step) => WINDOW[step]!);
    expect({ ...f.pic.style }, "the window is put back as it was drawn").toEqual(before);
    return got.art;
  };

  it("words that need 3 px more than step 3's box rest at step 4, from step 3 and from step 4", () => {
    // Step 3's box: 100 - 10 - 6 = 84. Step 4's: 100.
    expect([fitFrom(87, 3), fitFrom(87, 4)]).toEqual([4, 4]);
  });
  it("words that need 3 px less than step 3's box rest at step 3, from either", () => {
    expect([fitFrom(81, 3), fitFrom(81, 4)]).toEqual([3, 3]);
  });
  it("every need gives one answer from every step it could be drawn at", () => {
    for (let need = 40; need <= 104; need++) {
      const answers = new Set(WINDOW.map((_, drawn) => fitFrom(need, drawn)));
      expect([...answers], `words that need ${need} px`).toHaveLength(1);
    }
  });
});
