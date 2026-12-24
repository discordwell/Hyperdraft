// The queue of the cards' pictures (skin/stills.ts), with a picture of two parts for a card's and a page that is idle at once.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { askStill, onStill, stillOf, stillSize } from "../skin/stills.ts";

const page = vi.hoisted(() => ({ calls: [] as (() => void)[], encoded: [] as ((blob: Blob) => void)[], drawn: [] as string[], waits: [] as (number | null)[] }));
vi.mock("../skin/still.ts", () => ({
  still: function* (card: string) {
    yield;
    if (card === "torn") throw new Error("no such act");
    page.drawn.push(card);
    return { toBlob: (done: (blob: Blob) => void) => page.encoded.push(done) };
  },
}));

beforeEach(() => {
  vi.stubGlobal("document", {});
  vi.stubGlobal("requestIdleCallback", (work: () => void, o?: IdleRequestOptions) => (page.waits.push(o?.timeout ?? null), page.calls.push(work)));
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
  askStill("card/later/10x5", "later");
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

/** Every picture asked for drawn, encoded and there. */
async function all() {
  for (idle(); page.encoded.length > 0; idle()) {
    let told = false;
    const stop = onStill(() => (told = true));
    page.encoded.shift()!({} as Blob);
    await vi.waitFor(() => expect(told).toBe(true));
    stop();
  }
}

// 2026-12-22: a reward opened on three signs, its pictures asked for as it opened and drawn a part each 80 ms.
it("draws what the next page offers before the rest of the deck, and first of all what the page has come to show", async () => {
  page.drawn.length = 0;
  for (const card of ["deck1", "deck2"]) askStill(`card/${card}/10x5`, "later");
  for (const card of ["offer1", "offer2", "deck2"]) askStill(`card/${card}/10x5`, "next");
  askStill("card/offer1/10x5", "later");
  askStill("card/offer2/10x5", "now");
  await all();
  expect(page.drawn).toEqual(["offer2", "offer1", "deck2", "deck1"]);
});

it("draws the next page's cards on a page that is never idle, and only the rest of the deck waits for an idle one", async () => {
  page.waits.length = 0;
  askStill("card/some/10x5", "later");
  expect(page.waits).toEqual([null]);
  askStill("card/soon/10x5", "next");
  expect(page.waits.at(-1)).toBeLessThanOrEqual(16);
  await all();
});

it("goes on past a card that cannot be drawn", async () => {
  page.drawn.length = 0;
  askStill("card/torn/10x5");
  askStill("card/whole/10x5");
  expect(idle).toThrow("no such act");
  await all();
  expect(page.drawn).toEqual(["whole"]);
});

it("makes one picture for a card's window at every height its words leave it, and another for a lower window or a phone's block", () => {
  const of = (h: number) => stillSize(276, h);
  for (const h of [138, 157, 177, 196, 215]) expect(of(h)).toBe(of(138));
  for (const h of [104, 276]) expect(of(h)).not.toBe(of(138));
});
