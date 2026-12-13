// A card face's fit is the same whatever the face was drawn with before it. Regression (the Mothlight pool's check,
// 2026-12-13): `fitText` tried each picture-window height but kept the window's bottom margin as drawn (6 px, none once
// the window is cut to nothing), so a face whose words fit only with the window cut flipped between the last two steps:
// drawn with no window, the step before measured as fitting; drawn with that step, it did not. Kindling in an eight-card
// hand at 1024 by 768 set its fit forever, and React stopped the page (error 185, a blank screen).

import { describe, expect, it } from "vitest";
import { ART_STEPS, TEXT_SIZES, fitText, windowGap } from "../src/ui/card/Card.tsx";

/** The window heights a face tries, largest first, ending with the window cut to nothing. */
const HEIGHTS = [40, 30, 20, 10, 0] as const;
/** The face's room for the window, its gap and the words. */
const ROOM = 100;
/** The words' height at every size: they fit only in 88 px. */
const WORDS = 88;

/** A face's picture window drawn with `gap` px under it, and its text box, which gets the room the window leaves. */
function face(gap: number): { readonly text: HTMLElement; readonly pic: HTMLElement } {
  const pic = { style: { height: "0px", marginBottom: `${gap}px` } } as unknown as HTMLElement;
  const room = () => ROOM - Number.parseFloat(pic.style.height) - Number.parseFloat(pic.style.marginBottom);
  const text = {
    style: { fontSize: "", lineHeight: "" },
    get clientHeight() {
      return room();
    },
    scrollHeight: WORDS,
    scrollWidth: 50,
    clientWidth: 50,
    offsetHeight: 0,
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }),
    ownerDocument: { createRange: () => ({ selectNodeContents: () => undefined, getClientRects: () => [] }) },
  } as unknown as HTMLElement;
  return { text, pic };
}

describe("a card face's fit", () => {
  it("is the same drawn with the window's gap or without it, so the face settles", () => {
    expect(HEIGHTS.length).toBe(ART_STEPS.length);
    const windowAt = (step: number) => HEIGHTS[step]!;
    const drawnWithGap = face(6);
    const drawnCut = face(0);
    const a = fitText(drawnWithGap.text, drawnWithGap.pic, windowAt);
    const b = fitText(drawnCut.text, drawnCut.pic, windowAt);
    expect(a).toEqual(b);
    // 10 px of window and its 6 px gap leave 84 px, under the words' 88: only the window cut to nothing fits.
    expect(a).toEqual({ text: TEXT_SIZES.length - 1, art: ART_STEPS.length - 1, fits: true });
  });

  it("puts the window back as it was drawn", () => {
    const drawn = face(6);
    drawn.pic.style.height = "20px";
    fitText(drawn.text, drawn.pic, (step) => HEIGHTS[step]!);
    expect(drawn.pic.style.height).toBe("20px");
    expect(drawn.pic.style.marginBottom).toBe("6px");
  });

  it("gives the gap only to a window that is drawn", () => {
    expect(windowGap(0)).toBe(0);
    expect(windowGap(10)).toBe(6);
  });
});
