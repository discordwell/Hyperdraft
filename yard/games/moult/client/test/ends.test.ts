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

it("says what she loses, both numbers where she cannot know, and that she dies; and nothing where she loses none", () => {
  const says = (least: number, most: number, dies: "yes" | "maybe" | null = null): string | null => onEndTurn({ least, most, dies });
  expect([says(9, 9), says(9, 14), says(-3, 5), says(0, 0), says(-4, -4), says(70, 70, "yes"), says(20, 60, "maybe")]).toEqual(["\u22129", "9\u201314", "0\u20135", null, null, "You die", "May die"]);
  expect(costsHer({ least: 9, most: 14, dies: null })).toBe("you lose 9 to 14 health");
  expect(costsHer({ least: 0, most: 0, dies: null, might: { least: 5, most: 5 } })).toBe("you lose 5 Might");
  expect([endNote(null), endNote({ least: 0, most: 0, dies: null }), endNote({ least: 9, most: 9, dies: null, might: { least: 5, most: 5 } }), endNote({ least: 70, most: 70, dies: "yes" })]).toEqual([null, null, "Press it now and you lose 9 health and 5 Might.", "Press it now and you die."]);
  const wakes = (shell: number, most: number, more: number = shell): string | null => endNote({ least: most, most, dies: null, shell: { least: shell, most: more } });
  expect([wakes(9, 12), wakes(27, 0), wakes(0, 5), wakes(9, 0, 14)]).toEqual(["Press it now and you wake with 9 Shell and lose 12 health.", "Press it now and you wake with 27 Shell.", "Press it now and you wake with no Shell and lose 5 health.", "Press it now and you wake with 9 to 14 Shell."]);
});
