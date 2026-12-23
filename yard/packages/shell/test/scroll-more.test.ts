// The room a phone drawer's list gives up at its foot (ui/ScrollMore.tsx `footGiven`) settles, so the page that reads it on
// every render stops rendering. The browser half is gfx/input/scroll-more.touch.spec.ts.

import { describe, expect, it } from "vitest";
import { PHONE_STRIP, footGiven } from "../src/ui/ScrollMore.tsx";

/** A list 300 px tall in its drawer whose one control stands at `top`, 44 px tall; `holds`: what the list scrolls over. */
function drawer(top: number, holds: number) {
  const room = 300;
  const rect = (y: number, h: number) => ({ top: y, bottom: y + h, height: h }) as DOMRect;
  /** The list as it lies with the strip drawn or not, and `given` px of room over it. */
  const laid = (strip: boolean, given: number) => {
    const h = room - (strip ? PHONE_STRIP + given : 0);
    return { h, el: { getBoundingClientRect: () => rect(0, h), querySelectorAll: () => [{ getBoundingClientRect: () => rect(top, 44) }] } as unknown as HTMLElement };
  };
  /** The rooms given, render after render, as the component reads them: the strip is drawn while the list overflows. */
  return (renders: number): number[] => {
    let given = 0;
    let strip = false;
    const out: number[] = [];
    for (let i = 0; i < renders; i++) {
      const { el, h } = laid(strip, given);
      const next = footGiven(el, given, strip);
      strip = holds - h - (strip ? PHONE_STRIP + given : 0) > 4;
      given = next;
      out.push(given);
    }
    return out;
  };
}

describe("the room a drawer's list gives up at its foot", () => {
  // Regression (delve-wiki, 2026-12-21): the deck's drawer in a fight went blank at 932x430 with Names on.
  it("is none where the list draws no strip, whatever control crosses its foot", () => {
    for (const top of [260, 270, 280, 290, 299]) expect(drawer(top, 300)(12), `a control at ${top}`).toEqual(Array(12).fill(0));
  });
  it("settles where the list overflows, on the room that leaves no control cut", () => {
    const rooms = drawer(240, 600)(12);
    // The strip leaves 300 - PHONE_STRIP: the control at 240 shows less than a tap over it, so the foot goes up to it.
    expect(rooms.at(-1)).toBe(300 - PHONE_STRIP - 240);
    expect(new Set(rooms.slice(3)).size).toBe(1);
  });
});
