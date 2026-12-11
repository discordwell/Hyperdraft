// A module's own pay for a fight, read as pay (ask T7-pay-module, 2026-12-11; delve's T7 round 10: its harder fights
// paid ore in the course module's close, the run page drew it, and `screen.harder-way` still read "pays nothing beyond a
// plain way" because ore was not data to the reading). A module says it in `Mechanic.pays`; the reading of a fight's pay
// counts it, `fights.harder-pays` passes an elite whose only extra is that, and a module that says nothing is read as
// before.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Game } from "../../packages/core/src/index.ts";
import { fightPays, payGap, payWords, seen } from "../../packages/sim/src/index.ts";
import type { Ctx } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import harderPays from "../checks/fights/harder-pays.check.ts";
import { elitePaysPlain } from "../plants/fights/elite-pays-plain.plant.ts";
import { paysOre } from "./pays-ore.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };

let root: string;
let plain: Game;
const ctxOf = (): Ctx => ({ gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 0, plant: null });

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), "yard-pay-own-"));
  // Every elite paid as a plain fight by the content: what is left is what the module pays.
  plain = elitePaysPlain(await loadGame("stub"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("a module's own pay for a fight", () => {
  it("is not read where the module does not say it", () => {
    const elite = fightPays(plain).find((p) => p.tier === "elite")!;
    expect(elite.pay.own).toBeUndefined();
    expect(Object.keys(seen(elite.pay))).not.toContain("ore");
  });

  it("is seen, out-pays a plain fight, and has words a page can draw", () => {
    const game = paysOre(plain, 3);
    const pays = fightPays(game);
    const elite = pays.find((p) => p.tier === "elite")!;
    const normal = pays.find((p) => p.tier === "normal" && p.act === elite.act)!;
    expect(seen(elite.pay)["ore"]).toBe(3);
    expect(normal.pay.own).toBeUndefined();
    expect(payGap(elite.pay, normal)).toEqual({ plain: normal.case, more: ["ore"], less: [] });
    // A plain fight set against the harder one pays less ore, though its own reading has no such part.
    expect(payGap(normal.pay, elite).less).toEqual(["ore"]);
    expect(payWords(game, elite.pay)).toContain("3 stub ore");
    expect(payWords(game, normal.pay)).not.toContain("3 stub ore");
  });

  it("counts none for a module that says it pays 0", () => {
    const elite = fightPays(paysOre(plain, 0)).find((p) => p.tier === "elite")!;
    expect(elite.pay.own).toBeUndefined();
  });

  it("fights.harder-pays fails the elite paid as a plain fight and passes it once the module pays ore", async () => {
    const before = await harderPays.run(plain, ctxOf());
    expect(before.state).toBe("fail");
    const after = await harderPays.run(paysOre(plain, 3), ctxOf());
    expect(after.faults).toEqual([]);
    expect(after.state).toBe("pass");
    expect(after.evidence).toMatch(/ore 3/);
  });
});
