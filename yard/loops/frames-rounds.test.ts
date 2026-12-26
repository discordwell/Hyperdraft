// The recording of the first game's frames (frames-rounds.ts). 2026-12-08: it kept nothing until it was whole, so a stage that ran
// out of time began it again from nothing every time.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../packages/tmp/src/test.ts";
import { dropRounds, keepRound, keptRounds } from "./frames-rounds.ts";

it("a recording goes on after the last round it kept whole", () => {
  const dir = join(testDir("yard-rounds-"), "frames.rounds"), round = (seed: number) => ({ played: 320, states: [{ where: { seed }, tags: [`seed:${seed}`] }] });
  for (const r of [0, 1, 3]) keepRound(dir, r, round(r));
  writeFileSync(join(dir, "2.jsonl.part"), '{"played":1}\n{"where":');
  expect(keptRounds(dir)).toEqual([round(0), round(1)]);
  dropRounds(dir);
  expect(keptRounds(dir)).toEqual([]);
});
