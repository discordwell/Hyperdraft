// The frames record's rounds (loops/frames-rounds.ts). Regression (HB's check, 2026-12-08): the first game's frames
// record kept nothing until it finished, so a stage's end stopped it at the loop's budget every time and the next end
// began again from nothing. Each round is now kept as it ends, and a record resumes after the last one kept.

import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { dropRounds, keepRound, keptRounds } from "./frames-rounds.ts";

let dir: string;
beforeEach(() => void (dir = join(mkdtempSync(join(tmpdir(), "yard-rounds-")), "frames-abc.rounds")));
afterEach(() => rmSync(join(dir, ".."), { recursive: true, force: true }));

type S = { readonly where: { readonly seed: number }; readonly tags: readonly string[]; readonly first: boolean };
const s = (seed: number): S => ({ where: { seed }, tags: [`seed:${seed}`], first: seed % 2 === 0 });

describe("the frames record's rounds", () => {
  it("gives back each round kept, in order, as it was kept", () => {
    expect(keptRounds<S>(dir)).toEqual([]);
    keepRound(dir, 0, { played: 320, states: [s(1), s(2)] });
    keepRound(dir, 1, { played: 168, states: [] });
    keepRound(dir, 2, { played: 320, states: [s(3)] });
    expect(keptRounds<S>(dir)).toEqual([
      { played: 320, states: [s(1), s(2)] },
      { played: 168, states: [] },
      { played: 320, states: [s(3)] },
    ]);
  });

  it("reads no round past one that is missing, nor one whose writing was cut short", () => {
    keepRound(dir, 0, { played: 1, states: [s(1)] });
    keepRound(dir, 2, { played: 1, states: [s(2)] });
    writeFileSync(join(dir, "1.jsonl.part"), '{"played":1}\n{"where":');
    expect(keptRounds<S>(dir).map((r) => r.states)).toEqual([[s(1)]]);
  });

  it("drops them once the record is whole", () => {
    keepRound(dir, 0, { played: 1, states: [s(1)] });
    dropRounds(dir);
    expect(existsSync(dir)).toBe(false);
    expect(keptRounds<S>(dir)).toEqual([]);
  });
});
