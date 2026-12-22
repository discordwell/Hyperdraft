// What is bolted on or rides along in a run, with its rules (language.ts `Rule`): the fittings, then the riders, then what
// the run owes or is owed, each in the order got. A fight reads them through the port; the run's own acts and the ash,
// which read no fight's train, read them here.

import type { CaseTier, Game, RelicDef, RunState } from "../../../../packages/core/src/index.ts";
import { OWED, RIDERS, isOwed, isRider } from "../../content/riders.ts";
import type { Bolted, Rule, StandingName, Term, TrainRun } from "../types.ts";
import { TRAIN, flatActs, hearsOf } from "../types.ts";
import { stacked } from "./holds.ts";
import { actRow, hearsRow, holdRow } from "./table.ts";

/** What a fitting's relic carries as its `mech`: its rules, a sentence of its own where theirs do not read well (own.ts), and what a card of the deck must do before a run is offered it (offers.ts). */
export type FittingData = { readonly rules: readonly Rule[]; readonly says?: string; readonly needs?: "boiler" | "spend" };

/** A fitting's rules; none for one that has none (a Berth). */
export const relicRules = (relic: RelicDef): readonly Rule[] => (relic.mech as FittingData | undefined)?.rules ?? [];
export const relicNeeds = (relic: RelicDef): FittingData["needs"] => (relic.mech as FittingData | undefined)?.needs;
export const relicSays = (relic: RelicDef): string | undefined => (relic.mech as FittingData | undefined)?.says;

/** Whether what is owed holds now: `tier`, the fight's, or null between fights, where what is owed to a fight does not. */
export const inForce = (term: Term, act: number, tier: CaseTier | null): boolean => ("run" in term || (tier !== null && ("left" in term || term.act === act))) && (!("hard" in term) || tier === "elite");

const built = new WeakMap<Rule, boolean>();
/** Whether every word of a rule has its row (table.ts). A rider's help, or a debt, that says one still to be written sleeps until it is. */
export function isBuilt(rule: Rule): boolean {
  let whole = built.get(rule);
  if (whole === undefined) {
    whole = flatActs([rule]).every((a) => (a.do === "while" ? holdRow(a.what).unbuilt : a.do === "on" ? hearsOf(a).some((h) => hearsRow(h).unbuilt) : actRow(a.do).unbuilt) !== true);
    built.set(rule, whole);
  }
  return whole;
}

/** The rules a run carries, by what carries them, in a fight of this tier or, with none, between fights. */
export function boltedOf(game: Game, run: RunState, tier: CaseTier | null = null): readonly Bolted[] {
  const out: Bolted[] = [];
  const add = (key: string, rules: readonly Rule[]): void => void (rules.length > 0 && out.push({ key, rules }));
  for (const id of run.relics) {
    const relic = game.content.relics[id];
    if (relic !== undefined) add(id, relicRules(relic));
  }
  const mine = run.mech?.[TRAIN] as unknown as TrainRun | undefined;
  for (const key of mine?.riders ?? []) if (isRider(key)) add(key, RIDERS[key].rules.filter(isBuilt));
  for (const [key, term] of Object.entries(mine?.owed ?? {})) if (isOwed(key) && inForce(term, run.act, tier)) add(key, OWED[key].rules.filter(isBuilt));
  return out;
}

/** How much of a name what a run carries holds, its rules counted together as the name's row says; `none` where nothing does. */
export function boltedHolds(bolted: readonly Bolted[], what: StandingName, none: number): number {
  const rules = bolted.flatMap((b) => b.rules).filter((r) => r.do === "while" && r.what === what);
  return stacked(what, rules, none);
}
