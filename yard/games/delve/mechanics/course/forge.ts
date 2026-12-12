// Keld's forge (4.2; promise 23), the course's act between fights (the contract's `hub`). Ore keeps the metal of the
// seam it came from, and the tuning's `forgeOre` of a metal (less than one plain seam of its place since T5 r1 closed fork
// dig-price on forge-cheaper) raises one card one tier, up to that metal's tier. Roots-metal comes only from the Old
// Country's seams, so the ladder's jump waits behind its dig. Owned by the T4 unit "course".

import type { CardUid, Game, HubActs, HubOffer, Json, ModulePay, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardOnScreen, raiseTier } from "../../../../packages/core/src/index.ts";
import type { CourseRun, CourseTuning, OreByMetal } from "../types.ts";
import { placeIndex } from "../types.ts";
import { cardData, caseData, placeOf } from "./data.ts";
import { kindId } from "./kinds.ts";
import type { KindKey } from "./kinds.ts";
import { courseTuning } from "./tuning.ts";
import { cardText, courseText, tierName } from "./words.ts";

/** What the forge raises first: the card that does the most with a tier (sim.ts `FORGE_ORDER`; its "glare" is Dazzle). */
const FORGE_ORDER: readonly KindKey[] = ["mattock", "sledge", "pick", "chisel", "dazzle", "wall", "fold", "brace"];
const RANK: ReadonlyMap<string, number> = new Map(FORGE_ORDER.map((k, i) => [kindId(k), i]));

/** A spike that reads a count (Raise the Fold, Temper), of which two do not add up: the larger counts. */
export const countsOne = (game: Game, card: string): boolean => cardData(game, card)?.kind === "spike" && (cardData(game, card)?.ops.some((o) => o.op === "foldMend" || o.op === "edgeTier") ?? false);

/** The pack's ore by metal (`run.mech.course`). */
export const oreOf = (r: Json | null): OreByMetal => (r as CourseRun | null)?.ore ?? {};

/** The ore in the pack of every metal. */
export const oreCount = (r: Json | null): number => Object.values(oreOf(r)).reduce((a, n) => a + n, 0);

/** Ore for one tier paid in this metal: the tuning's `forgeOre` of the first place whose metal reaches it. */
export function forgePrice(t: CourseTuning, metal: number): number {
  const i = t.seamMetal.findIndex((m) => m >= metal);
  return t.forgeOre[i === -1 ? t.forgeOre.length - 1 : i]!;
}

/** Ore a fight pays for being a harder one, and the metal it is paid in. */
export type HarderPay = { readonly n: number; readonly metal: number };

/**
 * What a harder fight (the elite tier) pays as it is won beyond the ore dug in it (LN117, 2026-12-11, the maintainer;
 * LN45 (3)): the tuning's `harderOre` of its place, in the metal of its seam. Null for a plain fight, a boss, and a
 * place that pays none. The course's close pays it; the run page draws it on the harder way before it is taken and the
 * reward names it (client grid.tsx, views.tsx).
 */
export function harderPay(game: Game, caseId: string): HarderPay | null {
  const def = game.content.cases[caseId as keyof Game["content"]["cases"]];
  if (def === undefined || def.tier !== "elite") return null;
  const t = courseTuning(game);
  const pi = placeIndex(placeOf(game, caseId, def.act));
  const n = t.harderOre[pi] ?? 0;
  return n > 0 ? { n, metal: caseData(game, caseId)?.seam?.metal ?? t.seamMetal[pi]! } : null;
}

/** A harder fight's pay as a person says it: "3 bluesilver ore". */
export const harderPayWords = (p: HarderPay): string => `${p.n} ${tierName(p.metal)} ore`;

/**
 * What a fight pays in the course's own run resource, as data (core `Mechanic.pays`; LN118, 2026-12-11, the maintainer):
 * the same `harderPay` the close pays, so the two cannot drift, by the words the harder way's tooltip draws ("Win it for
 * 3 bluesilver ore on top of what you dig", client grid.tsx `harderTags`). None for a plain fight or a boss.
 */
export function harderPays(game: Game, caseId: string): readonly ModulePay[] {
  const more = harderPay(game, caseId);
  return more === null ? [] : [{ what: "ore", n: more.n, words: harderPayWords(more) }];
}

/** The metal a card at `tier` is raised with: the lowest metal past its tier the pack holds a tier's price of, or null. */
function payWith(game: Game, ore: OreByMetal, tier: number): number | null {
  const t = courseTuning(game);
  if (tier + 1 > (game.content.tuning.topTier ?? 1)) return null;
  const metals = Object.keys(ore)
    .map(Number)
    .filter((m) => m > tier && (ore[m] ?? 0) >= forgePrice(t, m))
    .sort((a, b) => a - b);
  return metals[0] ?? null;
}

/**
 * A card the forge can raise: one the course lays (never junk) whose words change a tier up, so the raise changes one of
 * its numbers. Swing Through, Read the Grain, a Lampstone, a False Dawn and the spikes with no sized number read no tier: the
 * forge offered them, and the ore bought nothing (T5 r1 finding F5).
 */
const raisable = (game: Game, run: RunState, uid: CardUid): boolean => {
  const inst = run.deck[uid];
  const data = inst === undefined ? null : cardData(game, inst.card);
  if (inst === undefined || data === null) return false;
  const t = courseTuning(game);
  return courseText(data, inst.tier + 1, t) !== courseText(data, inst.tier, t);
};

/**
 * What the forge offers now, best first: one offer for each card and tier the pack's ore can raise, or nothing. A visit
 * raises while the ore lasts, each raise its own offer.
 *
 * 2026-12-12, LN43 (the owner, 2026-12-10): "no stage hardens Act 1 for the expert". A1's one raise a visit (synthesis
 * 4.2, ask T7-forge-one-piece) did: the owner-line player won the Great Tor 43 of 184 times against the base's 80 of 191,
 * and 85 of 200 with raises while ore lasts (results/A1/r1/p0/verifier.md finding 2). The run grows at the forge (LN95).
 */
export function forgeMenu(game: Game, run: RunState, r: Json | null): HubOffer[] {
  const ore = oreOf(r);
  const t = courseTuning(game);
  const seen = new Set<string>();
  const out: { readonly offer: HubOffer; readonly rank: number; readonly counted: number; readonly uid: number }[] = [];
  for (const inst of Object.values(run.deck)) {
    const metal = raisable(game, run, inst.uid) ? payWith(game, ore, inst.tier) : null;
    if (metal === null) continue;
    const sig = `${inst.card}:${inst.tier}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    const def = game.content.cards[inst.card];
    // "Forge", not "Raise": a card named Raise the Fold read "Raise Raise the Fold" (T5 r1 finding F5). The card by
    // core's `cardOnScreen`, its tier said as every screen says it (LN36 (1): "Forge Mattock #3 to salt-iron" named a
    // bluesilver Mattock bare).
    const name = def === undefined ? `${inst.card} #${inst.uid}` : cardOnScreen(game, def, inst.tier, inst.uid);
    const gives = def === undefined ? null : cardText(game, def, inst.tier + 1);
    out.push({
      offer: { payload: `raise:${inst.uid}`, name: `Forge ${name} to ${tierName(inst.tier + 1)}`, price: `${forgePrice(t, metal)} ${tierName(metal)} ore`, ...(gives === null ? {} : { gives }) },
      rank: RANK.get(inst.card) ?? FORGE_ORDER.length,
      // 2026-12-12, A2 (ask T5-forge-fold; LN90): of two Folds or two Tempers the larger counts and the other adds
      // nothing (rules course.fold-strike, course.temper-row), so the copy that counts is offered first: a player who
      // takes the first offer raised the two in turn.
      counted: countsOne(game, inst.card) ? -inst.tier : 0,
      uid: inst.uid,
    });
  }
  return out.sort((a, b) => a.rank - b.rank || a.counted - b.counted || a.uid - b.uid).map((x) => x.offer);
}

/** Takes one offer: raises the card a tier (core's `raiseTier`) and spends a tier's price of the metal it is paid in. */
export function forgeApply(sim: Sim, r: Json | null, payload: string): Json {
  const m = /^raise:([1-9][0-9]*)$/.exec(payload);
  const run = sim.state.run;
  const ore = oreOf(r);
  const uid = Number(m?.[1]) as CardUid;
  const metal = m === null || !raisable(sim.game, run, uid) ? null : payWith(sim.game, ore, run.deck[uid]!.tier);
  if (metal === null) throw new Error(`the forge does not take ${payload} now`);
  raiseTier(sim, uid);
  return { ore: { ...ore, [metal]: ore[metal]! - forgePrice(courseTuning(sim.game), metal) } } satisfies CourseRun;
}

/** The forge as the course's `hub`. */
export const forge: HubActs = { menu: forgeMenu, apply: forgeApply };
