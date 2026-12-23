// What a card does, learned by doing it (value.ts prices it). A middling fight is set up once from the pack: a few
// followers, a few sources, some food, a hunter that strikes and kin beside it. A card is played there, or stands there for
// a round in which a little of everything happens, and what came of it is read off the fight, beside the same round without
// it. So a new card, a new verb and a changed number are priced by the rules themselves, and no list here names them.

import type { CardId, CardUid, EncSim, Game, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { SCHEMA, addEnemy, arrivalOrigin, cloneState, createCard, createLog, encSim, endTurnThroughEnemyTurn, initialRun, seed, startEncounter, startPlayerTurn } from "../../../../packages/core/src/index.ts";
import { fallOf } from "../state.ts";
import type { CardKind, Cause, FallState, Follower } from "../types.ts";
import { PLAY } from "../types.ts";
import { shownStrikes } from "./block.ts";
import { cardOf, caseOf, faceAt, keepsakeOf, keepsakeWords, moreCome, wordsOf } from "./data.ts";
import { byId, foeMark, foeRead, hunterOf, kinOf, kinPower, powerOf, ready, toughnessOf } from "./floor.ts";
import { showMarks } from "./foes.ts";
import type { Words } from "./lines.ts";
import { Ctx } from "./lines.ts";
import { turnOver } from "./ledger.ts";
import { costNow, manaNow } from "./mana.ts";
import { fallActs, fallCardOp, fallPlays } from "./play.ts";
import { happen, oneThing } from "./queue.ts";
import { askLooks, moveCard } from "./verbs/card.ts";
import { drop, vent } from "./verbs/food.ts";
import { lay } from "./verbs/ground.ts";
import { join, lift, sink } from "./verbs/join.ts";

/** What came of something, beside the same round without it. Power and toughness are the floor's, as her next turn starts. */
export type Yield = {
  /** Damage to the hunter, and Sting laid on it. */
  readonly hunter: number;
  readonly sting: number;
  /** Kin gone. */
  readonly kills: number;
  readonly food: number;
  readonly cards: number;
  readonly mana: number;
  readonly bodies: number;
  readonly power: number;
  readonly toughness: number;
  /** Strikes of the hunt halved: a hunter Dazzled is one, a strike that misses is two. */
  readonly stops: number;
  /** Her health kept. */
  readonly health: number;
};
const KEYS = ["hunter", "sting", "kills", "food", "cards", "mana", "bodies", "power", "toughness", "stops", "health"] as const satisfies readonly (keyof Yield)[];
export const NOTHING: Yield = { hunter: 0, sting: 0, kills: 0, food: 0, cards: 0, mana: 0, bodies: 0, power: 0, toughness: 0, stops: 0, health: 0 };
const less = (a: Yield, b: Yield): Yield => Object.fromEntries(KEYS.map((k) => [k, a[k] - b[k]])) as Yield;
export const plus = (a: Yield, b: Yield, by = 1): Yield => Object.fromEntries(KEYS.map((k) => [k, a[k] + by * b[k]])) as Yield;

/** What each part of a yield is worth in health, in the middle of a fight. */
const PRICE: Yield = { hunter: 0.55, sting: 0.8, kills: 4, food: 0.3, cards: 1.8, mana: 0.6, bodies: 0.5, power: 1.8, toughness: 0.5, stops: 3, health: 1 };
export const priceOf = (y: Yield): number => KEYS.reduce((v, k) => v + PRICE[k] * y[k], 0);

/** What a card does as it is played, its own body apart; what its body adds each round it strikes or guards; what it does as it sinks. */
/** For a trick that stays in an arm, `strikes` is each round it is held. */
/** `inks`: what comes of her ink beside its clouds. */
/** `again`: what a follower does by going back to her hand and joining again, its own growth in it. `joined`: what it does as another joins. */
export type Deeds = { readonly played: Yield; readonly strikes: Yield; readonly guards: Yield; readonly sinks: Yield; readonly again: Yield; readonly joined: Yield; readonly inks: Inks };
/** What it does as she inks, and what it makes of the ink itself: its clouds twice, a card fewer. */
export type Inks = { readonly does: Yield; readonly twice: boolean; readonly fewer: number };
const NO_INKS: Inks = { does: NOTHING, twice: false, fewer: 0 };
export const NOTHING_DONE: Deeds = { played: NOTHING, strikes: NOTHING, guards: NOTHING, sinks: NOTHING, again: NOTHING, joined: NOTHING, inks: NO_INKS };

const RULE: Cause = { by: "rule", key: "middling" };
/** So much that nothing in a round ends the fight. */
const LONG = 1000;

type At = { readonly es: EncSim; readonly s: FallState };
const at = (game: Game, state: GameState): At => {
  const es = encSim({ game, state, log: createLog(false) });
  return { es, s: fallOf(es)! };
};

const states = { alone: new WeakMap<object, GameState>(), beside: new WeakMap<object, GameState>() } as const;
/** Whether the hunter has kin beside it: what a card does may be another thing where there are none. */
export type With = keyof typeof states;
/** The middling fight, as a turn of hers starts. */
function middling(game: Game, kin: With): GameState {
  let state = states[kin].get(game.content);
  if (state === undefined) states[kin].set(game.content, (state = setUp(game, kin)));
  return cloneState(state);
}

function setUp(game: Game, kin: With): GameState {
  // The first hunt of the pack that brings kin: the plainest there is.
  const all = Object.values(game.content.cases);
  const where = all.find((c) => moreCome(caseOf(game, c.id), 0)) ?? all[0]!;
  // Her starter twice over, so that no draw of a round finds the deck empty.
  const deck = [...game.content.starterDeck, ...game.content.starterDeck].map((card) => ({ card, upgraded: false, tier: 0 }));
  const run = initialRun(game, { deck, seed: seed(1), difficulty: "hard", forced: {}, hp: LONG, gold: 0, relics: [], flags: [] });
  (run as { maxHp: number }).maxHp = LONG;
  const state: GameState = { schema: SCHEMA, contentHash: "", run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: where.id, soured: false, street: null });
  const { es, s } = at(game, state);
  const hunter = hunterOf(es)!;
  hunter.hp = LONG;
  (hunter as { maxHp: number }).maxHp = LONG;
  const cards = Object.values(run.deck).map((c) => ({ uid: c.uid, data: cardOf(game, c.card) }));
  const of = (kind: string): readonly CardUid[] => cards.filter((c) => c.data?.kind === kind).map((c) => c.uid);
  // Three laid sources, one of each colour where the deck has them.
  const laid = new Set<string>();
  for (const uid of of("source")) {
    const colour = cards.find((c) => c.uid === uid)!.data!.colours[0]!;
    if (laid.size < 3 && !laid.has(colour)) {
      laid.add(colour);
      lay(es, s, uid, RULE);
    }
  }
  const [a, b, c, ...more] = of("follower");
  const joins = (uid: CardUid | undefined): void => {
    if (uid !== undefined) oneThing(es, s, () => void join(es, s, { card: uid }, { cause: RULE }));
  };
  joins(a);
  joins(b);
  for (const uid of [more[0], of("trick")[0]]) if (uid !== undefined) moveCard(es, s, uid, "spent", RULE);
  endTurnThroughEnemyTurn(es, "");
  startPlayerTurn(es);
  // What the hunt did in that round is put right, and the fight's counts are those of a middle.
  es.enc.piles.unseen.push(...es.enc.piles.hand.splice(3).map((h) => h.uid));
  joins(c);
  s.fall = 4;
  s.looks = [];
  Object.assign(s.ledger.fight, { inks: 1, inkcards: 1, mysunk: 2, allsunk: 3 });
  const kind = kinOf(es)[0]?.enemy ?? Object.values(game.content.enemies).find((e) => (e.mech?.["fall"] as { role?: string } | undefined)?.role === "kin")?.id;
  if (kin === "alone") es.enc.enemies = es.enc.enemies.filter((e) => e === hunterOf(es));
  else while (kind !== undefined && kinOf(es).length < 2) addEnemy(es, kind, { origin: arrivalOrigin(es, kind), cast: null, ownStep: null, from: null });
  // They strike for 1: a blow is felt by those who answer blows, and nobody sinks of the round itself.
  for (const e of kinOf(es)) foeMark(s, e.uid).growth -= kinPower(es, s, e) - 1;
  const most = Math.max(1, ...shownStrikes(es).filter((x) => x.foe === hunter.uid).map((x) => x.amount));
  foeMark(s, hunter.uid).growth -= most - 1;
  showMarks(es, s, hunter.uid);
  return state;
}

/** What is gone once the round ends, read just before it does: her mana, and what the hunt's strikes have lost. */
type Turn = { readonly mana: number; readonly stops: number };
const inTurn = ({ es, s }: At): Turn => ({ mana: manaNow(s), stops: es.enc.enemies.reduce((n, e) => n + Math.min(1, foeRead(s, e.uid).dazzled), 0) + 2 * (s.flags["turn.miss"] ?? 0) });

function read({ es, s }: At, { mana, stops }: Turn, but: { readonly card?: number; readonly body?: number }): Yield {
  let bodies = 0;
  let power = 0;
  let toughness = 0;
  for (const f of s.followers) {
    if (f.id === but.body || (f.card !== null && f.card === but.card)) continue;
    bodies += 1;
    power += powerOf(es, s, f) - f.pump.power - s.floorPump.power;
    toughness += toughnessOf(es, s, f) - f.pump.toughness - s.floorPump.toughness;
  }
  const hunter = hunterOf(es);
  return {
    hunter: LONG - (hunter?.hp ?? 0), sting: hunter === null ? 0 : (s.foes[String(hunter.uid)]?.stung ?? 0), kills: -kinOf(es).length, food: s.fall,
    cards: es.enc.piles.hand.filter((h) => (h.uid as number) !== but.card).length + es.enc.piles.window.length / 2, mana, bodies, power, toughness, stops, health: es.run.hp,
  };
}

/** The round ends: the toughest of the rest guards the hunter's strike, or `guard`; everyone else who can strikes, but `idle`. */
function roundEnds({ es, s }: At, guard: number | null, idle: number | null = null): void {
  const wall = guard ?? [...s.followers].filter((f) => f.id !== idle && !f.isNew).sort((x, y) => toughnessOf(es, s, y) - toughnessOf(es, s, x))[0]?.id;
  const orders = [...s.followers].filter((f) => f.id !== idle).flatMap((f) => (f.id === wall ? [`${f.id}:g>h`] : ready(es, s, f) ? [`${f.id}:s`] : []));
  endTurnThroughEnemyTurn(es, orders.join(","));
  if (es.enc.outcome === null) startPlayerTurn(es);
}

/** A little of everything a turn holds, for those who hear it: a trick, a source, food, a Vent, one that joins and one that sinks. `full`: the one that joins is the fourth card of the turn. */
function aTurn({ es, s }: At, full = false): void {
  const plays = (kind: CardKind, n: number): void => {
    const card = Object.values(es.run.deck).find((c) => cardOf(es.game, c.card)?.kind === kind);
    if (card !== undefined) happen(es, s, { what: "plays", who: { c: card.uid as number }, n, cause: RULE });
  };
  s.ledger.turn.cards += 2;
  plays("trick", 1);
  happen(es, s, { what: "trick", who: null, n: 1, cause: RULE });
  plays("source", 2);
  happen(es, s, { what: "lays", who: null, n: 1, cause: RULE });
  oneThing(es, s, () => drop(es, s, 1, RULE));
  oneThing(es, s, () => void vent(es, s, 1, RULE));
  let fry: Follower | null = null;
  plays("follower", full ? 4 : 3);
  oneThing(es, s, () => (fry = join(es, s, { key: "fry", power: 1, toughness: 1 }, { cause: RULE })));
  if (fry !== null) oneThing(es, s, () => sink(es, s, fry!, RULE));
}

const known = new WeakMap<object, Map<string, Deeds>>();
/** What this card does at this tier, by doing it once. */
export function deedsOf(game: Game, card: string, tier: number, kin: With): Deeds {
  let of = known.get(game.content);
  if (of === undefined) known.set(game.content, (of = new Map()));
  const key = `${card}+${tier} ${kin}`;
  let d = of.get(key);
  if (d === undefined) of.set(key, (d = learn(game, card, tier, kin)));
  return d;
}

function learn(game: Game, card: string, tier: number, kin: With): Deeds {
  const data = cardOf(game, card);
  if (data === null) return NOTHING_DONE;
  const body = faceAt(data, tier).body;
  const plain = faceAt(data, tier).rule.length === 0 && faceAt(data, tier).keywords.length === 0;
  const played = playedOf(game, card, tier, kin);
  const face = wordsOf(game, card, tier);
  if (body === undefined && (face.armed !== null || Object.values(face.on).some((lines) => lines.some((l) => l.where === "keep")))) return { ...NOTHING_DONE, played, strikes: heldOf(game, card, tier, kin), joined: joinedOf(game, card, tier, kin), inks: inksOf(game, card, tier, kin) };
  if (body === undefined || plain) return { ...NOTHING_DONE, played };
  // The same body stands there with its words and without them.
  const stood = (words: boolean, then: (x: At, f: Follower) => Yield): Yield => {
    const state = middling(game, kin);
    const x = at(game, state);
    const { es, s } = x;
    let f: Follower | null = null;
    oneThing(es, s, () => (f = join(es, s, { key: "pup", power: body.power, toughness: body.toughness }, { cause: RULE })));
    const me = f! as Follower;
    me.isNew = false;
    if (words) {
      const uid = createCard(state.run, card as CardId, tier, "encounter", "start");
      es.enc.piles.exhausted.push(uid);
      Object.assign(me, { key: card, tier, card: uid as number });
    }
    return then(x, me);
  };
  const beside = (then: (x: At, f: Follower) => Yield): Yield => less(stood(true, then), stood(false, then));
  const round = (kind: "strike" | "guard" | "act") => (x: At, f: Follower): Yield => {
    aTurn(x);
    if (kind === "act") act(x, f);
    const turn = inTurn(x);
    roundEnds(x, kind === "guard" ? f.id : null, kind === "act" ? f.id : null);
    return read(x, turn, {});
  };
  const strikes = beside(round("strike"));
  const acts = (wordsOf(game, card, tier).on.act?.length ?? 0) > 0 ? less(stood(true, round("act")), stood(false, round("strike"))) : null;
  return {
    played,
    strikes: acts !== null && priceOf(acts) > priceOf(strikes) ? acts : strikes,
    guards: beside(round("guard")),
    sinks: beside((x, f) => {
      oneThing(x.es, x.s, () => sink(x.es, x.s, f, RULE));
      return read(x, inTurn(x), { body: f.id });
    }),
    again: againOf(game, card, tier, kin),
    joined: joinedOf(game, card, tier, kin),
    inks: inksOf(game, card, tier, kin),
  };
}

/** A turn of the middling fight in which the card stands on her floor awake, or lies in an arm. */
function placed(game: Game, card: string, tier: number, kin: With): At & { readonly uid: CardUid } {
  const state = middling(game, kin);
  const uid = createCard(state.run, card as CardId, tier, "encounter", "start");
  const x = at(game, state);
  const { es, s } = x;
  es.enc.piles.exhausted.push(uid);
  if (cardOf(game, card)!.kind === "trick") s.kept.push({ card: uid, key: card, tier, num: 0 });
  else oneThing(es, s, () => void join(es, s, { card: uid }, { cause: RULE }));
  // It joined a turn ago: what was of that turn is over.
  s.looks = [];
  turnOver(s.ledger);
  for (const k of Object.keys(s.flags)) if (k.startsWith("turn.")) delete s.flags[k];
  for (const f of s.followers) f.isNew = false;
  s.fall = 4;
  return { es, s, uid };
}
/** It goes back to her hand and joins again for nothing, and the round is played out: what came of it beside a round it stood idle. */
function againOf(game: Game, card: string, tier: number, kin: With): Yield {
  const run = (again: boolean): Yield => {
    const x = placed(game, card, tier, kin);
    const { es, s, uid } = x;
    const body = (): Follower | undefined => s.followers.find((y) => y.card === (uid as number));
    const f = body();
    const mana = manaNow(s);
    if (again && f !== undefined) {
      lift(es, s, f, RULE);
      if (es.enc.piles.hand.some((h) => h.uid === uid)) oneThing(es, s, () => void join(es, s, { card: uid }, { cause: RULE }));
      askLooks(es, s);
    }
    const { stops } = inTurn(x);
    const gained = manaNow(s) - mana;
    roundEnds(x, null, body()?.id ?? null);
    return read(x, { mana: gained, stops }, {});
  };
  return less(run(true), run(false));
}
/** What it does as another joins, beside a floor that only has one more on it. */
function joinedOf(game: Game, card: string, tier: number, kin: With): Yield {
  if ((wordsOf(game, card, tier).on.joins ?? []).every((l) => l.whom === "me")) return NOTHING;
  const run = (after: boolean): Yield => {
    const x = placed(game, card, tier, kin);
    const { es, s } = x;
    const mana = manaNow(s);
    if (after) oneThing(es, s, () => void join(es, s, { key: "pup", power: 0, toughness: 1 }, { cause: RULE }));
    return read(x, { mana: manaNow(s) - mana, stops: inTurn(x).stops }, after ? { body: s.followers.find((f) => f.key === "pup" && f.toughness === 1 && f.power === 0)?.id ?? -1 } : {});
  };
  return less(run(true), run(false));
}

const isInk = { what: "ink", who: null, n: 1, cause: RULE } as const;
/** What it does as she inks. One it brings for a turn only is worth what it did in that turn. */
function inksOf(game: Game, card: string, tier: number, kin: With): Inks {
  const { on, statics } = wordsOf(game, card, tier);
  const twice = statics?.["ink_twice"] !== undefined;
  const fewer = statics?.["ink_less"] !== undefined ? 1 : 0;
  if (on.ink === undefined) return twice || fewer > 0 ? { does: NOTHING, twice, fewer } : NO_INKS;
  const run = (inked: boolean, rounds: number): Yield => {
    const x = placed(game, card, tier, kin);
    const mana = manaNow(x.s);
    if (inked) happen(x.es, x.s, isInk);
    const turn = { mana: manaNow(x.s) - mana, stops: inTurn(x).stops };
    for (let i = 0; i < rounds; i++) roundEnds(x, null);
    return read(x, turn, {});
  };
  const now = less(run(true, 0), run(false, 0));
  const later = less(run(true, 2), run(false, 2));
  return { does: later.bodies < now.bodies ? later : now, twice, fewer };
}
const inkKept = new WeakMap<object, Map<string, Yield>>();
/** What a keepsake does as she inks. */
export function keepsakeInks(game: Game, key: string, kin: With): Yield {
  let of = inkKept.get(game.content);
  if (of === undefined) inkKept.set(game.content, (of = new Map()));
  let y = of.get(`${key} ${kin}`);
  if (y === undefined) of.set(`${key} ${kin}`, (y = learnInks(game, key as RelicId, kin)));
  return y;
}
function learnInks(game: Game, relic: RelicId, kin: With): Yield {
  const run = (held: boolean): Yield => {
    const state = middling(game, kin);
    if (held) state.run.relics = [...state.run.relics, relic];
    const x = at(game, state);
    happen(x.es, x.s, isInk);
    return read(x, { mana: 0, stops: inTurn(x).stops }, {});
  };
  return less(run(true), run(false));
}

/** What a trick in one of Maren's arms adds to a round. */
function heldOf(game: Game, card: string, tier: number, kin: With): Yield {
  const run = (held: boolean): Yield => {
    const state = middling(game, kin);
    const x = at(game, state);
    if (held) {
      const uid = createCard(state.run, card as CardId, tier, "encounter", "start");
      x.es.enc.piles.exhausted.push(uid);
      x.s.kept.push({ card: uid, key: card, tier, num: 0 });
    }
    aTurn(x);
    const turn = inTurn(x);
    roundEnds(x, null);
    return read(x, turn, {});
  };
  return less(run(true), run(false));
}

/** Its own Act, the first there is. */
function act({ es, s }: At, f: Follower): void {
  const text = fallActs.menu(es, s).find((t) => new RegExp(`^act:f${f.id}\\b`).test(t));
  if (text !== undefined && byId(s, f.id) !== null) fallActs.apply(es, s, text);
}

/** The best of the ways to play it there, the round played out after each. */
function playedOf(game: Game, card: string, tier: number, kin: With): Yield {
  const start = (): { readonly x: At; readonly uid: CardUid } => {
    const state = middling(game, kin);
    const uid = createCard(state.run, card as CardId, tier, "encounter", "start");
    const x = at(game, state);
    x.es.enc.piles.hand.push({ uid } as (typeof x.es.enc.piles.hand)[number]);
    x.s.mana = { glow: 9, drift: 9, heat: 9, any: 0 };
    x.s.lays = 1;
    return { x, uid };
  };
  const idle = start();
  idle.x.es.enc.piles.hand.pop();
  roundEnds(idle.x, null);
  const without = read(idle.x, { mana: 0, stops: 0 }, {});
  const first = start();
  let best: Yield | null = null;
  for (const way of fallPlays.menu(first.x.es, first.x.s, first.uid).slice(0, 8)) {
    const { x, uid } = start();
    const { es, s } = x;
    const cost = costNow(es, s, uid, false);
    const left = manaNow(s) - cost.generic - Object.values(cost.pips).reduce((n, k) => n + k, 0);
    const isTrick = cardOf(game, card)!.kind === "trick";
    fallCardOp.apply(es, s, PLAY, 0, { card: uid, target: way.target, how: way.how } as Parameters<typeof fallCardOp.apply>[4]);
    s.playing = null;
    if (isTrick && es.enc.piles.hand.some((h) => h.uid === uid)) moveCard(es, s, uid, "spent", RULE);
    s.looks = [];
    const mana = manaNow(s) - (cardOf(game, card)!.kind === "source" ? 27 : left);
    const { stops } = inTurn(x);
    roundEnds(x, null);
    const y = less(read(x, { mana, stops }, { card: uid }), without);
    if (best === null || priceOf(y) > priceOf(best)) best = y;
  }
  return best ?? NOTHING;
}

/** What a keepsake adds to a fight: as it opens, and over three rounds of it. */
export function keepsakeYield(game: Game, relic: RelicId, kin: With): Yield {
  if (keepsakeOf(game, relic) === null) return NOTHING;
  const run = (held: boolean): Yield => {
    const state = middling(game, kin);
    if (held) state.run.relics = [...state.run.relics, relic];
    const x = at(game, state);
    if (held) for (const w of keepsakeWords(game, state.run)) for (const line of w.on.fight ?? []) line.run!(new Ctx(x.es, x.s, { by: "keepsake", key: relic }));
    let mana = 0;
    let stops = 0;
    for (let i = 0; i < 3; i++) {
      aTurn(x, i === 1);
      const turn = inTurn(x);
      mana += turn.mana;
      stops += turn.stops;
      roundEnds(x, null);
    }
    return read(x, { mana, stops }, {});
  };
  return less(run(true), run(false));
}

const roundKept = new WeakMap<object, Map<string, Yield>>();
/** What a keepsake adds to each round of a fight that has begun; nothing for what it does once a fight. */
export function keepsakeRound(game: Game, { key, on }: Words, kin: With): Yield {
  if (Object.values(on).some((lines) => lines.some((l) => l.once === "oncefight"))) return NOTHING;
  let of = roundKept.get(game.content);
  if (of === undefined) roundKept.set(game.content, (of = new Map()));
  let y = of.get(`${key} ${kin}`);
  if (y === undefined) of.set(`${key} ${kin}`, (y = learnRound(game, key as RelicId, kin)));
  return y;
}
/** The middle of two rounds: in one her toughest guards, in the other her thinnest, and all that are bigger strike. */
function learnRound(game: Game, relic: RelicId, kin: With): Yield {
  const run = (held: boolean, thin: boolean): Yield => {
    const state = middling(game, kin);
    if (held) state.run.relics = [...state.run.relics, relic];
    const x = at(game, state);
    aTurn(x);
    const turn = inTurn(x);
    const [least] = [...x.s.followers].filter((f) => !f.isNew).sort((f, g) => toughnessOf(x.es, x.s, f) - toughnessOf(x.es, x.s, g));
    roundEnds(x, thin ? (least?.id ?? null) : null);
    return read(x, turn, {});
  };
  return plus(plus(NOTHING, less(run(true, false), run(false, false)), 0.5), less(run(true, true), run(false, true)), 0.5);
}
