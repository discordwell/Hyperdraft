// The room a phone drawer's list gives up at its foot (ui/ScrollMore.tsx `footGiven`) settles, so the page that reads it on
// every render stops rendering. The browser half is gfx/input/scroll-more.touch.spec.ts.

import { createElement, createRef } from "react";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import type { StripTook } from "../src/ui/ScrollMore.tsx";
import { PHONE_STRIP, ScrollMore, footGiven, stripStands } from "../src/ui/ScrollMore.tsx";
import { boxAt, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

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
    const el = ref.current as unknown as { clientHeight: number; scrollHeight: number; scrollTop: number; hears: Map<string, (e: unknown) => void> };
    Object.assign(el, { clientHeight: 300, scrollTop: 0, scrollHeight: holds });
    await p.after(() => p.draw(drawn()));
    const strip = () => (p.of("div").some((a) => "data-scroll-more" in a) ? "more below" : p.of("div").some((a) => "data-scroll-end" in a) ? "the end" : "none");
    return { strip, tells: async (type: string, now: number) => {
      el.scrollHeight = now;
      await p.after(() => el.hears.get(type)?.({ type }));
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
