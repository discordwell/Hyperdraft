// Every boss opened by the page's address (trial.ts): its own fight, on Hard, whichever run's things come with it.

import { expect, it } from "vitest";
import { LAST_STOP, actionKey, legalAction, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { BOSSES, BOSS_STARTS } from "../trial.ts";

it("opens each of the nine at its door, one press from its fight", () => {
  const met = Object.keys(BOSS_STARTS).map((name) => [0, 1, 2].map((seed) => {
    const s = BOSS_STARTS[name]!(seed), last = s.run.map!.stops.find((x) => x.kind === LAST_STOP)!;
    const r = step(game, s, legalAction(game, s, actionKey({ t: "travel", stop: last.id }))!.action, { events: false });
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error(`${name}: no fight`);
    expect(r.state.run.difficulty).toBe("hard");
    return r.state.screen.enc.caseId as string;
  }));
  expect(met).toEqual(Object.values(BOSSES).map((b) => [0, 1, 2].map(() => `moth_${b.act}_${b.room}`)));
  expect(new Set(met.flat()).size).toBe(game.content.acts.reduce((n, a) => n + 1 + (a.others?.bosses?.length ?? 0), 0));
});
