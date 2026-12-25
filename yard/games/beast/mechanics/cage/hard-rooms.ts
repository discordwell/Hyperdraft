// Who waits in a Hard room, told on the plan from the act's start. The room's case is bound as the plan is made (content/
// map.ts `hard`), and a Hard room is the risk a strong player takes on purpose, so he is told what he would be taking on.
// Regression (a fresh player, 2026-12-23): the plan said a Hard room's trophy, its card and its prize money and not who
// was in it, and he learned SCP-914 had been in one only from the Doorman's note, after he had walked past it.
//
// And of an Unknown one hand long, dealt from the room before it (content/map.ts `odd`), what it is.
//
// Its name alone. The case's own title is a hint at how the room is won ("Don't Look"), so a room ahead does not say it.

import type { CaseId, Game, MapStop, RunState } from "../../../../packages/core/src/index.ts";
import { caseAt, caseDef, enemyDef, mapRulesOf } from "../../../../packages/core/src/index.ts";
import { oneHandOf } from "./one-hand.ts";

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

/** What the plan says of a room one hand long that he sees from the room before it (as asked, 2026-12-24): in the words its button has (words.ts `doorName`). */
export const ASLEEP_SAYS = "you get one hand while everything outside your cage is asleep, and walking on costs nothing";

/** Whether a stop of the plan is known to be a room one hand long. */
export const isAsleepRoom = (game: Game, id: string | null | undefined): boolean => id != null && oneHandOf(game, id) !== null;

/** What stands at a stop still ahead (core `HubActs.stands`): a Hard room's own, by name; a room one hand long, in place of a fight's pay. A room behind him says its case's title, as every room does. */
export function standsAt(game: Game, run: RunState, stop: MapStop): { readonly name?: string; readonly says: string; readonly instead?: true } | null {
  const behind = run.map?.taken.includes(stop.id) === true || run.map?.passed.includes(stop.id) === true;
  if (!behind && isAsleepRoom(game, caseAt(run.map ?? {}, stop))) return { says: ASLEEP_SAYS, instead: true };
  return behind || stop.case === null || !isHardRoom(game, stop.kind) ? null : { name: whoWaits(game, stop.case), says: "" };
}
