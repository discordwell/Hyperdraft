// The room a phone drawer's list gives up at its foot (ui/ScrollMore.tsx `footGiven`) settles, so the page that reads it on
// every render stops rendering. The browser half is gfx/input/scroll-more.touch.spec.ts.

import { describe, expect, it } from "vitest";
import type { StripTook } from "../src/ui/ScrollMore.tsx";
import { PHONE_STRIP, footGiven, seenWhole, stripStands } from "../src/ui/ScrollMore.tsx";

/** A list 300 px tall in its drawer whose one control stands at `top`, 44 px tall; `holds`: what the list scrolls over; `scale`: how large the window draws the page. */
function drawer(top: number, holds: number, scale = 1) {
  const room = 300;
  const rect = (y: number, h: number) => ({ top: y * scale, bottom: (y + h) * scale, height: h * scale }) as DOMRect;
  /** The list as it lies with the strip drawn or not, and `given` px of room over it. */
  const laid = (strip: boolean, given: number) => {
    const h = room - (strip ? PHONE_STRIP + given : 0);
    return { h, el: { offsetHeight: h, getBoundingClientRect: () => rect(0, h), querySelectorAll: () => [{ getBoundingClientRect: () => rect(top, 44) }] } as unknown as HTMLElement };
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
  // Regression (2026-12-24): the deck's drawer in a fight went blank on a phone of 667 by 331, where the page is drawn at 0.94.
  it("settles wherever the control stands, on a phone that draws the page smaller or larger than it is", () => {
    for (const scale of [0.898, 0.937, 1, 1.07])
      for (let top = 200; top < 300; top++) {
        const rooms = drawer(top, 600, scale)(16);
        expect(new Set(rooms.slice(4)).size, `a control at ${top}, drawn at ${scale}`).toBe(1);
        const foot = 300 - PHONE_STRIP - rooms.at(-1)!;
        expect(top >= foot || top + 44 <= foot + 1 || foot - top >= 43, `a control at ${top} cut at ${foot}, drawn at ${scale}`).toBe(true);
      }
  });
});

/** The strip under a list, render after render, as the component reads it; `tall(strip)`: the list's height and its content's with the strip drawn or not. */
function strips(tall: (strip: boolean) => { readonly h: number; readonly holds: number }): boolean[] {
  let strip = false;
  let took: StripTook = { bare: 0 };
  return Array.from({ length: 12 }, () => {
    const { h, holds } = tall(strip);
    [strip, took] = stripStands({ clientHeight: h, scrollHeight: holds }, strip, 0, took);
    return strip;
  });
}

describe("the strip under a list that scrolls", () => {
  const settled = (all: readonly boolean[]): boolean | "comes and goes" => (new Set(all.slice(2)).size === 1 ? all.at(-1)! : "comes and goes");
  const STRIP = 44;
  it("stands under a list that gives it its room while that overflows without it, and not under one that fits", () => {
    for (const [holds, stands] of [[290, false], [304, false], [305, true], [330, true], [900, true]] as const) expect(settled(strips((strip) => ({ h: 300 - (strip ? STRIP : 0), holds }))), `${holds} in 300`).toBe(stands);
  });
  // Regression (2026-12-23): a page that sells cards went blank, a price hung out under its last card.
  it("settles under a list no taller than what it holds, with something hung out of it", () => {
    for (const out of [5, 20, 44, 45]) {
      expect(settled(strips(() => ({ h: 200, holds: 200 + out }))), `${out} px out, room to spare`).toBe(true);
      // Its room ends 20 px under it, so the strip takes the rest of its own height from it.
      expect(settled(strips((strip) => ({ h: 200 - (strip ? STRIP - 20 : 0), holds: 200 + out }))), `${out} px out, some room`).toBe(true);
      // What it holds is as tall as the list, whatever that is.
      expect(settled(strips((strip) => ({ h: 300 - (strip ? STRIP : 0), holds: 300 - (strip ? STRIP : 0) + out }))), `${out} px out, as tall as its room`).toBe(true);
    }
  });
});

describe("a list whose pieces are seen whole", () => {
  // Regression (a stall by finger, 2026-12-24, at 667 by 331): the list of her cards ended in the middle of a card's sentence.
  it("shows none of them cut wherever it rests, and its arrow goes to each in turn until the last is seen", () => {
    for (const talls of [[94, 110, 92, 128, 74], [60, 110, 60, 110], [92, 92, 92, 92, 92], [92]]) {
      const lies = talls.reduce<{ top: number; foot: number }[]>((all, tall) => [...all, { top: (all.at(-1)?.foot ?? -6) + 6, foot: (all.at(-1)?.foot ?? -6) + 6 + tall }], []);
      const end = lies.at(-1)!.foot;
      for (let room = 130; room <= end; room++) {
        const seen = new Set<number>();
        for (let at = 0, presses = 0; ; presses++) {
          const { top, foot, next } = seenWhole(lies, at, room), from = at + top, to = at + room - foot;
          lies.forEach((l, i) => {
            const shown = Math.min(l.foot, to) - Math.max(l.top, from);
            expect(shown <= 1 || shown >= l.foot - l.top - 1, `${talls.join()} in ${room} at ${at}: piece ${i} shows ${shown}`).toBe(true);
            if (shown > 1) seen.add(i);
          });
          if (next === null) break;
          expect(next, `${talls.join()} in ${room} at ${at}`).toBeGreaterThan(at);
          expect(presses).toBeLessThan(lies.length);
          at = Math.min(next, end - room);
        }
        expect([...seen].sort(), `${talls.join()} in ${room}`).toEqual(lies.map((_, i) => i));
      }
    }
  });

  it("shows a piece taller than the room as far as it goes", () => {
    expect(seenWhole([{ top: 0, foot: 200 }, { top: 206, foot: 300 }], 0, 150)).toEqual({ top: 0, foot: 0, next: null });
  });
});
