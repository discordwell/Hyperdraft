// The title stands for minutes: what happens on its street comes one thing at a time, with quiet between.
import { describe, expect, it } from "vitest";
import { HAPPENINGS, ROUND, into } from "../../src/stage/title-night.ts";

const STEP = 0.05;
const on = (t: number) => HAPPENINGS.filter((h) => into(h, t) !== null);
const moments = Array.from({ length: Math.round(ROUND / STEP) }, (_, i) => on(ROUND + i * STEP));

describe("the title's night", () => {
  it("shows everything once a round and never two things at once", () => {
    expect(new Set(moments.flat())).toEqual(new Set(HAPPENINGS));
    expect(Math.max(...moments.map((m) => m.length))).toBe(1);
  });

  it("is quiet for at least three seconds after each", () => {
    moments.forEach((m, i) => {
      if (m.length === 0 || moments[(i + 1) % moments.length]!.length > 0) return;
      for (let k = 1; k < 3 / STEP; k++) expect(on(ROUND + (i + k) * STEP)).toEqual([]);
    });
  });
});
