// Where the gfx driver presses a thing (gfx/drive.ts `seenPoint`): its middle, or a point of it in sight; and where that
// point lies on a marked word inside the thing, one beside the words. The page here is a button of 100 by 40 at 10, 20
// and what lies on it, each a box: enough of a page to ask what stands at a point.

import type { Page } from "@playwright/test";
import { afterEach, expect, it, vi } from "vitest";
import { seenPoint } from "../gfx/drive.ts";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const BUTTON: Box = { x: 10, y: 20, w: 100, h: 40 };
const holds = (b: Box, x: number, y: number): boolean => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;

/** The point the driver takes of the button, with marked words inside it at `words` and other things over it at `over`. */
async function pointOf(words: readonly Box[], over: readonly Box[] = []): Promise<{ readonly x: number; readonly y: number } | null> {
  const thing = (inside: (o: unknown) => boolean, kw = false) => {
    const t: Record<string, unknown> = { contains: (o: unknown) => o === t || inside(o), closest: () => (kw ? t : null), getBoundingClientRect: () => ({ left: BUTTON.x, top: BUTTON.y, right: BUTTON.x + BUTTON.w, bottom: BUTTON.y + BUTTON.h, width: BUTTON.w, height: BUTTON.h }) };
    return t;
  };
  const marked = words.map((at) => ({ at, el: thing(() => false, true) })), others = over.map((at) => ({ at, el: thing(() => false) }));
  const button = thing((o) => marked.some((m) => m.el === o));
  vi.stubGlobal("document", {
    querySelectorAll: () => [button],
    elementFromPoint: (x: number, y: number) => [...others, ...marked].find((t) => holds(t.at, x, y))?.el ?? (holds(BUTTON, x, y) ? button : null),
  });
  const p = await seenPoint({ evaluate: async (f: (a: unknown) => unknown, a: unknown) => f(a) } as unknown as Page, "button");
  return p === null ? null : { x: p.x, y: p.y };
}
afterEach(() => vi.unstubAllGlobals());

it("presses the middle of a thing, and beside what covers it", async () => {
  expect(await pointOf([])).toEqual({ x: 60, y: 40 });
  expect(await pointOf([{ x: 12, y: 22, w: 20, h: 10 }])).toEqual({ x: 60, y: 40 });
  expect(await pointOf([], [{ x: 40, y: 0, w: 200, h: 200 }])).toEqual({ x: 13, y: 40 });
  expect(await pointOf([], [{ x: 0, y: 0, w: 200, h: 200 }])).toBeNull();
});

// Regression (2026-12-23): on a phone a tap on a marked word reads it and presses nothing, so a middle on a word played nothing.
it("presses no marked word inside the thing while a point beside the words is in sight", async () => {
  expect(await pointOf([{ x: 50, y: 36, w: 20, h: 10 }])).toEqual({ x: 60, y: 34 });
  expect(await pointOf([{ x: 50, y: 20, w: 20, h: 40 }])).toEqual({ x: 13, y: 40 });
  expect(await pointOf([BUTTON])).toEqual({ x: 60, y: 40 });
});
