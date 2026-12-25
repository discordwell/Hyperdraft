// The room a phone drawer's list gives up at its foot (ui/ScrollMore.tsx `footGiven`) settles, so the page that reads it on
// every render stops rendering. The browser half is gfx/input/scroll-more.touch.spec.ts.

import { createElement, createRef } from "react";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import type { StripTook } from "../src/ui/ScrollMore.tsx";
import { PHONE_STRIP, ScrollMore, footGiven, onToWhole, onwards, seenWhole, stripStands } from "../src/ui/ScrollMore.tsx";
import { boxAt, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

/**
 * A list 300 px tall in its drawer whose controls stand at `tops`, 44 px tall; `holds`: what the list scrolls over; `k`:
 * how large the page is drawn on its window.
 */
function drawer(tops: readonly number[], holds: number, k = 1) {
  const room = 300;
  const rect = (y: number, h: number) => ({ top: k * y, bottom: k * (y + h), height: k * h }) as DOMRect;
  /** The list as it lies with the strip drawn or not, and `given` px of room over it. */
  const laid = (strip: boolean, given: number) => {
    const h = room - (strip ? PHONE_STRIP + given : 0);
    return { h, el: { offsetHeight: h, getBoundingClientRect: () => rect(0, h), querySelectorAll: () => tops.map((top) => ({ getBoundingClientRect: () => rect(top, 44) })) } as unknown as HTMLElement };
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
    for (const top of [260, 270, 280, 290, 299]) expect(drawer([top], 300)(12), `a control at ${top}`).toEqual(Array(12).fill(0));
  });
  it("settles where the list overflows, on the room that leaves no control cut", () => {
    const rooms = drawer([240], 600)(12);
    // The strip leaves 300 - PHONE_STRIP: the control at 240 shows less than a tap over it, so the foot goes up to it.
    expect(rooms.at(-1)).toBe(300 - PHONE_STRIP - 240);
    expect(new Set(rooms.slice(3)).size).toBe(1);
  });
  // Regression (a settings list at 800 by 360, 2026-12-23): 5 px of the next row's flaps stood over the strip, which had been
  // read while they opened, less than half as high as they are.
  it("goes by how high a control is, and not by how it is drawn while it opens", () => {
    const [room, top] = [300 - PHONE_STRIP, 225];
    const drawn = (share: number) => ({ offsetHeight: 44, getBoundingClientRect: () => ({ top: top + 22 * (1 - share), bottom: top + 22 * (1 + share), height: 44 * share }) });
    const list = (share: number) => ({ offsetHeight: room, getBoundingClientRect: () => ({ top: 0, bottom: room, height: room }), querySelectorAll: () => [drawn(share)] }) as unknown as HTMLElement;
    expect(footGiven(list(0.42), 0, true)).toBe(footGiven(list(1), 0, true));
    expect(footGiven(list(1), 0, true)).toBe(room - top);
  });
  // Regression (Last Train's settings at 667 by 375, 2026-12-23): on a phone smaller than the page's own box, which draws it
  // smaller, the room went round until React stopped the page (error 185, a blank page).
  it("is the same room on a window that draws the page smaller or larger", () => {
    for (const k of [0.75, 0.8, 0.937, 1.04, 1.3])
      for (let top = 190; top < 300; top++) {
        const tops = [top - 60, top, top + 9, top + 52];
        const rooms = drawer(tops, 600, k)(12);
        expect(new Set(rooms.slice(3)).size, `controls from ${top}, drawn at ${k}: ${rooms.join(" ")}`).toBe(1);
        expect(rooms.at(-1), `controls from ${top}, drawn at ${k}`).toBe(drawer(tops, 600)(12).at(-1));
      }
  });
  // Regression (a stranger's phone, 844 by 390, 2026-12-24): a settings list in a run, its rows as they stood there. The foot was
  // left where 14 px of the TEXT row's buttons showed, and the arrow to go on by stood where the rest of LARGEST would be.
  it("cuts as little as may be where it cannot help cutting one of two columns' controls", () => {
    const left = [6, 61, 116, 170, 225], right = [6, 67, 129, 184, 239];
    for (const room of [277, 270, 262, 250, 236]) {
      const el = { offsetHeight: room, getBoundingClientRect: () => ({ top: 0, bottom: room, height: room }), querySelectorAll: () => [...left, ...right].map((top) => ({ offsetHeight: 47, getBoundingClientRect: () => ({ top, bottom: top + 47, height: 47 }) })) } as unknown as HTMLElement;
      const foot = room - footGiven(el, 0, true), cut = [...left, ...right].filter((top) => top < foot && top + 47 > foot).map((top) => foot - top);
      expect(Math.min(47, ...cut), `${room} px, cut at ${foot}`).toBeGreaterThanOrEqual(23);
      expect(foot, `${room} px`).toBeGreaterThanOrEqual(0.8 * room);
    }
  });
  // Regression (a settings list at 712 by 300, 2026-12-24): two columns whose rows stand by halves beside one another; each
  // control let go cut one of the other column's, and the list showed one row over an empty board.
  it("leaves most of the list in sight where two columns' controls stand by halves beside one another", () => {
    for (let step = 46; step < 60; step++) {
      const tops = Array.from({ length: 24 }, (_, i) => (i * step) / 2), rooms = drawer(tops, 12 * step)(12);
      expect(new Set(rooms.slice(3)).size, `rows ${step} apart`).toBe(1);
      expect(300 - PHONE_STRIP - rooms.at(-1)!, `rows ${step} apart`).toBeGreaterThanOrEqual(0.7 * (300 - PHONE_STRIP));
    }
  });
});

/** A list `room` px tall over its strip, of rows two abreast and as tall as the taller of each two, in a page drawn `k` times as large; what it shows as it is read and pressed. */
function words(tall: readonly number[], room: number, k = 1) {
  const tops = tall.map((_, i) => tall.slice(0, i).reduce((a, b) => a + b, 0));
  const holds = tall.reduce((a, b) => a + b, 0);
  let [at, given] = [0, 0];
  const el = {
    get offsetHeight() { return room - given; },
    get clientHeight() { return room - given; },
    get scrollTop() { return at; },
    scrollHeight: holds,
    getBoundingClientRect: () => ({ top: 0, bottom: k * (room - given), height: k * (room - given) }),
    querySelectorAll: () => tall.flatMap((h, i) => [0, 1].map(() => ({ getBoundingClientRect: () => ({ top: k * (tops[i]! - at), bottom: k * (tops[i]! - at + h), height: k * h }) }))),
  } as unknown as HTMLElement;
  const shown = () => tall.flatMap((h, i) => (tops[i]! < at + room - given - 0.5 && tops[i]! + h > at + 0.5 ? [{ row: i, whole: tops[i]! > at - 0.5 && tops[i]! + h < at + room - given + 1 }] : []));
  return {
    shown,
    read: () => (given = footGiven(el, given, true, "row")),
    press: () => {
      const { to, room: left } = onToWhole(el, given, "row");
      [at, given] = [to, left];
    },
    ended: () => at >= holds - room - 0.5,
  };
}

describe("a list of rows that are never cut", () => {
  const TALL = [42, 80, 101, 101, 122, 80, 80, 59, 101, 80, 42, 42, 80, 122, 59, 80];
  // Regression (the rules' list of words, 2026-12-23): it ended in the middle of a sentence each time it opened.
  it.each([[571, 1], [571, 1.0378], [340, 0.9]])("shows whole ones alone as it opens and wherever a press leads, and leaves none out: %d px, drawn at %d", (room, k) => {
    const list = words(TALL, room, k);
    expect(list.read()).toBe(list.read());
    const seen = new Set<number>();
    for (let presses = 0; ; presses++) {
      expect(presses).toBeLessThan(TALL.length);
      const now = list.shown();
      // At its end it stands on its last row, whatever the first is cut by.
      expect(now.slice(list.ended() ? 1 : 0).filter((r) => !r.whole)).toEqual([]);
      for (const r of now) if (r.whole) seen.add(r.row);
      if (list.ended()) break;
      list.press();
    }
    expect(seen.size).toBe(TALL.length);
  });
  it("is cut like any other where whole ones alone would leave much of it empty, and is gone through in as few presses", () => {
    expect(words([100, 200, 300], 200).read()).toBe(0);
    const holds = TALL.reduce((a, b) => a + b, 0);
    for (const room of [150, 180, 212, 248, 278]) {
      const list = words(TALL, room);
      list.read();
      let presses = 0;
      for (; !list.ended(); presses++) list.press();
      expect(presses, `${room} px`).toBeLessThanOrEqual(Math.ceil((holds - room) / (0.8 * room)) + 1);
    }
  });
});

/** The strip under a list, render after render, as the component reads it; `tall(strip)`: the list's height and its content's with the strip drawn or not. */
function strips(tall: (strip: boolean) => { readonly h: number; readonly holds: number }): boolean[] {
  let strip = false;
  let took: StripTook = null;
  return Array.from({ length: 12 }, () => {
    const { h, holds } = tall(strip);
    [strip, took] = stripStands({ clientHeight: h, scrollHeight: holds }, strip, 0, took, () => tall(false).holds - tall(false).h);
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

describe("the strip under a list where a thing moves", () => {
  /** A page's list, 300 px tall, that holds `holds` px at first; what its strip is, and what happens in it. */
  async function list(holds: number) {
    const ref = createRef<HTMLDivElement>();
    const drawn = () =>
      createElement(StoreContext.Provider, { value: testStore().store as unknown as Store<GameShape> },
        createElement(BoxContext.Provider, { value: boxAt(1440, 900) }, createElement("div", { ref }), createElement(ScrollMore, { list: ref, name: "sale" })));
    const p = await mounted(drawn());
    const el = ref.current as unknown as { clientHeight: number; scrollHeight: number; scrollTop: number; hears: Map<string, Set<(e: unknown) => void>> };
    Object.assign(el, { clientHeight: 300, scrollTop: 0, scrollHeight: holds });
    await p.after(() => p.draw(drawn()));
    const strip = () => (p.of("div").some((a) => "data-scroll-more" in a) ? "more below" : p.of("div").some((a) => "data-scroll-end" in a) ? "the end" : "none");
    return { strip, tells: async (type: string, now: number) => {
      el.scrollHeight = now;
      await p.after(() => el.hears.get(type)?.forEach((on) => on({ type })));
    } };
  }
  // Regression (a game's shop, 2026-12-24): "More below" stayed on a page with nothing below.
  it("goes once a thing that hung under the foot has landed", async () => {
    for (const end of ["animationend", "animationcancel", "transitionend"]) {
      const page = await list(420);
      expect(page.strip(), end).toBe("more below");
      await page.tells(end, 300);
      expect(page.strip(), end).toBe("none");
    }
  });
  it("stays where there is more below when a thing has landed, and does not come for one that grew in its place", async () => {
    const long = await list(900);
    await long.tells("animationend", 900);
    expect(long.strip()).toBe("more below");
    const short = await list(300);
    await short.tells("transitionend", 310);
    expect(short.strip()).toBe("none");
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

/** A list `tall` px high, drawn at `k`, with rows of cards `row` px high and `down` px from one to the next, scrolled to `at`. */
function cards(tall: number, rows: number, row: number, down: number, k = 1) {
  let at = 0;
  const rect = (y: number, h: number) => ({ top: 100 + k * y, bottom: 100 + k * (y + h), height: k * h }) as DOMRect;
  const all = Array.from({ length: rows }, (_, i) => ({ getBoundingClientRect: () => rect(4 + i * down - at, row) }));
  const el = { clientHeight: tall, offsetHeight: tall, clientTop: 0, get scrollTop() { return at; }, getBoundingClientRect: () => rect(0, tall), querySelectorAll: () => all } as unknown as HTMLElement;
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
  it("goes on by most of a screen where a row is higher than the list, and where there is nothing to go by", () => {
    const next = cards(200, 3, 300, 320);
    next();
    expect(next()).toEqual([]);
    expect(onwards({ clientHeight: 300, offsetHeight: 300, clientTop: 0, scrollTop: 0, getBoundingClientRect: () => ({ top: 0, height: 300 }), querySelectorAll: () => [], children: [] } as unknown as HTMLElement)).toBe(240);
  });
});
