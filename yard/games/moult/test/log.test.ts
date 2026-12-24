// What the page reads out of a fight is words. Regression (2026-12-24): what a rule only marks for the page's plates, and says nothing of,
// was read out by its name in the code: "Moult: by:follows 0."

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { fumble } from "../players/blind.ts";

it.each(Object.values(game.content.cases).filter((c) => c.tier === "boss").map((c) => c.id as string))("nothing is read out by its name in the code: %s", (fight) => {
  let state: GameState = newRun(game, { seed: seed(4), difficulty: "hard" }), before = observe(game, state);
  Object.assign(state.run, { act: game.content.cases[fight as never]!.act, hp: 600, maxHp: 600 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight as never, soured: false, street: null });
  const named: string[] = [];
  for (let k = 0; k < 60 && state.screen.screen === "encounter"; k++) {
    const now = observe(game, state), went = step(game, state, legalAction(game, state, fumble(game, state, now, () => 0) as never)!.action);
    if (!went.ok) throw new Error("refused");
    before = now;
    state = went.state;
    named.push(...narrate(went.events as never, before, observe(game, state)).filter((line) => /^moult: /i.test(line)));
  }
  expect(named).toEqual([]);
});
