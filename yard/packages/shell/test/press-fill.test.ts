// The control he pressed fills as what it leads to comes over the line (src/ui/press-fill.ts; the Mac, 2026-12-24). What it
// waits for beside the files: turn.test.ts. Why each of these is kept: KEEP.md.

import { expect, it } from "vitest";
import type { Part } from "../src/ui/press-fill.ts";
import { FILLS, FILLS_AFTER_MS, fillPress, shareHere } from "../src/ui/press-fill.ts";

/** A control, how far it is bright, 0 to 1, or null where nothing of it fills, and whether it says so. */
function control() {
  const marks = new Set<string>(), style: Record<string, unknown> = { removeProperty: () => delete style["maskImage"] };
  const it = { style, setAttribute: (name: string) => void marks.add(name), removeAttribute: (name: string) => void marks.delete(name) } as unknown as HTMLElement;
  return { it, says: () => marks.has(FILLS), bright: () => (style["maskImage"] === undefined ? null : (Number(/#000f ([\d.]+)%/.exec(style["maskImage"] as string)![1]) - 40) / 20) };
}

/** A page's time, which goes on by a picture of 16 ms at a time. */
function time() {
  let at = 0, next: (() => void)[] = [];
  const pass = (ms: number) => {
    for (const end = at + ms; at < end; ) {
      at += 16;
      for (const f of next.splice(0)) f();
    }
  };
  return { world: { now: () => at, frame: (then: () => void) => void next.push(then), can: () => true }, pass };
}

it("it fills as more of what he waits for is here, never goes back, and stands whole as the page comes", () => {
  const { world, pass } = time(), { it, says, bright } = control();
  let done = 0.2;
  const { whole, ends } = fillPress(() => it, () => done, world);
  // A page that comes at once shows none of it.
  pass(FILLS_AFTER_MS - 32);
  expect([bright(), says()]).toEqual([null, false]);
  const seen = [0.2, 0.6, 0.4, 1].map((here) => ((done = here), pass(3000), bright()!)) as [number, number, number, number];
  expect([seen[0] < 0.3, seen[1] > seen[0], seen[2] >= seen[1], seen[3] > 0.99], seen.join(" ")).toEqual([true, true, true, true]);
  // It still says that the page is on its way until that stands: no line at the page's foot comes back for a moment.
  whole();
  expect([bright(), says()]).toEqual([null, true]);
  ends();
  expect(says()).toBe(false);
});

it("it goes on filling on a page drawn anew, and ends with that page", () => {
  const { world, pass } = time(), [was, is] = [control(), control()];
  let on: HTMLElement | null = was.it;
  const { ends } = fillPress(() => on, () => 0, world);
  pass(1000);
  on = null;
  pass(100);
  on = is.it;
  pass(100);
  expect([was.bright(), was.says(), is.bright() !== null, is.says()]).toEqual([null, false, true, true]);
  ends();
  pass(32);
  expect(is.says()).toBe(false);
});

it("how much of the files is here goes on between two of them, and is all of it once the last has come and not before", () => {
  const share = (at: readonly (number | null)[], now: number): number => shareHere([100, 200, 300].map((kb, i): Part => ({ kb, at: at[i] ?? null })), 0, now, 6000);
  const goes = [share([], 0), share([], 1500), share([], 60_000), share([10_000], 60_000), share([10_000, 19_000], 60_000)];
  expect(goes, goes.join(" ")).toEqual([...goes].sort((a, b) => a - b));
  expect([goes[0], goes[1]! > 0, goes.at(-1)! < 1, share([10_000, 19_000, 25_000], 25_000)]).toEqual([0, true, true, 1]);
});
