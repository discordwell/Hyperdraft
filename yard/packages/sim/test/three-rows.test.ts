// The table beside a change (src/three-rows.ts), on made-up rows: what it counts, which differences it says, and how
// often it says one where there is none. The cards' worths (src/find-cards.ts), from made-up runs whose cards were drawn.

import { describe, expect, it } from "vitest";
import type { KitRow } from "../src/kit-row.ts";
import { TAKE, worthsOf } from "../src/find-cards.ts";
import { differences, tableOf } from "../src/three-rows.ts";
import { drawnRuns as drawn, fight, roll, row } from "./drawn-runs.ts";

/** A run of three acts that dies in the act `died` says, or wins at 0; each fight costs `cost`. */
const run = (seed: number, died: number, cost: number): KitRow =>
  row(seed, [1, 2, 3].filter((a) => died === 0 || a <= died).flatMap((a) => [fight(a, `gate${a}`, 60, 60 - cost), fight(a, `boss${a}`, 40, a === died ? 0 : 40 - cost)]));

describe("the table", () => {
  // 2026-12-22: a build was set beside another on seeds only one had played, and a player that could not play it read as one that lost.
  it("takes only the seeds both builds played, and says why a player has no runs", () => {
    const text = tableOf([
      { player: "habits", before: [], after: [], why: "cannot play this game (it has no map)" },
      { player: "careful", before: [run(1, 0, 5), run(2, 1, 5)], after: [run(1, 0, 5), run(3, 1, 5)] },
    ]);
    expect(text).toContain("cannot play this game (it has no map)");
    expect(text).toContain("1 of 1");
    expect(text).not.toContain("of 2");
  });
});

describe("what the table says is missing", () => {
  const before = [run(1, 1, 10), run(2, 1, 10), run(3, 0, 10)];
  const after = [run(1, 1, 10), run(2, 1, 10)];

  // 2026-12-22: runs that never ended were missing from the count unsaid.
  it("says how many of a player's runs never came to an end, on each side, under the table", () => {
    const text = tableOf([{ player: "careful", before, after, asked: 4 }]);
    expect(text).toMatch(/^careful +before +0 of 2 /m);
    expect(text.split("\n").at(-1)).toMatch(/^careful: 1 of its 4 runs before and 2 after never came to an end .*wins may be too few$/);
  });
});

describe("what it says changed", () => {
  const seeds = Array.from({ length: 40 }, (_, i) => i);
  /** A build where each act of a run is lost with chance `p`, and a fight costs 8 to 16 and `more`. `n` is the build's own luck. */
  const build = (n: number, p: number, more = 0): KitRow[] => seeds.map((s) => run(s, [1, 2, 3].find((a) => roll(n, s, a) < p) ?? 0, 8 + Math.round(8 * roll(n, s, 9)) + more));

  // The promise: what the table calls changed is so.
  it("says something of two builds that play alike in about one table of twenty, not in one of two", () => {
    const tables = 30;
    let wrong = 0;
    for (let n = 0; n < tables; n++) wrong += differences(["blind", "habits", "careful"].map((player, i) => ({ player, before: build(100 + 6 * n + 2 * i, 0.3), after: build(101 + 6 * n + 2 * i, 0.3) }))).length > 0 ? 1 : 0;
    // One or two of 30 are expected; 7 or more would come up once in 1700 times.
    expect(wrong).toBeLessThan(7);
  });
});

describe("what cards are worth", () => {
  const drawnRuns = (n: number, worth: (card: string) => number): KitRow[] => drawn(n, TAKE, worth);

  // The same of what the cards are worth.
  it("puts the card that wins runs first and the one that loses them last, and taking none between them", () => {
    const t = worthsOf("made-up", drawnRuns(400, (c) => (c === "card7" ? 1 : c === "card9" ? -1 : 0)));
    expect([Object.keys(t.worth)[0], Object.keys(t.worth).at(-1)]).toEqual(["card7", "card9"]);
    expect(t.worth["card7"]!).toBeGreaterThan(t.none);
    expect(t.worth["card9"]!).toBeLessThan(t.none);
  });
});
