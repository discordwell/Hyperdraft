import { expect, it } from "vitest";
import { SILK, makeSilk, thickOf } from "../skin/silk.ts";

/** Silk that has stood round Pip for a while at this much Block, asked about from 1000 ms on. */
const stands = (block: number) => { const s = makeSilk(); s.set(0, block, false); return s; };

// From film, 2026-12-23: the silk was gone a second after the Cocoon, whatever Block there was, and a blow it held looked like one it did not.
it("stands round Pip as long as there is Block, more of it the more there is", () => {
  const s = makeSilk();
  expect(s.at(0)).toBeNull();
  s.set(0, 6, false);
  expect(s.at(SILK.wound / 2)!.wound).toBeCloseTo(0.5, 1);
  expect(s.at(60_000)).toMatchObject({ wound: 1, loose: 0, torn: -1, held: [] });
  expect(s.moving(60_000)).toBe(false);
  s.set(60_000, 18, false);
  expect(s.at(61_000)!.thick).toBeCloseTo(thickOf(18));
  expect(thickOf(18)).toBeGreaterThan(thickOf(6));
  // It runs out as the next turn starts.
  s.set(70_000, 0, false);
  expect(s.at(70_000 + SILK.loose / 2)!.loose).toBeCloseTo(0.5, 1);
  expect(s.at(70_000 + SILK.loose)).toBeNull();
});

it("hums under a blow it holds and stands on; a blow too much for it tears it", () => {
  const s = stands(11);
  s.struck(1000, 8, 0);
  s.set(1000, 3, false);
  expect(s.at(1100)).toMatchObject({ torn: -1, loose: 0, held: [{ ms: 100 }] });
  s.struck(1300, 3, 5);
  s.set(1300, 0, false);
  expect(s.at(1400)).toMatchObject({ torn: 100, loose: 0 });
  expect(s.at(1300 + SILK.tears)).toBeNull();
  // Wound again after that, it is whole.
  s.set(1500, 6, false);
  expect(s.at(1500 + SILK.wound)).toMatchObject({ torn: -1, wound: 1, held: [] });
});

it("holds a blow of exactly its Block, and only then comes loose", () => {
  const s = stands(8);
  s.struck(1000, 8, 0);
  s.set(1000, 0, false);
  expect(s.at(1200)).toMatchObject({ torn: -1, loose: 0 });
  expect(s.at(1000 + SILK.hums + SILK.loose)).toBeNull();
});

it("is simply there or not where a page opens, a play is taken back or motion is off", () => {
  const s = makeSilk();
  s.set(0, 12, true);
  expect([s.at(0)!.wound, s.at(0)!.thick, s.moving(0)]).toEqual([1, thickOf(12), false]);
  s.set(10, 0, true);
  expect([s.at(10), s.moving(10)]).toEqual([null, false]);
});
