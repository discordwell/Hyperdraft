// The cards' pictures, drawn beside the page (skin/stills.ts, skin/still-worker.ts), with a picture that is made at once.

import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("../skin/still.ts", () => ({
  still: function* (_: unknown, card: string) {
    yield;
    if (card === "torn") throw new Error("no such act");
  },
}));

const name = (card: string) => `card/${card}/10x5`;
/** The page's worker, and the addresses of the pictures it gave that still answer. */
const at = { worker: null as null | { onmessage: (e: { data: unknown }) => void }, made: 0, answers: new Set<string>() };

beforeEach(async () => {
  vi.resetModules();
  let script: { onmessage?: (e: { data: unknown }) => void } | null = null;
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({}), toDataURL: () => "data:picture" }), images: [], querySelector: () => null, documentElement: { hasAttribute: () => false } });
  vi.stubGlobal("Image", class { src = ""; decode = async () => {}; });
  vi.stubGlobal("requestIdleCallback", () => 1);
  vi.stubGlobal("cancelIdleCallback", () => {});
  vi.stubGlobal("OffscreenCanvas", class { getContext = () => ({}); convertToBlob = async () => new Blob(["picture"]); });
  vi.stubGlobal("Worker", class {
    onmessage = (_: { data: unknown }) => {};
    constructor() { at.worker = this; }
    postMessage(data: unknown) { script?.onmessage?.({ data }); }
    terminate() {}
  });
  vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: () => (at.answers.add(`blob:${++at.made}`), `blob:${at.made}`), revokeObjectURL: (url: string) => at.answers.delete(url) }));
  const { askStill } = await import("../skin/stills.ts");
  askStill(name("held"));
  script = { postMessage: (data: unknown) => at.worker!.onmessage({ data }) } as unknown as typeof script;
  vi.stubGlobal("self", script);
  await import("../skin/still-worker.ts");
});
afterEach(() => vi.unstubAllGlobals());

// Regression (2026-12-23, the 919th press of a whole run): the oldest pictures' addresses were taken back, and a card that had
// stood in the hand since, or a copy of it in flight, asked for one that no longer answered.
it("a picture that a card may still wear keeps its address, however many come after it", async () => {
  const { askStill, stillOf } = await import("../skin/stills.ts");
  await vi.waitFor(() => expect(stillOf(name("held"))).toMatch(/^blob:/));
  const worn = stillOf(name("held"))!;
  askStill("card/held/20x9");
  for (let i = 0; i < 1000; i++) askStill(name(`other${i}`), "later");
  await vi.waitFor(() => expect(stillOf(name("other999"))).toMatch(/^blob:/), { timeout: 20_000 });
  expect(at.answers).toContain(worn);
  expect(stillOf(name("held"))).toBe(worn);
});

it("a card that cannot be drawn does not keep the next from its picture", async () => {
  const { askStill, stillOf, stillComes } = await import("../skin/stills.ts"), wrongs: unknown[] = [], told = at.worker!.onmessage;
  at.worker!.onmessage = (e) => { try { told(e); } catch (wrong) { wrongs.push(wrong); } };
  askStill(name("torn"), "now");
  askStill(name("whole"), "now");
  await vi.waitFor(() => expect(stillOf(name("whole"))).toMatch(/^blob:/));
  expect(wrongs.map(String)).toEqual([expect.stringContaining("no such act")]);
  expect(stillComes("torn")).toBe(false);
});

// Regression (a line of 130 KB a second, 2026-12-24): a phone's first page opened with three of its six cards in their signs.
it("the page before waits for the pictures that the one that comes shows, and for no other", async () => {
  const { askStill, stillOf } = await import("../skin/stills.ts"), { toCome } = await import("../../../../packages/shell/src/art/coming.ts");
  await vi.waitFor(() => expect(stillOf(name("held"))).toMatch(/^blob:/));
  askStill(name("deck"), "later");
  askStill(name("offer"), "next");
  expect(toCome()).toEqual([]);
  for (const card of ["shown", "offer"]) askStill(name(card), "now");
  expect(toCome()).toHaveLength(2);
  await vi.waitFor(() => expect(toCome()).toEqual([]));
  // It wears the last one made of it until it has its own size.
  askStill("card/shown/20x9");
  expect(toCome()).toEqual([]);
});
