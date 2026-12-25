// Regression (2026-12-22): nine foes' pages said "When the fight calls for it, instead: Drop 16" and never when, so a
// reader could plan no turn from them. A move a foe's own rule puts in is said with when it comes (course/foes `puts`),
// and that sentence is held in play to a reading of its words (wiki/readings.ts). The rest are said in wiki/called.ts.

import { describe, expect, it } from "vitest";
import { caseId, enemyId, mechFoePuts } from "../../../packages/core/src/index.ts";
import { describeEnemy, foeOrder, plainSentence } from "../../../packages/wiki/src/behaviour.ts";
import { checkClaim, simulateFights } from "../../../packages/wiki/src/simulate.ts";
import { game } from "../content/index.ts";
import { READINGS, STRONG_DECK } from "../wiki/readings.ts";

/** A fight each foe whose rule puts a move in is met in. */
const MET: Readonly<Record<string, string>> = {
  climber: "a2_ravine",
  crawler: "fight_10",
  geode: "a2_geode",
  hornblower: "a2_horn",
  hungry: "fight_17",
  kinghouse: "fight_308",
};

describe("a move a foe's own rule puts in", () => {

  it.each(Object.keys(MET))("%s: its page and its order say when, and it comes then", (key) => {
    const e = game.content.enemies[enemyId(`delve_${key}`)]!;
    const { says } = mechFoePuts(game, e.id)!;
    const told = describeEnemy(game, e);
    expect(told.sentences.map(plainSentence).join(" ")).toContain(says);
    expect(foeOrder(game, e)).toContain(says);
    const tracks = simulateFights(game, 8, [caseId(`delve_${MET[key]}`)], READINGS, STRONG_DECK).enemies.get(e.id)!;
    expect(checkClaim(told.claims.find((c) => c.kind === "put")!, tracks)).toMatchObject({ ok: true, detail: expect.stringMatching(/^0 of/) });
  });
});
