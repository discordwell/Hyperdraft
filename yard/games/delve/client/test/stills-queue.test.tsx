// The queue of the cards' pictures (skin/stills.ts), with a picture of two parts for a card's and a page that is idle at once.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { askStill, onStill, stillOf } from "../skin/stills.ts";

const page = vi.hoisted(() => ({ calls: [] as (() => void)[], encoded: [] as ((blob: Blob) => void)[], drawn: [] as string[] }));
vi.mock("../skin/still.ts", () => ({
  still: function* (card: string) {
    yield;
    page.drawn.push(card);
    return { toBlob: (done: (blob: Blob) => void) => page.encoded.push(done) };
  },
}));

beforeEach(() => {
  vi.stubGlobal("document", {});
  vi.stubGlobal("requestIdleCallback", (work: () => void) => page.calls.push(work));
  vi.stubGlobal("cancelIdleCallback", (id: number) => (page.calls[id - 1] = () => {}));
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
  let n = 0;
  vi.stubGlobal("URL", { createObjectURL: () => `blob:${++n}`, revokeObjectURL: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

/** The page idle until nothing is left to draw. */
function idle() {
  for (let i = 0; i < page.calls.length; i++) {
    const call = page.calls[i]!;
    page.calls[i] = () => {};
    call();
  }
}

// Regression (2026-12-22, the page of the Fell's row): a card shown while the picture before it was being encoded threw
// "Cannot read properties of undefined (reading 'toBlob')", and no picture was drawn after it.
it("draws a picture asked for while the last one is on its way, and what the page shows before what may come", async () => {
  const told = vi.fn();
  onStill(told);
  askStill("card/a/10x5");
  askStill("card/later/10x5", true);
  idle();
  expect(page.drawn).toEqual(["a"]);
  askStill("card/b/10x5");
  idle();
  expect(page.drawn).toEqual(["a"]);
  for (const card of ["a", "b", "later"]) {
    page.encoded.shift()!({} as Blob);
    await vi.waitFor(() => expect(stillOf(`card/${card}/10x5`)).not.toBeNull());
    idle();
  }
  expect(page.drawn).toEqual(["a", "b", "later"]);
  expect(told).toHaveBeenCalledTimes(3);
  // At a size not made yet a card wears the last one made of it.
  expect(stillOf("card/a/20x9")).toBe(stillOf("card/a/10x5"));
});
