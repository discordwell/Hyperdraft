// The Gang page (T4 unit fall-run; the architect's headers, 2026-12-19; 6.1 `hub`, 6.3 T3-settings and T3-ways, promise
// 20). The module's `hub`: the button (button.ts), offered while the deck's basics differ from its answer; it is a finite
// offer the players may leave (`leave.worth`, in health a fight). Adding and removing basics is free and repeatable:
// core's setting member (listed in the observation and the text game, never in `legalActions`). An Unknown's ways (story
// `choices`) are forced offers on core's event stop; each way that brings a kit piece adds it to `kit`.
//
// As built (T4 fall-run, 2026-12-19):
// - `fallSettings` is core's setting member (core-asks item 2): add a basic source of any colour, or take one out. The
//   integrator wires it into fall/index.ts as `settings`.
// - The button is listed on the board, on a reward screen and at the cleaners (`atFence`; 11.2's class: wherever the
//   deck changes), while the deck's basics differ from its answer. Pressing it sets the basics to the answer.
// - At an event stop (core `eventAt`) the act's next Unknown is dealt from its pool in a keyed order (rule 129: the map's
//   order for the kind `unknown`), and its ways are the only offers, each forced. A way is dealt only when it can be
//   taken on arrival (story 7.5): its price payable, and what it needs built. A way whose mechanism core lacks (a fight
//   at once, a tip: T3-ways and T3-page, open) is not dealt, and an Unknown left with fewer than two ways is not in the
//   pool until it is built (`unknownPool`).
// - A way that asks a choice (a card given up, a card to practise or take out, one of three to take) lists that choice
//   next, as forced offers too; the stop's day ends once the last is taken. An Unknown gives a card only for a card given
//   up or at the cleaners' price (promise 21), which `UNKNOWN_WAYS` holds and test/gang.test.ts reads.
// - The run state the Unknowns need beside the kit (`met`, `pending`) is `FallRun`'s, and their amounts are the fall's
//   tuning (`unknown`), read over field by field by `tuning.mech.fall.unknown` (types.ts; joined by the integrator).

import type { CardId, CardUid, Game, HubActs, HubAt, HubOffer, RelicId, RunState, Seed, Settings, Sim } from "../../../../packages/core/src/index.ts";
import {
  cardId,
  createCard,
  deckCards,
  drawFrom,
  drawWeighted,
  eventAt,
  foundTier,
  gainGold,
  gainPlace,
  giveRelic,
  healRun,
  raiseTier,
  relicPool,
  removableAt,
  rewardCards,
  rngKeys,
  seed,
  shuffled,
  topTier,
} from "../../../../packages/core/src/index.ts";
import { chart, choices } from "../../bible/story.ts";
import { BASIC } from "../../content/keys.ts";
import type { Colour, FallRun, Met, PelagicTuning, Pending, UnknownAmounts } from "../types.ts";
import { COLOURS, COLOUR_WORD } from "../types.ts";
import { buttonAnswer, buttonLine, heldAsAnswered } from "./button.ts";
import { cardOf, idOf } from "./data.ts";
import { coloursOf, leanWeight } from "./lean.ts";
import type { KitPiece } from "./run.ts";
import { withPiece } from "./run.ts";
import { FALL_TUNING } from "./tuning.ts";

// ---- the run state beside the kit -------------------------------------------------------------------------------------------

const metOf = (r: FallRun | null): readonly Met[] => r?.met ?? [];
const pendingOf = (r: FallRun | null): Pending | undefined => r?.pending;
const kitOf = (r: FallRun | null): FallRun => (r === null ? { kit: [] } : r);

/** The run state with the stop decided and nothing pending. */
function decided(r: FallRun, m: Met): FallRun {
  const { pending: _done, ...rest } = r;
  return { ...rest, met: [...metOf(r), m] };
}

function withPending(r: FallRun, p: Pending): FallRun {
  return { ...r, pending: p };
}

// ---- the Unknowns' ways as rules -------------------------------------------------------------------------------------------

/** The Unknowns' amounts at draft numbers (the fall's tuning, `unknown`). */
export const UNKNOWN_AMOUNTS: UnknownAmounts = FALL_TUNING.unknown;

/** The Unknowns' amounts in this game: the content's `tuning.mech.fall.unknown` over the draft numbers, field by field. */
export function unknownAmounts(game: Game): UnknownAmounts {
  const own = (game.content.tuning as Partial<PelagicTuning>).mech?.fall?.unknown as Partial<UnknownAmounts> | undefined;
  return own === undefined ? UNKNOWN_AMOUNTS : { ...UNKNOWN_AMOUNTS, ...own };
}

/** What a way costs: nothing, health, catch (a little, some, or the cleaners' price for a card), a follower or a trick given up, a fight at once. */
export type WayCost =
  | { readonly pay: "nothing" }
  | { readonly pay: "health"; readonly size: "little" | "some" }
  | { readonly pay: "catch"; readonly size: "little" | "some" | "cleaners" }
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
 * Each Unknown's ways as rules, in the order of the story's `choices` (bible/story.ts), which holds their words. The
 * story's catch amounts are "a little" or "some"; a way that gives catch gives some. Every way that gives a card takes a
 * card or the cleaners' price (promise 21).
 */
export const UNKNOWN_WAYS: Readonly<Record<string, readonly UnknownWay[]>> = {
  "a1-lanterns": [
    { cost: { pay: "catch", size: "cleaners" }, gain: { get: "pick", colour: "glow", kind: "follower" } },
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

/** The Unknowns whose every way brings a kit piece as well (story 7.6: the sea pigs go to the whale anyway). */
export const UNKNOWN_BRINGS: Readonly<Record<string, KitPiece>> = { "a3-walkers": "kit-pigs" };

/** Whether core can do what a way asks: a fight at once and a tip wait for T3-ways and T3-page. */
const built = (w: UnknownWay): boolean => w.cost.pay !== "fight" && w.gain.get !== "tip";

/** An act's Unknowns that can be dealt: the story's pieces of the act with two ways or more built (story 7.5: never one way). */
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
 * The order an act deals its Unknowns in: the act's pool shuffled by the act's map, never by the run's seed. The
 * Unknown a stop shows is on the page, so a copy of the state with its hidden parts drawn again must show the same
 * one. Keyed by `run.seed`, a copy showed another Unknown and refused the way the page listed: the sim's lookahead
 * player stopped there with "lookahead option mech was rejected", and T5's job with it (2026-12-20).
 */
export function unknownOrder(run: RunState): readonly string[] {
  return shuffled(mapSeed(run), rngKeys.mapCases(run.act, "unknown"), unknownPool(run.act));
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

const deckOf = (run: RunState) => deckCards(run).sort((a, b) => a.uid - b.uid);
const kindOf = (game: Game, card: CardId) => cardOf(game, card)?.kind ?? null;
const isBasic = (game: Game, card: CardId): boolean => {
  const def = game.content.cards[card];
  return cardOf(game, card)?.source?.basic === true || (def !== undefined && def.type !== "junk" && def.basic === true);
};

/** The cards of a kind the deck can give up, one of each card (the first copy). */
function givable(game: Game, run: RunState, kind: "follower" | "trick"): readonly CardUid[] {
  const seen = new Set<string>();
  const out: CardUid[] = [];
  for (const inst of deckOf(run)) {
    if (kindOf(game, inst.card) !== kind || seen.has(inst.card)) continue;
    seen.add(inst.card);
    out.push(inst.uid);
  }
  return out;
}

/** The deck's cards that can be practised: below the top tier, no basic source; one of each card at each tier. */
function practisable(game: Game, run: RunState): readonly CardUid[] {
  const seen = new Set<string>();
  const out: CardUid[] = [];
  for (const inst of deckOf(run)) {
    const key = `${inst.card}@${inst.tier}`;
    if (inst.tier >= topTier(game) || isBasic(game, inst.card) || cardOf(game, inst.card) === null || seen.has(key)) continue;
    seen.add(key);
    out.push(inst.uid);
  }
  return out;
}

/** The deck's cards the cleaners could take out (core `removableAt`), no basic source; one of each card at each tier. */
function outable(game: Game, run: RunState): readonly CardUid[] {
  const deck = deckOf(run);
  const can = removableAt(game, deck);
  const seen = new Set<string>();
  const out: CardUid[] = [];
  deck.forEach((inst, i) => {
    const key = `${inst.card}@${inst.tier}`;
    if (!can[i] || isBasic(game, inst.card) || seen.has(key)) return;
    seen.add(key);
    out.push(inst.uid);
  });
  return out;
}

/** The cards one of three is drawn from: offered cards of the colour and kind. */
function pickPool(game: Game, colour: Colour, kind: "follower" | "trick"): readonly CardId[] {
  return rewardCards(game)
    .map((c) => c.id)
    .filter((id) => {
      const data = cardOf(game, id);
      return data !== null && data.kind === kind && coloursOf(data).includes(colour);
    });
}

/** Three cards to take, drawn by the lean's weights (11.3: an Unknown's offer leans too), keyed by the act and the stop. */
function pickThree(game: Game, run: RunState, stop: string, colour: Colour, kind: "follower" | "trick"): readonly string[] {
  const out: CardId[] = [];
  const key = rngKeys.prize(run.act, stop, "card");
  for (let n = 0; n < 3; n++) {
    const left = pickPool(game, colour, kind).filter((c) => !out.includes(c));
    const got = drawWeighted(run.seed, key, n, left, (c) => c, (c) => leanWeight(game, run, c));
    if (got !== undefined) out.push(got);
  }
  return out;
}

/** The keepsake a way gives at this stop, or null when none is left to give. */
function keepsakeAt(game: Game, run: RunState, stop: string): RelicId | null {
  return drawFrom(run.seed, rngKeys.prize(run.act, stop, "relics"), 0, relicPool(game, run, ["common", "uncommon", "rare"]), (r) => r) ?? null;
}

const cleanersPrice = (game: Game): number => game.content.economy.cardPrice.common;

/** A way's price in catch, or 0. */
function catchPrice(game: Game, c: WayCost): number {
  if (c.pay !== "catch") return 0;
  const a = unknownAmounts(game);
  return c.size === "cleaners" ? cleanersPrice(game) : c.size === "some" ? a.someCatch : a.littleCatch;
}

/** A way's price in health, or 0. */
function healthPrice(game: Game, c: WayCost): number {
  if (c.pay !== "health") return 0;
  const a = unknownAmounts(game);
  return c.size === "some" ? a.someHealth : a.littleHealth;
}

/** Whether a way can be taken now (story 7.5: a way is dealt only if it can be taken on arrival). */
export function wayOpen(game: Game, run: RunState, stop: string, w: UnknownWay): boolean {
  if (!built(w)) return false;
  if (catchPrice(game, w.cost) > run.gold) return false;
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

/** What a way gives, in words, its amount said: the story's words where no number is in them. */
function gainWords(game: Game, piece: string, i: number, w: UnknownWay): string {
  const a = unknownAmounts(game);
  if (w.gain.get === "heal") return `${a.littleHeal} health back`;
  if (w.gain.get === "catch") return `${a.someCatch} catch`;
  return choices[piece]?.[i]?.gives ?? "";
}

/** The name a card goes by on the screens. */
const nameOf = (game: Game, card: string): string => game.content.cards[card as CardId]?.name ?? card;

// ---- the hub -------------------------------------------------------------------------------------------------------------------

const BUTTON = "button";

/** The button's offer, while the deck's basics differ from its answer: its line says what it would set and why. */
function buttonOffer(game: Game, run: RunState): HubOffer | null {
  const deck = deckCards(run);
  if (heldAsAnswered(game, deck)) return null;
  return { payload: BUTTON, name: "Press the button", price: "free", gives: buttonLine(game, deck) };
}

/** The offers an Unknown's choice lists, each forced. */
function pendingOffers(game: Game, run: RunState, p: Pending): HubOffer[] {
  const by = (uids: readonly CardUid[], verb: string, payload: string): HubOffer[] =>
    uids.map((u) => ({ payload: `${payload}:${u}`, name: `${verb} ${nameOf(game, run.deck[u]!.card)}`, price: "free", forced: true }));
  switch (p.step) {
    case "give": {
      const w = UNKNOWN_WAYS[p.piece]?.[p.way];
      const kind = w?.cost.pay === "trick" ? "trick" : "follower";
      return by(givable(game, run, kind), "Give up", "give");
    }
    case "practise":
      return by(practisable(game, run), "Practise", "practise");
    case "out":
      return by(outable(game, run), "Leave out", "out");
    case "take":
      return (p.options ?? []).map((c) => ({ payload: `take:${c}`, name: `Take ${nameOf(game, c)}`, price: "free", forced: true }));
  }
}

/** An Unknown's ways that can be taken now, each a forced offer (`way:<piece>:<index>`). */
function wayOffers(game: Game, run: RunState, stop: string, piece: string): HubOffer[] {
  const out: HubOffer[] = [];
  (UNKNOWN_WAYS[piece] ?? []).forEach((w, i) => {
    if (!wayOpen(game, run, stop, w)) return;
    out.push({ payload: `way:${piece}:${i}`, name: choices[piece]?.[i]?.label ?? `Way ${i + 1}`, price: priceWords(game, w), gives: gainWords(game, piece, i, w), forced: true });
  });
  return out;
}

function menu(game: Game, run: RunState, r: FallRun | null, at?: HubAt): readonly HubOffer[] {
  if (at === undefined || at.screen === "board") {
    const u = unknownAt(game, run, r);
    if (u !== null) {
      const p = pendingOf(r);
      return p !== undefined && p.stop === u.stop && p.act === run.act ? pendingOffers(game, run, p) : wayOffers(game, run, u.stop, u.piece);
    }
  }
  const b = buttonOffer(game, run);
  return b === null ? [] : [b];
}

/**
 * A card put in the run's deck between fights, said as a reward's is (`cardGained`): the screen folds each step's events
 * into the deck it shows, so a card that comes or goes unsaid leaves the screen on the old deck (ask T7-setting-events,
 * 2026-12-20: the shell reported "fold mismatch" after every basic set by hand, every press of the button, and every
 * card an Unknown's way gave or took).
 */
function gainCard(sim: Sim, card: CardId, tier: number): void {
  const run = sim.state.run;
  const uid = createCard(run, card, tier, "run", gainPlace(sim.state, run.nextCardUid));
  sim.log.emit({ e: "cardGained", card: uid, def: card, tier, lifetime: "run" });
}

/** A card taken out of the run's deck between fights, said as a removal's is (`cardRemoved`). */
function loseCard(sim: Sim, uid: CardUid): void {
  delete sim.state.run.deck[uid];
  sim.log.emit({ e: "cardRemoved", card: uid });
}

/** Sets the deck's basics to the button's answer: basics added or taken out, the newest first; nothing else changes. */
export function pressButton(sim: Sim): void {
  const run = sim.state.run;
  const a = buttonAnswer(sim.game, deckCards(run));
  for (const c of COLOURS) {
    const id = cardId(idOf(BASIC[c]));
    const held = deckOf(run).filter((inst) => inst.card === id);
    for (let k = held.length; k < a.basics[c]; k++) gainCard(sim, id, 0);
    for (const inst of held.slice(a.basics[c]).reverse()) loseCard(sim, inst.uid);
  }
}

/** Health a way costs, between fights: never below 1 (synthesis 12: a price in health never ends the run). */
function loseHealth(sim: Sim, n: number): void {
  const run = sim.state.run;
  const after = Math.max(1, run.hp - n);
  const delta = after - run.hp;
  if (delta === 0) return;
  run.hp = after;
  sim.log.emit({ e: "hp", unit: { unit: "player" }, delta, after, cause: "damage" });
}

/** A way's gain that needs no choice; the run state after it. */
function gainNow(sim: Sim, r: FallRun, stop: string, piece: string, w: UnknownWay): FallRun {
  const game = sim.game;
  const run = sim.state.run;
  switch (w.gain.get) {
    case "heal":
      healRun(sim, unknownAmounts(game).littleHeal);
      return r;
    case "catch":
      gainGold(sim, unknownAmounts(game).someCatch);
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
  const game = sim.game;
  const run = sim.state.run;
  const r = kitOf(r0);
  if (payload === BUTTON) {
    pressButton(sim);
    return r;
  }
  const u = unknownAt(game, run, r);
  if (u === null) throw new Error(`${payload}: no Unknown stands here`);
  const met: Met = { act: run.act, stop: u.stop, piece: u.piece };
  const brings = UNKNOWN_BRINGS[u.piece];
  const done = (next: FallRun): FallRun => decided(brings === undefined ? next : withPiece(next, brings), met);
  const [verb = "", ...rest] = payload.split(":");
  if (verb === "way") {
    const [piece, at] = rest;
    const i = Number(at);
    const w = UNKNOWN_WAYS[piece ?? ""]?.[i];
    if (piece !== u.piece || w === undefined || !wayOpen(game, run, u.stop, w)) throw new Error(`${payload}: not a way open here`);
    const price = catchPrice(game, w.cost);
    if (price > 0) gainGold(sim, -price);
    loseHealth(sim, healthPrice(game, w.cost));
    const pending = (step: Pending["step"], options?: readonly string[]): FallRun =>
      withPending(r, { act: run.act, stop: u.stop, piece: u.piece, way: i, step, ...(options === undefined ? {} : { options }) });
    if (w.cost.pay === "follower" || w.cost.pay === "trick") return pending("give");
    if (w.gain.get === "pick") return pending("take", pickThree(game, run, u.stop, w.gain.colour, w.gain.kind));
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
      return withPending(r, { ...p, step: "take", options: pickThree(game, run, p.stop, w.gain.colour, w.gain.kind) });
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
      throw new Error(`${payload} is not the Gang page's`);
  }
}

/** A way's worth for the cheap run policy, in health a fight: its gain less its price, at draft rates. */
function wayWorth(game: Game, w: UnknownWay): number {
  const a = unknownAmounts(game);
  // Draft rates: a catch is worth a 25th of a health a fight, a health paid or healed a half; a keepsake 3, a card
  // practised or taken 2, a card out or a kit piece 1. T5's players weigh them; nothing reads these but the cheap policy.
  const gain = { heal: a.littleHeal / 2, catch: a.someCatch / 25, keepsake: 3, practise: 2, out: 1, pick: 2, kit: 1, tip: 0 }[w.gain.get];
  const cost = healthPrice(game, w.cost) / 2 + catchPrice(game, w.cost) / 25 + (w.cost.pay === "follower" || w.cost.pay === "trick" ? 1 : 0);
  return gain - cost;
}

export const fallHub: HubActs<FallRun> = {
  menu,
  apply,
  // The button is worth a health a fight to a player who takes it (11.2: the research's rule won more runs than round
  // 1's, 15.6); a way its gain less its price; a choice a way opens, the same for each card.
  leave: {
    worth: (game, payload) => {
      if (payload === BUTTON) return 1;
      const [verb = "", piece = "", at = ""] = payload.split(":");
      const w = verb === "way" ? UNKNOWN_WAYS[piece]?.[Number(at)] : undefined;
      return w === undefined ? 1 : wayWorth(game, w);
    },
  },
  atFence: true,
};

// ---- the setting: basic sources, free and as often as she likes (11.2; core-asks item 2) -------------------------------------

/** The basic sources of a colour the deck holds, oldest first. */
const basicsOf = (run: RunState, colour: Colour) => deckOf(run).filter((inst) => inst.card === cardId(idOf(BASIC[colour])));

export const fallSettings: Settings<FallRun> = {
  menu: (game, run) =>
    COLOURS.flatMap((c) => {
      const n = basicsOf(run, c).length;
      const name = nameOf(game, cardId(idOf(BASIC[c])));
      const now = `${n} ${name}${n === 1 ? "" : "s"}`;
      return [{ payload: `add:${c}`, name: `Add a ${name}`, now }, ...(n > 0 ? [{ payload: `remove:${c}`, name: `Take out a ${name}`, now }] : [])];
    }),
  apply: (sim, r, payload) => {
    const run = sim.state.run;
    const [verb, colour] = payload.split(":") as [string, Colour];
    if (!COLOURS.includes(colour)) throw new Error(`${payload}: no such colour`);
    if (verb === "add") gainCard(sim, cardId(idOf(BASIC[colour])), 0);
    else if (verb === "remove") {
      const newest = basicsOf(run, colour).at(-1);
      if (newest === undefined) throw new Error(`${payload}: no ${COLOUR_WORD[colour]} basic to take out`);
      loseCard(sim, newest.uid);
    } else throw new Error(`${payload} is not a setting of the basics`);
    return kitOf(r);
  },
};

