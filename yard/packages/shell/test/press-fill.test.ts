// The control he pressed fills as what it leads to comes over the line (src/ui/press-fill.ts).

import { describe, expect, it } from "vitest";
import type { Part } from "../src/ui/press-fill.ts";
import { FILLS, FILLS_AFTER_MS, FIRST, fillPress, shareHere, wayThere } from "../src/ui/press-fill.ts";

/** How far a control is bright with so much here: a first piece is so before anything is. */
const at = (share: number): number => Math.round((FIRST + (1 - FIRST) * share) * 100) / 100;

/** A control, how far it is bright, 0 to 1, or null where nothing of it fills. */
function control() {
  const marks = new Set<string>(), style: Record<string, unknown> = { removeProperty: (name: string) => name === "mask" && Object.keys(style).forEach((k) => k.startsWith("mask") && delete style[k]) };
  const it = { style, setAttribute: (name: string) => void marks.add(name), removeAttribute: (name: string) => void marks.delete(name) } as unknown as HTMLElement;
  return { it, marks, bright: () => (style["maskImage"] === undefined ? null : Math.round((Number(/#000f ([\d.]+)%/.exec(style["maskImage"] as string)![1]) - 40) * 5) / 100) };
}

/** A page's time, which goes on by a picture of 16 ms at a time. */
function time(can = true) {
  let at = 0, next: (() => void)[] = [];
  return {
    world: { now: () => at, frame: (then: () => void) => void next.push(then), can: () => can },
    pass: (ms: number) => {
      for (const end = at + ms; at < end; ) {
        at += 16;
        for (const f of next.splice(0)) f();
      }
    },
    now: () => at,
    waits: () => next.length,
  };
}

describe("the control he pressed", () => {
  it("is as it was where the page it leads to comes at once, and fills on a line that takes its time", () => {
    const { world, pass } = time(), it = control();
    let done = 0.2;
    const { whole, ends } = fillPress(() => it.it, () => done, world);
    pass(FILLS_AFTER_MS - 32);
    expect([it.bright(), it.marks.size]).toEqual([null, 0]);
    pass(2000);
    // What was here as he pressed is no part of what he waits for.
    expect([it.bright(), [...it.marks]]).toEqual([at(0), [FILLS]]);
    done = 0.6;
    pass(2000);
    expect(it.bright()).toBe(at(0.5));
    // It never goes back.
    done = 0.4;
    pass(2000);
    expect(it.bright()).toBe(at(0.5));
    done = 1;
    pass(3000);
    expect(it.bright()).toBe(1);
    // It stands as it was, and is still what says that the page is on its way: no line at the page's foot comes back for a moment.
    whole();
    pass(200);
    expect([it.bright(), it.marks.size]).toEqual([null, 1]);
    ends();
    expect(it.marks.size).toBe(0);
  });

  it("goes on filling on a page drawn anew, and ends with that page", () => {
    const { world, pass, waits } = time(), [was, is] = [control(), control()];
    let on: HTMLElement | null = was.it;
    const { ends } = fillPress(() => on, () => 0, world);
    pass(1000);
    on = null;
    pass(100);
    on = is.it;
    pass(100);
    expect([was.bright(), was.marks.size, is.bright(), is.marks.size]).toEqual([null, 0, at(0), 1]);
    ends();
    pass(32);
    expect([is.marks.size, waits()]).toEqual([0, 0]);
  });

  it("stays as it is in a browser that would cut its glow off", () => {
    const { world, pass } = time(false), it = control();
    const { ends } = fillPress(() => it.it, () => 0.5, world);
    pass(2000);
    ends();
    expect([it.bright(), it.marks.size]).toEqual([null, 0]);
  });
});

describe("how much of the files is here", () => {
  const parts = (...at: readonly (number | null)[]): Part[] => [100, 200, 300].map((kb, i) => ({ kb, at: at[i] ?? null }));
  const share = (of: readonly Part[], now: number, ms = 6000): number => Math.round(shareHere(of, 0, now, ms) * 1000) / 1000;

  it("goes by how long all of them are thought to take until the first is here, and never past that one", () => {
    expect([share(parts(), 0), share(parts(), 1500), share(parts(), 9000)]).toEqual([0, 0.25, Math.round((0.97 * 300 * 1000) / 600) / 1000]);
  });

  it("has each file as far as the longest that is here, for they share the line, and goes on at that pace to the next", () => {
    const one = parts(1000);
    // 100 KB of each in a second.
    expect([share(one, 1000), share(one, 1500), share(one, 9000)]).toEqual([0.5, 0.75, Math.round((100 + 0.97 * 400) / 0.6) / 1000]);
    expect(share(parts(1000, 1900), 1900)).toBe(0.833);
  });

  it("is all of it once the last is here, and tells nothing of files whose weight nobody knows", () => {
    expect(share(parts(1000, 1900, 2500), 2500)).toBe(1);
    expect(shareHere([{ kb: 0, at: null }], 0, 500, 0)).toBe(0);
    expect(shareHere([], 0, 500, 0)).toBe(1);
  });
});

describe("the way from his press to the page it leads to", () => {
  it("is the script's files, then its start, then what that page is drawn with", () => {
    let now = 0, here = 0.5;
    const way = wayThere(() => now), done = () => Math.round(way.done() * 100) / 100;
    expect(done()).toBe(0);
    way.files(() => here);
    expect(done()).toBe(0.35);
    here = 1;
    expect(done()).toBe(0.7);
    // Nothing tells how far a script has read itself: time does, and never past where that ends.
    now = 60_000;
    expect(done()).toBe(0.8);
    way.lacks(4);
    expect(done()).toBe(0.8);
    way.lacks(1);
    expect(done()).toBe(0.95);
    // One thing it shows may ask for another.
    way.lacks(2);
    expect(done()).toBe(0.95);
    way.lacks(0);
    expect(done()).toBe(1);
  });

  it("tells what gives the share when the script stands, whose own files are here then", () => {
    let own = 0.5;
    const way = wayThere(() => 0), done = () => Math.round(way.done() * 100) / 100;
    // Half of it is the script's own, the other half a file the page needs besides, a quarter of which is here.
    way.files((stands) => (stands ? 1 : own) * 0.5 + 0.25 * 0.5);
    expect(done()).toBe(0.26);
    way.lacks(2);
    expect(done()).toBe(0.54);
    own = 1;
    expect(done()).toBe(0.54);
  });

  it("goes on by time where the page waits for one thing alone", () => {
    let now = 0;
    const way = wayThere(() => now);
    way.lacks(1);
    now = 2500;
    way.lacks(1);
    expect(way.done()).toBeGreaterThan(0.9);
    expect(way.done()).toBeLessThan(1);
  });
});
