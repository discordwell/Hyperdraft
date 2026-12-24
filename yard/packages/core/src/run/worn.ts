// Relics that wear out (content `RelicDef.fights`): what somebody gave you for your next fight, or your next two. Each
// counts the fights it has been through, and goes when it has been through as many as it is good for.

import type { StaticMod, StaticModKind } from "../ops.ts";
import type { CaseDef } from "../content.ts";
import type { EnemyId, RelicId } from "../ids.ts";
import type { Game } from "../rules.ts";
import type { RunState } from "../state.ts";
import { relicDef } from "../engine/lookup.ts";
import { caseSteps } from "../query.ts";

/** The static modifiers of one kind on the relics a run holds, read where no fight is on yet. */
export function runStatics<K extends StaticModKind>(game: Game, run: Pick<RunState, "relics">, kind: K): Extract<StaticMod, { readonly mod: K }>[] {
  return run.relics.flatMap((r) => relicDef(game.content, r).passives.statics.filter((s): s is Extract<StaticMod, { readonly mod: K }> => s.mod === kind));
}

/** Whether something you carry keeps everybody who is still to come out of the fight, but the one it is about (`isAbout`). */
export const nobodyComes = (game: Game, run: Pick<RunState, "relics">): boolean => run.relics.length > 0 && runStatics(game, run, "arrivals").some((s) => s.first === "never");

/** How many turns later the first wave with a turn of its own comes, by what you carry. */
export const laterFirst = (game: Game, run: Pick<RunState, "relics">): number => runStatics(game, run, "arrivals").reduce((n, s) => n + (s.first === "never" ? 0 : s.first.later), 0);

/** Whether a Defeat step names him. He comes whatever keeps others out: the case could not be closed without him. */
export const isAbout = (def: CaseDef, enemy: EnemyId): boolean => caseSteps(def).some((s) => s.goals.some((g) => g.goal === "defeat" && g.enemy === enemy));

/** How many more fights a relic is good for, or null for one that is kept. */
export function fightsLeft(game: Game, run: Pick<RunState, "worn">, relic: RelicId): number | null {
  const good = relicDef(game.content, relic).fights;
  return good === undefined ? null : good - (run.worn?.[relic] ?? 0);
}
