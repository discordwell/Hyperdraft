// What is lit under the open wiki, where the page beneath it is laid out anew (wiki/Framed.tsx).
//   node_modules/.bin/vitest run --project "shell*" packages/shell/test/wiki-anew.test.ts

import { afterEach, expect, it, vi } from "vitest";
import type { LitThing } from "../src/wiki/lit-thing.ts";

/** What the reading of the page finds now. */
let stands: readonly LitThing[] = [];
vi.mock("../src/wiki/lit.ts", async (real) => ({ ...(await real<typeof import("../src/wiki/lit.ts")>()), readLit: () => stands }));
const { litNow, onLit, opensAt, readAnew } = await import("../src/wiki/Framed.tsx");

afterEach(() => vi.unstubAllGlobals());

// Regression (one game's lead, 2026-12-24): what is on the page was read as the wiki opened, and what had come since; with the text
// made larger under it the light stayed where the things had stood, over a number beside them.
it("is lit where it stands now", () => {
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const sign = {} as Element, at = (y: number): LitThing => ({ to: "t:block", kind: "sign", parts: [[sign]], of: { x: 0, y, w: 20, h: 20 } }) as unknown as LitThing;
  const run = { obs: null, form: "phone" } as const, heard = vi.fn(), end = onLit(heard);
  stands = [at(10)];
  expect(opensAt(null, run)).toBeNull();
  expect(litNow()).toEqual([at(10)]);
  stands = [at(34)];
  readAnew(run);
  expect([litNow(), heard.mock.calls.length]).toEqual([[at(34)], 1]);
  // With no page of a run under it there is nothing to read.
  stands = [];
  readAnew(null);
  expect(litNow()).toEqual([at(34)]);
  end();
});
