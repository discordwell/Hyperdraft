// The Beast's fur (skin/body/fur.ts): what can break with nobody seeing it. How it looks is looked at; no test says anything
// of that. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/fur.test.ts

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { paceOf, STEPS } from "../skin/body/fur-much.ts";

const folder = mkdtempSync(join(tmpdir(), "fur-"));
afterAll(() => rmSync(folder, { recursive: true }));

describe("how much fur a page draws", () => {
  const frames = (pace: ReturnType<typeof paceOf>, ms: number, many: number): readonly number[] => Array.from({ length: many }, () => { pace.saw(ms); return pace.many; });
  // Regression (2026-12-24): a frame of 0.4 s or more was not looked at, so the slowest pages alone kept all of it.
  it("is none at once where three frames running take 0.4 s or more, and all of it after one or two such", () => {
    const pace = paceOf();
    expect([...frames(pace, 4000, 2), ...frames(pace, 16, 5), ...frames(pace, 700, 2)]).toEqual(Array(9).fill(STEPS[0]));
    expect(frames(pace, 700, 1)).toEqual([0]);
    expect(pace.saw(700)).toBe(false);
  });
});
