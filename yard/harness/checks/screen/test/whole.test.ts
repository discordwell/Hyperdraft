// The whole-game test's record and its check (`screen.recording-replays`; DESIGN 7.4: "A run played in `pnpm full`
// replays from its log to the same final state hash"): the first difference between two values, the faults of a run,
// a live plant told caught or not, and the check on a real record of the bench and on each of its plants.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import recordingReplays from "../recording-replays.check.ts";
import type { WholePlant, WholeRun } from "../whole.ts";
import { firstDifference, missingRuns, plantCaught, runFaults } from "../whole.ts";
import { plantWhole, wholeBase } from "../../../plants/screen/whole-base.ts";
import wholeBlind from "../../../plants/screen/whole-blind.plant.ts";
import wholeDiverged from "../../../plants/screen/whole-diverged.plant.ts";
import wholeReplayOff from "../../../plants/screen/whole-replay-off.plant.ts";
import type { TestRoot } from "./ctx.ts";
import { NO_GAME, faultsOf, onPlant, testRoot } from "./ctx.ts";

// A game the shell draws: the check reads a record only for such a game.
let t: TestRoot;
beforeEach(() => void (t = testRoot("bench")));
afterEach(() => t.remove());

describe("the first difference", () => {
  it("names the path and both values, by key, by index and by length", () => {
    expect(firstDifference({ a: 1, b: { c: [1, 2, 3] } }, { a: 1, b: { c: [1, 5, 3] } })).toEqual({ path: "b.c[1]", page: 2, engine: 5 });
    expect(firstDifference([1, 2], [1, 2, 3])).toEqual({ path: ".length", page: 2, engine: 3 });
    expect(firstDifference({ a: 1 }, { a: 1, b: 2 })).toEqual({ path: "b", page: undefined, engine: 2 });
    expect(firstDifference({ a: [{ x: null }] }, { a: [{ x: null }] })).toBeNull();
    expect(firstDifference(3, "3")).toEqual({ path: "(the whole value)", page: 3, engine: "3" });
  });
});

describe("a run's faults", () => {
  const sound = (): WholeRun => wholeBase("bench").runs[0]!;

  it("finds none on a real run, and names each kind of fault", () => {
    expect(runFaults(sound())).toEqual([]);
    expect(runFaults({ ...sound(), result: null, replay: null }).map((f) => f.kind)).toEqual(["run"]);
    expect(runFaults({ ...sound(), acts: { reached: 1, of: 3 } }).map((f) => f.kind)).toEqual(["acts"]);
    expect(runFaults({ ...sound(), replay: { ...sound().replay!, refused: "the state after it differs from the one recorded" } }).map((f) => f.kind)).toEqual(["replay"]);
    const d = runFaults({ ...sound(), diverged: { at: 7, after: "fire", kind: "number", path: "hp", page: 31, engine: 30 } });
    expect(d.map((f) => f.kind)).toEqual(["diverged"]);
    expect(d[0]!.text).toMatch(/after action 7 \(fire\), the page shows hp as 31 and the engine holds 30/);
  });

  it("tells a caught plant from one the test was blind to", () => {
    for (const p of wholeBase("bench").plants) expect(plantCaught(p), p.plant).toBe(true);
    const blind: WholePlant = { plant: "dropped-action", what: "", run: sound() };
    expect(plantCaught(blind)).toBe(false);
  });

  it("lists each difficulty and size a record has no run of", () => {
    const r = wholeBase("bench");
    expect(missingRuns(r)).toEqual([]);
    expect(missingRuns({ ...r, runs: r.runs.filter((x) => x.difficulty !== "hard") })).toEqual(["hard at 1440x900", "hard at 1024x768"]);
  });
});

describe("screen.recording-replays", () => {
  it("passes a real record of the bench", async () => {
    const v = await recordingReplays.run(NO_GAME, plantWhole(t.ctx, "unplanted", wholeBase("bench")));
    expect(faultsOf(v)).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(4);
  });

  it("is blind with no record, and on a game whose client has its own build", async () => {
    expect((await recordingReplays.run(NO_GAME, t.ctx)).state).toBe("blind");
    const first = testRoot("four-dollars");
    try {
      const v = await recordingReplays.run(NO_GAME, first.ctx);
      expect(v.state).toBe("blind");
      expect(v.evidence).toMatch(/build of its own/);
    } finally {
      first.remove();
    }
  });

  it("does not trust another game's record", async () => {
    const v = await recordingReplays.run(NO_GAME, plantWhole(t.ctx, "other", wholeBase("stub")));
    expect(v.state).toBe("untrusted");
  });

  for (const [plant, code] of [
    [wholeDiverged, "screen.whole-diverged hard@1024x768"],
    [wholeReplayOff, "screen.whole-replay regular@1440x900"],
    [wholeBlind, "screen.whole-blind view-number"],
  ] as const)
    it(`fails its plant ${plant.id}`, async () => {
      const v = await onPlant(recordingReplays, plant, t.ctx);
      expect(v.state).toBe("fail");
      expect(faultsOf(v)).toEqual([code]);
    });
});
