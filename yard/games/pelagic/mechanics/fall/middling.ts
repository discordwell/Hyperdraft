// What a card does, learned by doing it (value.ts prices it). A middling fight is set up once from the pack: a few
// followers, a few sources, some food, a hunter that strikes and kin beside it. A card is played there, or stands there for
// a round in which a little of everything happens, and what came of it is read off the fight, beside the same round without
// it. So a new card, a new verb and a changed number are priced by the rules themselves, and no list here names them.

import type { CardId, CardUid, EncSim, Game, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { SCHEMA, addEnemy, arrivalOrigin, cloneState, createCard, createLog, encSim, endTurnThroughEnemyTurn, initialRun, seed, startEncounter, startPlayerTurn } from "../../../../packages/core/src/index.ts";
import { fallOf } from "../state.ts";
import type { Cause, FallState, Follower } from "../types.ts";
import { PLAY } from "../types.ts";
import { cardOf, caseOf, faceAt, keepsakeOf, keepsakeWords, wordsOf } from "./data.ts";
import { byId, hunterOf, kinOf, powerOf, ready, toughnessOf } from "./floor.ts";
import { Ctx } from "./lines.ts";
import { costNow, manaNow } from "./mana.ts";
import { fallActs, fallCardOp, fallPlays } from "./play.ts";
import { happen, oneThing } from "./queue.ts";
import { moveCard } from "./verbs/card.ts";
import { drop, vent } from "./verbs/food.ts";
import { lay } from "./verbs/ground.ts";
import { join, sink } from "./verbs/join.ts";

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
  /** Her health kept. */
  readonly health: number;
};
const KEYS = ["hunter", "sting", "kills", "food", "cards", "mana", "bodies", "power", "toughness", "health"] as const satisfies readonly (keyof Yield)[];
export const NOTHING: Yield = { hunter: 0, sting: 0, kills: 0, food: 0, cards: 0, mana: 0, bodies: 0, power: 0, toughness: 0, health: 0 };
const less = (a: Yield, b: Yield): Yield => Object.fromEntries(KEYS.map((k) => [k, a[k] - b[k]])) as Yield;
export const plus = (a: Yield, b: Yield, by = 1): Yield => Object.fromEntries(KEYS.map((k) => [k, a[k] + by * b[k]])) as Yield;

/** What each part of a yield is worth in health, in the middle of a fight. */
const PRICE: Yield = { hunter: 0.55, sting: 0.8, kills: 4, food: 0.3, cards: 1.8, mana: 0.6, bodies: 0.5, power: 1.8, toughness: 0.5, health: 1 };
export const priceOf = (y: Yield): number => KEYS.reduce((v, k) => v + PRICE[k] * y[k], 0);

/** What a card does as it is played, its own body apart; what its body adds each round it strikes or guards; what it does as it sinks. */
/** For a trick that stays in an arm, `strikes` is each round it is held. */
export type Deeds = { readonly played: Yield; readonly strikes: Yield; readonly guards: Yield; readonly sinks: Yield };

const RULE: Cause = { by: "rule", key: "middling" };
/** So much that nothing in a round ends the fight. */
const LONG = 1000;

type At = { readonly es: EncSim; readonly s: FallState };
const at = (game: Game, state: GameState): At => {
  const es = encSim({ game, state, log: createLog(false) });
  return { es, s: fallOf(es)! };
};

const states = new WeakMap<object, GameState>();
/** The middling fight, as a turn of hers starts. */
function middling(game: Game): GameState {
  let state = states.get(game.content);
  if (state === undefined) states.set(game.content, (state = setUp(game)));
  return cloneState(state);
}

function setUp(game: Game): GameState {
  // The first hunt of the pack that brings kin: the plainest there is.
  const all = Object.values(game.content.cases);
  const where = all.find((c) => Object.keys(caseOf(game, c.id).arrivals ?? {}).length > 0) ?? all[0]!;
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
  while (kind !== undefined && kinOf(es).length < 2) addEnemy(es, kind, { origin: arrivalOrigin(es, kind), cast: null, ownStep: null, from: null });
  return state;
}

function read({ es, s }: At, mana: number, but: { readonly card?: number; readonly body?: number }): Yield {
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
    cards: es.enc.piles.hand.filter((h) => (h.uid as number) !== but.card).length + es.enc.piles.window.length / 2, mana, bodies, power, toughness, health: es.run.hp,
  };
}

/** The round ends: the toughest of the rest guards the hunter's strike, or `guard`; everyone else who can strikes, but `idle`. */
function roundEnds({ es, s }: At, guard: number | null, idle: number | null = null): void {
  const wall = guard ?? [...s.followers].filter((f) => f.id !== idle && !f.isNew).sort((x, y) => toughnessOf(es, s, y) - toughnessOf(es, s, x))[0]?.id;
  const orders = [...s.followers].filter((f) => f.id !== idle).flatMap((f) => (f.id === wall ? [`${f.id}:g>h`] : ready(es, s, f) ? [`${f.id}:s`] : []));
  endTurnThroughEnemyTurn(es, orders.join(","));
  if (es.enc.outcome === null) startPlayerTurn(es);
}

/** A little of everything a turn holds, for those who hear it: a trick, a source, food, a Vent, one that joins and one that sinks. */
function aTurn({ es, s }: At): void {
  s.ledger.turn.cards += 2;
  happen(es, s, { what: "trick", who: null, n: 1, cause: RULE });
  happen(es, s, { what: "lays", who: null, n: 1, cause: RULE });
  oneThing(es, s, () => drop(es, s, 1, RULE));
  oneThing(es, s, () => void vent(es, s, 1, RULE));
  let fry: Follower | null = null;
  oneThing(es, s, () => (fry = join(es, s, { key: "fry", power: 1, toughness: 1 }, { cause: RULE })));
  if (fry !== null) oneThing(es, s, () => sink(es, s, fry!, RULE));
}

const known = new WeakMap<object, Map<string, Deeds>>();
/** What this card does at this tier, by doing it once. */
export function deedsOf(game: Game, card: string, tier: number): Deeds {
  let of = known.get(game.content);
  if (of === undefined) known.set(game.content, (of = new Map()));
  const key = `${card}+${tier}`;
  let d = of.get(key);
  if (d === undefined) of.set(key, (d = learn(game, card, tier)));
  return d;
}

function learn(game: Game, card: string, tier: number): Deeds {
  const data = cardOf(game, card);
  if (data === null) return { played: NOTHING, strikes: NOTHING, guards: NOTHING, sinks: NOTHING };
  const body = faceAt(data, tier).body;
  const plain = faceAt(data, tier).rule.length === 0 && faceAt(data, tier).keywords.length === 0;
  const played = playedOf(game, card, tier);
  const face = wordsOf(game, card, tier);
  if (body === undefined && (face.armed !== null || Object.values(face.on).some((lines) => lines.some((l) => l.where === "keep")))) return { played, strikes: heldOf(game, card, tier), guards: NOTHING, sinks: NOTHING };
  if (body === undefined || plain) return { played, strikes: NOTHING, guards: NOTHING, sinks: NOTHING };
  // The same body stands there with its words and without them.
  const stood = (words: boolean, then: (x: At, f: Follower) => Yield): Yield => {
    const state = middling(game);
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
    const mana = manaNow(x.s);
    roundEnds(x, kind === "guard" ? f.id : null, kind === "act" ? f.id : null);
    // Whether it lived through the round is its body's own luck, and no word of it's.
    return read(x, mana, {});
  };
  const strikes = beside(round("strike"));
  const acts = (wordsOf(game, card, tier).on.act?.length ?? 0) > 0 ? less(stood(true, round("act")), stood(false, round("strike"))) : null;
  return {
    played,
    strikes: acts !== null && priceOf(acts) > priceOf(strikes) ? acts : strikes,
    guards: beside(round("guard")),
    sinks: beside((x, f) => {
      const mana = manaNow(x.s);
      oneThing(x.es, x.s, () => sink(x.es, x.s, f, RULE));
      return read(x, manaNow(x.s) - mana, { body: f.id });
    }),
  };
}

/** What a trick in one of Maren's arms adds to a round. */
function heldOf(game: Game, card: string, tier: number): Yield {
  const run = (held: boolean): Yield => {
    const state = middling(game);
    const x = at(game, state);
    if (held) {
      const uid = createCard(state.run, card as CardId, tier, "encounter", "start");
      x.es.enc.piles.exhausted.push(uid);
      x.s.kept.push({ card: uid, key: card, tier, num: 0 });
    }
    aTurn(x);
    const mana = manaNow(x.s);
    roundEnds(x, null);
    return read(x, mana, {});
  };
  return less(run(true), run(false));
}

/** Its own Act, the first there is. */
function act({ es, s }: At, f: Follower): void {
  const text = fallActs.menu(es, s).find((t) => new RegExp(`^act:f${f.id}\\b`).test(t));
  if (text !== undefined && byId(s, f.id) !== null) fallActs.apply(es, s, text);
}

/** The best of the ways to play it there, the round played out after each. */
function playedOf(game: Game, card: string, tier: number): Yield {
  const start = (): { readonly x: At; readonly uid: CardUid } => {
    const state = middling(game);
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
  const without = read(idle.x, 0, {});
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
    roundEnds(x, null);
    const y = less(read(x, mana, { card: uid }), without);
    if (best === null || priceOf(y) > priceOf(best)) best = y;
  }
  return best ?? NOTHING;
}

/** What a keepsake adds to a fight: as it opens, and over three rounds of it. */
export function keepsakeYield(game: Game, relic: RelicId): Yield {
  if (keepsakeOf(game, relic) === null) return NOTHING;
  const run = (held: boolean): Yield => {
    const state = middling(game);
    if (held) state.run.relics = [...state.run.relics, relic];
    const x = at(game, state);
    if (held) for (const w of keepsakeWords(game, state.run)) for (const line of w.on.fight ?? []) line.run!(new Ctx(x.es, x.s, { by: "keepsake", key: relic }));
    let mana = 0;
    for (let i = 0; i < 3; i++) {
      aTurn(x);
      mana += manaNow(x.s);
      roundEnds(x, null);
    }
    return read(x, mana, {});
  };
  return less(run(true), run(false));
}
