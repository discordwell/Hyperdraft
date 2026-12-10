// content.fire-census (P6; harness unit HN-B): every card, relic and habit fires in whole runs, or the plan says why. It
// fails its plant (a card never played), passes the same census with every card fired and a card the plan names, and
// fails a census that is missing or of other content.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import fire, { fireFaults } from "../checks/content/fire-census.check.ts";
import neverFired, { censusRoot } from "../plants/content/card-never-fired.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
let stub: Game;
const ctxOf = (runs?: string, unfired?: Record<string, string>): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {}, ...(unfired === undefined ? {} : { unfired }) }, root, stamp: STAMP, workers: 0, plant: null, ...(runs === undefined ? {} : { runs }) });

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "yard-hnb-"));
  stub = await loadGame("stub");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("content.fire-census", () => {
  it("fails its plant: a card no player played", async () => {
    const made = await neverFired.make(stub, ctxOf());
    const v = await fire.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["content.never-fired"]);
  });

  it("passes every card fired, and a card the plan says why it never fires", async () => {
    expect((await fire.run(stub, ctxOf(censusRoot(root, stub, "stub", "all", [])))).state).toBe("pass");
    const first = Object.keys(stub.content.cards)[0]!;
    const v = await fire.run(stub, ctxOf(censusRoot(root, stub, "stub", "why", [first]), { [first]: "a card the run gives only in the ending" }));
    expect([v.state, v.faults]).toEqual(["pass", []]);
  });

  it("fails a census that is missing, and one of other content", async () => {
    expect((await fire.run(stub, ctxOf(join(root, "none")))).faults!.map((f) => f.code)).toEqual(["content.no-census"]);
    const old = { runs: 1, t2Runs: 1, coverage: { played: { gone: 3 } }, report: { cardsNeverPlayed: [] } };
    expect((await fireFaults(stub, {}, old, "f", "stub")).map((f) => f.code)).toEqual(["content.stale-census"]);
  });
});
