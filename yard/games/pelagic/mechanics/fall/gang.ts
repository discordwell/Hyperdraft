// What she does between fights beside the map's own stops: an Unknown's ways, a card practised at the shop, and which
// cards stay at home.
//
// An Unknown (core's event stop) is dealt from the act's pool in an order the act's map makes, and its ways are the only
// offers there, each forced (story `choices` has their words). A way is listed only where it can be taken as she stands:
// its price payable and what it gives there to be given. A way that asks a choice lists the choice next.

import type { CardId, CardInstance, CardUid, Game, HubActs, HubAt, HubOffer, RelicId, RunState, Seed, Settings, Sim } from "../../../../packages/core/src/index.ts";
import {
  cardDef,
  deckCards,
  drawWeighted,
  eventAt,
  foundTier,
  gainGold,
  giveRelic,
  healRun,
  raiseTier,
  relicDef,
  relicPool,
  relicText,
  rewardCards,
  rngKeys,
  seed,
  shuffled,
  topTier,
} from "../../../../packages/core/src/index.ts";
import { chart, choices } from "../../bible/story.ts";
import { KIT_BODIES } from "../../content/keys.ts";
import { NEW_RUN, fallRunOf } from "../state.ts";
import type { Colour, FallRun, FallTuning, Met, Pending } from "../types.ts";
import { followDeck, gainCard, loseCard } from "./button.ts";
import { cardOf, faceAt, idOf } from "./data.ts";
import { homeMenu, practicePrice, setHome } from "./home.ts";
import { cardWeight, colourLean } from "./lean.ts";
import { pairWeight } from "./pairs.ts";
import type { KitPiece } from "./run.ts";
import { fallSettle, kitName, withPiece } from "./run.ts";
import { fallTuning } from "./tuning.ts";
import { fallCardHead, fallCardText, numberWord } from "./words.ts";

const metOf = (r: FallRun | null): readonly Met[] => r?.met ?? [];
const pendingOf = (r: FallRun | null): Pending | undefined => r?.pending;

/** The run state with the stop decided and nothing pending. */
function decided(r: FallRun, m: Met): FallRun {
  const { pending: _done, ...rest } = r;
  return { ...rest, met: [...metOf(r), m] };
}

function withPending(r: FallRun, p: Pending): FallRun {
  return { ...r, pending: p };
}

// ---- the Unknowns' ways as rules -------------------------------------------------------------------------------------------

const amounts = (game: Game): FallTuning["unknown"] => fallTuning(game).unknown;

/** What a way costs: nothing, health, catch (a little, some, or the shop's price for a card), a follower or a trick given up, a fight at once. */
export type WayCost =
  | { readonly pay: "nothing" }
  | { readonly pay: "health"; readonly size: "little" | "some" }
  | { readonly pay: "catch"; readonly size: "little" | "some" | "shop" }
  | { readonly pay: "follower" }
  | { readonly pay: "trick" }
  | { readonly pay: "fight"; readonly fight: string };

/** What a way gives: health back, catch, a keepsake, a card practised, a card out of the deck, one of three cards, a kit piece, a tip. */
export type WayGain =
  | { readonly get: "heal" }
  | { readonly get: "catch" }
  | { readonly get: "keepsake" }
  | { readonly get: "practise" }
  | { readonly get: "out" }
  | { readonly get: "pick"; readonly colour: Colour; readonly kind: "follower" | "trick" }
  | { readonly get: "kit"; readonly piece: KitPiece }
  | { readonly get: "tip"; readonly fight: string };

export type UnknownWay = { readonly cost: WayCost; readonly gain: WayGain };

const free: WayCost = { pay: "nothing" };
const little: WayCost = { pay: "health", size: "little" };
const someCatch: WayGain = { get: "catch" };
const heal: WayGain = { get: "heal" };

/**
 * Each Unknown's ways as rules, in the order of the story's `choices`. A way that gives catch gives some, not a little;
 * one that gives a card takes a card, or the shop's price for one.
 */
export const UNKNOWN_WAYS: Readonly<Record<string, readonly UnknownWay[]>> = {
  "a1-lanterns": [
    { cost: { pay: "catch", size: "shop" }, gain: { get: "pick", colour: "glow", kind: "follower" } },
    { cost: free, gain: heal },
    { cost: free, gain: someCatch },
  ],
  "a1-net": [
    { cost: little, gain: { get: "kit", piece: "kit-freed" } },
    { cost: free, gain: someCatch },
  ],
  "a1-hatchets": [
    { cost: little, gain: { get: "practise" } },
    { cost: { pay: "catch", size: "little" }, gain: { get: "out" } },
    { cost: little, gain: someCatch },
  ],
  "a1-boat": [
    { cost: { pay: "fight", fight: "a1-eel" }, gain: { get: "keepsake" } },
    { cost: free, gain: someCatch },
  ],
  "a1-swarm": [
    { cost: little, gain: { get: "kit", piece: "kit-sparks" } },
    { cost: { pay: "catch", size: "little" }, gain: { get: "tip", fight: "a1-biggest" } },
    { cost: little, gain: someCatch },
  ],
  "a2-snow": [
    { cost: free, gain: heal },
    { cost: free, gain: { get: "tip", fight: "a2-red" } },
    { cost: free, gain: someCatch },
  ],
  "a2-rainbows": [
    { cost: { pay: "follower" }, gain: { get: "pick", colour: "glow", kind: "follower" } },
    { cost: little, gain: { get: "keepsake" } },
    { cost: little, gain: { get: "practise" } },
  ],
  "a2-trick": [
    { cost: little, gain: { get: "practise" } },
    { cost: { pay: "trick" }, gain: { get: "pick", colour: "drift", kind: "trick" } },
    { cost: little, gain: { get: "keepsake" } },
  ],
  "a2-left": [
    { cost: { pay: "catch", size: "some" }, gain: { get: "kit", piece: "kit-deserter" } },
    { cost: free, gain: someCatch },
    { cost: free, gain: heal },
  ],
  "a3-lake": [
    { cost: { pay: "health", size: "some" }, gain: { get: "keepsake" } },
    { cost: free, gain: someCatch },
  ],
  "a3-warm": [
    { cost: free, gain: heal },
    { cost: free, gain: someCatch },
    { cost: { pay: "follower" }, gain: { get: "pick", colour: "heat", kind: "follower" } },
  ],
  "a3-walkers": [
    { cost: free, gain: someCatch },
    { cost: { pay: "follower" }, gain: { get: "pick", colour: "drift", kind: "follower" } },
    { cost: free, gain: heal },
  ],
};

/** The Unknown that brings a kit piece whichever way she takes: the sea pigs go to the whale anyway. */
export const UNKNOWN_BRINGS: Readonly<Record<string, KitPiece>> = { "a3-walkers": "kit-pigs" };

/** Whether the game can do what a way asks: a fight at once and a tip have no place on the map yet. */
export const built = (w: UnknownWay): boolean => w.cost.pay !== "fight" && w.gain.get !== "tip";

/** Whether a way can be offered at all, to one who can pay for it. No card is taken out of a deck whose cards can stay at home instead. */
const offered = (game: Game, w: UnknownWay): boolean => built(w) && !(w.gain.get === "out" && fallTuning(game).collection);

/** An act's Unknowns that can be dealt: the story's pieces of the act with two ways or more built. */
export function unknownPool(act: number): readonly string[] {
  return Object.keys(chart).filter((k) => chart[k]?.stop === "unknown" && k.startsWith(`a${act}-`) && (UNKNOWN_WAYS[k] ?? []).filter(built).length >= 2);
}

/**
 * A seed read from the act's map as the run holds it. The map is on the page and is kept by every copy of the state
 * that draws its hidden parts again (core `publicSample`, which gives the copy another `run.seed`).
 */
function mapSeed(run: RunState): Seed {
  let h = 0x811c9dc5;
  for (const stop of run.map?.stops ?? []) {
    const text = `${stop.id}|${stop.kind}|${stop.case ?? ""}|${stop.to.join(",")};`;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return seed(h >>> 0);
}

/**
 * The order an act deals its Unknowns in: the act's pool shuffled by the act's map, never by the run's seed. The Unknown a
 * stop shows is on the page, so a copy of the state with its hidden parts drawn again must show the same one.
 */
export function unknownOrder(run: RunState): readonly string[] {
  return shuffled(mapSeed(run), rngKeys.mapCases(run.act, "unknown"), unknownPool(run.act));
}

/** The Unknowns of this act that she has come to, by their stop, the one she stands at with them. */
export function unknownsMet(game: Game, run: RunState, r: FallRun | null): Readonly<Record<string, string>> {
  const here = unknownAt(game, run, r);
  return Object.fromEntries([...metOf(r).filter((m) => m.act === run.act), ...(here === null ? [] : [here])].map((m) => [m.stop, m.piece]));
}

/** The Unknown dealt at an event stop: the act's pool in the map's keyed order, the next one this act has not met. */
export function unknownAt(game: Game, run: RunState, r: FallRun | null): { readonly stop: string; readonly piece: string } | null {
  const e = eventAt(game, run);
  if (e === null) return null;
  const pending = pendingOf(r);
  if (pending !== undefined && pending.act === run.act && pending.stop === e.stop.id) return { stop: e.stop.id, piece: pending.piece };
  if (metOf(r).some((m) => m.act === run.act && m.stop === e.stop.id)) return null;
  const order = unknownOrder(run);
  const piece = order[metOf(r).filter((m) => m.act === run.act).length];
  return piece === undefined ? null : { stop: e.stop.id, piece };
}

// ---- what a way can take and give ----------------------------------------------------------------------------------------------

const owned = (run: RunState): CardInstance[] => deckCards(run).sort((a, b) => a.uid - b.uid);

/**
 * One of each card at each tier among those she owns that `may` be: one at `at` before its like (a card is practised to be
 * used, so one that goes down; it is given up from home), and of those the first she came by.
 */
function oneOfEach(run: RunState, at: "home" | "down", may: (c: CardInstance) => boolean): readonly CardUid[] {
  const seen = new Set<string>();
  const { home } = fallRunOf(run);
  const there = (c: CardInstance): boolean => home.includes(c.uid) === (at === "home");
  const cards = owned(run);
  return [...cards.filter(there), ...cards.filter((c) => !there(c))].flatMap((c) => {
    const key = `${c.card}@${c.tier}`;
    if (!may(c) || seen.has(key)) return [];
    seen.add(key);
    return [c.uid];
  });
}
const kindOf = (game: Game, c: CardInstance): string | undefined => cardOf(game, c.card)?.kind;

const givable = (game: Game, run: RunState, kind: "follower" | "trick"): readonly CardUid[] => oneOfEach(run, "home", (c) => kindOf(game, c) === kind);
/** A source has one form, so no practice changes it. */
const practisable = (game: Game, run: RunState): readonly CardUid[] => oneOfEach(run, "down", (c) => c.tier < topTier(game) && (kindOf(game, c) ?? "source") !== "source");
/** Any card of hers but a plain source, which follows the deck, and Hard's silt. */
const outable = (game: Game, run: RunState): readonly CardUid[] => oneOfEach(run, "home", (c) => kindOf(game, c) !== undefined && cardOf(game, c.card)?.source?.basic !== true);

/** The cards one of three is drawn from: offered cards of the colour and kind. */
const pickPool = (game: Game, colour: Colour, kind: "follower" | "trick"): readonly CardId[] =>
  rewardCards(game)
    .map((c) => c.id)
    .filter((id) => {
      const data = cardOf(game, id);
      return data !== null && data.kind === kind && data.colours.includes(colour);
    });

/**
 * Three cards to take, those of the colours she has taken likelier, keyed by the act and the stop. A way names them before
 * she pays, so they are on the page and are drawn from the map's seed, as the Unknown itself is (`mapSeed`).
 */
function pickThree(game: Game, run: RunState, stop: string, colour: Colour, kind: "follower" | "trick"): readonly string[] {
  const out: CardId[] = [];
  const key = rngKeys.prize(run.act, stop, "card");
  const colours = colourLean(game, run);
  for (let n = 0; n < 3; n++) {
    const left = pickPool(game, colour, kind).filter((c) => !out.includes(c));
    const got = drawWeighted(mapSeed(run), key, n, left, (c) => c, (c) => cardWeight(game, run, c, colours));
    if (got !== undefined) out.push(got);
  }
  return out;
}

/** The keepsake a way gives at this stop, or null when none is left to give; the way says which, so from the map's seed too. */
function keepsakeAt(game: Game, run: RunState, stop: string): RelicId | null {
  return drawWeighted(mapSeed(run), rngKeys.prize(run.act, stop, "relics"), 0, relicPool(game, run, ["common", "uncommon", "rare"]), (r) => r, (r) => pairWeight(game, run, r)) ?? null;
}

/** A way's price in catch, or 0. */
function catchPrice(game: Game, c: WayCost): number {
  if (c.pay !== "catch") return 0;
  const a = amounts(game);
  return c.size === "shop" ? game.content.economy.cardPrice.common : c.size === "some" ? a.someCatch : a.littleCatch;
}

/** A way's price in health, or 0. */
function healthPrice(game: Game, c: WayCost): number {
  if (c.pay !== "health") return 0;
  const a = amounts(game);
  return c.size === "some" ? a.someHealth : a.littleHealth;
}

/** Whether a way can be taken now: one she cannot pay for is not offered, and health she has no more of than the price pays for none. */
export function wayOpen(game: Game, run: RunState, stop: string, w: UnknownWay): boolean {
  if (!offered(game, w)) return false;
  if (catchPrice(game, w.cost) > run.gold || healthPrice(game, w.cost) >= run.hp) return false;
  if (w.cost.pay === "follower" && givable(game, run, "follower").length === 0) return false;
  if (w.cost.pay === "trick" && givable(game, run, "trick").length === 0) return false;
  switch (w.gain.get) {
    case "keepsake":
      return keepsakeAt(game, run, stop) !== null;
    case "practise":
      return practisable(game, run).length > 0;
    case "out":
      return outable(game, run).length > 0;
    case "pick":
      return pickPool(game, w.gain.colour, w.gain.kind).length > 0;
    default:
      return true;
  }
}

/** A way's price in words, as its button says it. */
function priceWords(game: Game, w: UnknownWay): string {
  switch (w.cost.pay) {
    case "nothing":
      return "free";
    case "health":
      return `${healthPrice(game, w.cost)} health`;
    case "catch":
      return `${catchPrice(game, w.cost)} catch`;
    case "follower":
      return "a follower";
    case "trick":
      return "a trick";
    case "fight":
      return "a fight";
  }
}

/** A card's cost, body and sentence at a tier, for an offer that names it. */
function faceWords(game: Game, card: CardId, tier: number): string {
  const def = cardDef(game.content, card);
  return [fallCardHead(game, def, tier), fallCardText(game, def, tier)].filter((x) => x !== null && x !== "").join(": ");
}

/** Who comes for the last fight, in words: who it is, its body, of how many, and what it does. */
function friendWords(game: Game, piece: KitPiece): string {
  const { body, text } = faceAt(cardOf(game, idOf(piece))!, 0);
  const n = KIT_BODIES[piece];
  return `${kitName(game, piece)}, ${n > 1 ? `${numberWord(n)} followers of ` : ""}${body?.power}/${body?.toughness}, beside you in the last fight, against Carmine.${text === "" ? "" : ` ${text}`}`;
}

/** What a way gives wherever its Unknown stands, in words, its amount said: the story's words where no number is in them. */
function gainWords(game: Game, piece: string, i: number, w: UnknownWay): string {
  const a = amounts(game);
  if (w.gain.get === "heal") return `${a.littleHeal} health back`;
  if (w.gain.get === "catch") return `${a.someCatch} catch`;
  if (w.gain.get === "kit") return friendWords(game, w.gain.piece);
  return choices[piece]?.[i]?.gives ?? "";
}

/** What a way gives at this stop: the very keepsake, cards or friend, told whole, so that she knows what she pays for. */
function givesHere(game: Game, run: RunState, stop: string, piece: string, i: number, w: UnknownWay): string {
  const relic = w.gain.get === "keepsake" ? keepsakeAt(game, run, stop) : null;
  if (relic !== null) {
    const def = relicDef(game.content, relic);
    return `a keepsake, ${def.name}. ${relicText({ game, combat: null }, def)}`;
  }
  if (w.gain.get !== "pick") return gainWords(game, piece, i, w);
  const told = pickThree(game, run, stop, w.gain.colour, w.gain.kind).map((c) => `${cardDef(game.content, c as CardId).name}, ${faceWords(game, c as CardId, foundTier(game))}`);
  return `one of three. ${told.join(" ")}`;
}

/** What a way costs, a thing and its number. */
type WayPays = { readonly what: "nothing" } | { readonly what: "follower" | "trick" } | { readonly what: "health" | "catch"; readonly n: number };
/** What a way gives that is the same wherever its Unknown stands. */
type WayGives =
  | { readonly what: "nothing" }
  | { readonly what: "practise" }
  | { readonly what: "health"; readonly n: number }
  | { readonly what: "catch"; readonly n: number }
  /** Who comes for the last fight. */
  | { readonly what: "friend"; readonly card: string; readonly bodies: number; readonly power: number; readonly toughness: number };
/** What a way costs and what it gives at the stop she stands at, each a thing and its number, for a page that draws them. */
export type WayView = {
  readonly pays: WayPays;
  readonly gives:
    | WayGives
    | { readonly what: "keepsake"; readonly relic: string }
    /** One of these. */
    | { readonly what: "cards"; readonly cards: readonly string[] };
};
/** The same of a way at no stop: which keepsake it gives and which cards one is picked from, each stop has its own. */
export type WayRule = {
  readonly pays: WayPays;
  readonly gives: WayGives | { readonly what: "some-keepsake" } | { readonly what: "pick"; readonly colour: Colour; readonly kind: "follower" | "trick" };
};

function paysOf(game: Game, c: WayCost): WayPays {
  switch (c.pay) {
    case "health":
      return { what: "health", n: healthPrice(game, c) };
    case "catch":
      return { what: "catch", n: catchPrice(game, c) };
    case "follower":
    case "trick":
      return { what: c.pay };
    default:
      return { what: "nothing" };
  }
}

function givesRule(game: Game, g: WayGain): WayRule["gives"] {
  const a = amounts(game);
  switch (g.get) {
    case "heal":
      return { what: "health", n: a.littleHeal };
    case "catch":
      return { what: "catch", n: a.someCatch };
    case "practise":
      return { what: "practise" };
    case "keepsake":
      return { what: "some-keepsake" };
    case "kit":
      return friendOf(game, g.piece);
    case "pick":
      return { what: "pick", colour: g.colour, kind: g.kind };
    default:
      return { what: "nothing" };
  }
}

function friendOf(game: Game, piece: KitPiece): WayGives {
  const card = idOf(piece), friend = cardOf(game, card);
  const body = friend === null ? null : faceAt(friend, 0).body;
  return body == null ? { what: "nothing" } : { what: "friend", card, bodies: KIT_BODIES[piece], power: body.power, toughness: body.toughness };
}

function givesOf(game: Game, run: RunState, stop: string, g: WayGain): WayView["gives"] {
  const rule = givesRule(game, g);
  switch (rule.what) {
    case "some-keepsake": {
      const relic = keepsakeAt(game, run, stop);
      return relic === null ? { what: "nothing" } : { what: "keepsake", relic };
    }
    case "pick":
      return { what: "cards", cards: pickThree(game, run, stop, rule.colour, rule.kind) };
    default:
      return rule;
  }
}

/** The ways open at the Unknown she stands at, by the way's offer; none while one of them asks a card. */
export function waysHere(game: Game, run: RunState, r: FallRun | null): Readonly<Record<string, WayView>> {
  const u = unknownAt(game, run, r);
  if (u === null || pendingOf(r) !== undefined) return {};
  return Object.fromEntries((UNKNOWN_WAYS[u.piece] ?? []).flatMap((w, i) => (wayOpen(game, run, u.stop, w) ? [[wayPayload(u.piece, i), { pays: paysOf(game, w.cost), gives: givesOf(game, run, u.stop, w.gain) }] as const] : [])));
}
const wayPayload = (piece: string, i: number): string => `way:${piece}:${i}`;

/** A card she owns, as the screens name it. */
const nameOf = (game: Game, c: CardInstance): string => `${cardDef(game.content, c.card).name}${c.tier > 0 ? "+" : ""}`;
/** A card one of its like is chosen of, as an offer names it: "one Rockfish" where she has more than one. */
const oneOf = (game: Game, run: RunState, c: CardInstance): string => `${owned(run).some((x) => x.uid !== c.uid && x.card === c.card && x.tier === c.tier) ? "one " : ""}${nameOf(game, c)}`;
/** A card to practise: its name, and what it becomes. */
const practiceOf = (game: Game, run: RunState, uid: CardUid): Pick<HubOffer, "name" | "gives"> => {
  const c = run.deck[uid]!;
  return { name: `Practise ${oneOf(game, run, c)}`, gives: faceWords(game, c.card, c.tier + 1) };
};

// ---- the hub -------------------------------------------------------------------------------------------------------------------

/** What stands at a choice's cards in place of a price: the way was paid as it was taken, and a card given up is the price. */
const PAID = "paid";
const GIVEN = "for one of the three";

/** The offers an Unknown's choice lists, each forced. */
function pendingOffers(game: Game, run: RunState, p: Pending): HubOffer[] {
  const by = (uids: readonly CardUid[], verb: string, payload: string, price: string): HubOffer[] =>
    uids.map((u) => ({ payload: `${payload}:${u}`, name: `${verb} ${oneOf(game, run, run.deck[u]!)}`, price, forced: true }));
  switch (p.step) {
    case "give": {
      const w = UNKNOWN_WAYS[p.piece]?.[p.way];
      const kind = w?.cost.pay === "trick" ? "trick" : "follower";
      return by(givable(game, run, kind), "Give up", "give", GIVEN);
    }
    case "practise":
      return practisable(game, run).map((u) => ({ payload: `practise:${u}`, ...practiceOf(game, run, u), price: PAID, forced: true }));
    case "out":
      return by(outable(game, run), "Leave out", "out", PAID);
    case "take":
      return (p.options ?? []).map((c) => ({ payload: `take:${c}`, name: `Take ${cardDef(game.content, c as CardId).name}`, price: PAID, gives: faceWords(game, c as CardId, foundTier(game)), forced: true }));
  }
}

/** The way past an Unknown whose every way costs her something: `way:<piece>:past`, which costs and gives nothing. */
const PAST = { at: "past", name: "Swim on" } as const;
// 2026-12-22, the owner: what carries a drawback can be refused, wherever it comes from (docs/yard/BRIEF.md 5.104).
const past = (ways: readonly { readonly price: string }[]): boolean => ways.length > 0 && ways.every((w) => w.price !== "free");
const wayName = (piece: string, i: number): string => choices[piece]?.[i]?.label ?? `Way ${i + 1}`;

/**
 * An Unknown's ways that can be taken now, each a forced offer (`way:<piece>:<index>`), and where every one of them has a
 * price, the way past it.
 */
function wayOffers(game: Game, run: RunState, stop: string, piece: string): HubOffer[] {
  const out: HubOffer[] = [];
  (UNKNOWN_WAYS[piece] ?? []).forEach((w, i) => {
    if (!wayOpen(game, run, stop, w)) return;
    out.push({ payload: wayPayload(piece, i), name: wayName(piece, i), price: priceWords(game, w), gives: givesHere(game, run, stop, piece, i, w), forced: true });
  });
  if (past(out)) out.push({ payload: `way:${piece}:${PAST.at}`, name: PAST.name, price: "free", forced: true });
  return out;
}

/** A way as its Unknown may offer it at any stop, in the words and by the signs of its button there. `sign`: null for the way past. */
export type WayTold = { readonly name: string; readonly price: string; readonly gives: string; readonly sign: WayRule | null };

/** Every way an Unknown may offer, to one who can pay for each of them, and what it gives whichever she takes. */
export function unknownTold(game: Game, piece: string): { readonly ways: readonly WayTold[]; readonly brings: { readonly gives: string; readonly sign: WayRule } | null } {
  const ways = (UNKNOWN_WAYS[piece] ?? []).flatMap((w, i): WayTold[] => (offered(game, w) ? [{ name: wayName(piece, i), price: priceWords(game, w), gives: gainWords(game, piece, i, w), sign: { pays: paysOf(game, w.cost), gives: givesRule(game, w.gain) } }] : []));
  const kit = UNKNOWN_BRINGS[piece];
  return {
    ways: past(ways) ? [...ways, { name: PAST.name, price: "free", gives: "", sign: null }] : ways,
    brings: kit === undefined ? null : { gives: friendWords(game, kit), sign: { pays: { what: "nothing" }, gives: friendOf(game, kit) } },
  };
}

/** What a way costs and gives as sentences: "Costs 4 health. One card improved." */
export const waySaid = (price: string, gives: string | undefined): string => `${price === "free" ? "Free" : `Costs ${price}`}.${gives === undefined || gives === "" ? "" : ` ${gives[0]!.toUpperCase()}${gives.slice(1)}${/[.!?]$/.test(gives) ? "" : "."}`}`;

/** At the shop: each card she can have practised for catch. Sold where the shop takes no card out, so with the collection. */
function practiceOffers(game: Game, run: RunState, r: FallRun | null): HubOffer[] {
  const price = practicePrice(game, r);
  const said = `${price} catch, the next ${price + fallTuning(game).practice.more}`;
  if (!fallTuning(game).collection || price > run.gold) return [];
  return practisable(game, run).map((u) => ({ payload: `practice:${u}`, ...practiceOf(game, run, u), price: said }));
}

function menu(game: Game, run: RunState, r: FallRun | null, at?: HubAt): readonly HubOffer[] {
  if (at?.screen === "fence") return practiceOffers(game, run, r);
  if (at?.screen === "reward") return [];
  const u = unknownAt(game, run, r);
  if (u === null) return [];
  const p = pendingOf(r);
  return p !== undefined && p.stop === u.stop && p.act === run.act ? pendingOffers(game, run, p) : wayOffers(game, run, u.stop, u.piece);
}

/** Health a way costs. She has more than that (`wayOpen`), so a price never ends the run. */
function loseHealth(sim: Sim, n: number): void {
  if (n === 0) return;
  const run = sim.state.run;
  run.hp -= n;
  sim.log.emit({ e: "hp", unit: { unit: "player" }, delta: -n, after: run.hp, cause: "damage" });
}

/** A way's gain that needs no choice; the run state after it. */
function gainNow(sim: Sim, r: FallRun, stop: string, piece: string, w: UnknownWay): FallRun {
  const game = sim.game;
  const run = sim.state.run;
  switch (w.gain.get) {
    case "heal":
      healRun(sim, amounts(game).littleHeal);
      return r;
    case "catch":
      gainGold(sim, amounts(game).someCatch);
      return r;
    case "keepsake": {
      const relic = keepsakeAt(game, run, stop);
      if (relic !== null) giveRelic(sim, relic);
      return r;
    }
    case "kit":
      return withPiece(r, w.gain.piece);
    default:
      throw new Error(`${piece}: ${w.gain.get} asks a choice`);
  }
}

function apply(sim: Sim, r0: FallRun | null, payload: string): FallRun {
  const r = r0 ?? NEW_RUN;
  // What it changed in the deck is set right before the page is shown again.
  return fallSettle(sim, payload.startsWith("practice:") ? practise(sim, r, payload) : takeWay(sim, r, payload), "card");
}

function practise(sim: Sim, r: FallRun, payload: string): FallRun {
  const offer = practiceOffers(sim.game, sim.state.run, r).find((o) => o.payload === payload);
  if (offer === undefined) throw new Error(`${payload}: not a card to practise here`);
  gainGold(sim, -practicePrice(sim.game, r));
  raiseTier(sim, Number(payload.split(":")[1]) as CardUid);
  return { ...r, practised: r.practised + 1 };
}

function takeWay(sim: Sim, r: FallRun, payload: string): FallRun {
  const game = sim.game;
  const run = sim.state.run;
  const u = unknownAt(game, run, r);
  if (u === null) throw new Error(`${payload}: no Unknown stands here`);
  const met: Met = { act: run.act, stop: u.stop, piece: u.piece };
  const brings = UNKNOWN_BRINGS[u.piece];
  const done = (next: FallRun): FallRun => decided(brings === undefined ? next : withPiece(next, brings), met);
  const [verb = "", ...rest] = payload.split(":");
  if (verb === "way") {
    const [piece, at] = rest;
    if (at === PAST.at && wayOffers(game, run, u.stop, u.piece).some((o) => o.payload === payload)) return done(r);
    const i = Number(at);
    const w = UNKNOWN_WAYS[piece ?? ""]?.[i];
    if (piece !== u.piece || w === undefined || !wayOpen(game, run, u.stop, w)) throw new Error(`${payload}: not a way open here`);
    const price = catchPrice(game, w.cost);
    if (price > 0) gainGold(sim, -price);
    loseHealth(sim, healthPrice(game, w.cost));
    const pending = (step: Pending["step"], options?: readonly string[]): FallRun =>
      withPending(r, { act: run.act, stop: u.stop, piece: u.piece, way: i, step, ...(options === undefined ? {} : { options }) });
    // The three the way named, held from here: what she gives up would lean another draw.
    const three = w.gain.get === "pick" ? pickThree(game, run, u.stop, w.gain.colour, w.gain.kind) : undefined;
    if (w.cost.pay === "follower" || w.cost.pay === "trick") return pending("give", three);
    if (three !== undefined) return pending("take", three);
    if (w.gain.get === "practise") return pending("practise");
    if (w.gain.get === "out") return pending("out");
    return done(gainNow(sim, r, u.stop, u.piece, w));
  }
  const p = pendingOf(r);
  if (p === undefined) throw new Error(`${payload}: no choice is open here`);
  const uid = Number(rest[0]) as CardUid;
  switch (verb) {
    case "give": {
      if (p.step !== "give" || run.deck[uid] === undefined) throw new Error(`${payload}: not a card to give up`);
      loseCard(sim, uid);
      const w = UNKNOWN_WAYS[p.piece]?.[p.way];
      if (w?.gain.get !== "pick") return done(r);
      return withPending(r, { ...p, step: "take", options: p.options ?? pickThree(game, run, p.stop, w.gain.colour, w.gain.kind) });
    }
    case "take": {
      const card = rest.join(":");
      if (p.step !== "take" || !(p.options ?? []).includes(card)) throw new Error(`${payload}: not a card offered`);
      gainCard(sim, card as CardId, foundTier(game));
      return done(r);
    }
    case "practise":
      if (p.step !== "practise" || !practisable(game, run).includes(uid)) throw new Error(`${payload}: not a card to practise`);
      raiseTier(sim, uid);
      return done(r);
    case "out":
      if (p.step !== "out" || !outable(game, run).includes(uid)) throw new Error(`${payload}: not a card to take out`);
      loseCard(sim, uid);
      return done(r);
    default:
      throw new Error(`${payload} is no way of an Unknown`);
  }
}

/**
 * A way's worth to the cheap run policy, in health a fight: its gain less its price. A catch is a 25th of a health a
 * fight and a health a half; a keepsake 3, a card practised or taken 2, a card out or a kit piece 1.
 */
function wayWorth(game: Game, w: UnknownWay): number {
  const a = amounts(game);
  const gain = { heal: a.littleHeal / 2, catch: a.someCatch / 25, keepsake: 3, practise: 2, out: 1, pick: 2, kit: 1, tip: 0 }[w.gain.get];
  const cost = healthPrice(game, w.cost) / 2 + catchPrice(game, w.cost) / 25 + (w.cost.pay === "follower" || w.cost.pay === "trick" ? 1 : 0);
  return gain - cost;
}

export const fallHub: HubActs<FallRun> = {
  menu,
  apply,
  leave: {
    worth: (game, payload) => {
      const [verb = "", piece = "", at = ""] = payload.split(":");
      if (verb === "practice") return 2;
      if (at === PAST.at) return 0;
      const w = verb === "way" ? UNKNOWN_WAYS[piece]?.[Number(at)] : undefined;
      return w === undefined ? 1 : wayWorth(game, w);
    },
  },
  atFence: true,
};

/** Which cards stay at home, set as often as she likes on every page between fights. */
export const fallSettings: Settings<FallRun> = {
  menu: (game, run, r) => homeMenu(game, run, r ?? NEW_RUN),
  apply: (sim, r, payload) => {
    const next = setHome(r ?? NEW_RUN, payload);
    followDeck(sim, next.home);
    return next;
  },
};
