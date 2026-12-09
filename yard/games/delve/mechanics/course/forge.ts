// Keld's forge (4.2; promise 23), the course's act between fights (X4b's `hub`): the ore of one plain seam of the act's
// place raises one card one tier, up to the place's metal. Owned by the T4 unit "course".

import type { CardUid, Game, Json, RunState, Sim } from "../../../../packages/core/src/index.ts";
import type { CourseRun } from "../types.ts";
import { PLACES, placeIndex } from "../types.ts";
import type { HubActs, HubOffer } from "../x4b.ts";
import { raiseTier } from "../x4b.ts";
import { cardData } from "./data.ts";
import { kindId } from "./kinds.ts";
import type { KindKey } from "./kinds.ts";
import { courseTuning } from "./tuning.ts";
import { tierName } from "./words.ts";

/** What the forge raises first: the card that does the most with a tier (sim.ts `FORGE_ORDER`; its "glare" is Dazzle). */
const FORGE_ORDER: readonly KindKey[] = ["mattock", "sledge", "pick", "chisel", "dazzle", "wall", "fold", "brace"];
const RANK: ReadonlyMap<string, number> = new Map(FORGE_ORDER.map((k, i) => [kindId(k), i]));

/** The act's place, its price in ore and the highest tier its forge raises to. */
function forgeOf(game: Game, run: RunState): { readonly price: number; readonly metal: number } {
  const t = courseTuning(game);
  const pi = placeIndex(PLACES[Math.min(3, Math.max(1, run.act)) - 1]!);
  return { price: t.forgeOre[pi]!, metal: Math.min(t.seamMetal[pi]!, game.content.tuning.topTier ?? 1) };
}

const oreOf = (r: Json | null): number => (r as CourseRun | null)?.ore ?? 0;

/** Whether the forge can raise this card now: one the course lays, under the place's metal. */
function raisable(game: Game, run: RunState, uid: CardUid, metal: number): boolean {
  const inst = run.deck[uid];
  return inst !== undefined && inst.tier < metal && cardData(game, inst.card) !== null;
}

/** What the forge offers now, best first: one offer for each card and tier, or nothing while the pack holds too little ore. */
export function forgeMenu(game: Game, run: RunState, r: Json | null): HubOffer[] {
  const { price, metal } = forgeOf(game, run);
  if (oreOf(r) < price) return [];
  const seen = new Set<string>();
  const out: { readonly offer: HubOffer; readonly rank: number; readonly uid: number }[] = [];
  for (const inst of Object.values(run.deck)) {
    if (!raisable(game, run, inst.uid, metal)) continue;
    const sig = `${inst.card}:${inst.tier}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    const name = game.content.cards[inst.card]?.name ?? inst.card;
    out.push({ offer: { payload: `raise:${inst.uid}`, name: `Raise ${name} #${inst.uid} to ${tierName(inst.tier + 1)}`, price: `${price} ore` }, rank: RANK.get(inst.card) ?? FORGE_ORDER.length, uid: inst.uid });
  }
  return out.sort((a, b) => a.rank - b.rank || a.uid - b.uid).map((x) => x.offer);
}

/** Takes one offer: raises the card a tier (X4b's `raiseTier`) and spends the ore. */
export function forgeApply(sim: Sim, r: Json | null, payload: string): Json {
  const m = /^raise:([1-9][0-9]*)$/.exec(payload);
  const run = sim.state.run;
  const { price, metal } = forgeOf(sim.game, run);
  if (m === null || oreOf(r) < price || !raisable(sim.game, run, Number(m[1]) as CardUid, metal)) throw new Error(`the forge does not take ${payload} now`);
  raiseTier(sim, Number(m[1]) as CardUid);
  return { ore: oreOf(r) - price };
}

/** The forge as X4b's `hub`. */
export const forge: HubActs = { menu: forgeMenu, apply: forgeApply };
