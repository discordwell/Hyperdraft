// The cards that stay at home. She owns every card she takes (core's `run.deck`); those listed in `FallRun.home` are in no
// fight. A card taken goes into the deck, and whoever plays says who of those she started with stays home for it, or that
// all of them come (2026-12-23, the owner: nothing is chosen for the player). What she chose herself is not asked for, and
// the deck has no most. It never holds fewer than the act's least beside its sources. All of it only where a card can be
// left at home (`FallTuning.collection`).
//
// A run that nobody plays by hand is not asked (`FallRun.asks` is absent): it follows the advice (`advised`) as a card is
// taken, so the players and the searches of packages/sim need no word of it.
//
// `FallRun.cast` has a row for every such card from the moment it is placed, so one without a row has just been taken.

import type { CardInstance, Game, RunState, SettingOffer, Sim } from "../../../../packages/core/src/index.ts";
import { andList, cardDef, deckCards, emitMech, gainedOnTheWay } from "../../../../packages/core/src/index.ts";
import { fallRunOf } from "../state.ts";
import type { FallRun } from "../types.ts";
import { FALL } from "../types.ts";
import { sourcesLine } from "./button.ts";
import { cardOf, faceAt, idOf } from "./data.ts";
import { TOGETHER, kitName } from "./run.ts";
import { fallTuning } from "./tuning.ts";
import { numberWord } from "./words.ts";

/** How many cards beside its sources a deck holds at least in this act. */
const leastIn = (game: Game, act: number): number => fallTuning(game).least[Math.min(Math.max(act, 1), 3) - 1]!;

/** A follower or a trick: what the least counts, and what a new card may send home. */
const counts = (game: Game, c: CardInstance): boolean => {
  const kind = cardOf(game, c.card)?.kind;
  return kind === "follower" || kind === "trick";
};
/** What may be left at home: any card but a plain source, which follows the deck, and Hard's silt. */
const canStay = (game: Game, c: CardInstance): boolean => {
  const card = cardOf(game, c.card);
  return card !== null && card.source?.basic !== true;
};
/** Her cards, in the order she came by them. */
const owned = (run: RunState): CardInstance[] => deckCards(run).sort((a, b) => a.uid - b.uid);
const castOf = (r: FallRun, c: CardInstance): number => r.cast[c.uid] ?? 0;
/** A card of her own choosing: taken on the way, practised, or put back by her; and Bosun and Whisk, who came with her. */
const hers = (r: FallRun, c: CardInstance): boolean => gainedOnTheWay(c) || c.tier > 0 || (r.kept ?? []).includes(c.uid) || TOGETHER.some((key) => idOf(key) === c.card);
/** All the mana a card asks as it is, whole. */
const costOf = (game: Game, c: CardInstance): number => {
  const card = cardOf(game, c.card);
  if (card === null) return 0;
  const { generic, pips } = faceAt(card, c.tier).cost;
  return generic + Object.values(pips).reduce((n, x) => n + x, 0);
};

/** A row for each follower and trick she starts with, so none of them reads as just taken. */
export const firstRows = (game: Game, run: RunState): Record<string, number> => Object.fromEntries(owned(run).filter((c) => counts(game, c)).map((c) => [c.uid, 0]));

/**
 * Who may stay at home for a card she has taken: of those she started with, the ones that go down and are not `hers`, the
 * one the advice names first. It names the one cast least; of those cast alike, one that has the most of its like beside it
 * (a third Rockfish before the first Nip), then the cheapest, then the oldest. Nobody, where the deck holds no more than the
 * act's least.
 */
function mayStay(game: Game, run: RunState, r: FallRun): CardInstance[] {
  const down = owned(run).filter((c) => counts(game, c) && !r.home.includes(c.uid));
  if (down.length <= leastIn(game, run.act)) return [];
  const like = (c: CardInstance): number => down.filter((x) => x.card === c.card && x.tier === c.tier).length;
  return down.filter((c) => !hers(r, c)).sort((a, b) => castOf(r, a) - castOf(r, b) || like(b) - like(a) || costOf(game, a) - costOf(game, b) || a.uid - b.uid);
}

/** The cards of which one is asked for now: none once one went home for each card taken, or she has travelled on. */
const askedFor = (game: Game, run: RunState, r: FallRun): readonly CardInstance[] => (r.asks !== undefined && r.asks.sent.length < r.asks.taken ? mayStay(game, run, r) : []);

/** Whom the advice would leave at home, where she is asked; null where she is not. For a player that has no view of its own. */
export const advised = (game: Game, run: RunState, r: FallRun): number | null => askedFor(game, run, r)[0]?.uid ?? null;

/**
 * The run's state with every card in its place. A card just taken goes in, and she is asked who stays home for it; a run
 * that is not asked follows the advice. A deck below the least, as an act begins or a card is given up, is filled from home:
 * hers first, then the most cast, then the newest.
 */
export function placed(game: Game, run: RunState, r: FallRun): FallRun {
  const all = owned(run);
  const mine = all.filter((c) => counts(game, c));
  const taken = mine.filter((c) => r.cast[c.uid] === undefined);
  const cast = Object.fromEntries(all.filter((c) => r.cast[c.uid] !== undefined || taken.includes(c)).map((c) => [c.uid, castOf(r, c)]));
  if (!fallTuning(game).collection) return { ...r, home: [], cast };
  let at: FallRun = { ...r, home: r.home.filter((uid) => all.some((c) => c.uid === uid)), cast };
  if (at.asks !== undefined) at = { ...at, asks: { ...at.asks, taken: at.asks.taken + taken.length } };
  else for (const _ of taken) at = { ...at, home: [...at.home, ...mayStay(game, run, at).slice(0, 1).map((c) => c.uid as number)] };
  const own = (c: CardInstance): number => Number(hers(r, c));
  const back = mine.filter((c) => at.home.includes(c.uid)).sort((a, b) => own(b) - own(a) || castOf(r, b) - castOf(r, a) || b.uid - a.uid);
  const short = Math.max(0, leastIn(game, run.act) - (mine.length - back.length));
  const down = back.slice(0, short).map((c) => c.uid as number);
  return { ...at, home: at.home.filter((uid) => !down.includes(uid)).sort((a, b) => a - b) };
}

const nameOf = (game: Game, c: CardInstance): string => `${cardDef(game.content, c.card).name}${c.tier > 0 ? "+" : ""}`;

const HOME = "home";
const DOWN = "down";

/** Says who went home and who came back since `before`: the advice followed, or a deck filled up. */
export function tellHome(sim: Sim, before: FallRun, after: FallRun): void {
  for (const c of owned(sim.state.run)) {
    const [was, is] = [before.home.includes(c.uid), after.home.includes(c.uid)];
    if (was !== is) emitMech(sim, FALL, is ? HOME : DOWN, c.uid, () => (is ? `${nameOf(sim.game, c)} stays at home from here on.` : `${nameOf(sim.game, c)} is in the deck again.`));
  }
}

/**
 * How a card of hers stands to the deck: it `counts` toward the least; it is `free` to come and go (a special source); it
 * `follows` the deck by itself (a plain source); or it comes `always` (Hard's silt).
 */
export type Stands = "counts" | "free" | "follows" | "always";
export type DeckCard = { readonly uid: number; readonly stands: Stands; readonly home: boolean; readonly cast: number; readonly grown: number };
/** One kind of those she is asked about: `n` of them go down, and a press sends `uid` home. */
export type Asked = { readonly uid: number; readonly n: number };
/**
 * Her cards for the deck's page: who stays home, how often each was cast and what each has grown for the fights to come, the act's least beside how many go down that
 * it counts, and the deck's sources in words. `practice`: what the shop asks for the next one, and `dearer` for the one after it.
 * `asks`: one of each kind that may stay home for a card just taken, in the order she came by them; empty where she is not asked. `came`: the cards taken that nobody went home for yet, the oldest first. `sent`: who did.
 */
export type DeckView = {
  readonly least: number;
  readonly down: number;
  readonly cards: readonly DeckCard[];
  readonly sources: string;
  readonly practice: number;
  readonly dearer: number;
  readonly asks: readonly Asked[];
  readonly came: readonly number[];
  /** Who comes along to the last fight, by name (content/kit.ts). */
  readonly kit: readonly string[];
  readonly sent: readonly number[];
};

export function deckView(game: Game, run: RunState, r: FallRun): DeckView {
  const all = owned(run);
  const cards = all.map((c): DeckCard => ({
    uid: c.uid as number,
    stands: counts(game, c) ? "counts" : canStay(game, c) ? "free" : cardOf(game, c.card) === null ? "always" : "follows",
    home: r.home.includes(c.uid),
    cast: castOf(r, c),
    grown: r.grown?.[String(c.uid)] ?? 0,
  }));
  const asked = askedFor(game, run, r);
  const asks = all.filter((c) => asked.find((x) => x.card === c.card) === c).map((c): Asked => ({ uid: c.uid, n: asked.filter((x) => x.card === c.card).length }));
  const came = asks.length === 0 ? [] : all.filter((c) => counts(game, c)).slice(-r.asks!.taken).slice(r.asks!.sent.length).map((c) => c.uid as number);
  return { asks, came, kit: r.kit.map((k) => kitName(game, k)), sent: r.asks?.sent ?? [], least: leastIn(game, run.act), down: cards.filter((c) => c.stands === "counts" && !c.home).length, cards, sources: sourcesLine(game, all.filter((c) => !r.home.includes(c.uid))), practice: practicePrice(game, r), dearer: practicePrice(game, r) + fallTuning(game).practice.more };
}

/** What the next practice at the shop costs. */
export const practicePrice = (game: Game, r: FallRun | null): number => fallTuning(game).practice.price + fallTuning(game).practice.more * (r?.practised ?? 0);

/**
 * The act's least beside how many of her cards go `down` that it counts. Regression (a reader of the text, 2026-12-26): "needs 10 of your cards or more, so none
 * of these can stay home" stood under a deck of 18 and over an offer to leave Whale Ribs at home, which is a source.
 */
export const needsSaid = (act: number, least: number, down: number): string => `Act ${act} needs ${least} followers and tricks or more, and nothing else counts. ${down} are in the deck, so ${down <= least ? "none" : down === least + 1 ? "one" : numberWord(down - least)} of them can stay home.`;

/** Each card she can leave at home or put back, as a setting between fights; over them what the deck's page says of the whole: its sources, and the act's least. */
export function homeMenu(game: Game, run: RunState, r: FallRun): SettingOffer[] {
  if (!fallTuning(game).collection) return [];
  const all = owned(run).filter((c) => canStay(game, c));
  const { least, down, came, asks } = deckView(game, run, r), spare = down > least;
  const offers = all.flatMap((c): SettingOffer[] => {
    const name = nameOf(game, c);
    const now = `cast ${castOf(r, c)} ${castOf(r, c) === 1 ? "time" : "times"}`;
    if (r.home.includes(c.uid)) return [{ payload: `${DOWN}:${c.uid}`, name: `Put ${name} in the deck`, now }];
    return spare || !counts(game, c) ? [{ payload: `${HOME}:${c.uid}`, name: `Leave ${name} at home`, now }] : [];
  });
  const named = (uid: number): string => nameOf(game, all.find((c) => c.uid === uid)!);
  const asked = came.length === 0 ? "" : ` Nobody stays home yet for ${andList(came.map(named))}: one of those you began with may (${asks.map((x) => named(x.uid)).join(", ")}), or all of them go down.`;
  const whole = `${sourcesLine(game, owned(run).filter((c) => !r.home.includes(c.uid)))}. ${needsSaid(run.act, least, down)}${asked}`;
  return offers.map((x, i) => (i === 0 ? { ...x, over: whole } : x));
}

/** The run's state after one of `homeMenu`'s. One sent home while she is asked stays for a card taken, and taking that back leaves her asked again. */
export function setHome(r: FallRun, payload: string): FallRun {
  const [what, at] = payload.split(":");
  const uid = Number(at);
  const home = r.home.filter((x) => x !== uid);
  const kept = (r.kept ?? []).filter((x) => x !== uid);
  const { asks } = r;
  if (what === DOWN) return asks?.sent.includes(uid) === true ? { ...r, home, asks: { ...asks, sent: asks.sent.filter((x) => x !== uid) } } : { ...r, home, kept: [...kept, uid] };
  if (what === HOME) return { ...r, home: [...home, uid].sort((a, b) => a - b), kept, ...(asks !== undefined && asks.sent.length < asks.taken ? { asks: { ...asks, sent: [...asks.sent, uid] } } : {}) };
  throw new Error(`${payload} is not a card to leave at home or to put back`);
}

const UNASKED = { taken: 0, sent: [] } as const;
/** The run, played by hand from here on: she is asked who stays home. */
export const byHand = (run: RunState): RunState => {
  const r = fallRunOf(run);
  return r.asks !== undefined ? run : { ...run, mech: { ...run.mech, [FALL]: { ...r, asks: UNASKED } } };
};
/** As she travels on: whoever was asked about comes along. */
export const goneOn = (r: FallRun): FallRun => (r.asks === undefined ? r : { ...r, asks: UNASKED });
