// The room a phone drawer's list gives up at its foot (ui/ScrollMore.tsx `footGiven`) settles, so the page that reads it on
// every render stops rendering. The browser half is gfx/input/scroll-more.touch.spec.ts.

import { describe, expect, it } from "vitest";
import type { StripTook } from "../src/ui/ScrollMore.tsx";
import { PHONE_STRIP, footGiven, onwards, stripStands } from "../src/ui/ScrollMore.tsx";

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

/** A list `tall` px high, drawn at `k`, with rows of cards `row` px high and `down` px from one to the next, scrolled to `at`. */
function cards(tall: number, rows: number, row: number, down: number, k = 1) {
  let at = 0;
  const rect = (y: number, h: number) => ({ top: 100 + k * y, bottom: 100 + k * (y + h), height: k * h }) as DOMRect;
  const all = Array.from({ length: rows }, (_, i) => ({ getBoundingClientRect: () => rect(4 + i * down - at, row) }));
  const el = { clientHeight: tall, offsetHeight: tall, getBoundingClientRect: () => rect(0, tall), querySelectorAll: () => all } as unknown as HTMLElement;
  const most = Math.max(0, 4 + rows * down - tall);
  /** The rows that stand whole, and then a press on the cue. */
  return () => {
    const whole = Array.from({ length: rows }, (_, i) => i + 1).filter((n) => 4 + (n - 1) * down >= at && 4 + (n - 1) * down + row <= at + tall);
    at = Math.min(most, at + onwards(el));
    return whole;
  };
}

describe("a press on the cue that more is below", () => {
  // Regression (played by a machine at 1440 by 900, 2026-12-24): 26 cards in six rows, three to a screen, took three screens.
  it("goes on by whole rows of cards, each seen whole and none passed over", () => {
    for (const k of [1, 0.8]) {
      const next = cards(788, 6, 244, 262, k);
      expect([next(), next()], `drawn at ${k}`).toEqual([[1, 2, 3], [4, 5, 6]]);
    }
    const phone = cards(290, 5, 224, 236);
    expect(Array.from({ length: 5 }, phone)).toEqual([[1], [2], [3], [4], [5]]);
  });
  it("goes on by most of a screen where a row is higher than the list, and where there are no cards", () => {
    const next = cards(200, 3, 300, 320);
    next();
    expect(next()).toEqual([]);
    expect(onwards({ clientHeight: 300, offsetHeight: 300, getBoundingClientRect: () => ({ top: 0, height: 300 }), querySelectorAll: () => [] } as unknown as HTMLElement)).toBe(240);
  });
});
