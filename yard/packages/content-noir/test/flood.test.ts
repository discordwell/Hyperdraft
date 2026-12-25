// Sluice Gate Nine's water (content src/act2/spine.ts). The owner, BRIEF 5.14: draining water does not hurt you, it hurts them.

import { expect, it } from "vitest";
import type { CaseDef, EnemyId, GameState } from "@yard/core";
import { caseId, createLog, encSim, refreshSwappedIntents } from "@yard/core";
import { DEEP_SHIFT, DIVER, MAYOR_HALE, TORPEDO } from "../src/act2/enemies.ts";
import { SLUICE_GATE_NINE } from "../src/act2/spine.ts";
import { edit, enc, end, gameWith, noir, see, start } from "./verify/helpers.ts";

const slot = (enemy: EnemyId) => ({ enemy, cast: null, ownStep: null });
/** The gate with everybody the water knows in the first wave. */
const room: CaseDef = { ...noir.content.cases[SLUICE_GATE_NINE]!, id: caseId("t_flood"), enemies: [MAYOR_HALE, DIVER, DEEP_SHIFT, TORPEDO].map(slot), waves: [] };
const game = gameWith({ cases: [room] });
/** Two boxes of water, and the gate closed or not. */
const at = (closed: boolean): GameState => {
  const s = edit(start(game, { case: room.id, deck: Array<string>(12).fill("duck"), hp: 500 }), (c) => {
    for (const b of enc(c).progress.beats.slice(0, closed ? 2 : 0)) for (const st of b.steps) st.filled = true;
    enc(c).progress.meter!.filled = 1;
  });
  refreshSwappedIntents(encSim({ game, state: s, log: createLog(false) }));
  return s;
};
/** What a turn takes: off you beyond what the men show, and off each of them. */
const turn = (closed: boolean) => {
  const s = at(closed), t = end(game, s), men = see(s, game).enemies.flatMap((e) => e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
  return { you: s.run.hp - t.run.hp - men, hurt: enc(s).enemies.filter((e) => enc(t).enemies.find((x) => x.uid === e.uid)!.hp < e.hp).map((e) => e.enemy), meter: see(t, game).meter!.filled };
};

it("rising it hurts you and the men with no dress for it; draining it hurts them alone, and goes down", () => {
  const [up, down] = [turn(false), turn(true)];
  expect([up.you > 0, up.hurt, up.meter]).toEqual([true, [DEEP_SHIFT, TORPEDO], 2]);
  expect(down).toEqual({ you: 0, hurt: [DEEP_SHIFT, TORPEDO], meter: 0 });
});
