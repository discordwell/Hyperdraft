// Regression (2026-12-22): nine foes' pages said "When the fight calls for it, instead: Drop 16" and never when, so a
// reader could plan no turn from them. A move a foe's own rule puts in is said with when it comes (course/foes `puts`),
// and that sentence is held in play to a reading of its words (wiki/readings.ts).

import { describe, expect, it } from "vitest";
import type { EnemyDef } from "../../../packages/core/src/index.ts";
import { caseId, enemyId, mechFoePuts } from "../../../packages/core/src/index.ts";
import { describeEnemy, foeOrder, movesOf, plainSentence } from "../../../packages/wiki/src/behaviour.ts";
import { checkClaim, simulateFights } from "../../../packages/wiki/src/simulate.ts";
import { game } from "../content/index.ts";
import { FOES } from "../mechanics/course/foes/index.ts";
import { READINGS } from "../wiki/readings.ts";

/** All but the King's Miner: his pick strikes in Wren's own Work, and the wiki's check takes a move put in for one made in the foes' turn. */
const foes: readonly EnemyDef[] = Object.values(game.content.enemies).filter((e) => e.id !== "delve_household");
/** A fight each foe whose rule puts a move in is met in. */
const MET: Readonly<Record<string, string>> = {
  climber: "a2_ravine",
  crawler: "fight_10",
  gnawer: "fight_2",
  hornblower: "a2_horn",
  hungry: "fight_17",
};

describe("a move a foe's own rule puts in", () => {
  it.each(foes.map((e) => [e.name, e] as const))("%s: no move of its page is left without when it comes", (_name, e) => {
    // A move kept twice for a saved fight is one move to a reader (behaviour.ts `movesOf`).
    const { setByFight } = describeEnemy(game, e);
    const told = { ...e.pattern, actions: e.pattern.actions.filter((m) => !setByFight.includes(m.id)) };
    expect(movesOf({ ...told, actions: [...told.actions, ...e.pattern.actions] }).slice(movesOf(told).length)).toEqual([]);
  });

  it.each(Object.keys(MET))("%s: its page and its order say when, and it comes then", (key) => {
    const e = game.content.enemies[enemyId(`delve_${key}`)]!;
    const { says } = mechFoePuts(game, e.id)!;
    const told = describeEnemy(game, e);
    expect(told.sentences.map(plainSentence).join(" ")).toContain(says);
    expect(foeOrder(game, e)).toContain(says);
    const tracks = simulateFights(game, 8, [caseId(`delve_${MET[key]}`)], READINGS).enemies.get(e.id)!;
    expect(checkClaim(told.claims.find((c) => c.kind === "put")!, tracks)).toMatchObject({ ok: true, detail: expect.stringMatching(/^0 of/) });
  });

  it("is met by every foe that has one", () => {
    expect(Object.keys(FOES).filter((key) => FOES[key]!.puts !== undefined)).toEqual(Object.keys(MET));
  });
});
