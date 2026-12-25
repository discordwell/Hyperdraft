// What a beaten boss gives back as the next act starts (content/index.ts `HARD_BOSS_HEALS`; 2026-12-24, as asked: "What she
// gets back after the boss of Act 2 ... on Hard from now on only a part of what she has lost ... After the boss of Act 1
// nothing changes"): the run itself, what the text game says of it, and the wiki.

import { describe, expect, it } from "vitest";
import type { CaseId, Difficulty } from "../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { BOSS_HEALS } from "../wiki/run.ts";

const FULL = 70;
const bossesOf = (act: number) => Object.values(game.content.cases).filter((c) => c.act === act && c.tier === "boss");

/** Her health as a boss's fight is won and as the next act starts, a card passed, and what the text game said between. */
function parting(boss: CaseId, difficulty: Difficulty, hp: number): { readonly left: number; readonly begins: number; readonly said: readonly string[] } {
  const met = encounterState(game, { caseId: boss, difficulty, soured: false, deck: Array.from({ length: 10 }, () => ({ card: kindId("pick"), upgraded: true, tier: 1 })), relics: [], flags: [], hp }, 1);
  if (met.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = met.screen, { act } = game.content.cases[boss]!;
  let s = { ...met, run: { ...met.run, act, day: game.content.economy.daysPerAct }, screen: { ...met.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, hp: 1 })) } } } as typeof met;
  let left = hp;
  for (let i = 0; i < 6; i++) {
    const l = s.screen.screen === "encounter" ? legalActions(game, s).find((x) => /^endTurn:\d/.test(x.key)) : legalActions(game, s).find((x) => x.action.t === "leaveRelic" || x.action.t === "skipCard");
    const before = observe(game, s), r = step(game, s, l!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    s = r.state;
    if (s.run.act !== act) return { left, begins: s.run.hp, said: narrate(r.events, before, observe(game, s)) };
    left = s.run.hp;
  }
  throw new Error("the act never ended");
}

describe("what she gets back between the acts", () => {
  it.each(bossesOf(2).flatMap((c) => [10, 25, 41, FULL].map((hp) => [c.name, hp, c.id] as const)))("on Hard is half of what she has lost after %s, won with %i health", (_name, hp, id) => {
    const { left, begins, said } = parting(id, "hard", hp);
    const heal = Math.floor((FULL - left) / 2);
    expect(begins).toBe(left + heal);
    if (heal > 0) expect(said).toContain(`You heal ${heal}, to ${begins}.`);
  });

  it("is nine tenths on Hard after a boss of Act 1, as it was, and all of it on Regular after every boss", () => {
    for (const c of bossesOf(1)) {
      const { left, begins } = parting(c.id, "hard", 20);
      expect([c.name, begins]).toEqual([c.name, left + Math.floor(((FULL - left) * 9) / 10)]);
    }
    for (const c of [...bossesOf(1), ...bossesOf(2)]) expect([c.name, parting(c.id, "regular", 20).begins]).toEqual([c.name, FULL]);
  });

  it("is what the wiki says of it", () => {
    expect(BOSS_HEALS).toBe("all the health you are missing (on Hard 90% of it as Act 2 starts and half of it as Act 3 starts)");
  });
});
