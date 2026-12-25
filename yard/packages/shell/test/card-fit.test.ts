// A card face's words fit by the measure the checks make (ui/card/Card.tsx `wordsFit`). Regression (asks
// G2-fit-subpixel and G2-fit-input, the second game's G2, 2026-12-12): the fit read `scrollHeight` against
// `clientHeight`, both whole numbers, so Drystone Wall's words at 11 px stood 0.83 CSS px past their box and passed;
// `screen.clipping`, which reads the words' line boxes in window px, passed that face at 1920 by 1080 (0.99 px) and
// failed it at 2560 by 1440 (1.33 px). The fit now reads the same line boxes, in CSS px.

import { describe, expect, it } from "vitest";
import { ART_STEPS, TEXT_LAST, fitText, nameFits, windowGap, wordsFit } from "../src/ui/card/Card.tsx";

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

  // The same of a title (T7-name-slack): "Surprise!" stood 1.44 px past its box, a pixel apart in whole numbers, and was cut.
  it("do not fit when a line stands past, though the whole numbers agree, nor does a title", () => {
    expect(wordsFit(text(rect(0, 0, 100, 50), [rect(0, 0, 90, 13), rect(0, 37.83, 80, 13)], WHOLE))).toBe(false);
    expect(nameFits(text(rect(0, 0, 73, 20), [rect(0, 3, 74.44, 15)], { scrollHeight: 20, clientHeight: 20, scrollWidth: 74, clientWidth: 73, offsetHeight: 20 }))).toBe(false);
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
  it("every need gives one answer from every step it could be drawn at", () => {
    for (let need = 40; need <= 104; need++) {
      const answers = new Set(WINDOW.map((_, drawn) => fitFrom(need, drawn)));
      expect([...answers], `words that need ${need} px`).toHaveLength(1);
    }
  });
});

// Regression (Only Skating's wiki, photographed 2026-12-25): Ollie, which says nothing but its number, stood there with no
// picture. Its game gives the picture all that the words leave, 5 px under it, and the fit wanted 12 px of blank round them.
it("a card with no words keeps its picture where the words come first", () => {
  const pic = { style: { height: "100px", marginBottom: "6px" } };
  const text = { style: { fontSize: "", lineHeight: "" }, firstElementChild: { offsetHeight: 0 }, scrollHeight: 5, clientHeight: 5, scrollWidth: 10, clientWidth: 10, offsetHeight: 5, ownerDocument: { createRange: () => ({}) } };
  expect(fitText(text as unknown as HTMLElement, pic as unknown as HTMLElement, (step) => [100, 75, 50, 43, 25, 0][step]!, undefined, 15, [], true, 12).art).toBe(0);
});

// The owner reads his hand without hovering it (2026-12-22): a hand drawn large asks for its words at 14 px or more, and the
// fit gave the picture its whole height first, so a long face stepped down to 11 px under a picture nobody reads.
describe("the least size a face's words are kept at", () => {
  /** A window's height at each step, `whole` px uncut. */
  const cut = (whole: number): readonly number[] => ART_STEPS.map((x) => Math.round(whole * x));
  const WINDOW = cut(48);
  const SIZES = [16, 14, 12, 11];
  type Words = { readonly tall: (px: number) => number; readonly wide?: (px: number) => number };
  /** The fit of words `tall` and `wide` at each size, on a face with `room` px for its window, the gap and its words, 86 across. */
  const fitOf = (words: Words, room: number, windows: readonly number[], sizes: readonly number[], least?: number, under: readonly number[] = [], wordsFirst?: boolean) => {
    const pic = { style: { height: `${windows[0]}px`, marginBottom: `${windowGap(windows[0]!)}px` } };
    const style = { fontSize: "16px", lineHeight: "" };
    const px = () => parseFloat(style.fontSize);
    const text = {
      style,
      get scrollHeight() {
        return Math.ceil(words.tall(px()));
      },
      get clientHeight() {
        return room - parseFloat(pic.style.height) - parseFloat(pic.style.marginBottom);
      },
      get scrollWidth() {
        return Math.ceil(words.wide?.(px()) ?? 10);
      },
      clientWidth: 86,
      offsetHeight: 10,
      ownerDocument: { createRange: () => ({}) },
    };
    const got = fitText(text as unknown as HTMLElement, pic as unknown as HTMLElement, (step) => windows[step]!, sizes, least, under, wordsFirst);
    return { px: [...sizes, ...under][got.text], window: windows[got.art], fits: got.fits };
  };
  /** A face with 102 px, whose words take `lines` lines at every size, 1.25 of the size each, whatever the line height asked. */
  const fitted = (lines: number, least?: number, under: readonly number[] = []) => fitOf({ tall: (px) => lines * 1.25 * px }, 102, WINDOW, SIZES, least, under);

  it("cuts the picture before the words go under it", () => {
    // Four lines: 80 px at 16, 70 at 14, 60 at 12, 55 at 11, in a box of 48, 60, 72, 84 and 102 px.
    expect(fitted(4)).toEqual({ px: 11, window: 36, fits: true });
    expect(fitted(4, 14)).toEqual({ px: 14, window: 24, fits: true });
  });

  // Regression (the Beast's fresh player, 2026-12-22): at 1280 by 800 three upgraded cards' words needed a line more than
  // their box held at 11 px with no window, and the line was cut.
  it("words too tall at every size with the window gone go under the least size, and are not cut", () => {
    // Eight lines: 110 px at 11, in a box of 102 with no picture, and 100 at 10. Ten: 113 at the smallest.
    expect(fitted(8)).toEqual({ px: 11, window: 0, fits: false });
    expect([fitted(8, undefined, TEXT_LAST), fitted(8, 14, TEXT_LAST)]).toEqual(Array(2).fill({ px: 10, window: 0, fits: true }));
    expect(fitted(10, undefined, TEXT_LAST)).toEqual({ px: 9, window: 0, fits: false });
    expect(fitted(6, undefined, TEXT_LAST)).toEqual(fitted(6));
  });
});

