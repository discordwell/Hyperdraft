// What End turn costs her is written on it. The page asks its own observation, which the lesson and the relics' prices lay
// their own words over: once that lost it, and End turn said nothing in any fight (2026-12-23).

import { expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { costsHer, endNote, onEndTurn } from "../ends.tsx";
import type { Tried } from "../engine.tsx";
import client from "../index.tsx";

it.each([[[]], [["fare"]]])("of three men with nothing on her, with %j", (relics) => {
  const state = newRun(game, { seed: seed(1), difficulty: "regular", relics } as never);
  state.run.act = 2;
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a2_men" as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  state.screen.enc.player.block = 0;
  const o = client.engine.observe(state) as Tried, end = client.engine.legal(o).find((l) => l.action.t === "endTurn")!, went = client.engine.step(state, end.key);
  if (!went.ok) throw new Error("no end");
  const lost = state.run.hp - went.state.run.hp;
  expect(lost).toBeGreaterThan(0);
  const wakes = went.state.screen.screen === "encounter" ? went.state.screen.enc.player.block : -1;
  expect(o.ends!(null)).toEqual({ least: lost, most: lost, dies: null, shell: { least: wakes, most: wakes } });
});
