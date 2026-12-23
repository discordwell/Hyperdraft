// The generated sweep of this client's pages (packages/shell/node/sweep.tsx), with no code of the
// game's own: every card kind of the pack, drawn in hand, laid or played, and offered. Here, as a unit test, in the
// pack's first place at the narrow size.
//
// - Every card renders: no page throws, draws nothing or leaves the card out.
// - The page keeps no copy of an engine rule: each claim it draws (a cost mark, a forecast's words, a word on what stays
//   or leaves; page.ts `Says`) is what the engine's own step does.
//
// The client template's copy, but for the sweep it reads: Beast!'s is made once in a run of the tests, since
// sweep-sample.test.tsx reads the same one. From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/pages.test.tsx

import { describe, expect, it } from "vitest";
import { atLine } from "../../../../packages/shell/node/sweep.tsx";
import { unitSweep } from "./unit-sweep.ts";

const out = unitSweep();

describe("this client's pages, every card kind", () => {
  it("reaches the game's pages from its pack", () => {
    expect(out.blind).toBeNull();
    expect(out.pages).toBeGreaterThan(0);
  });

  it("draws every card in hand, laid and offered: no page throws, is blank or leaves the card out", () => {
    expect(out.renders.map((f) => `${atLine(f)}: ${f.fault}: ${f.message}`)).toEqual([]);
  });

  it("says only what the engine's step does: each claim it draws is held to the step it names", () => {
    expect(out.says.map((f) => `${atLine(f)}: ${f.message}`)).toEqual([]);
    expect(out.claims.read).toBeGreaterThan(0);
  });
});
