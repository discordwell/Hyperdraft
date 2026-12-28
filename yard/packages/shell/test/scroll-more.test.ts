// The room a phone drawer's list gives up at its foot (ui/ScrollMore.tsx `footGiven`) settles, so the page that reads it on
// every render stops rendering. The browser half is gfx/input/rows.touch.spec.ts.

import { createElement, createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import type { StripTook } from "../src/ui/ScrollMore.tsx";
import { PHONE_STRIP, ScrollBack, ScrollMore, footGiven, onToWhole, onwards, seenWhole, stripStands } from "../src/ui/ScrollMore.tsx";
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
  it("settles where the list overflows, on the room that leaves no control cut", () => {
    const rooms = drawer([240], 600)(12);
    // The strip leaves 300 - PHONE_STRIP: the control at 240 shows less than a tap over it, so the foot goes up to it.
    expect(rooms.at(-1)).toBe(300 - PHONE_STRIP - 240);
    expect(new Set(rooms.slice(3)).size).toBe(1);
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

  it("goes once all of it is in sight, though the strip itself still takes some of the room", () => {
    let reads = 0;
    const holds = () => (reads++ < 8 ? 360 : 290);
    expect(strips((strip) => ({ h: 300 - (strip ? STRIP : 0), holds: holds() })).at(-1)).toBe(false);
  });
});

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
  const strip = () => (p.of("div").some((a) => "data-scroll-end" in a) ? "the end" : p.of("div").some((a) => "data-scroll-more" in a) ? "more below" : "none");
  const tells = async (type: string, now = el.scrollHeight) => {
    el.scrollHeight = now;
    await p.after(() => el.hears.get(type)?.forEach((on) => on({ type })));
  };
  // It goes where it is sent at once.
  Object.assign(el, { scrollTo: ({ top }: { top: number }) => void (el.scrollTop = Math.min(top, el.scrollHeight - 300)) });
  const presses = async () => {
    await p.clicked("data-control", {});
    await tells("scroll");
    return el.scrollTop;
  };
  return { strip, tells, presses };
}

describe("the strip under a list where a thing moves", () => {
  // Regression (a game's shop, 2026-12-24): "More below" stayed on a page with nothing below.
  it("goes once a thing that hung under the foot has landed", async () => {
    for (const end of ["animationend", "animationcancel", "transitionend"]) {
      const page = await list(420);
      expect(page.strip(), end).toBe("more below");
      await page.tells(end, 300);
      expect(page.strip(), end).toBe("none");
    }
  });
});

describe("the cue at the end of a list", () => {
  // Somebody new on a phone, 2026-12-28: an arrow for more below, and none for more above.
  it("leads back to where the list begins, but not by a tap that was meant to go on", async () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(5000), page = await list(500);
    expect([page.strip(), await page.presses(), page.strip()]).toEqual(["more below", 200, "the end"]);
    now.mockReturnValue(5200);
    expect(await page.presses()).toBe(200);
    now.mockReturnValue(6000);
    expect([await page.presses(), page.strip()]).toEqual([0, "more below"]);
    now.mockRestore();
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
            expect(shown <= 1 || shown >= l.foot - l.top - 4, `${talls.join()} in ${room} at ${at}: piece ${i} shows ${shown}`).toBe(true);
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

describe("a card under the foot of a list of whole pieces", () => {
  // Regression (a shop on a phone, 2026-12-25): it stood in whole sight and took no press until the list had been at rest for a while.
  it("takes a press as soon as the list brings it into sight", async () => {
    const ref = createRef<HTMLDivElement>(), rect = (top: number, height: number) => ({ top, bottom: top + height, height, left: 0, right: 100, width: 100 }) as DOMRect;
    const drawn = () =>
      createElement(StoreContext.Provider, { value: testStore().store as unknown as Store<GameShape> },
        createElement(BoxContext.Provider, { value: boxAt(1440, 900) }, createElement("div", { ref, style: { height: 300 } }), createElement(ScrollMore, { list: ref, name: "shop", pieces: "button" })));
    const p = await mounted(drawn());
    const el = ref.current as unknown as { scrollTop: number; hears: Map<string, Set<(e: unknown) => void>> };
    const cards = [0, 210].map((top) => ({ style: {} as Record<string, string>, getBoundingClientRect: () => rect(top - el.scrollTop, 200) }));
    Object.assign(el, { clientTop: 0, clientHeight: 300, scrollTop: 0, scrollHeight: 510, getBoundingClientRect: () => rect(0, 300), querySelectorAll: () => cards });
    await p.after(() => p.draw(drawn()));
    expect(cards.map((c) => c.style["pointerEvents"])).toEqual(["", "none"]);
    el.scrollTop = 210;
    await p.after(() => el.hears.get("scroll")?.forEach((on) => on({ type: "scroll" })));
    expect(cards[1]!.style["pointerEvents"]).toBe("");
  });
});

describe("the way back up a list of whole pieces", () => {
  // Regression (a shop by thumb, 2026-12-27): the arrow at the list's head was a picture, and four presses on it did nothing.
  it("stands while there is more above, and each press goes up by what is whole there, to the list's very top", async () => {
    const ref = createRef<HTMLDivElement>(), rect = (top: number, height: number) => ({ top, bottom: top + height, height, left: 0, right: 100, width: 100 }) as DOMRect;
    const drawn = () => createElement(StoreContext.Provider, { value: testStore().store as unknown as Store<GameShape> }, createElement("div", { ref, style: { height: 300 } }), createElement(ScrollBack, { list: ref, pieces: "button" }));
    const p = await mounted(drawn()), el = ref.current as unknown as { scrollTop: number; hears: Map<string, Set<(e: unknown) => void>> };
    // Four rows of 200, 10 apart, under words 30 high, in a list that shows 300 of them.
    const rows = [30, 240, 450, 660].map((top) => ({ getBoundingClientRect: () => rect(top - el.scrollTop, 200) }));
    const moves = (top: number) => p.after(() => { el.scrollTop = top; el.hears.get("scroll")?.forEach((on) => on({ type: "scroll" })); });
    let to = -1;
    Object.assign(el, { clientTop: 0, clientHeight: 300, scrollTop: 0, scrollHeight: 860, getBoundingClientRect: () => rect(0, 300), querySelectorAll: () => rows, scrollTo: ({ top }: { readonly top: number }) => void (to = top) });
    const back = () => p.pressable().find((k) => k.attrs.get("data-control") === "scroll-back");
    expect(back()).toBeUndefined();
    await moves(660);
    const went: number[] = [];
    while (back() !== undefined && went.length < 5) {
      await p.pressOn(back()!, "touch");
      went.push(to);
      await moves(to);
    }
    expect(went).toEqual([450, 240, 0]);
  });
});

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
});

/** 2026-12-28, somebody new at a desk: of a list of 15 lines the last was hidden, and no cue said so, for it held 2 px more than its room. */
it("a list too little over its room for a cue hides none of its pieces", () => {
  const lies = Array.from({ length: 15 }, (_, i) => ({ top: i * 42, foot: i * 42 + 42 })), holds = 15 * 42;
  for (const over of [0, 1, 2, 3, 4]) expect([stripStands({ scrollHeight: holds, clientHeight: holds - over }, false, 0, null, () => 0)[0], seenWhole(lies, 0, holds - over)]).toEqual([false, { top: 0, foot: 0, next: null }]);
});
