// Who draws the cards' pictures, and in which order (skin/stills.ts, skin/still-worker.ts), with a picture of two parts for
// a card's and a page that is idle when a test says so.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stillSize } from "../skin/stills.ts";

const page = vi.hoisted(() => ({ calls: [] as (() => void)[], drawn: [] as string[], waits: [] as (number | null)[] }));
vi.mock("../skin/still.ts", () => ({
  still: function* (_: unknown, card: string) {
    yield;
    if (card === "torn") throw new Error("no such act");
    page.drawn.push(card);
  },
}));

beforeEach(() => {
  vi.resetModules();
  for (const list of Object.values(page)) list.length = 0;
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({}), toDataURL: () => "data:picture" }), images: [], querySelector: () => null, documentElement: { hasAttribute: () => false } });
  vi.stubGlobal("requestIdleCallback", (work: () => void, o?: IdleRequestOptions) => (page.waits.push(o?.timeout ?? null), page.calls.push(work)));
  vi.stubGlobal("cancelIdleCallback", (id: number) => (page.calls[id - 1] = () => {}));
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
  vi.stubGlobal("OffscreenCanvas", class { getContext = () => ({}); convertToBlob = async () => new Blob(["picture"]); });
  // One part of a picture a call.
  let t = 0;
  vi.stubGlobal("performance", { now: () => (t += 100) });
});
afterEach(() => vi.unstubAllGlobals());

const stills = () => import("../skin/stills.ts");
const name = (card: string) => `card/${card}/10x5`;

/** One idle moment of the page. */
function moment(): boolean {
  const at = page.calls.findIndex((call) => call !== gone);
  if (at < 0) return false;
  const call = page.calls[at]!;
  page.calls[at] = gone;
  call();
  return true;
}
const gone = () => {};
/** The page idle until nothing is left to draw. */
const idle = () => {
  while (moment());
};

describe("a page with no worker to be had", () => {
  it("draws every picture asked for: what it shows, then what the next page offers, then the rest", async () => {
    const { askStill, stillOf } = await stills();
    for (const card of ["deck1", "deck2"]) askStill(name(card), "later");
    for (const card of ["offer1", "offer2", "deck2"]) askStill(name(card), "next");
    askStill(name("offer1"), "later");
    askStill(name("offer2"), "now");
    idle();
    expect(page.drawn).toEqual(["offer2", "offer1", "deck2", "deck1"]);
    await vi.waitFor(() => expect(stillOf(name("deck1"))).toBe("data:picture"));
    // At a size not made yet a card wears the last one made of it.
    expect(stillOf("card/deck1/20x9")).toBe("data:picture");
  });

  it("puts down a picture that may come later for one it is asked for now, and takes it up again after", async () => {
    const { askStill } = await stills();
    askStill(name("later"), "later");
    moment();
    askStill(name("now"), "now");
    idle();
    expect(page.drawn).toEqual(["now", "later"]);
  });

  // Regression (2026-12-23): one it had in hand for later, and then showed, went on waiting for an idle page.
  it("hurries the one it has in hand when the page comes to show it", async () => {
    const { askStill } = await stills();
    askStill(name("some"), "later");
    moment();
    expect(page.waits.at(-1)).toBeNull();
    askStill(name("some"), "now");
    expect(page.waits.at(-1)).toBeLessThanOrEqual(16);
  });

  it("goes on past a card that cannot be drawn", async () => {
    const { askStill, stillComes } = await stills();
    askStill(name("torn"));
    askStill(name("whole"));
    expect(idle).toThrow("no such act");
    idle();
    expect(page.drawn).toEqual(["whole"]);
    expect(stillComes("torn")).toBe(false);
  });
});

// Regression (a line of 130 KB a second, 2026-12-24): a phone's first page opened with three of its six cards in their signs.
it("has the page before wait for the pictures that the one that comes shows, and for no other", async () => {
  const { askStill } = await stills(), { toCome } = await import("../../../../packages/shell/src/art/coming.ts");
  askStill(name("deck"), "later");
  askStill(name("offer"), "next");
  expect(toCome()).toEqual([]);
  for (const card of ["shown", "offer", "torn"]) askStill(name(card), "now");
  expect(toCome()).toHaveLength(3);
  expect(idle).toThrow("no such act");
  idle();
  await vi.waitFor(() => expect(toCome()).toEqual([]));
  // It wears the last one made of it until it has its own size.
  askStill("card/shown/20x9");
  expect(toCome()).toEqual([]);
});

describe("a worker that draws beside the page", () => {
  /** The page's worker, which is the real one's script once `up` is called. */
  function hired() {
    const at = { worker: null as null | { onmessage: (e: { data: unknown }) => void; onerror: () => void }, sent: [] as unknown[], made: 0, answers: new Set<string>() };
    let script: { onmessage?: (e: { data: unknown }) => void } | null = null;
    vi.stubGlobal("Worker", class {
      onmessage = (_: { data: unknown }) => {};
      onerror = () => {};
      constructor() { at.worker = this; }
      postMessage(data: unknown) { at.sent.push(data); script?.onmessage?.({ data }); }
      terminate() {}
    });
    vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: () => (at.answers.add(`blob:${++at.made}`), `blob:${at.made}`), revokeObjectURL: (url: string) => at.answers.delete(url) }));
    const up = async () => {
      script = { postMessage: (data: unknown) => at.worker!.onmessage({ data }) } as typeof script;
      vi.stubGlobal("self", script);
      await import("../skin/still-worker.ts");
    };
    return { at, up };
  }

  it("draws all that is asked for, and what the page shows never behind what may come later", async () => {
    const { up } = hired(), { askStill, stillOf } = await stills();
    for (const card of ["deck1", "deck2", "deck3"]) askStill(name(card), "later");
    idle();
    // The page leaves them to it while it is on its way.
    expect(page.drawn).toEqual([]);
    await up();
    // Asked for while the first is in its hands.
    askStill(name("deck3"), "next");
    askStill(name("shown"), "now");
    await vi.waitFor(() => expect(stillOf(name("deck2"))).toMatch(/^blob:/));
    expect(page.drawn).toEqual(["deck1", "shown", "deck3", "deck2"]);
  });

  it("is not waited for by a card on the page: until it is there the page draws that one itself", async () => {
    hired();
    const { askStill } = await stills();
    askStill(name("deck"), "later");
    askStill(name("shown"), "now");
    idle();
    expect(page.drawn).toEqual(["shown"]);
  });

  it("leaves all that is still to come to the page when it cannot be had after all", async () => {
    const { at } = hired(), { askStill, stillOf } = await stills();
    for (const card of ["deck1", "deck2"]) askStill(name(card), "later");
    at.worker!.onerror();
    idle();
    expect(page.drawn).toEqual(["deck1", "deck2"]);
    await vi.waitFor(() => expect(stillOf(name("deck2"))).toBe("data:picture"));
  });

  // Regression (2026-12-23, the 919th press of a whole run): the oldest pictures' addresses were taken back, and a card
  // that had stood in the hand since, or a copy of it in flight, asked for one that no longer answered.
  it("never takes back the address of a picture that a card may still wear", async () => {
    const { up, at } = hired(), { askStill, stillOf } = await stills();
    askStill(name("held"));
    await up();
    await vi.waitFor(() => expect(stillOf(name("held"))).toMatch(/^blob:/));
    const worn = stillOf(name("held"))!;
    askStill("card/held/20x9");
    for (let i = 0; i < 1000; i++) askStill(name(`other${i}`), "later");
    await vi.waitFor(() => expect(stillOf(name("other999"))).toMatch(/^blob:/), { timeout: 20_000 });
    expect(at.answers).toContain(worn);
    expect(stillOf(name("held"))).toBe(worn);
  });

  it("goes on past a card that cannot be drawn", async () => {
    const { up, at } = hired(), { askStill, stillOf, stillComes } = await stills();
    askStill(name("deck"), "later");
    await up();
    const told = at.worker!.onmessage, wrongs: unknown[] = [];
    at.worker!.onmessage = (e) => { try { told(e); } catch (wrong) { wrongs.push(wrong); } };
    askStill(name("torn"), "now");
    askStill(name("whole"), "now");
    await vi.waitFor(() => expect(stillOf(name("whole"))).toMatch(/^blob:/));
    expect(wrongs.map(String)).toEqual([expect.stringContaining("no such act")]);
    expect(stillComes("torn")).toBe(false);
  });
});

it("makes one picture for a card's window at every height its words leave it, and another for a lower window or a phone's block", () => {
  const of = (h: number) => stillSize(276, h);
  for (const h of [138, 157, 177, 196, 215]) expect(of(h)).toBe(of(138));
  for (const h of [104, 276]) expect(of(h)).not.toBe(of(138));
});
