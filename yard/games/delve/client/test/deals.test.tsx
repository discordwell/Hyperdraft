// A run with a wager over a new build of the game (engine.tsx `migrateSave`; 2026-12-22): it goes on under the same wager,
// and a save that names a wager the game does not have is not opened. From yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/deals.test.tsx

import { describe, expect, it } from "vitest";
import { engine } from "../engine.tsx";
import type { DelveState } from "../shape.tsx";

/** A new run under `tuning` as an earlier build of the game saved it. */
const saved = (tuning: string, names = tuning): DelveState => {
  const s = engine.newRun({ seed: 7, difficulty: "hard", variant: tuning }, engine.profiles.fresh);
  return JSON.parse(JSON.stringify({ ...s, inner: { ...s.inner, contentHash: "0ld", run: { ...s.inner.run, tuning: names } } })) as DelveState;
};

describe("a run with a wager, on a newer build", () => {
  it.each(engine.deals!.list.map((d) => [d.tuning] as const))("goes on under %s", (tuning) => {
    const opened = engine.migrateSave!(saved(tuning), "0ld", engine.contentHash(tuning)!);
    expect(opened).not.toBeNull();
    expect(engine.variantOf(opened!)).toBe(tuning);
    expect(engine.legal(engine.observe(opened!)).length).toBeGreaterThan(0);
  });

  it("is not opened under a wager the game does not have", () => {
    const { tuning } = engine.deals!.list[0]!;
    expect(engine.migrateSave!(saved(tuning, "deal-never-made"), "0ld", engine.contentHash(null)!)).toBeNull();
  });
});
