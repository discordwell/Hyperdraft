// What is bolted on or rides along in a run, with its rules (language.ts `Rule`): the fittings, then the riders, then what
// the run owes or is owed, each in the order got. A fight reads them through the port; the run's own acts and the ash,
// which read no fight's train, read them here.

import type { CaseTier, EnemyId, Game, RelicDef, RunState } from "../../../../packages/core/src/index.ts";
import { OWED, RIDERS, isOwed, isRider } from "../../content/riders.ts";
import type { Bolted, FoeData, Rule, StandingName, Term, TrainRun } from "../types.ts";
import { TRAIN } from "../types.ts";
import { foeDataOf } from "./data.ts";
import { stacked } from "./holds.ts";
import { holdRow } from "./table.ts";

/** What a fitting's relic carries as its `mech`: its rules, a sentence of its own where theirs do not read well (own.ts), and what a card of the deck must do before a run is offered it (offers.ts). */
export type FittingData = { readonly rules: readonly Rule[]; readonly says?: string; readonly needs?: "boiler" | "spend" };

/** A fitting's rules; none for one that has none (a Berth). */
export const relicRules = (relic: RelicDef): readonly Rule[] => (relic.mech as FittingData | undefined)?.rules ?? [];
export const relicNeeds = (relic: RelicDef): FittingData["needs"] => (relic.mech as FittingData | undefined)?.needs;
export const relicSays = (relic: RelicDef): string | undefined => (relic.mech as FittingData | undefined)?.says;

/** Whether what is owed holds now: `tier`, the fight's, or null between fights, where what is owed to a fight does not. */
export const inForce = (term: Term, act: number, tier: CaseTier | null): boolean => ("run" in term || (tier !== null && ("left" in term || term.act === act))) && (!("hard" in term) || tier === "elite");

/** The rules a run carries, by what carries them, in a fight of this tier or, with none, between fights. */
export function boltedOf(game: Game, run: RunState, tier: CaseTier | null = null): readonly Bolted[] {
  const out: Bolted[] = [];
  const add = (key: string, rules: readonly Rule[]): void => void (rules.length > 0 && out.push({ key, rules }));
  for (const id of run.relics) {
    const relic = game.content.relics[id];
    if (relic !== undefined) add(id, relicRules(relic));
  }
  const mine = run.mech?.[TRAIN] as unknown as TrainRun | undefined;
  for (const key of mine?.riders ?? []) if (isRider(key)) add(key, RIDERS[key].rules);
  for (const [key, term] of Object.entries(mine?.owed ?? {})) if (isOwed(key) && inForce(term, run.act, tier)) add(key, OWED[key].rules);
  return out;
}

/** How much of a name what a run carries holds, its rules counted together as the name's row says; `none` where nothing does. */
export function boltedHolds(bolted: readonly Bolted[], what: StandingName, none: number): number {
  const rules = bolted.flatMap((b) => b.rules).filter((r) => r.do === "while" && r.what === what);
  return stacked(what, rules, none);
}

/** What a foe's health comes to in a fight of this tier, by what the run is owed (Death's hand): every foe's, one that comes in later too. */
export function healthOwed(run: RunState, tier: CaseTier, hp: number): number {
  const mine = run.mech?.[TRAIN] as unknown as TrainRun | undefined;
  return Object.entries(mine?.owed ?? {}).reduce((n, [key, term]) => {
    const share = isOwed(key) && inForce(term, run.act, tier) ? OWED[key].foes : undefined;
    return share === undefined ? n : Math.max(1, Math.ceil((n * share) / 10000));
  }, hp);
}

/** A foe's train data as a fight of this run reads it: at the run's difficulty, and each foe it brings in or becomes at the health it will come with. */
export function foeInFight(game: Game, run: RunState, tier: CaseTier, enemy: EnemyId): FoeData | null {
  const data = foeDataOf(game, enemy, run.difficulty);
  if (data === null || (data.calls === undefined && data.then === undefined)) return data;
  const comes = <T extends { readonly hp: number }>(other: T): T => ({ ...other, hp: healthOwed(run, tier, other.hp) });
  return { ...data, ...(data.calls === undefined ? {} : { calls: comes(data.calls) }), ...(data.then === undefined ? {} : { then: comes(data.then) }) };
}
