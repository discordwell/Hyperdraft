// His health running out (low-health.tsx; 2026-12-23): when it is seen and heard. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/low-health.test.tsx

import { expect, it } from "vitest";
import { audio } from "../audio.ts";
import { FEAR, isAfraid, lowness } from "../low-health.tsx";
import { KNOCKS, SHIVER, shiverAt } from "../skin/fear.ts";

it("begins under a third of his health, grows as it goes, and is gone with his last", () => {
  expect([70, 24, 23, 12, 1, 0].map((hp) => lowness(hp, 70) > 0)).toEqual([false, false, true, true, true, false]);
  expect(lowness(5, 70)).toBeGreaterThan(lowness(20, 70));
});

it("turns to fear under a quarter", () => {
  expect([70, 23, 18, 17, 1, 0].map((hp) => isAfraid(hp, 70))).toEqual([false, false, false, true, true, false]);
});

it("lays his fear over the room's own bed in a fight, and nowhere else", () => {
  const beds = (...x: Parameters<typeof audio.bed>) => [audio.bed(...x)].flat();
  const low = { act: 1, boss: false, who: FEAR };
  expect(beds("fight", low)).toContain(FEAR);
  expect(beds("fight", { act: 1, boss: false })).not.toContain(FEAR);
  expect(beds("reward", low)).not.toContain(FEAR);
  expect(audio.beds).toHaveProperty(FEAR);
});

it("throws him and his bars over at each knock of a shiver, and leaves them still between two", () => {
  for (const [i, at] of KNOCKS.entries()) expect(Math.sign(shiverAt(at))).toBe(i % 2 === 0 ? 1 : -1);
  expect([shiverAt(-1), shiverAt(SHIVER.lasts), shiverAt(SHIVER.every - 1)]).toEqual([0, 0, 0]);
});
