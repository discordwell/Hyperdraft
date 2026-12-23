// Who waits in a Hard room, told on the plan from the act's start. The room's case is bound as the plan is made (content/
// map.ts `hard`), and a Hard room is the risk a strong player takes on purpose, so he is told what he would be taking on.
// Regression (a fresh player, 2026-12-23): the plan said a Hard room's trophy, its card and its prize money and not who
// was in it, and he learned SCP-914 had been in one only from the Doorman's note, after he had walked past it.
//
// Its name alone. The case's own title is a hint at how the room is won ("Don't Look"), so a room ahead does not say it.

import type { CaseId, Game, MapStop, RunState } from "../../../../packages/core/src/index.ts";
import { caseDef, enemyDef, mapRulesOf } from "../../../../packages/core/src/index.ts";

/** Who a Hard room is about, by name: its elite, else whoever stands first in it. */
export function whoWaits(game: Game, id: CaseId): string {
  const there = caseDef(game.content, id).enemies.map((slot) => enemyDef(game.content, slot.enemy));
  return (there.find((e) => e.role === "elite") ?? there[0]!).name;
}

/** Whether a stop of the plan is a Hard room. */
export function isHardRoom(game: Game, kind: string): boolean {
  const does = mapRulesOf(game)?.kinds[kind]?.does;
  return does?.does === "fight" && does.tier === "elite";
}

/** What stands at a stop still ahead (core `HubActs.stands`): a Hard room's own, by name. A room behind him says its case's title, as every room does. */
export function standsAt(game: Game, run: RunState, stop: MapStop): { readonly name: string; readonly says: string } | null {
  const behind = run.map?.taken.includes(stop.id) === true || run.map?.passed.includes(stop.id) === true;
  return behind || stop.case === null || !isHardRoom(game, stop.kind) ? null : { name: whoWaits(game, stop.case), says: "" };
}
