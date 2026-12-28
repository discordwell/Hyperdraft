// What is bolted on or rides along in a run, with its rules (language.ts `Rule`): the fittings, then the riders, then what
// the run owes or is owed, then what her cards do by being in the deck (types.ts `CardData.inDeck`), each in
// the order got. A fight reads them through the port; the run's own acts and the ash, which read no fight's train, read
// them here.

import type { CaseTier, EnemyId, Game, RelicDef, RunState } from "../../../../packages/core/src/index.ts";
import { OWED, helpOf, isOwed, isRider } from "../../content/riders.ts";
import type { Act, Bolted, FoeData, Rule, StandingName, Term, TrainRun } from "../types.ts";
import { TRAIN } from "../types.ts";
import { cardData, foeDataOf } from "./data.ts";
import { stacked } from "./holds.ts";
import { holdRow } from "./table.ts";
import { trainTuning } from "./tuning.ts";
import { runRules } from "./whose.ts";

/** What a fitting's relic carries as its `mech`: its rules, and a sentence of its own where theirs do not read well (own.ts). */
export type FittingData = { readonly rules: readonly Rule[]; readonly says?: string };

/** A fitting's rules; none for one that has none (a Berth). */
export const relicRules = (relic: RelicDef): readonly Rule[] => (relic.mech as FittingData | undefined)?.rules ?? [];
export const relicSays = (relic: RelicDef): string | undefined => (relic.mech as FittingData | undefined)?.says;

/** Whether what is owed holds now: `tier`, the fight's, or null between fights, where what is owed to a fight does not. */
export const inForce = (term: Term, act: number, tier: CaseTier | null): boolean => ("run" in term || (tier !== null && ("left" in term || term.act === act))) && (!("hard" in term) || tier === "elite");

/** What carries the rule of Buck's carriage where that is the run's and its rider is not aboard. */
export const BUCKS_CARRIAGE = "bucks_carriage";

/**
 * The rules a run carries, by what carries them, in a fight of this tier or, with none, between fights. `own`: the riders have
 * carriages of their own, and do no more than what stays beside them and what those do as a fight is won. That is said once,
 * though Buck's has the same rule: it counts the cards on both.
 */
export function boltedOf(game: Game, run: RunState, tier: CaseTier | null = null, own = trainTuning(game).ridersCarriages): readonly Bolted[] {
  const out: Bolted[] = [];
  const add = (key: string, rules: readonly Rule[]): void => void (rules.length > 0 && out.push({ key, rules }));
  for (const id of run.relics) {
    const relic = game.content.relics[id];
    if (relic !== undefined) add(id, relicRules(relic));
  }
  const mine = run.mech?.[TRAIN] as unknown as TrainRun | undefined;
  for (const key of mine?.riders ?? []) if (isRider(key)) add(key, own ? [...runRules(key), ...helpOf(key, own).rules] : helpOf(key, own).rules);
  if (own && mine?.bucks !== undefined && mine.riders?.includes(mine.bucks) !== true) add(BUCKS_CARRIAGE, runRules(mine.bucks));
  for (const [key, term] of Object.entries(mine?.owed ?? {})) if (isOwed(key) && inForce(term, run.act, tier)) add(key, OWED[key].rules);
  // Her own cards, wherever a fight has them; one made or lent for the fight goes with it.
  for (const c of Object.values(run.deck)) {
    const def = c.lifetime === "run" || c.lifetime === "act" ? game.content.cards[c.card] : undefined;
    const rules = def === undefined ? undefined : cardData(def)?.inDeck?.[c.tier > 0 ? 1 : 0];
    if (rules !== undefined) out.push({ key: `card/${c.uid}`, rules, card: c.uid });
  }
  return out;
}

/**
 * What a thing the run carries gives after each fight won: the same after a short fight and a long one (shape.ts `NO_STAYING`).
 * `upTo`: no more than that, by what still stands on so many of the train's carriages (`firstStands`, `most` of it).
 */
export type Pays = { readonly from: Bolted; readonly money: number; readonly heal: number; readonly upTo?: true };
export function paysOnWin(game: Game, run: RunState, most: number): readonly Pays[] {
  return boltedOf(game, run).flatMap((from) => {
    const acts = from.rules.flatMap((r) => (r.do === "on" && r.hears === "won" ? r.then : []));
    const counts = (a: Act): boolean => (a.do === "scrip" || a.do === "heal") && a.per !== undefined;
    const sum = (what: "scrip" | "heal"): number => acts.reduce((n, a) => n + (a.do === what ? (a.n ?? 0) * (counts(a) ? most : 1) : 0), 0);
    const [money, heal] = [sum("scrip"), sum("heal")];
    return money + heal === 0 ? [] : [{ from, money, heal, ...(acts.some(counts) ? { upTo: true as const } : {}) }];
  });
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
  if (data === null || (data.calls === undefined && data.then === undefined && data.throws === undefined)) return data;
  const comes = <T extends { readonly hp: number }>(other: T): T => ({ ...other, hp: healthOwed(run, tier, other.hp) });
  return { ...data, ...(data.calls === undefined ? {} : { calls: comes(data.calls) }), ...(data.then === undefined ? {} : { then: comes(data.then) }), ...(data.throws === undefined ? {} : { throws: comes(data.throws) }) };
}
