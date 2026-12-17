// The generated sweep of this client's pages (harness/checks/page/sweep.tsx; WHY.md asks 7 and 8), with no code of the
// game's own: every card kind of the pack, drawn in hand, laid or played, and offered. Here, as a unit test, in the
// pack's first place at the narrow size; the gate's page checks read every place at every size
// (`pnpm yard check --check page.says-true --game <id>`).
//
// - Every card renders: no page throws, draws nothing or leaves the card out.
// - The page keeps no copy of an engine rule: each claim it draws (a cost mark, a forecast's words, a word on what stays
//   or leaves; page.ts `Says`) is what the engine's own step does.
//
// Last Train's state wraps the pack's (engine.tsx `pack.enter`), so every card kind's pages are reached from the pack:
// in hand, laid on a flatcar or played, and offered. Runs green at the join. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/pages.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import { atLine, sweep } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

const out = sweep(client, game);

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
