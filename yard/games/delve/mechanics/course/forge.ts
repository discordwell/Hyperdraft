// Keld's forge (4.2; promise 23), the course's act between fights (the contract's `hub`). Ore keeps the metal of the
// seam it came from, and the tuning's `forgeOre` of a metal (less than one plain seam of its place since T5 r1 closed fork
// dig-price on forge-cheaper) raises one card one tier, up to that metal's tier. Roots-metal comes only from the Old
// Country's seams, so the ladder's jump waits behind its dig. Owned by the T4 unit "course".

import type { CardUid, Game, HubActs, HubOffer, Json, ModulePay, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardLabel, cardOnScreen, raiseTier, tierMark } from "../../../../packages/core/src/index.ts";
import type { CourseRun, CourseTuning, OreByMetal } from "../types.ts";
import { placeIndex } from "../types.ts";
import { cardData, placeOf } from "./data.ts";
import { atPoint, raisedWith } from "./keepsakes.ts";
import { kindId } from "./kinds.ts";
import type { KindKey } from "./kinds.ts";
import { courseTuning } from "./tuning.ts";
import { cardText, raiseName, raiseTells, raiseTold, tierName } from "./words.ts";

/**
 * What the forge offers first: the card that does the most with a tier (sim.ts `FORGE_ORDER`; its "glare" is Dazzle). A
 * run player that takes the first offer raises in this order, so the starter's lifters stand in it (2026-12-22): a raised
 * Cairn or Once More lifts the card beside it at every Work it is laid.
 */
const FORGE_ORDER: readonly KindKey[] = ["mattock", "sledge", "pick", "cairn", "swing", "chisel", "dazzle", "wall", "fold", "brace"];
const RANK: ReadonlyMap<string, number> = new Map(FORGE_ORDER.map((k, i) => [kindId(k), i]));

/** A spike that reads a count (Ring Wall, Temper), of which two do not add up: the larger counts. */
export const countsOne = (game: Game, card: string): boolean => cardData(game, card)?.kind === "spike" && (cardData(game, card)?.ops.some((o) => o.op === "foldMend" || o.op === "edgeTier") ?? false);

/**
 * The run state the forge reads (`run.mech.course`): the pack's ore by metal, and the raises the forge owes for nothing
 * (A3 r1 S45, Favour's `forgeFree`). The course's close carries `free` through as it stands.
 */
export type ForgeRun = CourseRun & { readonly free?: number };

/** The pack's ore by metal (`run.mech.course`). */
export const oreOf = (r: Json | null): OreByMetal => (r as CourseRun | null)?.ore ?? {};

/** The raises the forge owes for nothing (Favour). */
export const freeOf = (r: Json | null): number => (r as ForgeRun | null)?.free ?? 0;

/**
 * The run state with `n` more raises owed for nothing: an event's, and one as a fight closes in which Favour
 * fired (S45 `forgeFree`; types.ts `CourseState.freeRaise`).
 */
export const withFree = (r: Json | null, n: number): ForgeRun => ({ ...((r ?? {}) as object), ore: oreOf(r), free: freeOf(r) + n });

/** The ore in the pack of every metal. */
export const oreCount = (r: Json | null): number => Object.values(oreOf(r)).reduce((a, n) => a + n, 0);

/** Ore for one tier paid in this metal: the tuning's `forgeOre` of the first place whose metal reaches it. */
export function forgePrice(t: CourseTuning, metal: number): number {
  const i = t.seamMetal.findIndex((m) => m >= metal);
  return t.forgeOre[i === -1 ? t.forgeOre.length - 1 : i]!;
}

/** Ore a plain fight chosen on the map pays, and the metal it is paid in. */
export type PlainPay = { readonly n: number; readonly metal: number };

/**
 * What a plain fight chosen on the map pays as it is won beyond the ore dug in it: the tuning's `plainOre` of its place,
 * in the place's metal. Null for every other fight: a harder one pays its keepsake and its gold, and one that every
 * path runs through (the act's cold open, its middle fight, its boss) is chosen by nobody. The course's close pays it;
 * the run page draws it on the way before it is taken and the reward names it (client grid.tsx, views.tsx).
 *
 * 2026-12-23: the harder fight paid this ore (LN117, 2026-12-11), so a plain one paid nothing the harder one did not pay
 * more of. Now one way pays a raise and the other a keepsake.
 */
export function plainPay(game: Game, caseId: string): PlainPay | null {
  const def = game.content.cases[caseId as keyof Game["content"]["cases"]];
  if (def === undefined || def.tier !== "normal" || !chosen(game, caseId)) return null;
  const t = courseTuning(game);
  const pi = placeIndex(placeOf(game, caseId, def.act));
  const n = t.plainOre[pi] ?? 0;
  return n > 0 ? { n, metal: t.seamMetal[pi]! } : null;
}

/** Whether a plain fight is one a player chooses on the map (content/map.ts): a kind of stop draws from its act's plain fights, and none keeps this one for itself, as the rows every path runs through do. */
function chosen(game: Game, caseId: string): boolean {
  const fights = Object.values(game.content.map?.kinds ?? {}).flatMap(({ does }) => (does.does === "fight" ? [does] : []));
  return fights.some((d) => d.tier === "normal" && d.cases === undefined) && !fights.some((d) => d.cases?.some((c) => c === caseId) === true);
}

/** A plain fight's pay as a person says it: "3 bluesilver ore". */
export const plainPayWords = (p: PlainPay): string => `${p.n} ${tierName(p.metal)} ore`;

/**
 * What a fight pays in the course's own run resource, as data (core `Mechanic.pays`; LN118, 2026-12-11, the maintainer):
 * the same `plainPay` the close pays, so the two cannot drift, by the words the way's tooltip draws ("Win it for
 * 3 bluesilver ore on top of what you dig", client grid.tsx `wayWords`). None for a fight that pays no more than was dug.
 */
export function plainPays(game: Game, caseId: string): readonly ModulePay[] {
  const more = plainPay(game, caseId);
  return more === null ? [] : [{ what: "ore", n: more.n, words: plainPayWords(more) }];
}

/** A raise the ore pays for: the metal it is paid in, its price in that metal, and the tier it lifts the card to. */
type Paid = { readonly metal: number; readonly price: number; readonly to: number };

/**
 * How the pack's ore raises a card at `tier`: the lowest metal past its tier the pack holds the price of, a tier at a
 * time. A card that rises `step` tiers a raise (Heirloom) rises them all, past that metal (2026-12-22: it stopped
 * at the metal, and an act's ore is one metal past the act before's, so it never rose two). Each price passes the
 * keepsakes' point `forge` (File, Heavy Hammer); where the point `past` gives a multiple (Old Apron), a
 * metal no harder than the card's tier raises it too, past the metal, at that many times the price. Null when the ore
 * pays for no raise.
 */
function payWith(game: Game, run: RunState, ore: OreByMetal, card: string, tier: number, step = 1): Paid | null {
  const t = courseTuning(game);
  const top = game.content.tuning.topTier ?? 1;
  if (tier + 1 > top) return null;
  const priceOf = (m: number): number => atPoint("forge", { run, game, c: null, n: forgePrice(t, m), card });
  const metals = Object.keys(ore)
    .map(Number)
    .sort((a, b) => a - b);
  const to = Math.min(tier + step, top);
  const m = metals.find((x) => x > tier && (ore[x] ?? 0) >= priceOf(x));
  if (m !== undefined) return { metal: m, price: priceOf(m), to };
  const times = atPoint("past", { run, game, c: null, n: 0 });
  if (times <= 0) return null;
  const past = metals.find((x) => x <= tier && (ore[x] ?? 0) >= priceOf(x) * times);
  return past === undefined ? null : { metal: past, price: priceOf(past) * times, to };
}

/**
 * The tiers a raise lifts a card (A3 r1 S45 `forgeStep`): its card's step, 1 when it says none (Heirloom: 2), no
 * higher than the top tier.
 */
const stepOf = (game: Game, card: string): number => cardData(game, card)?.forgeStep ?? 1;

/** The tiers the forge lifts a card at `tier` to, one raise after another up to the top: none where a raise changes nothing of it. */
export function raisesFrom(game: Game, card: string, tier: number): readonly number[] {
  const data = cardData(game, card);
  const t = courseTuning(game);
  const top = game.content.tuning.topTier ?? 1;
  const out: number[] = [];
  for (let at = tier; data !== null && at < top && raiseTells(data, at, t); out.push(at)) at = Math.min(at + stepOf(game, card), top);
  return out;
}

/**
 * The highest metal a raise for nothing reaches (Favour): the seam's metal of the place the run is in, so a
 * free raise is one the act's own ore could pay for.
 */
function freeMetal(game: Game, run: RunState): number {
  const t = courseTuning(game);
  return t.seamMetal[Math.min(Math.max(run.act, 1), t.seamMetal.length) - 1]!;
}

/** One raise the forge can make of a card: the metal and price it is paid in (null: for nothing), and the tier it reaches. */
type Raise = { readonly metal: number | null; readonly price: number; readonly to: number };

/**
 * The raise the forge makes of a card now, or null: for nothing while the forge owes one and the card is below the act's
 * metal; else paid in ore as `payWith` finds it.
 */
function raiseOf(game: Game, run: RunState, r: Json | null, uid: CardUid): Raise | null {
  const inst = run.deck[uid];
  if (inst === undefined || !raisable(game, run, uid)) return null;
  const top = game.content.tuning.topTier ?? 1;
  const step = stepOf(game, inst.card);
  const cap = Math.min(top, freeMetal(game, run));
  if (freeOf(r) > 0 && cap > inst.tier) return { metal: null, price: 0, to: Math.min(inst.tier + step, top) };
  return payWith(game, run, oreOf(r), inst.card, inst.tier, step);
}

/**
 * A card the forge can raise: one the course lays (never junk) whose words change a tier up, so the raise changes one of
 * its numbers. The forge offered cards that read no tier, and the ore bought nothing (T5 r1 finding F5).
 */
const raisable = (game: Game, run: RunState, uid: CardUid): boolean => {
  const inst = run.deck[uid];
  return inst !== undefined && raiseTold(game, inst.card, inst.tier);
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
  const t = courseTuning(game);
  // Where two copies of a counting spike do not add up, the larger counts (caps 4 and 5 off: `temperCopies`, `foldCopies`).
  const largest = (card: string): boolean => cardData(game, card)?.ops.some((o) => (o.op === "foldMend" ? t.foldCopies : o.op === "edgeTier" ? t.temperCopies : "add") === "largest") === true;
  const seen = new Set<string>();
  const out: { readonly offer: HubOffer; readonly many: number; readonly rank: number; readonly counted: number; readonly uid: number }[] = [];
  for (const inst of Object.values(run.deck)) {
    const raise = raiseOf(game, run, r, inst.uid);
    if (raise === null) continue;
    const sig = `${inst.card}:${inst.tier}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    const def = game.content.cards[inst.card];
    // "Raise", as asked (2026-12-23). The card by core's `cardOnScreen`, its tier said as
    // every screen says it (LN36 (1): "Forge Mattock #3 to salt-iron" named a bluesilver Mattock bare).
    // Where its copies go up with it (Clay Mould), it says how many cards the raise takes.
    const many = raisedWith(run, inst.uid).length;
    const name = def === undefined ? `${inst.card} #${inst.uid}` : many > 1 ? `${many} copies of ${cardLabel({ name: def.name, tierMark: tierMark(game, def, inst.tier) })}` : cardOnScreen(game, def, inst.tier, inst.uid);
    // As the keepsakes held leave it, as the raised card's face will say it (2026-12-22: Night's Bargain's tier was missing).
    const gives = def === undefined ? null : cardText(game, def, raise.to, run.relics);
    // A raise owed for nothing (Favour) is said so in place of its ore.
    const price = raise.metal === null ? "no ore" : `${raise.price} ${tierName(raise.metal)} ore`;
    out.push({
      offer: { payload: `raise:${inst.uid}`, name: raiseName(name, raise.to), price, ...(gives === null ? {} : { gives }) },
      many,
      rank: RANK.get(inst.card) ?? FORGE_ORDER.length,
      // 2026-12-12, A2 (ask T5-forge-fold; LN90): of two Folds or two Tempers the larger counts and the other adds
      // nothing (rules course.fold-strike, course.temper-row), so the copy that counts is offered first: a player who
      // takes the first offer raised the two in turn. A3 r1 (caps 4 and 5): only while copies do not add.
      counted: countsOne(game, inst.card) && largest(inst.card) ? -inst.tier : 0,
      uid: inst.uid,
    });
  }
  return out.sort((a, b) => b.many - a.many || a.rank - b.rank || a.counted - b.counted || a.uid - b.uid).map((x) => x.offer);
}

/**
 * Takes one offer: raises the card, and what goes up with it, to the tier its raise reaches (core's `raiseTier`, once a tier) and spends a tier's
 * price of the metal it is paid in, or one raise the forge owes for nothing.
 */
export function forgeApply(sim: Sim, r: Json | null, payload: string): Json {
  const m = /^raise:([1-9][0-9]*)$/.exec(payload);
  const run = sim.state.run;
  const ore = oreOf(r);
  const uid = Number(m?.[1]) as CardUid;
  const raise = m === null ? null : raiseOf(sim.game, run, r, uid);
  if (raise === null) throw new Error(`the forge does not take ${payload} now`);
  for (const card of raisedWith(run, uid)) for (let tier = run.deck[card]!.tier; tier < raise.to; tier++) raiseTier(sim, card);
  const rest = { ...((r ?? {}) as object) } as ForgeRun;
  if (raise.metal === null) return { ...rest, ore, free: freeOf(r) - 1 } satisfies ForgeRun;
  return { ...rest, ore: { ...ore, [raise.metal]: ore[raise.metal]! - raise.price } } satisfies ForgeRun;
}

/** The forge as the course's `hub`. */
export const forge: HubActs = { menu: forgeMenu, apply: forgeApply };
