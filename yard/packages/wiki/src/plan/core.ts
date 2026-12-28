// A plan (plan.ts `RunPlan`) read from a game on core: its things and their words from its content, its pools, odds and
// luck from the numbers core's rewards and shop roll by (core run/rewards.ts, run/fence.ts, run/economy.ts), its acts
// from its own maps (core-acts.ts). Nothing is stated here that a table of the game does not say.
//
// What a pack does not say, a module's act at a stop, what a surprise is, how a module weighs a page of cards, the game
// says in `games/<id>/wiki/plan.ts`, exported as `own` (`OwnPlan`), from its module's own tables. `coreDeal`
// (core-deal.ts) deals runs by core's own functions, and the game's test holds the plan against ten thousand of them.

import * as core from "@yard/core";
import type { ActNo, CaseDef, CaseId, CaseTier, Game, ModulePay, PayWay, PlayableCardDef, RelicDef, RelicId, RunState, StopKind, StopKindDef, StopPay } from "@yard/core";
import {
  LAST_STOP,
  UNKNOWN_STOP,
  andList,
  bossesOf,
  capitalize,
  cardLabel,
  cardTextAt,
  casesOfBoss,
  fenceOnlyCards,
  goldRange,
  goldText,
  hasEnergyPool,
  initialRun,
  isOffered,
  joinsTake,
  mechOfferWeight,
  modulePays,
  moneyWord,
  mulBps,
  offerSlots,
  orList,
  relicText,
  relicOdds,
  relicWord,
  restOn,
  rewardCards,
  seed,
  shopOnlyCards,
  shelfParts,
  starterTier,
  sumSaid,
  thingSaid,
  tierMark,
  topTier,
  withVoice,
  wordsOf,
} from "@yard/core";
import type { GameArt } from "../art.ts";
import { foldsFrom } from "../ask.ts";
import type { WikiGame } from "../build.ts";
import { foesOf, healthSaid } from "../cases.ts";
import type { Source } from "../game.ts";
import { firstOnHard, healGroups, lostShare, onHard, startsWith } from "../hard.ts";
import { fightHealSaid, fightsHeal, healOnHard, healsBetween } from "../heals.ts";
import type { WikiOwn } from "../own.ts";
import { ART_DIR, finalName } from "../pictures.ts";
import { layActs, layings } from "./core-acts.ts";
import type { Laid } from "./core-acts.ts";
import { boardGroups, layBoards } from "./core-board.ts";
import { changesPages, endsFor } from "./core-deal.ts";
import type { OwnDeal } from "./core-deal.ts";
import { BOSS, apartOf, eachKind, stopGroups, waitsFor } from "./core-stops.ts";
import type { StopGroup } from "./core-stops.ts";
import { numberWord, shareWords, upgradeWord } from "./core-words.ts";
import { laidAt } from "./odds.ts";
import type { Act, Draw, Foes, Form, Hidden, Kind, Luck, Offer, Pay, Pool, Rarity, RunPlan, Stop, StopId, Thing, Who } from "./plan.ts";

export { coreDeal } from "./core-deal.ts";
export { numberWord, shareWords } from "./core-words.ts";
export type { OwnDeal } from "./core-deal.ts";

/** What a plan is read from: the source a wiki is built from (game.ts `Source`), or as much of it as this. */
export type PlanSource = Pick<Source, "game" | "lastAct" | "foldsFrom"> & {
  readonly wiki: { readonly title: string };
  readonly art: Pick<GameArt, "card" | "relic">;
  /** What the game says of its foes itself, where it says what Hard changes of one (hard.ts). */
  readonly own?: Pick<WikiOwn, "enemyParts">;
  /** The address a picture has on the wiki, by its art key (`planPicture`). Absent, no thing shows one. */
  readonly picture?: (key: string) => string | undefined;
};

/** What a game on core says of a run that its pack does not. Every part may be left out. */
export type OwnPlan = {
  /** What each step of a kind of thing is called, by the kind's id ("card", "relic"), the first as he finds it. Absent, the game's words for its tiers. */
  readonly steps?: Readonly<Record<string, readonly string[]>>;
  /** What a card's face shows beside its words at a tier: `{ Cost: "1 mana and 1 Glow", Body: "1/1" }`. Absent, the energy it costs. */
  readonly figures?: (card: PlayableCardDef, tier: number) => Readonly<Record<string, string>>;
  /**
   * Where a card or a relic comes from that no offer brings, by its id in core, in one line; `hidden` where only an event
   * brings it. One that no offer brings, that he does not start with and that stands here not is left out (`unplanned`).
   */
  readonly from?: Readonly<Record<string, string | { readonly hidden: string }>>;
  /** Lists of the module's own things (guests, parts), after the cards and the relics, and the things in them. */
  readonly kinds?: readonly Kind[];
  readonly things?: readonly Thing[];
  /** Pools of its own, or in place of core's: `cards` (a fight's page), `shelf` (the shop's cards), `found`, `sold` and `boss` (relics). */
  readonly pools?: Readonly<Record<string, Pool>>;
  readonly sets?: RunPlan["sets"];
  readonly keeps?: RunPlan["keeps"];
  readonly luck?: Readonly<Record<string, Luck>>;
  /**
   * What a fight's page of cards is in an act where a module weighs the cards (core `Mechanic.offerWeight`): `draws` is the
   * page as core alone would draw it, and `stop` the kind of stop that pays it, by its id in the map's plan (`BOSS` for the
   * act's last), so that a kind whose fights pay another page, or none (`draws: []`), says so.
   */
  readonly page?: (draws: readonly Draw[], tier: CaseTier, act: ActNo, stop: StopId) => Partial<Offer>;
  /**
   * What a stop gives that core does not say, by its id in the plan: lines after core's, or in their place with `instead`;
   * offers beside core's. Where the map hides several kinds under one word they are one stop, `hidden`, and what is said
   * of each kind by its own id stands behind the press.
   *
   * Kinds the map says and does alike are one stop, by the id of the one met most. `apart` keeps one of them, by its own id
   * in the map, a stop of its own for what stands at it alone: `first: { apart: true, name: "First fight", offers }`.
   */
  readonly stops?: Readonly<Record<StopId, Partial<Pick<Stop, "name" | "as" | "gives" | "offers" | "hidden" | "once" | "mayPay">> & { readonly instead?: true; readonly apart?: true }>>;
  /**
   * The mark of each kind of stop as the game's map draws it, by the map's own ids, core's `LAST_STOP` and `UNKNOWN_STOP`
   * among them (plan.ts `Stop.sign`). Absent, the page draws its own.
   */
  readonly signs?: Readonly<Record<StopKind, string>>;
  /** What a stop of a kind pays in an act beside core's money, as numbers for the sum of a way (`Act.pays`): Delve!'s ore, by its metal. More of what core or a module pays there already is added to it. */
  readonly pays?: (stop: StopId, act: ActNo) => readonly Pay[];
  /** What a run is given before its first stop, beside core's first choice. */
  readonly opens?: readonly Offer[];
  /** What the page says openly of an act under its map, after where its stops stand, a line each, by the act's number: what its dark does. One that every act says alike stands once over them all. */
  readonly acts?: Readonly<Record<number, readonly string[]>>;
  /** What the page says of one fight after its foes, a line each, by the fight's id: what it gives that no other does. Shut where its foes are. */
  readonly fights?: Readonly<Record<string, readonly string[]>>;
  /** What the page keeps shut of an act beside core's, by the act's number. */
  readonly hidden?: Readonly<Record<number, readonly Hidden[]>>;
  /**
   * The run as it stands late in its last act, where the module's rule of what it still offers (core `offersRelic`) reads
   * what he holds by then: Delve!'s ore, which a forge still takes. Absent: the run as it starts.
   */
  readonly late?: (run: RunState) => RunState;
  /** What the odds take for granted beside the page's own line. */
  readonly taken?: string;
  /** What Hard changes of the module's own part of a run, a line each, after what core's tables say of it (hard.ts `onHard`). */
  readonly hard?: readonly string[];
  /** Who comes into its fights on Hard alone, in the game's own words, in place of core's count of them (hard.ts `joined`). */
  readonly joins?: string;
  /** How the test plays the module's part of a run (core-deal.ts). */
  readonly deal?: OwnDeal;
};

// ---------------------------------------------------------------------------
// Words

const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
const manyOf = (one: string): string => (one.endsWith("y") && !/[aeiou]y$/.test(one) ? `${one.slice(0, -1)}ies` : `${one}s`);

// ---------------------------------------------------------------------------
// Things

const cardId = (id: string): string => `c:${id}`;
const relicId = (id: string): string => `r:${id}`;

/** A relic only the shop sells, in words that say so wherever the page names its rarity: beside its name, over the list and before its price ("shop 150" was said nowhere to be what it is: a reader, 2026-12-22). */
const SHOP_ONLY: Rarity = "shop only";
const relicRarity = (r: RelicDef["rarity"]): Rarity => (r === "fence" ? SHOP_ONLY : r);

/** A card's words and figures at each tier it can have, from the one it is found at. */
function cardForms(game: Game, def: PlayableCardDef, figures: OwnPlan["figures"]): Form[] {
  const tc = withVoice({ game, combat: null }, "you");
  const from = starterTier(game);
  const top = def.oneForm === true || def.basic === true ? from : topTier(game);
  return Array.from({ length: top - from + 1 }, (_, i): Form => {
    const tier = from + i;
    const mark = tierMark(game, def, tier);
    const shown = figures?.(def, tier) ?? (hasEnergyPool(game) ? { Cost: String(tier > from ? def.upgraded.cost : def.base.cost) } : {});
    return {
      // A tier the game has a word for is named by its step ("Bluesilver"); one marked with a plus is part of the name.
      ...(mark.plus > 0 ? { name: cardLabel({ name: def.name, tierMark: mark }) } : {}),
      text: cardTextAt(tc, def, tier),
      ...(Object.keys(shown).length === 0 ? {} : { figures: shown }),
    };
  });
}

/** What the steps of a card are called: the game's words for its tiers, else as it is found and upgraded. */
function cardSteps(game: Game): readonly string[] {
  const from = starterTier(game);
  const any = Object.values(game.content.cards).find((c) => c.type !== "junk");
  return Array.from({ length: topTier(game) - from + 1 }, (_, i) => {
    const word = any === undefined ? null : tierMark(game, any, from + i).word;
    if (word !== null) return capitalize(word);
    return i === 0 ? "As found" : `${capitalize(upgradeWord(game).done)}${i === 1 ? "" : ` ${numberWord(i)} times`}`;
  });
}

const starts = (n: number): string => `You start with ${numberWord(n)}.`;

/** What an answer to somebody who calls of a morning (core `Callers`) puts in his hand, by its id in core: whose answer it is. Which of them come, and what each asks, is a surprise. */
function ofCallers(game: Game): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  for (const c of game.content.callers?.list ?? [])
    for (const g of c.ways.flatMap((w) => w.gets)) {
      const id = "relic" in g ? g.relic : "card" in g ? g.card : undefined;
      if (id !== undefined && !out.has(id)) out.set(id, `An answer to ${c.name} brings it, one morning in Act ${c.act}.`);
    }
  return out;
}

function thingsOf(source: PlanSource, own: OwnPlan, pooled: ReadonlySet<string>): Thing[] {
  const { game } = source;
  const tc = withVoice({ game, combat: null }, "you");
  const pic = (key: string): { picture?: string } => {
    const at = source.picture?.(key);
    return at === undefined ? {} : { picture: at };
  };
  const deck = game.content.starterDeck as readonly string[];
  const called = ofCallers(game);
  const from = (id: string, page: string): Pick<Thing, "from" | "hidden"> | null => {
    if (pooled.has(page)) return {};
    const n = deck.filter((c) => c === id).length;
    const said = own.from?.[id] ?? (n > 0 ? starts(n) : called.has(id) ? { hidden: called.get(id)! } : undefined);
    if (said === undefined) return null;
    return typeof said === "string" ? { from: said } : { from: said.hidden, hidden: true };
  };
  const cards = Object.values(game.content.cards).flatMap((def): Thing[] => {
    const where = def.type === "junk" ? null : from(def.id, cardId(def.id));
    if (def.type === "junk" || where === null) return [];
    return [{ id: cardId(def.id), kind: "card", name: def.name, rarity: def.rarity, forms: cardForms(game, def, own.figures), ...where, ...pic(source.art.card(def.id)) }];
  });
  const relics = Object.values(game.content.relics).flatMap((def): Thing[] => {
    const where = from(def.id, relicId(def.id));
    if (where === null) return [];
    return [{ id: relicId(def.id), kind: "relic", name: def.name, rarity: relicRarity(def.rarity), forms: [{ text: relicText(tc, def) }], ...where, ...pic(source.art.relic(def.id)) }];
  });
  return [...cards, ...relics, ...(own.things ?? [])];
}

/**
 * The cards and relics of the content that the plan says nothing of: no offer brings them, the deck does not start with them, and
 * `own.from` is silent. One the pack keeps only for the runs saved with it (`Content.notOffered`) is none of them, nor is a
 * relic whose own place is nowhere (core's `RelicPlace`), which is out of the game by its own word.
 */
export function unplanned(source: PlanSource, plan: RunPlan): string[] {
  const said = new Set(plan.things.map((t) => t.id));
  const cards = Object.values(source.game.content.cards).filter((c) => c.type !== "junk" && isOffered(source.game, c.id));
  const relics = Object.values(source.game.content.relics).filter((r) => r.place?.at !== "none");
  return [...cards.map((c) => cardId(c.id)), ...relics.map((r) => relicId(r.id))].filter((id) => !said.has(id));
}

// ---------------------------------------------------------------------------
// Pools, odds and offers

/** The names of core's own pools. */
const POOL = { cards: "cards", shelf: "shelf", attacks: "shelfAttacks", own: "shopOnly", second: "secondShelf", found: "found", sold: "sold", boss: "boss", powers: "powers", firstCards: "firstCards", firstPartners: "firstPartners", firstRelics: "firstRelics", sureRelics: "sureRelics", prize: "prizeOwn", soldOwn: "soldOwn", soldCheap: "soldCheap" } as const;
const LUCK = "rare";
/** A whole in basis points. */
const ALL = 10000;

type Rarities = Readonly<Record<Rarity, number>>;
type Reader = { readonly source: PlanSource; /** The first act whose foes the page tells only on a press (ask.ts `foldsFrom`). */ readonly folds: number; readonly own: OwnPlan; readonly game: Game; readonly run: RunState; readonly pools: Record<string, Pool>; readonly rarity: ReadonlyMap<string, Rarity>; readonly luck: Luck | null };

const acts = (game: Game): readonly ActNo[] => game.content.acts.map((a) => a.act);
const lastAct = (game: Game): ActNo => game.content.acts.at(-1)!.act;

/** Core's rule for a rarity that a pool holds none of, where this core has one (`nearestRarity`); else any card of the pool may come. */
const nearest = (core as unknown as { readonly nearestRarity?: (left: readonly { readonly rarity: string }[], wanted: string) => readonly { readonly rarity: string }[] }).nearestRarity;

/**
 * Odds in points of a hundred, over the rarities the pool holds: the chance of a rarity it holds nothing of falls to what
 * core deals in its place, so the page never says a chance of a thing there is none of.
 */
function oddsIn(r: Reader, pool: string, odds: Rarities): Rarities {
  return fitted(r, pool, Object.fromEntries(Object.entries(odds).map(([k, bps]) => [k, bps / 100])));
}
function fitted(r: Reader, pool: string, odds: Rarities): Rarities {
  const held = r.pools[pool]!.holds.map((h) => ({ rarity: r.rarity.get(h.id) ?? "" }));
  const out: Record<Rarity, number> = {};
  for (const [rarity, n] of Object.entries(odds)) {
    const here = held.some((h) => h.rarity === rarity);
    // A rarity the luck moves stays in the odds though its own chance be none.
    if (n === 0 && r.luck === null) continue;
    if (here || n === 0) out[rarity] = (out[rarity] ?? 0) + n;
    else {
      const instead = nearest === undefined ? held : nearest(held, rarity);
      for (const h of instead) out[h.rarity] = (out[h.rarity] ?? 0) + n / instead.length;
    }
  }
  return Object.fromEntries(Object.entries(out).map(([k, x]) => [k, Math.round(x * 1e6) / 1e6]));
}

const lucky = (r: Reader): { luck?: string } => (r.luck === null ? {} : { luck: LUCK });

/** Draws alike and side by side as one. */
function together(draws: readonly Draw[]): Draw[] {
  const out: Draw[] = [];
  for (const d of draws) {
    const last = out.at(-1);
    const { times: _n, ...key } = d;
    const { times: _m, ...was } = last ?? { pool: "" };
    if (last !== undefined && JSON.stringify(key) === JSON.stringify(was)) out[out.length - 1] = { ...last, times: (last.times ?? 1) + (d.times ?? 1) };
    else out.push(d);
  }
  return out;
}

/** A page of cards after a fight of this tier, or at a prize: each place as core draws it (economy.ts `offerSlots`). */
function pageDraws(r: Reader, tier: CaseTier | "rare" | "power", joins?: CaseTier): Draw[] {
  const eco = r.game.content.economy;
  return together(
    offerSlots(r.game, r.run, tier, joins).map((slot): Draw => {
      if (slot === "power" && r.pools[POOL.powers] !== undefined) return { pool: POOL.powers, ...lucky(r) };
      if (slot === "power" || slot === "rare") return { pool: POOL.cards, odds: oddsIn(r, POOL.cards, { rare: 10000 }), ...lucky(r) };
      return { pool: POOL.cards, odds: oddsIn(r, POOL.cards, eco.offerOdds[slot]), ...lucky(r) };
    }),
  );
}

/** Offers that differ from act to act, those alike once with the acts they are made in. */
function byAct(all: readonly ActNo[], of: (act: ActNo) => Offer | null, every: number): Offer[] {
  const out = new Map<string, { readonly offer: Offer; readonly acts: number[] }>();
  for (const act of all) {
    const offer = of(act);
    if (offer === null) continue;
    const key = JSON.stringify(offer);
    const had = out.get(key);
    if (had === undefined) out.set(key, { offer, acts: [act] });
    else had.acts.push(act);
  }
  return [...out.values()].map(({ offer, acts: at }) => (at.length === every ? offer : { ...offer, acts: at }));
}

/** The chance that a card of these draws comes upgraded, by act, or the tiers it comes at by act in the game's words. */
function comes(game: Game, draws: readonly Draw[]): Pick<Offer, "improved" | "note"> {
  const eco = game.content.economy;
  const by = eco.offerTierByAct;
  if (by === undefined) {
    const rares = (d: Draw): boolean => Object.entries(d.odds ?? {}).every(([r, n]) => n === 0 || r === "rare") && d.odds !== undefined;
    if (eco.upgradedOfferByAct.every((n) => n === 0) || draws.every(rares)) return {};
    return { improved: acts(game).map((a) => eco.upgradedOfferByAct[Math.min(a, 3) - 1]! / 10000), ...(draws.some((d) => (d.odds?.["rare"] ?? 0) > 0) ? { note: `A rare never comes ${lower(upgradeWord(game).done)}.` } : {}) };
  }
  const steps = cardSteps(game);
  const from = starterTier(game);
  const says = acts(game).map((a) => {
    const at = Math.min(a, by.tier.length) - 1;
    const share = by.below[at]! / 10000;
    const [up, down] = [by.tier[at]!, Math.max(from, by.tier[at]! - 1)].map((t) => lower(steps[t - from]!)) as [string, string];
    const what = share === 0 || up === down ? up : share === 1 ? down : share === 0.5 ? `${down} or ${up}, as likely,` : `${up}, or ${down} ${Math.round(100 * share)} times in 100`;
    return `${what} in Act ${a}`;
  });
  return { note: `A card comes at ${says.join("; at ")}.` };
}

/** How many cards a fight's own page shows where the game's module counts them by how it was fought (core `Mechanic.offer`), that rule, and what the odds on the page count. */
function earned(game: Game, tier: CaseTier, draws: readonly Draw[]): { readonly span: NonNullable<Offer["span"]>; readonly says: string; readonly odds: string } | null {
  const offer = game.rules.mechanics.defining.offer;
  const span = offer?.span(game, tier);
  if (offer === undefined || span === undefined || span.least === span.most) return null;
  const n = draws.reduce((a, d) => a + (d.times ?? 1), 0);
  return { span, says: offer.says, odds: `The chances on this page count ${n} a ${wordsOf(game).fight}.` };
}

/** A stop's page of cards by act, as the game's module has it where it weighs them. */
function pageOffers(r: Reader, stop: StopId, tier: CaseTier, at: readonly ActNo[], every: number, share: (act: ActNo) => number = () => 1): Offer[] {
  return byAct(
    at,
    (act) => {
      const part = share(act);
      if (part === 0) return null;
      const drawn = pageDraws(r, tier);
      const own = r.own.page?.(drawn, tier, act, stop);
      const draws = own?.draws?.map((d) => (d.odds === undefined ? d : { ...d, odds: fitted(r, d.pool, d.odds) })) ?? drawn;
      if (draws.length === 0) return null;
      const came = comes(r.game, draws);
      const counted = earned(r.game, tier, draws);
      const note = [counted?.says, came.note, own?.note, counted?.odds].filter((n) => n !== undefined).join(" ");
      return { how: "choose", ...came, ...(counted === null ? {} : { span: counted.span }), ...own, ...(note === "" ? {} : { note }), ...(part < 1 ? { chance: part * (own?.chance ?? 1) } : {}), draws };
    },
    every,
  );
}

/** Whether a fight can pay its page of cards: one that pays by how it ended (core's `PayWay`) may pay it in none of its ways. */
const mayPayCards = (def: CaseDef): boolean => def.pays === undefined || def.pays.some((way) => way.card);

/** How many of an act's fights of a kind can pay their page, out of 1; all of them in an act that has none. */
const paysCards = (r: Reader, cases: ReadonlyMap<number, readonly CaseId[]>) => (act: ActNo): number => {
  const ids = cases.get(act) ?? [];
  return ids.length === 0 ? 1 : ids.filter((id) => mayPayCards(r.game.content.cases[id]!)).length / ids.length;
};

/** What a fight that pays by how it ended pays for each of its ways, in a line: the player ends it for what they want of it. */
function byEnding(r: Reader, def: CaseDef): string[] {
  if (def.pays === undefined) return [];
  const w = wordsOf(r.game);
  const paid = (way: PayWay): string => {
    const { min, max } = typeof way.gold === "number" ? { min: way.gold, max: way.gold } : way.gold;
    const more = (way.gives ?? []).map((g) => (g.grant === "card" && g.tier === "elite" ? `a page of cards at a hard ${w.fight}'s odds` : g.grant === "card" && g.tier === "normal" ? "a page of cards" : core.grantText(r.game, g)));
    const things = [...(max > 0 ? [sumSaid(w, { min, max })] : []), ...(way.relic === true ? ["a common relic"] : []), ...(way.card ? ["a page of cards"] : []), ...more];
    const owes = way.owes === undefined ? [] : [`${core.favorDef(r.game.content, way.owes).name} owes you one`];
    return [things.length === 0 && owes.length === 0 ? "nothing" : andList(things), ...owes].filter((x) => x !== "").join(", and ");
  };
  const [only, ...more] = def.pays;
  if (more.length === 0 && paid(only) === "nothing") return [`${def.name}: ${only.says}.`];
  return [`${def.name} pays ${more.length === 0 ? "in its own way" : "by how it ends"}. ${def.pays.map((way) => `${way.says}: ${paid(way)}.`).join(" ")}`];
}

const relicDraw = (pool: string, times: number): Draw => ({ pool, ...(times === 1 ? {} : { times }) });

/** The pool of the relics a fight's own choice always has (content `RelicPlace` case). */
const ofCase = (id: CaseId): string => `own:${id}`;

/** A choice of `count` relics as core lays it out (rewards.ts `rollWithOwn`): the place's own first, up to `most` of them, then the ordinary ones. */
function relicDraws(r: Reader, own: string, most: number, pool: string, count: number): Draw[] {
  const first = Math.min(most, r.pools[own]?.holds.length ?? 0, count);
  return [...(first > 0 ? [relicDraw(own, first)] : []), ...(count > first ? [relicDraw(pool, count - first)] : [])];
}

/** Whether one of these fights always has a relic of its own in its choice: the act then says that choice fight by fight (`Who.offers`), and the stop itself does not. */
const someOwn = (r: Reader, fights: Iterable<CaseId>): boolean => [...fights].some((id) => r.pools[ofCase(id)] !== undefined);

const bossRelics = (game: Game): readonly RelicDef[] => Object.values(game.content.relics).filter((d) => d.rarity === "boss");
/** Whether every relic of a boss is one boss's own. */
const bossesApart = (game: Game): boolean => bossRelics(game).length > 0 && bossRelics(game).every((d) => d.place?.at === "case" && d.place.too !== true);
/** How many of them the boss of this fight leaves. */
const leftBy = (game: Game, id: CaseId): number => bossRelics(game).filter((d) => d.place?.at === "case" && d.place.cases.includes(id)).length;

/** The relics a kind of fight has him choose from, wherever its fights have none of their own; null for one with no such choice. */
type Choice = { readonly pool: string; readonly count: number };
function choiceOf(r: Reader, tier: CaseTier): Choice | null {
  const { eliteRelicOffer, offerSize } = r.game.content.economy;
  if (tier === "elite") return eliteRelicOffer > 0 ? { pool: POOL.found, count: eliteRelicOffer } : null;
  if (tier !== "boss") return null;
  // No more than an act has of them: a game with two boss keepsakes an act offers both. Of an act's two bosses each leaves only his own.
  const before = r.game.content.acts.filter((a) => a.act !== lastAct(r.game));
  const most = Math.max(0, ...before.map((a) => (bossesApart(r.game) ? Math.max(0, ...bossesOf(a).flatMap(casesOfBoss).map((c) => leftBy(r.game, c))) : (r.pools[POOL.boss]?.holds.filter((h) => h.acts?.includes(a.act) ?? true).length ?? 0))));
  return most === 0 ? null : { pool: POOL.boss, count: Math.min(most, offerSize) };
}
const howMany = (tier: CaseTier, count: number): "given" | "choose" => (tier === "elite" && count === 1 ? "given" : "choose");
/** That choice at a kind of fight that stands in `every` of the acts, in those of them (`at`) none of whose fights has a relic of its own. */
function choiceAt(r: Reader, tier: CaseTier, cases: ReadonlyMap<number, readonly CaseId[]>, at: readonly ActNo[], every: number): Offer[] {
  const c = choiceOf(r, tier);
  const on = at.filter((act) => !someOwn(r, cases.get(act) ?? []));
  return c === null || on.length === 0 ? [] : [{ how: howMany(tier, c.count), draws: [relicDraw(c.pool, c.count)], ...(on.length === every ? {} : { acts: on }) }];
}
/** And at one fight, in an act where some fight has its own. */
function choiceFrom(r: Reader, id: CaseId): Offer[] {
  const { tier } = r.game.content.cases[id]!;
  const c = choiceOf(r, tier);
  if (c === null) return [];
  const own = r.pools[ofCase(id)]?.holds.map((h) => Object.values(r.game.content.relics).find((d) => relicId(d.id) === h.id)!.name) ?? [];
  return [{ how: howMany(tier, c.count), draws: relicDraws(r, ofCase(id), Infinity, c.pool, c.count), ...(own.length === 0 ? {} : { note: `${andList(own)} ${own.length === 1 ? "is" : "are"} always there, until you have ${own.length === 1 ? "it" : "them"}.` }) }];
}

/** Whether a hard fight's own page of cards joins the rares it gives as it closes, as one choice (core `closeCase`, `joinsTake`). */
const takes = (def: CaseDef): boolean => joinsTake(def, false) && def.onClose.some((op) => op.op === "reward" && op.grant.grant === "card" && (op.grant.tier === "rare" || op.grant.tier === "power"));

/** What a case gives as it closes beside its tier's pay: its `reward` operations, and the cards of the way he ends it (`endsFor`), whose other pay `byEnding` says. */
function closing(r: Reader, def: CaseDef): { readonly offers: readonly Offer[]; readonly gives: readonly string[] } {
  const offers: Offer[] = [];
  const gives: string[] = [];
  const grants = [...def.onClose.flatMap((op) => (op.op === "reward" ? [op.grant] : [])), ...(endsFor(def)?.gives ?? []).filter((g) => g.grant === "card")];
  for (const g of grants) {
    if (g.grant === "gold") gives.push(`${def.name} pays ${sumSaid(wordsOf(r.game), g.amount)} more.`);
    else if (g.grant === "relic" && g.tier !== "boss") offers.push({ how: "given", draws: [{ ...relicDraw(POOL.found, 1), ...(g.tier === "common" ? { odds: { [relicRarity("common")]: 1 } } : {}) }] });
    else if (g.grant === "relic") offers.push({ how: "choose", draws: [relicDraw(POOL.boss, r.game.content.economy.offerSize)] });
    else if (g.grant === "card") {
      const draws = pageDraws(r, g.tier, takes(def) ? def.tier : undefined);
      offers.push({ how: "choose", draws, ...comes(r.game, draws) });
    }
  }
  return { offers, gives };
}

/** What a kind of lead (core `Jobs`) changes of what a fight pays, in a line: the kinds that pay no page of cards by name, for the odds count one for every fight. */
function stamped(game: Game): string[] {
  const none = Object.values(game.content.jobs?.kinds ?? {}).filter((k) => k.pays !== undefined && !k.pays.flat().some((way) => way.card));
  return none.length === 0 ? [] : [`The stamp on a lead can pay in its case's place: ${andList(none.map((k) => k.name))} pay no cards.`];
}

/** What a fight pays for the step of it he may leave undone (content `CaseDef.optional`), in a line. */
function besides(r: Reader, def: CaseDef): string[] {
  const step = def.optional;
  if (step === null) return [];
  const w = wordsOf(r.game);
  const pays = step.reward.flatMap((op): string[] => {
    if (op.op === "heal" && typeof op.amount === "number") return [`${op.amount} health`];
    if (op.op === "tip") return [`a hard ${w.fight} the day after`];
    if (op.op !== "reward") return [];
    const g = op.grant;
    return g.grant === "gold" ? [sumSaid(w, g.amount)] : g.grant === "card" ? [g.tier === "normal" ? "one more page of cards" : "a page of rares"] : g.grant === "relic" ? [`a ${relicWord(w)}`] : [];
  });
  return pays.length === 0 ? [] : [`${def.name}: ${step.name}, for ${pays.join(" and ")}.`];
}

const prices = (of: Readonly<Record<Rarity, number>>, pool: Pool, rarity: ReadonlyMap<string, Rarity>, as: (n: number) => number = (n) => n): Readonly<Record<Rarity, string>> => {
  const here = new Set(pool.holds.map((h) => rarity.get(h.id)));
  return Object.fromEntries(Object.entries(of).flatMap(([k, n]) => (here.has(k) ? [[k, String(as(n))] as const] : [])));
};

/** What stands in the shop (core run/fence.ts `rollFenceStock`). */
function shopOffers(r: Reader): Offer[] {
  const eco = r.game.content.economy;
  const { fence } = eco;
  const part = shelfParts(fence);
  const attacks = fence.attacks ?? 0;
  const odds = eco.offerOdds[fence.odds ?? "normal"];
  const draws = together(
    Array.from({ length: fence.cards }, (_, i): Draw => {
      const pool = i < attacks ? POOL.attacks : part(i) === "shopOnly" ? POOL.own : POOL.shelf;
      return { pool, odds: oddsIn(r, pool, odds) };
    }),
  );
  const fixed = fence.fixed ?? 0;
  const trays = fence.trays !== undefined;
  const notes = [
    ...(attacks > 0 ? [`At least ${numberWord(attacks)} of them ${attacks === 1 ? "is an attack" : "are attacks"}.`] : []),
    ...(trays ? ["They come on trays, two things on each, bought whole for what the dearer of the two costs."] : []),
    ...(trays && fence.halfPrice > 0 ? [`${capitalize(numberWord(fence.halfPrice))} ${fence.halfPrice === 1 ? "tray is" : "trays are"} at half price.`] : []),
    ...(!trays && fence.halfPrice > 0 ? [`${capitalize(numberWord(fence.halfPrice))} of them ${fence.halfPrice === 1 ? "is" : "are"} at half price.`] : []),
    ...(fixed > 0 ? [`${capitalize(numberWord(fixed))} come ${lower(cardSteps(r.game)[1] ?? "upgraded")}, for ${shareWords(fence.fixedMarkup ?? 0)} as much again.`] : []),
    ...(fence.trade !== undefined ? [`A card of yours pays for one of the same rarity, and a starting card and ${sumSaid(wordsOf(r.game), fence.trade.starter)} pay for a common. What you get is as well made as the card you give.`] : eco.offerTierByAct === undefined ? [] : [comes(r.game, draws).note!]),
  ];
  const both: Pool = { holds: [...r.pools[POOL.shelf]!.holds, ...((fence.shopOnly ?? 0) > 0 ? r.pools[POOL.own]!.holds : [])] };
  const { trade } = fence;
  const first: Offer = trade === undefined ? { how: "buy", draws, price: prices(eco.cardPrice, both, r.rarity) } : { how: "trade", draws };
  const out: Offer[] = fence.cards === 0 ? [] : [{ ...first, ...(notes.length === 0 ? {} : { note: notes.join(" ") }) }];
  const second = fence.secondShelf;
  if (second !== undefined && r.pools[POOL.second] !== undefined) {
    const by = second.price?.byRarity ?? eco.cardPrice;
    const up = (n: number): number => (second.price?.byRarity === undefined ? n + mulBps(n, second.price?.markup ?? 0) : n);
    out.push({ how: "buy", draws: [{ pool: POOL.second, odds: oddsIn(r, POOL.second, eco.offerOdds.normal), times: second.cards }], price: prices(by, r.pools[POOL.second]!, r.rarity, up), note: `Sold here only${trays ? ", each beside a card of another kind" : ""}.${eco.offerTierByAct === undefined ? "" : ` ${comes(r.game, []).note!}`}` });
  }
  if (fence.relics > 0) {
    const own = Math.min(fence.ownRelics ?? 0, r.pools[POOL.soldOwn]?.holds.length ?? 0, fence.relics);
    const cheap = r.pools[POOL.soldCheap] !== undefined && own < fence.relics ? 1 : 0;
    const rest = fence.relics - own - cheap;
    const said = [...(cheap > 0 ? [`One of them is always a common one, for ${sumSaid(wordsOf(r.game), fence.cheapRelic!)}.`] : []), ...(trays ? ["Each has a card beside it on its tray."] : [])];
    out.push({
      how: "buy",
      draws: [...(own > 0 ? [relicDraw(POOL.soldOwn, own)] : []), ...(cheap > 0 ? [relicDraw(POOL.soldCheap, 1)] : []), ...(rest > 0 ? [relicDraw(POOL.sold, rest)] : [])],
      price: prices({ ...eco.relicPrice, [SHOP_ONLY]: eco.relicPrice.common, ...(eco.finds?.price === undefined ? {} : { boss: eco.finds.price }) }, { holds: [...r.pools[POOL.sold]!.holds, ...(r.pools[POOL.soldOwn]?.holds ?? [])] }, r.rarity),
      ...(said.length === 0 ? {} : { note: said.join(" ") }),
    });
  }
  if (fence.counter !== undefined && r.pools[POOL.boss] !== undefined) out.push({ how: "buy", draws: [relicDraw(POOL.boss, 1)], price: prices({ boss: fence.counter }, r.pools[POOL.boss]!, r.rarity), note: "Under the counter." });
  return out;
}

/** Each card of the run's first choice that comes with another, and the ones it may come with, each as likely (core `FirstChoice.partners`). */
const partnersOf = (game: Game): readonly { readonly card: string; readonly partners: readonly string[] }[] =>
  (game.content.firstChoice?.cards ?? []).flatMap((card) => {
    const partners = (game.content.firstChoice?.partners?.[card] ?? []).map((p) => p.card as string);
    return partners.length === 0 ? [] : [{ card, partners }];
  });
/** The partners as one pool, each by how often it comes: exact where every card has as many and no two share one. Where they do not, the game's test shows how far off it is. */
function partnerPool(game: Game): Pool {
  const by = new Map<string, number>();
  for (const { partners } of partnersOf(game)) for (const id of partners) by.set(id, (by.get(id) ?? 0) + 1 / partners.length);
  const least = Math.min(...by.values());
  return { holds: [...by].map(([id, n]) => ({ id: cardId(id), ...(n === least ? {} : { weight: n / least }) })) };
}

/** The set of the cards that spend a thing others only make (core CardDef `spends`). */
const spendsIt = (what: string): string => `spends:${what}`;
function spendersOf(game: Game): Readonly<Record<string, readonly string[]>> {
  const cards = Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [] : [c]));
  const made = new Set(cards.flatMap((c) => c.onlyMakes ?? []));
  return Object.fromEntries([...made].map((what) => [spendsIt(what), cards.filter((c) => c.spends?.includes(what)).map((c) => cardId(c.id))]));
}

/** Core's pools, by the rarities and the marks its rolls read, and the game's own over them. */
function poolsOf(game: Game, run: RunState, own: OwnPlan): { readonly pools: Record<string, Pool>; readonly rarity: ReadonlyMap<string, Rarity> } {
  const relics = Object.values(game.content.relics);
  const waits = waitsFor(game, own.late?.(run) ?? run, apartOf(own));
  const leaves = game.content.economy.leftLast === true ? "left" : "owned";
  // One that is offered once a run (core `RelicDef.is`), wherever it stands.
  const unique = (id: RelicId): { readonly unique?: true } => (game.content.relics[id]?.is === undefined ? {} : { unique: true });
  const { finds } = game.content.economy;
  const found = relics.filter((d) => d.found === true);
  // The road's finds weigh together what the act's one find weighs in a draw: a run meets one of them an act (core `roadRelics`).
  const weighs = (d: RelicDef): number => relicOdds(game.content, d.rarity) / (d.found === true ? found.length : 1);
  const poolOf = (from: readonly RelicDef[], weight?: (d: RelicDef) => number): Pool => ({
    leaves,
    holds: from.map((d) => {
<<<<<<< 68e2b1a1b47a18de39f13f41a6a6376c3b716865
      const atLast = waits(d.id);
      const weight = d.rarity === "fence" ? 1 : game.content.economy.relicWeight?.[d.rarity] ?? 1;
      return { id: relicId(d.id), ...(weight === 1 ? {} : { weight }), ...(d.acts === undefined ? {} : { acts: d.acts }), ...(atLast === undefined ? {} : { atLast }), ...(d.apart === undefined ? {} : { apart: d.apart }), ...unique(d.id) };
=======
      const atLast = waits(d.id), weighed = weight?.(d) ?? 1;
      return { id: relicId(d.id), ...(weighed === 1 ? {} : { weight: weighed }), ...(d.acts === undefined ? {} : { acts: d.acts }), ...(atLast === undefined ? {} : { atLast }), ...(d.apart === undefined ? {} : { apart: d.apart }), ...unique(d.id) };
>>>>>>> origin/yard-trunk
    }),
  });
  // One with a place of its own is dealt there alone, unless it says it is dealt anywhere `too` (core `relicPool`).
  // A game that offers them `fresh` rests those it has shown for the act, while an offer has enough others (core `unseen`).
  // Read by its name, for the core on this branch may not have it yet.
  const rests = (game.content as { readonly offersRelics?: "fresh" }).offersRelics === "fresh" ? { rests: game.content.economy.offerSize } : {};
<<<<<<< 68e2b1a1b47a18de39f13f41a6a6376c3b716865
  const ofRelics = (rarities: readonly RelicDef["rarity"][]): Pool => ({ ...poolOf(relics.filter((d) => (rarities.includes(d.rarity) || (d.early === true && rarities.includes("rare"))) && (d.place === undefined || (d.place.at === "case" && d.place.too === true)))), ...rests });
=======
  const anywhere = (rarities: readonly RelicDef["rarity"][]): readonly RelicDef[] => relics.filter((d) => rarities.includes(d.rarity) && (d.place === undefined || (d.place.at === "case" && d.place.too === true)));
  const ofRelics = (rarities: readonly RelicDef["rarity"][]): Pool => ({ ...poolOf(anywhere(rarities)), ...rests });
  // What lies on the road, by how likely each rarity is, and the act's find where one can lie there.
  const onRoad = (rarities: readonly RelicDef["rarity"][], find: boolean): Pool => ({ ...poolOf([...anywhere(rarities), ...(find ? found : [])], weighs), ...rests });
>>>>>>> origin/yard-trunk
  // Where every relic of a boss is one boss's own, an act's pool of them is its bosses' together: the page says how many a boss
  // leaves, and a boss is not named for what it leaves while the act holds him back.
  const ofBosses = relics.filter((d) => d.rarity === "boss");
  const apart = bossesApart(game);
  const actsOfBoss = (d: RelicDef): readonly ActNo[] => game.content.acts.filter((a) => bossesOf(a).flatMap(casesOfBoss).some((c) => d.place?.at === "case" && d.place.cases.includes(c))).map((a) => a.act);
  const placed = [...new Set(relics.flatMap((d) => (d.place?.at === "case" && !(apart && d.rarity === "boss") ? d.place.cases : [])))];
  // A card that only makes a thing comes once he holds a card that spends it, or beside one (core `ofUse`).
  const ofCards = (cards: readonly { readonly id: string; readonly onlyMakes?: string }[]): Pool => ({ holds: cards.map((c) => ({ id: cardId(c.id), ...(c.onlyMakes === undefined ? {} : { weight: 0, leans: { once: spendsIt(c.onlyMakes), weight: 1, beside: true as const } }) })) });
  const { economy, firstChoice } = game.content;
  const all: Record<string, Pool> = {
    [POOL.cards]: { ...ofCards(rewardCards(game)), ...(economy.raresLeftLast === true ? { leftLast: "rare" } : {}) },
    [POOL.shelf]: ofCards(rewardCards(game)),
    [POOL.attacks]: ofCards((economy.fence.attacks ?? 0) > 0 ? rewardCards(game).filter((c) => c.type === "attack") : []),
    [POOL.own]: ofCards(shopOnlyCards(game)),
    [POOL.second]: ofCards(fenceOnlyCards(game)),
    [POOL.powers]: ofCards(rewardCards(game).filter((c) => (economy.powers ?? []).includes(c.id))),
    [POOL.found]: onRoad(["common", "uncommon", "rare"], true),
    [POOL.sold]: onRoad((economy.fence.ownRelics ?? 0) > 0 ? ["common", "uncommon", "rare"] : ["common", "uncommon", "rare", "fence"], finds?.price !== undefined),
    [POOL.boss]: apart ? poolOf(ofBosses.map((d) => ({ ...d, acts: actsOfBoss(d) })).filter((d) => d.acts.length > 0)) : ofRelics(["boss"]),
    // A shop that always has some of its own keeps those apart, and the rest of its shelf is what is dealt anywhere (core `rollFenceStock`).
    [POOL.soldOwn]: (economy.fence.ownRelics ?? 0) > 0 ? ofRelics(["fence"]) : { holds: [] },
    // And one that always has a cheap one keeps the commons apart for it.
    [POOL.soldCheap]: economy.fence.cheapRelic === undefined ? { holds: [] } : ofRelics(["common"]),
    [POOL.prize]: poolOf(relics.filter((d) => d.place?.at === "prize")),
    ...Object.fromEntries(placed.map((id) => [ofCase(id), poolOf(relics.filter((d) => d.place?.at === "case" && d.place.cases.includes(id)))])),
    [POOL.firstCards]: ofCards((firstChoice?.cards ?? []).map((id) => ({ id }))),
    [POOL.firstPartners]: partnerPool(game),
    [POOL.firstRelics]: { leaves: "owned", holds: (firstChoice?.relics ?? []).map((id) => ({ id: relicId(id), ...unique(id) })) },
    [POOL.sureRelics]: { leaves: "owned", holds: (firstChoice?.sureRelics ?? []).map((id) => ({ id: relicId(id), ...unique(id) })) },
    ...own.pools,
  };
  const rarity = new Map<string, Rarity>([
    ...Object.values(game.content.cards).map((c): [string, Rarity] => [cardId(c.id), c.rarity]),
    ...relics.map((d): [string, Rarity] => [relicId(d.id), relicRarity(d.rarity)]),
    ...(own.things ?? []).map((t): [string, Rarity] => [t.id, t.rarity ?? ""]),
  ]);
  return { pools: Object.fromEntries(Object.entries(all).filter(([, p]) => p.holds.length > 0)), rarity };
}

// ---------------------------------------------------------------------------
// Stops

type Fights = ReadonlyMap<StopId, ReadonlyMap<number, readonly CaseId[]>>;

/** Whether a boss gives back all he has lost, whichever act it opens: the little that every fight heals is then no news of it. */
const healsAll = (game: Game): boolean => healsBetween(game).every((h) => h.share.regular >= ALL);

const goldIn = (game: Game, tier: CaseTier, act: ActNo, times: number, stop: StopPay | undefined): { readonly lo: number; readonly hi: number } =>
  goldRange(game.content.economy, tier, times, game.content.acts.find((a) => a.act === act), stop?.gold);
const goldTimes = (game: Game, id: CaseId): number => (game.content.cases[id] as { readonly goldTimes?: number }).goldTimes ?? 1;

/** What the stops of a kind pay in an act, as numbers (`Act.pays`): a fight's money and what the game's modules pay for it, from the least any fight there pays of it to the most, a prize's money, and the game's own. */
function paysIn(r: Reader, stop: StopId, does: StopKindDef["does"], act: ActNo, cases: readonly CaseId[]): readonly Pay[] {
  const { game } = r;
  const money = moneyWord(wordsOf(game));
  const out: Pay[] = [];
  const add = (p: Pay): void => {
    const at = out.findIndex((o) => o.what === p.what);
    if (at < 0) out.push(p);
    else out[at] = { ...out[at]!, ...p, least: out[at]!.least + p.least, most: out[at]!.most + p.most };
  };
  if (does.does === "fight" && cases.length > 0) {
    const times = new Set(cases.map((id) => goldTimes(game, id)));
    const { lo, hi } = goldIn(game, does.tier, act, times.size === 1 ? [...times][0]! : 1, does.pays);
    const otherwise = times.size > 1 || cases.some((id) => game.content.cases[id]!.pays !== undefined) || (does.tier === "normal" && game.content.jobs !== undefined);
    if (hi > 0) add({ what: money, least: lo, most: hi, ...(otherwise ? { but: true as const } : {}) });
    const each = cases.map((id) => modulePays(game, id));
    // "3 bluesilver ore" is so many of "bluesilver ore".
    const named = (p: ModulePay): string => (p.words.startsWith(`${p.n} `) ? p.words.slice(`${p.n} `.length) : p.what);
    for (const what of new Set(each.flat().map(named))) {
      const paid = each.map((all) => all.reduce((n, p) => n + (named(p) === what ? p.n : 0), 0));
      add({ what, least: Math.min(...paid), most: Math.max(...paid) });
    }
  }
  if (does.does === "prize" && (does.gold ?? 0) > 0) add({ what: money, least: does.gold!, most: does.gold! });
  r.own.pays?.(stop, act).forEach(add);
  return out;
}

/** Whether what a stop pays hangs on what he picks there, or on what it is (`Stop.mayPay`): money among the things of a prize, a surprise. */
const mayPay = (g: StopGroup): boolean => g.as === "event" || (g.def.does.does === "prize" && g.def.does.oneOf?.of.some((t) => t.gives === "gold") === true);

/** What a fight of a tier pays and heals, in lines; `stop`: what its kind of stop pays in the tier's place. `bossless`: the last act's boss pays nothing, so its line stands apart. */
function fightGives(r: Reader, tier: CaseTier, cases: ReadonlyMap<number, readonly CaseId[]>, stop?: StopPay): Required<Pick<Stop, "gives">> & Pick<Stop, "hidden"> {
  // A boss that heals all there is to heal needs no line for the little every fight does.
  const { game } = r;
  const eco = game.content.economy;
  const w = wordsOf(game);
  const out: string[] = [];
  const timesOf = (id: CaseId): number => goldTimes(game, id);
  const all = [...cases.values()].flat();
  // Fights that all pay so many times over say so once, in what they pay.
  const every = all.length > 0 && all.every((id) => timesOf(id) === timesOf(all[0]!)) ? timesOf(all[0]!) : 1;
  // Regression (2026-12-22): every act was said to pay what the first does, and Harrow's later acts pay more by their own table (`ActDef.gold`).
  const gold = [...cases.keys()].map((act) => ({ act, range: goldIn(game, tier, act as ActNo, every, stop) }));
  const hi = Math.max(0, ...gold.map((g) => g.range.hi));
  const amounts = gold.map((g, i) => (i === 0 ? sumSaid(w, { min: g.range.lo, max: g.range.hi }) : goldText({ min: g.range.lo, max: g.range.hi })));
  if (hi > 0) out.push(gold.every((g) => g.range.lo === gold[0]!.range.lo && g.range.hi === gold[0]!.range.hi) ? `Pays ${amounts[0]!}.` : `Pays ${andList(amounts.map((a, i) => `${a} in Act ${gold[i]!.act}`))}.`);
  if (tier === "normal") out.push(...stamped(game));
  // What the game's modules pay for it, act by act where they differ.
  const pays = [...cases].flatMap(([act, ids]) => {
    const each = ids.map((c) => modulePays(game, c).map((p) => p.words).join(" and "));
    return each.length > 0 && each[0] !== "" && each.every((e) => e === each[0]) ? [{ act, says: each[0]! }] : [];
  });
  if (pays.length > 0) out.push(new Set(pays.map((p) => p.says)).size === 1 ? `Pays ${pays[0]!.says}.` : `Pays ${pays.map((p) => `${p.says} in Act ${p.act}`).join(", ")}.`);
  if (fightsHeal(game, "regular") && !(tier === "boss" && healsAll(game))) {
    const met = [...cases.keys()] as ActNo[];
    const [regular, hard] = (["regular", "hard"] as const).map((on) => fightHealSaid(game, on, "none", met));
    out.push(`Heals ${fightHealSaid(game, "regular", "none", met, " health")}${hard === regular ? "" : ` (${healOnHard(game, "none", met)})`}.`);
  }
  // What one fight alone does is said by its name, but in an act whose foes a wiki holds back: that act's own are shut.
  const named = [...cases].flatMap(([act, ids]) =>
    ids.flatMap((id) => {
      const def = game.content.cases[id]!;
      const times = timesOf(id);
      return [...(times > 1 && every === 1 && hi > 0 ? [`${def.name} pays ${times === 2 ? "twice" : `${numberWord(times)} times`} that.`] : []), ...byEnding(r, def), ...closing(r, def).gives, ...besides(r, def)].map((line) => ({ act, line }));
    }),
  );
  const open = named.filter((n) => n.act < r.folds).map((n) => n.line);
  const shut = acts(game).flatMap((act): Hidden[] => {
    const lines = [...new Set(named.filter((n) => n.act === act && act >= r.folds && !open.includes(n.line)).map((n) => n.line))];
    return lines.length === 0 ? [] : [{ title: `What Act ${act}'s own ${w.fight}s pay on top`, lines }];
  });
  out.push(...open);
  const pass = eco.passPays;
  if (pass !== undefined && (pass.health > 0 || pass.gold > 0)) out.push(`Take no card, and you ${[...(pass.health > 0 ? [`heal ${pass.health}`] : []), ...(pass.gold > 0 ? [`get ${sumSaid(w, pass.gold)}`] : [])].join(" and ")}.`);
  return { gives: [...new Set(out)], ...(shut.length === 0 ? {} : { hidden: shut }) };
}

/** The heal of a rest: a share of the most health she has. */
const restWords = (game: Game): string => {
  const { economy } = game.content;
  const [regular, hard] = (["regular", "hard"] as const).map((on) => restOn(economy, on));
  return `${shareWords(regular!)} of your full health (${mulBps(economy.maxHp, regular!)} as you start)${hard === regular ? "" : `, or ${shareWords(hard!)} on Hard (${mulBps(economy.maxHp, hard!)})`}`;
};
const studyWords = (game: Game): string => {
  const n = game.content.economy.studyUpgrades;
  return `${upgradeWord(game).act} ${n === 1 ? "a card" : `${numberWord(n)} cards`}`;
};
const shopWords = (game: Game): string[] => {
  const { removal, fence } = game.content.economy;
  return fence.removal === "none" ? [] : [`Takes one card a visit out of your deck: ${sumSaid(wordsOf(game), removal.base)}, and ${removal.step} more each time.`];
};

/** What every fight of a kind gives as it closes, where all give the same: the stop then says it once, and no foe's name does. */
function alike(r: Reader, cases: ReadonlyMap<number, readonly CaseId[]>): readonly Offer[] {
  const each = [...cases.values()].flat().map((c) => closing(r, r.game.content.cases[c]!).offers);
  return each.length > 0 && each.every((o) => JSON.stringify(o) === JSON.stringify(each[0])) ? each[0]! : [];
}

/** A stop of the run with what core says it gives. */
function stopOf(r: Reader, g: StopGroup, cases: Fights): Stop {
  const { game } = r;
  const eco = game.content.economy;
  const { does } = g.def;
  const base = { id: g.id, name: g.word, as: g.as, ...(g.like === undefined ? {} : { like: g.like }) };
  switch (does.does) {
    case "fight": {
      const at = cases.get(g.id) ?? new Map<number, readonly CaseId[]>();
      // What it gives "in every act" is in those it stands in.
      const stands = acts(game).filter((act) => at.has(act));
      const relics = does.tier === "elite" ? choiceAt(r, "elite", at, stands, stands.length) : [];
      const once = alike(r, at);
      const page = once.length > 0 && [...at.values()].flat().every((c) => takes(game.content.cases[c]!)) ? [] : pageOffers(r, g.id, does.pays?.card ?? does.tier, stands, stands.length, paysCards(r, at));
      return { ...base, ...fightGives(r, does.tier, at, does.pays), offers: [...relics, ...page, ...once] };
    }
    case "rest":
      return { ...base, gives: [`Heals ${restWords(game)}.`] };
    case "study":
      return { ...base, gives: [`${capitalize(studyWords(game))}.`] };
    case "fence":
      return { ...base, gives: shopWords(game), offers: shopOffers(r) };
    case "either": {
      const ways = does.of.flatMap((d) => (d === "rest" ? [`heal ${restWords(game)}`] : d === "study" ? [studyWords(game)] : ["shop"]));
      return { ...base, gives: [`${capitalize(ways.length === 2 ? ways.join(", or ") : orList(ways))}.`, ...(does.acts === undefined ? [] : [`Or ${does.acts}.`])], ...(does.of.includes("fence") ? { offers: shopOffers(r) } : {}) };
    }
    case "prize": {
      const w = wordsOf(game);
      const money = [
        ...((does.gold ?? 0) > 0 ? [`Pays ${sumSaid(w, does.gold ?? 0)}.`] : []),
        ...(does.oneOf === undefined ? [] : [`Shows ${does.oneOf.shows} of these, and you take one: ${orList(does.oneOf.of.map((t) => thingSaid(t, w)))}.`]),
      ];
      const offers: Offer[] = [
        ...((does.relics ?? 0) > 0 ? [{ how: "choose" as const, draws: relicDraws(r, POOL.prize, 1, POOL.found, does.relics!) }] : []),
        ...(does.card === undefined ? [] : [pageDraws(r, does.card)].map((draws) => ({ how: "choose" as const, draws, ...comes(game, draws) }))),
        ...(does.cards === undefined ? [] : [{ how: "choose" as const, draws: [{ pool: `at:${g.id}`, times: does.cards.length }] }]),
      ];
      return { ...base, ...(money.length > 0 ? { gives: money } : {}), ...(offers.length > 0 ? { offers } : {}) };
    }
    case "event":
      return { ...base, gives: [does.says] };
    case "mech":
      return base;
  }
}

/** What a boss gives back of the health he has lost, in a line: the same after each, or by the act it opens where those say different shares. Hard's share stands beside Regular's. */
function bossHeals(game: Game): string[] {
  const groups = healGroups(game);
  const [first] = groups;
  if (first === undefined) return [];
  const hard = (g: typeof first): string => (g.hard === g.regular ? "" : ` (${lostShare(g.hard)} on Hard)`);
  const into = (g: typeof first): string => `before ${g.into.length === 1 ? "Act" : "Acts"} ${andList(g.into.map(String))}`;
  if (healsAll(game)) {
    if (groups.every((g) => g.hard >= ALL)) return ["Heals all the health you have lost."];
    // Hard's share, by the act where those differ (2026-12-24, Delve!: half as Act 3 starts).
    const left = (of: string): string => (groups.length === 1 ? `${lostShare(first.hard)}${of}` : andList(groups.map((g, i) => `${lostShare(g.hard)}${i === 0 ? of : " of it"} ${into(g)}`)));
    // The little that every fight heals is said nowhere here (`fightGives`), and where the boss does not heal all of it that is news.
    const before = acts(game).filter((a) => a !== lastAct(game)) as ActNo[];
    return [`Heals all the health you have lost${fightsHeal(game, "hard") ? `. On Hard it heals ${fightHealSaid(game, "hard", "nothing", before)}, then ${left(" of the rest")}` : ` (${left(" of it")} on Hard)`}.`];
  }
  if (first.into.length === healsBetween(game).length) return [`Then you heal ${lostShare(first.regular)} of the health you have lost${hard(first)}.`];
  const lines = groups.map((g, i) => `${into(g)} ${i === 0 ? `you heal ${lostShare(g.regular)} of the health you have lost` : `${lostShare(g.regular)} of it`}${hard(g)}`);
  return [`${capitalize(lines.join(", "))}.`];
}

const beforeLast = (game: Game, bosses: ReadonlyMap<number, readonly CaseId[]>): ReadonlyMap<number, readonly CaseId[]> => new Map([...bosses].filter(([act]) => act !== lastAct(game)));

/** The act's last fight: what the bosses before the last one pay (core `closeCase`). */
function bossStop(r: Reader, name: string, bosses: ReadonlyMap<number, readonly CaseId[]>): Stop {
  const { game } = r;
  const before = acts(game).filter((a) => a !== lastAct(game));
  const cases = beforeLast(game, bosses);
  const every = acts(game).length;
  const relics = choiceAt(r, "boss", cases, before, every);
  const pays = before.length === 0 ? null : fightGives(r, "boss", cases);
  return {
    ...pays,
    id: BOSS,
    name,
    as: "boss",
    gives: [
      ...(pays === null ? [] : [...pays.gives, ...bossHeals(game)]),
      `${before.length === 0 ? "It ends the run" : "The last one ends the run"} and pays nothing.`,
    ],
    offers: [...relics, ...pageOffers(r, BOSS, "boss", before, every), ...alike(r, cases).map((o) => ({ ...o, acts: before }))],
  };
}

/** A stop with the mark the game's map draws it by (`OwnPlan.signs`): one mark for whatever the map hides. */
function signed(s: Stop, own: OwnPlan, hides: (stop: StopId) => boolean): Stop {
  const sign = own.signs?.[s.id === BOSS ? LAST_STOP : hides(s.id) ? UNKNOWN_STOP : s.id];
  return sign === undefined ? s : { ...s, sign };
}

/** What a stop gives with the game's own lines and offers in or beside core's. */
function withOwn(s: Stop, own: OwnPlan): Stop {
  const o = own.stops?.[s.id];
  if (o === undefined) return s;
  const { instead, apart: _, gives, offers, hidden, ...rest } = o;
  const lines = [...(instead === true ? [] : (s.gives ?? [])), ...(gives ?? [])];
  const all = [...(s.offers ?? []), ...(offers ?? [])];
  const shut = [...(s.hidden ?? []), ...(hidden ?? [])];
  return { ...s, ...rest, ...(lines.length > 0 ? { gives: lines } : {}), ...(all.length > 0 ? { offers: all } : {}), ...(shut.length > 0 ? { hidden: shut } : {}) };
}

/**
 * A stop the map hides: openly its word and what the game says of it (`own.stops.hidden`), and behind a press all it may
 * turn out to be, each with how often it does over the stops of every act and what it gives.
 */
function hiddenStop(r: Reader, g: StopGroup, behind: readonly StopGroup[], cases: Fights, laid: ReadonlyMap<ActNo, Laid>): Stop {
  const every = acts(r.game);
  /** How many of these stood on the maps of these acts. */
  const stood = (at: readonly ActNo[], of: readonly StopGroup[]): number =>
    at.flatMap((act) => laid.get(act)?.behind ?? []).reduce((n, row) => of.reduce((m, p) => m + (row[p.id] ?? 0), n), 0);
  const parts = behind.flatMap((p) => {
    const at = every.filter((act) => stood([act], [p]) > 0);
    if (at.length === 0) return [];
    const share = stood(at, [p]) / stood(at, behind);
    const some = at.length < every.length;
    const stop = withOwn(stopOf(r, p, cases), r.own);
    return [{
      line: [`${stop.name}, ${Math.round(100 * share)} times in 100${some ? ` in Act ${orList(at.map(String))}` : ""}.`, ...(stop.gives ?? [])].join(" "),
      offers: (stop.offers ?? []).map((o): Offer => ({ ...o, ...(some ? { acts: (o.acts ?? every).filter((a) => at.some((b) => a === b)) } : {}), chance: share * (o.chance ?? 1) })),
      hidden: stop.hidden ?? [],
    }];
  });
  return { id: g.id, name: g.word, as: g.as, hidden: [{ title: "What it may be", lines: parts.map((p) => p.line), offers: parts.flatMap((p) => p.offers) }, ...parts.flatMap((p) => p.hidden)] };
}

// ---------------------------------------------------------------------------
// Acts

/** Who stands at a kind of stop, by how often a way met each, with the foes of each fight and what the game says of it; two fights of one name are one, whose foes are the one's or the other's. */
function whoOf(r: Reader, met: ReadonlyMap<CaseId, number>, extra: (c: CaseId) => readonly Offer[]): Who[] {
  const all = [...met.values()].reduce((a, b) => a + b, 0);
  const by = new Map<string, { chance: number; page: string; offers: readonly Offer[]; foes: readonly (readonly Foes[])[]; says: readonly string[] }>();
  for (const [id, n] of met) {
    const def = r.game.content.cases[id]!;
    const had = by.get(def.name);
    const foes = foesOf(r.game, def);
    const known = had?.foes ?? [];
    by.set(def.name, {
      chance: (had?.chance ?? 0) + n / all,
      page: had?.page ?? `k:${id}`,
      offers: had?.offers ?? extra(id),
      foes: foes.length === 0 || known.some((f) => JSON.stringify(f) === JSON.stringify(foes)) ? known : [...known, foes],
      says: [...new Set([...(had?.says ?? []), ...(r.own.fights?.[id] ?? []), ...[firstOnHard(r.game, id)].filter((x) => x !== undefined)])],
    });
  }
  const either = (each: readonly (readonly Foes[])[]): readonly Foes[] => each.flatMap((foes, i) => (i === 0 ? foes : [{ ...foes[0]!, when: "Or" }, ...foes.slice(1)]));
  return [...by]
    .map(([name, w]) => ({ name, chance: w.chance, page: w.page, ...(w.offers.length > 0 ? { offers: w.offers } : {}), ...(w.foes.length > 0 ? { foes: either(w.foes) } : {}), ...(w.says.length > 0 ? { says: w.says } : {}) }))
    .sort((a, b) => b.chance - a.chance || (a.name < b.name ? -1 : 1));
}

function actOf(r: Reader, act: ActNo, laid: Laid, groups: readonly StopGroup[], cases: Fights): Act {
  const { game } = r;
  const def = game.content.acts.find((a) => a.act === act)!;
  const last = act === lastAct(game);
  const who: Record<StopId, readonly Who[]> = {};
  const hidden: Hidden[] = [];
  for (const [stop, met] of laid.met) {
    const g = eachKind(groups).find((x) => x.id === stop);
    const once = alike(r, g === undefined ? beforeLast(game, cases.get(stop)!) : cases.get(stop)!).length > 0;
    // The last fight of all has no choice of relics after it.
    const own = someOwn(r, met.keys()) && !(g === undefined && last);
    const all = whoOf(r, met, (c) => [...(own ? choiceFrom(r, c) : []), ...(once ? [] : closing(r, game.content.cases[c]!).offers)]);
    const names = all.map((w) => w.name);
    // The foes of an act the wiki holds back are folded away there until he asks for them. One that brings things of its
    // own is named all the same: the odds of those are its own.
    const shut = act >= r.folds && all.every((w) => w.offers === undefined);
    const behind = (title: string, first: readonly string[] = []): number => hidden.push({ title, lines: [...first, ...names], who: all });
    if (g === undefined && last) behind("The last boss");
    else if (g?.def.hidden === true) {
      const over = groups.find((x) => x.behind?.includes(g) === true);
      if (over === undefined) behind(`What stands behind ${g.word}`);
      else behind(`What stands behind ${over.word}`, [`${r.own.stops?.[stop]?.name ?? g.word}, one of these:`]);
    } else if (shut) behind(g === undefined ? "Its boss" : `Who stands at a ${lower(g.word)}`);
    else if (act < r.folds) who[stop] = all;
    else {
      // Named for what they bring; who they are stays shut with the rest of the act.
      who[stop] = all.map(({ foes: _f, says: _s, ...w }) => w);
      if (all.some((w) => w.foes !== undefined || w.says !== undefined)) hidden.push({ title: g === undefined ? "Who stands with its boss" : `Who stands in each ${lower(g.word)}`, lines: names, who: all });
    }
  }
  hidden.push(...(r.own.hidden?.[act] ?? []));
  const { met: _met, behind: _behind, ...rest } = laid;
  const where = [...(rest.where ?? []), ...(r.own.acts?.[act] ?? [])];
  const at = (id: StopId): readonly CaseId[] => cases.get(id)?.get(act) ?? [];
  // The last fight of all pays nothing.
  const kinds: readonly (readonly [StopId, StopKindDef["does"]])[] = [...groups.filter((g) => g.behind === undefined && laid.holds[g.id] !== undefined).map((g) => [g.id, g.def.does] as const), ...(last ? [] : [[BOSS, { does: "fight", tier: "boss" } as unknown as StopKindDef["does"]] as const])];
  const pays = Object.fromEntries(kinds.map(([id, does]) => [id, paysIn(r, id, does, act, at(id))] as const).filter(([, all]) => all.length > 0));
  return { name: `Act ${act}: ${def.name}`, ...rest, ...(Object.keys(pays).length > 0 ? { pays } : {}), ...(where.length > 0 ? { where } : {}), ...(Object.keys(who).length > 0 ? { who } : {}), ...(hidden.length > 0 ? { hidden } : {}) };
}

// ---------------------------------------------------------------------------
// The plan

function opensOf(r: Reader): Offer[] {
  const first = r.game.content.firstChoice;
  if (first === undefined) return [];
  const note = first.at === "firstFight" ? { note: "After your first fight." } : {};
  const cards = first.cards ?? [];
  const shown = first.draw ?? cards.length;
  const pairs = partnersOf(r.game);
  const name = (id: string): string => r.game.content.cards[id as keyof typeof r.game.content.cards]!.name;
  // One of the sure ones first, where the game has any (core `FirstChoice.sureRelics`), then the rest from all that are left.
  const relics = first.drawRelics ?? first.relics?.length ?? 0;
  const opening = (first.sureRelics ?? []).length > 0 ? [relicDraw(POOL.sureRelics, 1), relicDraw(POOL.firstRelics, relics - 1)] : [relicDraw(POOL.firstRelics, relics)];
  const inPairs = `They come in pairs, and you take one pair. ${pairs.map((p) => `${name(p.card)} comes with ${orList(p.partners.map(name))}.`).join(" ")}`;
  return [
    ...(cards.length === 0
      ? []
      : pairs.length === 0
        ? [{ how: "choose" as const, draws: [relicDraw(POOL.firstCards, shown)], ...note }]
        : [{ how: "choose" as const, take: 2, draws: [relicDraw(POOL.firstCards, shown), relicDraw(POOL.firstPartners, shown)], note: [note.note, inPairs].filter((n) => n !== undefined).join(" ") }]),
    ...((first.relics ?? []).length > 0 ? [{ how: "choose" as const, draws: opening, ...note }] : []),
  ];
}

/** The plan of a game on core, from what its wiki is built from and what the game says itself. */
export function corePlan(source: PlanSource, own: OwnPlan = {}): RunPlan {
  const { game } = source;
  const eco = game.content.economy;
  const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
  if (mechOfferWeight(game, run) !== null && own.page === undefined) throw new Error(`${game.content.name}'s module weighs the cards of a page (core Mechanic.offerWeight), and its wiki/plan.ts does not say how (OwnPlan.page)`);
  const { pools, rarity } = poolsOf(game, run, own);
  const pity = eco.rarePity;
  const luck: Luck | null = pity.start === 0 && pity.perCommon === 0 ? null : { raises: "rare", from: "common", start: pity.start / 100, adds: { common: pity.perCommon / 100 } };
  const r: Reader = { source, folds: Math.min(foldsFrom(game, source.foldsFrom), lastAct(game)), own, game, run, pools, rarity, luck };
  const { map } = game.content;
  const apart = apartOf(own);
  for (const kind of apart.keys()) if (map?.kinds[kind] === undefined || map.kinds[kind].hidden === true) throw new Error(`${game.content.name}'s wiki/plan.ts keeps ${kind} apart (OwnPlan.stops), and its map shows no stop of that kind`);
  const groups = map === undefined ? boardGroups(game) : stopGroups(map, apart);
  for (const g of eachKind(groups)) if (g.def.does.does === "prize" && g.def.does.cards !== undefined) pools[`at:${g.id}`] = { holds: g.def.does.cards.map((id) => ({ id: cardId(id) })) };
  const laid = map === undefined ? layBoards(game) : layActs(game, layings(game), apart);
  const cases: Fights = new Map([...eachKind(groups).map((g) => g.id), BOSS].map((id) => [id, new Map([...laid].flatMap(([act, l]) => (l.met.has(id) ? [[act as number, [...l.met.get(id)!.keys()]] as const] : [])))]));
  const stops = [...groups.filter((g) => [...laid.values()].some((l) => l.holds[g.id] !== undefined)).map((g) => ({ ...(g.behind === undefined ? stopOf(r, g, cases) : hiddenStop(r, g, g.behind, cases, laid)), ...(mayPay(g) ? { mayPay: true as const } : {}) })), bossStop(r, map?.last.word ?? "Boss", cases.get(BOSS)!)].map((s) => signed(withOwn(s, own), own, (id) => groups.some((g) => g.id === id && g.def.hidden === true)));
  const plans = acts(game).map((a) => actOf(r, a, laid.get(a)!, groups, cases));
  const opens = [...opensOf(r), ...(own.opens ?? [])];
  // Only the pools an offer draws from, and only the things a pool holds, that he starts with, or that the game speaks of.
  const drawn = new Set([...opens, ...stops.flatMap(laidAt), ...plans.flatMap((a) => Object.values(a.who ?? {}).flatMap((all) => all.flatMap((w) => w.offers ?? [])))].flatMap((o) => o.draws.map((d) => d.pool)));
  for (const k of Object.values(own.keeps ?? {})) k.pools.forEach((p) => drawn.add(p));
  const used = Object.fromEntries(Object.entries(pools).filter(([k]) => drawn.has(k)));
  const pooled = new Set(Object.values(used).flatMap((p) => p.holds.map((h) => h.id)));
  const word = relicWord(wordsOf(game));
  const changing = Object.values(game.content.relics).filter((d) => pooled.has(relicId(d.id)) && changesPages(d)).map((d) => d.name);
  const taken = [...(changing.length === 0 ? [] : [`What ${orList(changing)} does to a page of cards is not counted.`]), ...(game.content.jobs === undefined ? [] : ["Every lead pays as its case does, whatever its stamp."]), ...(own.taken === undefined ? [] : [own.taken])].join(" ");
  const steps = own.steps?.["card"] ?? cardSteps(game);
  const sets = { ...spendersOf(game), ...own.sets };
  return {
    game: game.content.name,
    title: source.wiki.title,
    health: healthSaid(game),
    better: lower(upgradeWord(game).done),
    kinds: [
      { id: "card", one: "card", many: "cards", ...(steps.length > 1 ? { steps } : {}) },
      { id: "relic", one: word, many: manyOf(word), ...(own.steps?.["relic"] === undefined ? {} : { steps: own.steps["relic"] }) },
      ...(own.kinds ?? []),
    ],
    things: thingsOf(source, own, pooled),
    pools: used,
    ...(Object.keys(sets).length === 0 ? {} : { sets }),
    ...(own.keeps === undefined ? {} : { keeps: own.keeps }),
    ...(luck === null && own.luck === undefined ? {} : { luck: { ...(luck === null ? {} : { [LUCK]: luck }), ...own.luck } }),
    stops,
    acts: plans,
    starts: [`You start with ${startsWith(game)}`],
    ...(opens.length > 0 ? { opens } : {}),
    hard: [...onHard(game, [...new Set([...cases.values()].flatMap((at) => [...at.values()].flat()))], source.own, own.joins), ...(own.hard ?? [])],
    ...(taken === "" ? {} : { taken }),
  };
}

/** The address of a thing's picture on the wiki, as its own page has it (pictures.ts `fillPictures`), or none: the art run's final, else the game's drawing. */
export const planPicture =
  (wiki: Pick<WikiGame, "finals" | "draw">) =>
  (key: string): string | undefined => {
    const name = finalName(key);
    const file = wiki.finals?.get(name);
    if (file !== undefined) return `${ART_DIR}/${file.split("/").at(-1)}`;
    return wiki.draw === undefined ? undefined : `${ART_DIR}/${name}.svg`;
  };
