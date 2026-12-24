// What a foe says of a moult is what a moult does, in every fight, turn after turn. Regression (a player, 2026-12-24): a Blackbeetle
// that cleaned its feelers and hit for 5 came for her though its words said "while it is not attacking", and one without its head
// said it would come and went on kicking the other.

import { expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

const foes = (state: GameState) => { const { screen } = observe(game, state); return screen.view === "encounter" ? screen.enemies : []; };
const does = (state: GameState, t: "endTurn" | "mech"): GameState | null => {
  const by = legalActions(game, state).find(({ action: a }) => a.t === t && (t !== "mech" || (a as { readonly payload: string }).payload === "moult"));
  const done = by === undefined ? null : step(game, state, by.action);
  return done?.ok === true ? done.state : null;
};

it("says that it comes for her now where a moult brings it, and nowhere else", () => {
  const wrong: string[] = [];
  let came = 0, stayed = 0;
  for (const id of Object.keys(game.content.cases) as CaseId[]) {
    let state: GameState = newRun(game, { seed: seed(4), difficulty: "hard" });
    Object.assign(state.run, { act: game.content.cases[id]!.act, hp: 900, maxHp: 900 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
    // Enough that she is never Soft of herself: what some do hangs on that.
    if (state.screen.screen === "encounter") state.screen.enc.player.block = 2000;
    for (let turn = 1; turn <= 5; turn++) {
      if (state.screen.screen !== "encounter") break;
      const out = does(state, "mech");
      if (out !== null) for (const e of foes(state)) {
        const says = e.traits?.find((t) => (t.id as string) === "smells_moult")?.says.includes("If you moult this turn") === true;
        const after = foes(out).find((x) => x.uid === e.uid), comes = after !== undefined && (after.intent?.action as string) === "lunge" && (e.intent?.action as string) !== "lunge";
        if (comes) came++; else stayed++;
        if (says !== comes) wrong.push(`${id}, turn ${turn}, ${e.name}: ${e.intent?.action} says ${says}, does ${comes}`);
      }
      const next = does(state, "endTurn");
      if (next === null) break;
      state = next;
    }
  }
  expect(wrong).toEqual([]);
  expect([came > 50, stayed > 50]).toEqual([true, true]);
});
