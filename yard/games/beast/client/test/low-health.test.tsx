// His health under a third (low-health.tsx; 2026-12-23): when it is seen and heard. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts games/beast/client/test/low-health.test.tsx

import { expect, it } from "vitest";
import { audio } from "../audio.ts";
import { HEART, lowness } from "../low-health.tsx";

it("begins under a third of his health, grows as it goes, and is gone with his last", () => {
  expect([70, 24, 23, 12, 1, 0].map((hp) => lowness(hp, 70) > 0)).toEqual([false, false, true, true, true, false]);
  expect(lowness(5, 70)).toBeGreaterThan(lowness(20, 70));
});

it("lays his heart over the room's own bed in a fight, and nowhere else", () => {
  const beds = (...x: Parameters<typeof audio.bed>) => [audio.bed(...x)].flat();
  const low = { act: 1, boss: false, who: HEART };
  expect(beds("fight", low)).toContain(HEART);
  expect(beds("fight", { act: 1, boss: false })).not.toContain(HEART);
  expect(beds("reward", low)).not.toContain(HEART);
  expect(audio.beds).toHaveProperty(HEART);
});
