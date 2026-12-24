// What is heard of a place while she does nothing: one small sound at a time, 8 to 15 seconds apart at a stop and 14 to 30 on
// the slope and in a hunt, never the same twice running, quieter than a button, and none while the page is out of sight.

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { sequence } from "../skin/palette.ts";
import { MURMURS } from "./cues.ts";
import { HEARD_AT, type Heard, PACE, type PlaceKind, murmurs, utter } from "./murmurs.ts";
import { PATCHES } from "./patches.ts";

const KINDS = Object.keys(HEARD_AT) as PlaceKind[];

describe("a place is heard", () => {
  test("each sound of a place is one of the murmurs, and each murmur is heard somewhere", () => {
    expect(new Set(KINDS.flatMap((k) => [...HEARD_AT[k]]))).toEqual(new Set(MURMURS));
    for (const m of MURMURS) expect(PATCHES[m].level, m).toBeLessThan(PATCHES["ui.press"].level);
  });

  test("what is heard in a hunt is over before a blow of what she does next can land", () => {
    for (const m of HEARD_AT.hunt) expect(PATCHES[m].ms, m).toBeLessThanOrEqual(1500);
  });

  test.each(KINDS)("at the %s: one, then the next as far after it as its pace says, no two alike running", (kind) => {
    const { first: FIRST, apart: APART } = PACE[kind];
    expect(APART[0]).toBeGreaterThanOrEqual(kind === "slope" || kind === "hunt" ? 14_000 : 8000);
    const all = murmurs(kind, sequence(5)), first = all.next().value;
    expect(first.after).toBeGreaterThanOrEqual(FIRST[0]);
    expect(first.after).toBeLessThanOrEqual(FIRST[1]);
    for (let i = 0, last = first; i < 200; i++) {
      const next = all.next().value;
      expect(next.sound).not.toBe(last.sound);
      expect(next.after).toBeGreaterThanOrEqual(APART[0]);
      expect(next.after).toBeLessThanOrEqual(APART[1]);
      last = next;
    }
  });
});

describe("the page out of sight", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  test("says none, starts anew when it is seen again, and none once the place is left", () => {
    const said: Heard[] = [], hears = new Set<() => void>();
    const page = { visibilityState: "visible" as DocumentVisibilityState, addEventListener: (_: string, f: () => void) => hears.add(f), removeEventListener: (_: string, f: () => void) => hears.delete(f) };
    const seen = (is: boolean): void => { page.visibilityState = is ? "visible" : "hidden"; for (const f of hears) f(); };
    const leave = utter("shop", page as unknown as Document, (it) => said.push(it), sequence(9));
    vi.advanceTimersByTime(60_000);
    const n = said.length;
    expect(n).toBeGreaterThanOrEqual(4);
    seen(false);
    vi.advanceTimersByTime(60_000);
    expect(said.length).toBe(n);
    seen(true);
    vi.advanceTimersByTime(PACE.shop.first[1]);
    expect(said.length).toBe(n + 1);
    leave();
    vi.advanceTimersByTime(60_000);
    expect(said.length).toBe(n + 1);
    expect(hears.size).toBe(0);
  });
});
