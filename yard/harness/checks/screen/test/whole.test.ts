// The whole-game test's record and its check (`screen.recording-replays`; DESIGN 7.4: "A run played in `pnpm full`
// replays from its log to the same final state hash"): the first difference between two values, the faults of a run,
// a live plant told caught or not, and the check on a real record of the bench and on each of its plants.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import recordingReplays from "../recording-replays.check.ts";
import type { WholePlant, WholeRun } from "../whole.ts";
import { firstDifference, heldText, missingRuns, plantCaught, runFaults } from "../whole.ts";
import { plantWhole, wholeBase } from "../../../plants/screen/whole-base.ts";
import wholeBlind from "../../../plants/screen/whole-blind.plant.ts";
import wholeDiverged from "../../../plants/screen/whole-diverged.plant.ts";
import wholeHeldShort from "../../../plants/screen/whole-held-short.plant.ts";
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

  // The maintainer's decision, 2026-12-08: a stage holds the record to the acts it holds built (the join: the first).
  it("holds a run to the acts it is held to: a death inside them is a fault, one in a later act is not", () => {
    const lost = (reached: number): WholeRun => ({ ...sound(), result: "lost", acts: { reached, of: 3 } });
    expect(runFaults(lost(1), 1).map((f) => f.kind)).toEqual(["acts"]);
    expect(runFaults(lost(1), 1)[0]!.text).toMatch(/stopped in act 1 of 3 \(lost\), inside the acts it is held to \(act 1\)/);
    expect(runFaults(lost(2), 1)).toEqual([]);
    expect(heldText(lost(2), 1)).toBe("held act 1 of 3; played through act 2, and died in act 2; not reached act 3");
    // Held to every act, as a record with no bound is: a death in the last act did not finish it.
    expect(runFaults(lost(3)).map((f) => f.kind)).toEqual(["acts"]);
    expect(runFaults({ ...sound(), acts: { reached: 3, of: 3 } })).toEqual([]);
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

  it("passes a run that died in a later act than the stage holds, and says it only played that act through", async () => {
    const r = wholeBase("bench");
    const runs = r.runs.map((x, i) => (i === 0 ? { ...x, result: "lost" as const, acts: { reached: 2, of: 3 } } : { ...x, acts: { reached: 3, of: 3 } }));
    const v = await recordingReplays.run(NO_GAME, { ...plantWhole(t.ctx, "later", { ...r, held: { stage: "J1", acts: 1, why: "J1" }, runs }), stage: "J1" });
    expect(faultsOf(v)).toEqual([]);
    expect(v.evidence).toMatch(/held act 1 of 3; played through act 2, and died in act 2/);
    expect(v.evidence).toMatch(/held to 1 of 3 acts/);
  });

  it("fails a record held to fewer acts than its stage holds", async () => {
    const r = wholeBase("bench");
    const runs = r.runs.map((x) => ({ ...x, acts: { reached: 3, of: 3 } }));
    const v = await recordingReplays.run(NO_GAME, { ...plantWhole(t.ctx, "fewer", { ...r, held: { stage: "J1", acts: 1, why: "J1" }, runs }), stage: "F6" });
    expect(faultsOf(v)).toEqual([expect.stringMatching(/^screen\.whole-held /)]);
  });

  for (const [plant, code] of [
    [wholeDiverged, "screen.whole-diverged hard@1024x768"],
    [wholeReplayOff, "screen.whole-replay regular@1440x900"],
    [wholeBlind, "screen.whole-blind view-number"],
    [wholeHeldShort, "screen.whole-acts regular@1440x900"],
  ] as const)
    it(`fails its plant ${plant.id}`, async () => {
      const v = await onPlant(recordingReplays, plant, t.ctx);
      expect(v.state).toBe("fail");
      expect(faultsOf(v)).toEqual([code]);
    });
});
