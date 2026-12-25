// Regression (2026-12-22): nine foes' pages said "When the fight calls for it, instead: Drop 16" and never when, so a
// reader could plan no turn from them. A move a foe's own rule puts in is said with when it comes (course/foes `puts`),
// and that sentence is held in play to a reading of its words (wiki/readings.ts). The rest are said in wiki/called.ts.

import { describe, expect, it } from "vitest";
import type { EnemyDef } from "../../../packages/core/src/index.ts";
import { caseId, enemyId, mechFoePuts } from "../../../packages/core/src/index.ts";
import { SET_BY_FIGHT, describeEnemy, foeOrder, plainSentence } from "../../../packages/wiki/src/behaviour.ts";
import { checkClaim, simulateFights } from "../../../packages/wiki/src/simulate.ts";
import { game } from "../content/index.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import { CALLED, called } from "../wiki/called.ts";
import { READINGS, STRONG_DECK } from "../wiki/readings.ts";

const foes: readonly EnemyDef[] = Object.values(game.content.enemies);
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
  it.each(foes.map((e) => [e.name, e] as const))("%s: no move of its page is left without when it comes", (_name, e) => {
    const page = [describeEnemy(game, e, called).sentences.map(plainSentence).join(" "), foeOrder(game, e, called)];
    for (const text of page) expect(text).not.toContain(SET_BY_FIGHT);
  });

  it.each(Object.keys(MET))("%s: its page and its order say when, and it comes then", (key) => {
    const e = game.content.enemies[enemyId(`delve_${key}`)]!;
    const { says } = mechFoePuts(game, e.id)!;
    const told = describeEnemy(game, e);
    expect(told.sentences.map(plainSentence).join(" ")).toContain(says);
    expect(foeOrder(game, e)).toContain(says);
    const tracks = simulateFights(game, 8, [caseId(`delve_${MET[key]}`)], READINGS, STRONG_DECK).enemies.get(e.id)!;
    expect(checkClaim(told.claims.find((c) => c.kind === "put")!, tracks)).toMatchObject({ ok: true, detail: expect.stringMatching(/^0 of/) });
  });

  it("is told of no move that its foe does not keep for the fight to set", () => {
    const kept = Object.values(game.content.enemies).flatMap((e) => describeEnemy(game, e).setByFight);
    expect(Object.keys(CALLED).sort()).toEqual([...kept].sort());
  });

  it("is met by every foe that has one", () => {
    // A room's own question (a rule with no foe of its name) keeps its kind's move and its kind's words for it.
    expect(Object.keys(FOES).filter((key) => FOES[key]!.puts !== undefined && enemyId(`delve_${key}`) in game.content.enemies)).toEqual(Object.keys(MET));
  });
});
