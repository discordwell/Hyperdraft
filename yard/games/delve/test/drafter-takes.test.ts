// A6 r1 builder (2026-12-21; LN575, LN90, L64): the reference's run policy (players/run-policy.json) never took Light the
// Room or Temper, the two strongest first picks once A4 r2 rewrote them (LN442: Light the Room is a light itself; LN456:
// Temper counts every edge). Their weights were A3's, fitted before the rewrite, the lowest two of 120: of 253 and 272
// offers in the A5 job (confirm[0..300)), it took none. Taken whenever offered, each wins more runs on paired dev seeds
// (run/results/A6/r1/p0/builder.md). This holds the table to taking each one at a first-morning reward, over the skip
// and over a plain common offered beside it.
//
// 2026-12-21: Freeze and Thaw is the same fault again. It pays +4.53 fights a run over a card never played, and at -3.83
// the reference took it at 1 of 110 offers; its weight is 65.

import { describe, expect, it } from "vitest";
import { dot, loadTable, rewardFeatures } from "../../../packages/sim/src/index.ts";
import { fileURLToPath } from "node:url";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const table = loadTable(`${YARD}games/delve/players/run-policy.json`);
const starter = STARTER.map((k) => [kindId(k), false] as const);

/** The reward's options scored as the reference scores them, each take in order and the skip last. */
const scores = (options: readonly string[]): number[] => rewardFeatures(game, starter, 1, options.map((id) => [id, false] as const), table.rates).map((x) => dot(table.weights, x));

describe("LN575: the reference takes the strongest cards when they are offered", () => {
  for (const card of ["delve_lightroom", "delve_temper", "delve_freezethaw"])
    it(`takes ${card} over the skip and over a common beside it`, () => {
      const s = scores([card, "delve_wedge", "delve_hone"]);
      const best = s.indexOf(Math.max(...s));
      expect(best).toBe(0);
    });
});
