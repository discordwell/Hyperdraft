// Under a foe's sign its rule stands with how things are with it now. The rule alone kept to 130 letters (test/words.test.ts), and with
// the other it had up to 245, the half of them twice (a player, 2026-12-24).

import { expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { encounterOf, traitChips } from "../table.tsx";

const LETTERS = 140;

it("the note on a rule is short whatever has happened to it", () => {
  const long = new Map<string, string>(), told = new Set<string>();
  for (const id of Object.keys(game.content.cases)) {
    let state = newRun(game, { seed: seed(2), difficulty: "hard" }), r = 7;
    state.run.act = Number(/^a(\d)/.exec(id)?.[1] ?? 1) as typeof state.run.act;
    startEncounter({ game, state, log: createLog(false) }, { caseId: id as CaseId, soured: false, street: null });
    for (let i = 0; i < 45 && state.screen.screen === "encounter"; i++) {
      state.run.hp = state.run.maxHp = 900;
      for (const e of encounterOf(observe(game, state))!.enemies) for (const c of traitChips(e)) (told.add(c.tip), c.tip.length > LETTERS && long.set(`${e.enemy as string} ${c.glyph}`, c.tip));
      // Whatever comes to hand, and every fourth time the turn ends.
      const all = legalActions(game, state), of = (n: number): number => (r = (r * 48271) % 2147483647) % n, l = (of(4) === 0 ? all.find((x) => x.action.t === "endTurn") : undefined) ?? all[of(all.length)]!, next = step(game, state, l.action);
      if (!next.ok) break;
      state = next.state;
    }
  }
  expect([...long.values()]).toEqual([]);
  expect(told.size).toBeGreaterThan(200);
});
