// A card face's words fit by the measure the checks make (ui/card/Card.tsx `wordsFit`, `wordsPast`). Regression (asks
// G2-fit-subpixel and G2-fit-input, the second game's G2, 2026-12-12): the fit read `scrollHeight` against
// `clientHeight`, both whole numbers, so Drystone Wall's words at 11 px stood 0.83 CSS px past their box and passed;
// `screen.clipping`, which reads the words' line boxes in window px, passed that face at 1920 by 1080 (0.99 px) and
// failed it at 2560 by 1440 (1.33 px). The fit now reads the same line boxes, in CSS px. The words as drawn, in the
// browser: gfx/input/fill.spec.ts and gfx/input/names.spec.ts; the titles as drawn, gfx/input/titles.spec.ts.

import { describe, expect, it } from "vitest";
import { ART_STEPS, TEXT_LAST, TEXT_SIZES, WORDS_PAST_FIT, fitText, goesOn, linesOf, nameFits, windowGap, wordsAt, wordsFit, wordsPast } from "../src/ui/card/Card.tsx";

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

  // Regression (a newcomer with ten cards in hand, 2026-12-24): the last of six lines stood on the card's edge and read as cut off.
  it("stand clear of the card's edge where the game puts them first, and the picture gives the room", () => {
    const pic = { style: { height: "40px", marginBottom: "6px" } } as HTMLElement;
    const t = text(rect(0, 0, 100, 100), [], { ...WHOLE, scrollHeight: 0 });
    Object.defineProperties(t, {
      style: { value: { fontSize: "11px", lineHeight: "1.15" } },
      clientHeight: { get: () => 100 - parseFloat(pic.style.height) - parseFloat(pic.style.marginBottom) },
      scrollHeight: { get: () => 60 },
      firstElementChild: { value: { offsetHeight: 60 } },
    });
    const fit = (air: number) => fitText(t, pic, (step) => Math.max(0, 40 - step * 10), [11], 0, [], true, air);
    expect(fit(0)).toMatchObject({ art: 1, free: 4, fits: true });
    expect(fit(12)).toMatchObject({ art: 2, free: 14, fits: true });
    // Where even the whole face has less to spare, they stand in all of it, at the size they had.
    expect(fit(80)).toMatchObject({ text: 0, free: 40, fits: true });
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

// Regression (ask beast T7-name-slack, its T7 round 10): the title's fit stepped a name down while its whole numbers
// stood more than a pixel apart, and the walker calls a name cut when its words' line boxes stand more than 1 window px
// past its box (gfx/facts.ts `sidesPast`). The shop's upgraded Surprise! on a 96 px face stopped at 15 px with
// `scrollWidth` 74 against `clientWidth` 73, its words 1.44 px past, and `screen.clipping` failed the shop at 1440, 1920
// and 2560 wide. The fit now reads the walker's rects, in CSS px, against the face's own slack. That the card's fit
// steps on this rule is held in the browser (gfx/input/titles.spec.ts): with the whole numbers alone, only-skating's
// Crooked Grind on its shop and Pressure Flip on fight-aim stood cut a step short of their last at every size.
describe("a card's title against its box", () => {
  const TITLE = { scrollHeight: 20, clientHeight: 20, scrollWidth: 74, clientWidth: 73, offsetHeight: 20 };

  it("does not fit when its words stand 1.44 px past, though its whole numbers are within their pixel", () => {
    const t = text(rect(0, 0, 73, 20), [rect(0, 3, 74.44, 15)], TITLE);
    expect(t.scrollWidth <= t.clientWidth + 1, "the whole numbers alone").toBe(true);
    expect(wordsPast(t, "across")).toBeCloseTo(1.44, 2);
    expect(nameFits(t)).toBe(false);
  });

  it("fits within the face's slack, and is then no name the walker calls cut at any size of the grid", () => {
    for (const k of [0.906, 1, 1.188, 1.584]) {
      const at = (r: Rect): Rect => rect(r.left * k, r.top * k, r.width * k, r.height * k);
      const t = text(at(rect(0, 0, 73, 20)), [at(rect(0, 3, 73 + WORDS_PAST_FIT - 0.01, 15))], TITLE);
      expect(nameFits(t), `at ${k}`).toBe(true);
      // The walker's reading, in window px: past 1 is cut.
      expect(wordsPast(t, "across") * k, `at ${k}`).toBeLessThanOrEqual(1);
    }
  });

  it("is read at its sides alone, as the walker reads it, and by its whole numbers too", () => {
    expect(nameFits(text(rect(0, 0, 73, 20), [rect(0, 3, 60, 19)], TITLE))).toBe(true);
    expect(nameFits(text(rect(0, 0, 73, 20), [rect(-0.5, 3, 60, 15)], TITLE))).toBe(false);
    expect(nameFits(text(rect(0, 0, 73, 20), [rect(0, 3, 60, 15)], { ...TITLE, scrollWidth: 75 }))).toBe(false);
    expect(nameFits(text(rect(0, 0, 73, 20), [rect(0, 3, 60, 15)], { ...TITLE, scrollHeight: 22 }))).toBe(false);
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

// What the words leave blank is what the picture window grows into (`tallStep`): read with the window whole, whatever it
// is drawn at now. Read under the window as drawn, a taller window would leave less, be drawn whole again, leave more, and
// go between the two for ever (as the fit's steps once did, above).
describe("the height a face's words leave free", () => {
  const freeFrom = (lines: number, drawn: number) => {
    const pic = { style: { height: `${drawn}px`, marginBottom: `${windowGap(drawn)}px` } };
    const box = () => 100 - parseFloat(pic.style.height) - parseFloat(pic.style.marginBottom);
    const text = {
      style: { fontSize: "", lineHeight: "" },
      firstElementChild: { offsetHeight: lines * 13 },
      get scrollHeight() {
        return Math.max(box(), lines * 13);
      },
      get clientHeight() {
        return box();
      },
      scrollWidth: 10,
      clientWidth: 10,
      offsetHeight: 10,
      ownerDocument: { createRange: () => ({}) },
    };
    return fitText(text as unknown as HTMLElement, pic as unknown as HTMLElement, (step) => [40, 30, 20, 10, 0][step]!).free;
  };

  it("is the same from a window drawn whole and from one drawn taller", () => {
    // The whole window's box: 100 - 40 - 6 = 54.
    for (const drawn of [40, 47, 54]) expect([freeFrom(1, drawn), freeFrom(2, drawn), freeFrom(4, drawn)], `drawn ${drawn} px tall`).toEqual([41, 28, 2]);
  });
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
  it("leaves a face that fits over it as it was", () => {
    expect(fitted(2, 14)).toEqual(fitted(2));
  });
  // Regression (delve's Landslide+, 2026-12-22): words too long at 14 px with no picture at all lost their picture for
  // nothing and were drawn at 13.
  it("costs the picture nothing where even the whole of it cannot buy that size", () => {
    // Six lines: 105 px at 14, in a box of 102 with no picture; 83 at 11, in 84 with a quarter of it.
    expect(fitted(6)).toEqual({ px: 11, window: 12, fits: true });
    expect(fitted(6, 14)).toEqual(fitted(6));
    expect(fitted(8, 14)).toEqual(fitted(8));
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

  // Regression (photographs of whole runs, 2026-12-22): Surprise!+, the first card the Beast's players raise, stood in
  // the hand at 1728 by 934 with no picture, for the sake of 14 px words that needed 1 px more than half of it leaves.
  it("goes down a size or two before the picture goes, and no further than 12 px", () => {
    const hand = cut(68);
    const surprise = (px: number) => ({ 16: 149, 15: 140, 14: 115, 13: 92 })[px] ?? 85;
    expect(fitOf({ tall: surprise }, 154, hand, TEXT_SIZES, 14)).toEqual({ px: 13, window: 51, fits: true });
    // Words that would have to go to 11 for it stay at 14, and the picture goes.
    const long = (px: number) => (px >= 14 ? 130 : px >= 12 ? 120 : 90);
    expect(fitOf({ tall: long }, 154, hand, TEXT_SIZES, 14)).toEqual({ px: 14, window: 17, fits: true });
  });

  it("keeps to it at the whole cost of the picture where a game asks for its words first", () => {
    const hand = cut(68);
    const surprise = (px: number) => ({ 16: 149, 15: 140, 14: 115, 13: 92 })[px] ?? 85;
    const fit = (tall: (px: number) => number, first?: boolean) => fitOf({ tall }, 154, hand, TEXT_SIZES, 14, [], first);
    expect(fit(surprise, true)).toEqual({ px: 14, window: 29, fits: true });
    expect(fit((px) => (px >= 14 ? 150 : 92), true)).toEqual({ px: 14, window: 0, fits: true });
    // A face that keeps half its picture at that size, and one no picture's height can buy it for, are as they were.
    for (const tall of [(px: number) => px * 5, (px: number) => (px >= 14 ? 160 : 92)]) expect(fit(tall, true)).toEqual(fit(tall));
  });

  // A game's lead, 2026-12-23: 18 of 342 faces stood at the smallest size with room for more once their picture went.
  it("goes down a size at a time with no picture, before the smallest, where a game asks for its words first", () => {
    const fit = (tall: Readonly<Record<number, number>>, first: boolean) => fitOf({ tall: (px) => tall[px] ?? 170 }, 154, cut(68), TEXT_SIZES, 14, [], first);
    const at13 = { 13: 150, 12: 140, 11: 90 }, at12 = { 13: 160, 12: 150, 11: 90 };
    expect([fit(at13, true), fit(at12, true)]).toEqual([{ px: 13, window: 0, fits: true }, { px: 12, window: 0, fits: true }]);
    for (const tall of [at13, at12]) expect(fit(tall, false)).toEqual({ px: 11, window: 51, fits: true });
  });

  // Regression (the Beast's cards builder, 2026-12-22): at 1280 by 800 twenty faces' words left their picture 24 px, and half
  // its window is 28: they stood with none.
  it("leaves a picture in the room just under half its window", () => {
    expect(fitOf({ tall: () => 80 }, 110, cut(55), TEXT_SIZES)).toEqual({ px: 11, window: 24, fits: true });
  });

  // Regression (photographs of whole runs, 2026-12-22): delve's Lamp Niche and Landslide stood in the trader's list, 96
  // px wide, as blank cards with one small line: too wide at 11 px, they had given up a picture that buys no width.
  it("costs the picture nothing where the words are too wide", () => {
    const line = (k: number): Words => ({ tall: (px) => px * 2.4, wide: (px) => px * k });
    // 90 px across at 11 in 86, and 82 at 10; then 98 at the smallest.
    expect(fitOf(line(8.2), 97, cut(43), TEXT_SIZES, undefined, TEXT_LAST)).toEqual({ px: 10, window: 43, fits: true });
    expect(fitOf(line(10.9), 97, cut(43), TEXT_SIZES, undefined, TEXT_LAST)).toEqual({ px: 9, window: 43, fits: false });
  });
});

/** A stand-in for a face of 154 px whose first thing has these boxes, each as many times as wide as its letters are tall; past the face, they break into a line each. */
function face(parts: readonly number[]): { readonly text: HTMLElement; readonly first: () => number } {
  let first = 0;
  const boxes = (): Rect[] => {
    const wide = parts.reduce((a, b) => a + b, 0) * first > 154;
    return parts.map((w, i) => (wide ? rect(0, i * 1.1 * first, w * first, 1.2 * first) : rect(parts.slice(0, i).reduce((a, b) => a + b, 0) * first, 0, w * first, 1.2 * first)));
  };
  const words = { querySelector: (s: string) => (s === ".card-first" ? { textContent: "Guard hits", getClientRects: boxes } : null), getBoundingClientRect: () => rect(0, 0, 154, 60), offsetHeight: 60 };
  const text = {
    ...WHOLE, clientWidth: 154, scrollWidth: 154, offsetWidth: 154, firstElementChild: words, querySelector: words.querySelector, toggleAttribute: () => undefined,
    style: { fontSize: "", setProperty: (_: string, v: string) => (first = parseFloat(v)) }, getBoundingClientRect: () => rect(0, 0, 154, 60),
    ownerDocument: { createRange: () => ({ selectNodeContents: () => undefined, getClientRects: () => [] }) },
  };
  return { text: text as unknown as HTMLElement, first: () => first };
}

describe("the first thing a card does", () => {
  it("is as large as it may be where a word in it is explained: two boxes side by side are one line", () => {
    expect(wordsAt(face([2.1, 1.7]).text, 17, 24 / 17)?.first).toBe(24);
    // Wider than the face at that size, it breaks, and steps down until it stands on one.
    expect(wordsAt(face([4, 3]).text, 17, 24 / 17)?.first).toBe(21.1);
  });
  it("a larger number and a raised sign are on the line of their words, and a word under them is not", () => {
    const line = [{ top: 805, bottom: 829 }, { top: 799, bottom: 834 }, { top: 796, bottom: 806 }];
    expect([linesOf([]), linesOf(line.slice(0, 1)), linesOf(line), linesOf([...line, { top: 828, bottom: 844 }])]).toEqual([0, 1, 1, 2]);
  });
  it("has its sentence go on beside it, explained words and all, and not where that would break", () => {
    const beside = (...on: readonly Rect[]) => {
      const box = (rects: readonly Rect[]) => ({ getClientRects: () => rects }), first = box([rect(0, 0, 66, 29)]);
      return goesOn({ querySelector: (s: string) => (s === ".card-first" ? first : box(on)) } as unknown as HTMLElement);
    };
    expect([beside(rect(71, 8, 16, 20)), beside(rect(71, 8, 16, 20), rect(87, 8, 20, 20), rect(107, 8, 18, 20))]).toEqual([true, true]);
    expect([beside(rect(71, 8, 60, 20), rect(0, 30, 40, 20)), beside(rect(0, 30, 16, 20), rect(16, 30, 20, 20))]).toEqual([false, false]);
  });
});
