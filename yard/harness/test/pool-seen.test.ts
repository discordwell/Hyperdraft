// What a run shows of its pool (harness unit HX-b; ledger LN332 to LN335, LN340; BRIEF 5.43): the band fails a pool a
// player can count on and a named slot, passes a sound one, and the census at T5 lists what the band would fail.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import band from "../checks/balance/pool-seen.check.ts";
import census from "../checks/content/pool-seen-census.check.ts";
import countedOn from "../plants/balance/pool-counted-on.plant.ts";
import { plantPoolSeen, readingAt, soundPoolSeen } from "../plants/content/pool-seen-base.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
let root: string;
let stub: Game;
const ctxOf = (): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null });

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "yard-pool-seen-"));
  stub = await loadGame("stub");
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("balance.pool-seen", () => {
  it("fails its plant: a rare in 98% of runs, a boss relic in every run, the same opening cards every run", async () => {
    const made = await countedOn.make(stub, ctxOf());
    const v = await band.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    const codes = v.faults!.map((f) => `${f.code} ${f.path} ${f.row}`);
    expect(codes).toEqual(["balance.pool-counted-on cards:rare LN334", "balance.pool-counted-on relics:boss LN340", "balance.pool-named-slot opening LN334"]);
    const rare = v.faults!.find((f) => f.path === "cards:rare")!;
    expect(rare.message).toMatch(/^a player can count on a given rare card: one is shown in 98% of runs .* over the line of 67% \(pool\.count-on-line†\); the reference game shows a given rare card in 44% to 50% of runs$/);
    expect(rare.fix).toMatch(/^widen the rare cards to \d+ or more \(the smallest pool that reaches the line at these offers; no wider is asked, LN334\)/);
    expect(v.faults!.find((f) => f.path === "opening")!.message).toMatch(/shows the same cards in every run it comes up \(Alpha, Beta, Gamma\), in 100% of runs/);
  });

  it("passes a sound pool, and never fails commons, which the reference game counts on too", async () => {
    const ctx = plantPoolSeen(ctxOf(), "pool-sound", soundPoolSeen(stub, "stub", { cards: { common: 0.97 } }));
    const v = await band.run(stub, ctx);
    expect([v.state, v.faults]).toEqual(["pass", []]);
    expect(v.evidence).toMatch(/commons 97% \(/);
  });

  it("a pool just over the line names the pool that would reach it", async () => {
    const r = soundPoolSeen(stub, "stub");
    const ctx = plantPoolSeen(ctxOf(), "pool-over", { ...r, cards: { ...r.cards, uncommon: { ...readingAt(14, 0.7), poolForLine: 16 } } });
    const v = await band.run(stub, ctx);
    expect(v.faults!.map((f) => f.path)).toEqual(["cards:uncommon"]);
    expect(v.faults![0]!.fix).toMatch(/^widen the uncommon cards to 16 or more .* or show fewer a run \(at the pool of 14, 14 a run reach it\)/);
  });

  it("a missing census is a fault by name, never a pass", async () => {
    const v = await band.run(stub, { ...ctxOf(), plant: "pool-none", runs: join(root, "empty") });
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["content.no-pool-seen"]);
  });
});

describe("content.pool-seen-census", () => {
  it("lists what the band fails, and lists nothing on a sound pool", async () => {
    const made = await countedOn.make(stub, ctxOf());
    const v = await census.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.entries!.map((e) => e.path)).toEqual([expect.stringMatching(/^rare cards: a given one in 98% of runs/), expect.stringMatching(/^boss relics: a given one in 100% of runs/), "named slot opening: Alpha, Beta, Gamma in 100% of runs"]);
    expect(v.evidence).toMatch(/\| rare \| 16 \(16 to 19\) \|/);
    const sound = await census.run(stub, plantPoolSeen(ctxOf(), "pool-sound-2", soundPoolSeen(stub, "stub")));
    expect([sound.state, sound.entries]).toEqual(["pass", []]);
  });
});
