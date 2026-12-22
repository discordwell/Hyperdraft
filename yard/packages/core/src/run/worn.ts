// Relics that wear out (content `RelicDef.fights`): what somebody gave you for your next fight, or your next two. Each
// counts the fights it has been through, and goes when it has been through as many as it is good for.

import type { StaticMod, StaticModKind } from "../ops.ts";
import type { RelicId } from "../ids.ts";
import type { Game, Sim } from "../rules.ts";
import type { RunState } from "../state.ts";
import { relicDef } from "../engine/lookup.ts";
import { takeRelicAway } from "./rewards.ts";

/** The static modifiers of one kind on the relics a run holds, read where no fight is on yet. */
export function runStatics<K extends StaticModKind>(game: Game, run: Pick<RunState, "relics">, kind: K): Extract<StaticMod, { readonly mod: K }>[] {
  return run.relics.flatMap((r) => relicDef(game.content, r).passives.statics.filter((s): s is Extract<StaticMod, { readonly mod: K }> => s.mod === kind));
}

/** Whether something you carry keeps everybody who is still to come out of the fight. */
export const nobodyComes = (game: Game, run: Pick<RunState, "relics">): boolean => run.relics.length > 0 && runStatics(game, run, "arrivals").some((s) => s.first === "never");

/** How many more fights a relic is good for, or null for one that is kept. */
export function fightsLeft(game: Game, run: Pick<RunState, "worn">, relic: RelicId): number | null {
  const good = relicDef(game.content, relic).fights;
  return good === undefined ? null : good - (run.worn?.[relic] ?? 0);
}

/** A fight is won and paid: each relic that wears out has one more behind it, and the ones that are done go. */
export function wearRelics(sim: Sim): void {
  const run = sim.state.run;
  for (const relic of [...run.relics]) {
    const left = fightsLeft(sim.game, run, relic);
    if (left === null) continue;
    const { [relic]: been, ...others } = run.worn ?? {};
    run.worn = left <= 1 ? others : { ...others, [relic]: (been ?? 0) + 1 };
    if (left > 1) continue;
    takeRelicAway(sim, relic);
    sim.log.emit({ e: "relicWorn", relic });
  }
}
