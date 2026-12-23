// A6 r1 builder (2026-12-21; LN575, LN90, L64): the reference's run policy (players/run-policy.json) never took Light the
// Room or Temper, the two strongest first picks once A4 r2 rewrote them (LN442: Light the Room is a light itself; LN456:
// Temper counts every edge). Their weights were A3's, fitted before the rewrite, the lowest two of 120: of 253 and 272
// offers in the A5 job (confirm[0..300)), it took none. Taken whenever offered, each wins more runs on paired dev seeds
// (run/results/A6/r1/p0/builder.md). This holds the table to taking each one at a first-morning reward, over the skip
// and over a plain common offered beside it.
//
// 2026-12-21: Freeze and Thaw is the same fault again. It pays +4.53 fights a run over a card never played, and at -3.83
// the reference took it at 1 of 110 offers; its weight is 65.
//
// 2026-12-22: the table that weighs a card by the deck it joins (sim `withKey`; LN467, brief 5.81) is the default one, and
// the table before it is kept as players/run-policy-a6.json, so that the measures made with it can be made again.
//
// 2026-12-23: the table follows what a player who chooses by trial fights took (its `about`). That player took Freeze and
// Thaw at 24 of 102 offers, so the table no longer has to take it over the skip, and it is off this list. Light the Room
// and Temper stay on it: that player took them, and on a first morning no table may pass an opening.

import { describe, expect, it } from "vitest";
import { newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { dot, loadTable, rewardFeatures, runChoice } from "../../../packages/sim/src/index.ts";
import { fileURLToPath } from "node:url";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const table = loadTable(`${YARD}games/delve/players/run-policy.json`);
const starter = STARTER.map((k) => [kindId(k), false] as const);

/** The reward's options scored as the reference scores them, each take in order and the skip last. */
const scores = (options: readonly string[]): number[] => rewardFeatures(game, starter, 1, options.map((id) => [id, false] as const), table).map((x) => dot(table.weights, x));

describe("LN575: the reference takes the strongest cards when they are offered", () => {
  for (const card of ["delve_lightroom", "delve_temper"])
    it(`takes ${card} over the skip and over a common beside it`, () => {
      const s = scores([card, "delve_wedge", "delve_hone"]);
      const best = s.indexOf(Math.max(...s));
      expect(best).toBe(0);
    });
});

describe("the reference weighs a card by the deck it joins", () => {
  const withs = Object.keys(table.weights).filter((k) => k.startsWith("with."));

  it("names only cards of the pack in its pair weights", () => {
    expect(withs.length).toBeGreaterThan(0);
    for (const k of withs) for (const id of k.split(".").slice(1)) expect(Object.keys(game.content.cards), k).toContain(id);
  });

  /** What the reference takes of these cards into the starter's deck and `held`. */
  const takes = (held: Parameters<typeof kindId>[0], of: readonly Parameters<typeof kindId>[0][]): string => {
    const pack = { ...game, content: { ...game.content, firstChoice: { at: "start" as const, cards: of.map((k) => kindId(k)) } } };
    const run = newRun(pack, { seed: seed(1), difficulty: "hard", deck: [...STARTER, held].map((k) => ({ card: kindId(k), upgraded: false })) });
    return runChoice(pack, observe(pack, run), { weights: table.weights, rates: table.rates })[0]!.legal.key;
  };

  it("takes the Hammer into a Temper deck and the Glowworm Jar into a lit one", () => {
    expect(takes("temper", ["hammer", "glowworm"])).toBe("takeCard:delve_hammer");
    expect(takes("lightroom", ["hammer", "glowworm"])).toBe("takeCard:delve_glowworm");
  });
});
