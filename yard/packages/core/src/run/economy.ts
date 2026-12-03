// V32: run numbers that relics change. Content stays immutable: the run layer
// reads each number through here, as the content's number plus the deltas of
// the relics owned, a `set` replacing it, never below 0. Only relics count,
// since Habits are in play only during an encounter.

import type { EconomyField, StaticMod } from "../ops.ts";
import type { Game } from "../rules.ts";
import type { RunState } from "../state.ts";
import { relicDef } from "../engine/lookup.ts";

type EconomyMod = Extract<StaticMod, { readonly mod: "economy" }>;

/** The economy statics of the relics owned, in the order got. */
export function economyMods(game: Game, run: RunState, field: EconomyField): EconomyMod[] {
  const out: EconomyMod[] = [];
  for (const relic of run.relics) {
    for (const s of relicDef(game.content, relic).passives.statics) if (s.mod === "economy" && s.field === field) out.push(s);
  }
  return out;
}

/** A number with the owned relics' changes: deltas added, the last `set` replacing the result, never below 0. */
export function adjusted(game: Game, run: RunState, field: EconomyField, base: number): number {
  let value = base;
  let set: number | null = null;
  for (const m of economyMods(game, run, field)) {
    value += m.delta ?? 0;
    if (m.set !== undefined) set = m.set;
  }
  return Math.max(0, set ?? value);
}

/**
 * The run number a field names: card reward size (every card reward, the
 * boss's rares included, never the Fence), Study's upgrades, off-duty actions
 * per act, and the heal after a case (rules 96 and 133, after difficulty).
 * Lead lifespans are per lead (difficulty.ts leadLifespan).
 */
export function economyValue(game: Game, run: RunState, field: Exclude<EconomyField, "leadLifespan">): number {
  const eco = game.content.economy;
  switch (field) {
    case "offerSize":
      return adjusted(game, run, field, eco.offerSize);
    case "studyUpgrades":
      return adjusted(game, run, field, eco.studyUpgrades);
    case "offDutyPerAct":
      return adjusted(game, run, field, eco.offDutyPerAct);
    case "healAfterCase":
      return adjusted(game, run, field, eco.healAfterCase[run.difficulty]);
  }
}
