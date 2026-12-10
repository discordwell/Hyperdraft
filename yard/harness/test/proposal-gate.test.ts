// balance.proposal-gate (L64, L66, L128, P2, P4, P9; harness unit HN-B): every change the tuning stages keep names its
// target, cause, probe, the reference it was read on, its paired-seed interval and what it did, and a cut its grounds.
// It fails its plant (a cut with nothing under it), passes changes that hold, fails an offset and a cut toward an
// advisory target, and passes a run that has changed nothing.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import gate, { intervalOf, proposalFaults, readChanges } from "../checks/balance/proposal-gate.check.ts";
import ungrounded, { BAD, GOOD, changesRoot } from "../plants/balance/cut-ungrounded.plant.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
const ctxOf = (runs?: string): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null, ...(runs === undefined ? {} : { runs }) });
const NO_GAME = {} as Game;
const HEAD = "at\tstage\tpath\tbefore\tafter\ttarget\tcause\tprobe\trung\tconfirm\tpower\teffect\tgrounds\twhy";

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "yard-hnb-"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("balance.proposal-gate", () => {
  it("fails its plant: a cut read on a weak player, with no cause, probe, interval or grounds", async () => {
    const made = await ungrounded.make(NO_GAME, ctxOf());
    const v = await gate.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["balance.no-cause", "balance.no-probe", "balance.below-reference", "balance.no-interval", "balance.cut-ungrounded"]);
    expect(v.faults!.every((f) => f.path === "runs/stub/changes.tsv:4")).toBe(true);
    expect(v.faults![4]!.message).toMatch(/cards\.cleave\.weight at A6 is a cut on no grounds/);
  });

  it("passes changes that each hold: growth against a strong build, a card trimmed far over its rarity's spread", async () => {
    const v = await gate.run(NO_GAME, ctxOf(changesRoot(root, "stub", "good", GOOD)));
    expect(v.faults).toEqual([]);
    expect([v.state, v.examined]).toEqual(["pass", 2]);
    expect(v.evidence).toMatch(/2 changes kept, 1 of them cuts/);
  });

  it("passes a run that has changed nothing", async () => {
    const v = await gate.run(NO_GAME, ctxOf(join(root, "no-runs")));
    expect([v.state, v.examined]).toEqual(["pass", 0]);
  });

  it("fails an interval that holds zero, an offset, and a cut toward an advisory target", () => {
    const rows = readChanges([HEAD, GOOD[0]!.join("\t"), ["2026-12-10", "A6", "enemies.sentry.hp", "36", "30", "fights.spread", "c", "p", "reference", "+1 [-0.5, 2.5]", "none", "eases", "", ""].join("\t"), ["2026-12-10", "A6", "cards.x", "3", "2", "routes.count-reference", "c", "p", "reference", "-1 [-2, -0.5]", "down", "hardens", "infinite", ""].join("\t")].join("\n"));
    const codes = proposalFaults(rows, new Set(["fights.spread", "routes.count-reference"]), "f").map((f) => `${f.code} ${f.path}`);
    expect(codes).toEqual(["balance.interval-zero f:3", "balance.cut-to-advisory f:4", "balance.offset f:3"]);
  });

  it("reads an interval as written", () => {
    expect(intervalOf("+3.1 [0.8, 5.4]")).toEqual([0.8, 5.4]);
    expect(intervalOf("-2.0")).toBeNull();
    expect(BAD).toHaveLength(14);
  });
});
