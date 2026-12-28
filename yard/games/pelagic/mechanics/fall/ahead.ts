// What an action would do, before it is done (rules 12, "What the screen must show"): a card let go, an Act, an ink, a
// source, END TURN with its orders. The engine's own play, act and turn's end run on a copy whose hidden parts are masked
// (the deck's order, the rolls, a dark hunter's move), so a number shown is the number that happens, and nothing is
// worked out twice.
//
// The copy is never closed: where the action wins the fight, `after` is the fight as it was won (`outcome`), not the
// reward screen the engine's step would go on to. After END TURN it is the fight as the hunt's turn has ended, before
// the next draw.
//
// The cards the copy drew or looked at are stand-ins for cards nobody has seen: `unknown.draws` of them. Then the action
// is played again with other cards on top (`others`), and what comes the same each time is what she may be told. So
// nothing here lists the cards a draw could matter to.

import type { Action, CardUid, EncSim, EnemyUid, EventLog, Game, GameState, UnseenKind } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cannotPlay, cloneState, createLog, drive, encSim, endTurnThroughEnemyTurn, mechAct, mechHidesIntent, placeScried, playCard, redrawOtherwise, redrawPiles, scryAnswerProblem, scryMenu, settle, showEnemyIntent, startPlayerTurn, waysUnseen } from "../../../../packages/core/src/index.ts";
import { isRefused, parseHow } from "../how.ts";
import { fallOf } from "../state.ts";
import type { Ahead, FallEv, FallState, NextStrike, Order, Playing, Told, ToldOf, Was } from "../types.ts";
import { FALL, FALL_EV } from "../types.ts";
import { strikesOn } from "./block.ts";
import { cardOf, faceAt, foeOf, wholeCost } from "./data.ts";
import { allMine, theHunter } from "./floor.ts";
import { frenziesFrom } from "./foes.ts";
import { floorNow } from "./own.ts";
import { fallEndTurn } from "./payload.ts";
import { fallActs, fallPlays } from "./play.ts";
import { creatureName } from "./say.ts";
import { WAITS } from "./verbs/ground.ts";
import { MORE_MANA } from "./verbs/index.ts";

/** Why the action is not legal in her turn, or null; undefined for an action that is no fight's. */
function problemOf(es: EncSim, s: FallState, a: Action): string | null | undefined {
  const { enc } = es;
  if (enc.outcome !== null) return "the fight is over";
  if (a.t === "scryPlace") return scryAnswerProblem(enc, a.window);
  if (enc.phase !== "player") return "it is the hunt's turn";
  if (enc.pending !== null) return "a choice is open: answer it first";
  if (a.t === "play") return cannotPlay(es, a.card) ?? fallPlays.problem(es, s, a.card, { target: a.target, how: a.how ?? "" });
  if (a.t === "mech") return a.id === FALL ? fallActs.problem(es, s, a.payload) : undefined;
  if (a.t === "endTurn") return fallEndTurn.problem(es, a.payload);
  return undefined;
}

/** Runs the action on the copy, short of the fight's close and of the next turn's start. */
function run(es: EncSim, a: Action, huntsTurn: () => void): void {
  switch (a.t) {
    case "play":
      playCard(es, a.card, a.target, a.how);
      return;
    case "mech":
      mechAct(es, a.id, a.payload);
      settle(es);
      drive(es);
      return;
    case "scryPlace":
      placeScried(es, a.window);
      return;
    case "endTurn":
      endTurnThroughEnemyTurn(es, a.payload, undefined, huntsTurn);
      return;
    default:
      throw new Error(`${a.t} is no action of a fight`);
  }
}

/** A log that hears the fall's own events. */
const hearing = (on: (t: Told) => void, unseen: () => void = () => {}, drawn: () => void = () => {}): EventLog => ({
  enabled: true,
  emit(e) {
    if (e.e === "cardMoved" && e.from === "unseen") unseen();
    if (e.e === "cardMoved" && e.to === "hand" && (e.from === "unseen" || e.from === "window")) drawn();
    if (e.e !== "mech" || e.by !== FALL) return;
    const own = e.about?.own as unknown as ToldOf | undefined;
    on({ ...(own ?? { cause: { by: "rule", key: e.ev } }), ev: e.ev as FallEv, n: e.n });
  },
  open() {},
  close() {},
  take: () => [],
});

/** The strikes the hunt shows as things stand, with nobody told anything but `orders`. `blind`: foes whose move she has not seen. */
export const showsNow = (es: EncSim, s: FallState, blind: readonly number[], orders: readonly Order[] = []): readonly NextStrike[] =>
  strikesOn(es, s, orders).map((x) => ({ ref: x.ref, foe: Number(x.foe), flags: x.flags, ...(x.hidden === true || blind.includes(Number(x.foe)) ? { amount: 0, hidden: true as const } : { amount: x.amount }) }));

/** Her next turn starts. A foe whose move was masked shows any, so it can; the Sting comes before all of them. */
function begin(es: EncSim): void {
  for (const e of es.enc.enemies) if (e.intent === null) showEnemyIntent(es, e.uid, es.enc.turn);
  startPlayerTurn(es);
}
const hunterHp = (es: EncSim): number => es.enc.enemies.find((e) => e.uid === theHunter(es))?.hp ?? 0;
/** What the hunter loses as her next turn starts with the cards nobody has seen dealt that `way`. */
function startLoses(game: Game, after: GameState, way: number): number {
  const state = cloneState(after);
  redrawOtherwise(state, way, kindIn(game));
  const es = encSim({ game, state, log: createLog(false) });
  const had = hunterHp(es);
  begin(es);
  return Math.max(0, had - hunterHp(es));
}

const NOTHING_STARTS = { stings: [], ring: null, starts: null, back: [], dawn: 0, next: [], drops: 0, mana: { more: 0, food: 0 } } as const;
/** What her next turn starts with, that start run on a copy of its own: what her own followers' Sting takes, the place the hunter's ring does, who joins her: none of the cards `unseen` as she ends this one, which the hunt may turn up; and what the hunt then shows. */
function startsAfter(game: Game, after: GameState, unseen: readonly CardUid[], blind: readonly EnemyUid[]): Pick<Playing<GameState>, "stings" | "ring" | "starts" | "back" | "dawn" | "next" | "drops" | "mana"> {
  const then = cloneState(after);
  const told: Told[] = [];
  let seen: number | null = null;
  const es = encSim({ game, state: then, log: hearing((t) => told.push(t), () => (seen ??= told.length)) });
  const s = fallOf(es);
  if (s === null || es.enc.outcome !== null) return NOTHING_STARTS;
  const waits = (s.flags[WAITS] ?? 0) + (s.flags[MORE_MANA] ?? 0);
  const healthy = hunterHp(es);
  begin(es);
  const fish = (t: Told): number | null => (t.who !== undefined && "f" in t.who ? t.who.f : null);
  const of = (t: Told): number | null => (t.cause.by === "rule" && t.cause.key === "sting" ? fish(t) : null);
  const sunk = new Set(told.filter((t) => t.ev === FALL_EV.sink).map(of));
  const at = told.findIndex((t) => t.ev === FALL_EV.ring);
  const known = told.slice(0, seen ?? told.length);
  const sum = (ev: FallEv): number => known.reduce((n, t) => n + (t.ev === ev ? t.n : 0), 0);
  const ids = known.flatMap((t) => (t.ev === FALL_EV.join ? (fish(t) ?? []) : [])).filter((id) => !unseen.includes(s.followers.find((f) => f.id === id)?.card as CardUid));
  return {
    starts: then,
    back: ids,
    dawn: seen === null || hunterHp(es) >= healthy ? Math.max(0, healthy - hunterHp(es)) : Math.min(...dealt(after, kindIn(game)).map((way) => startLoses(game, after, way))),
    stings: told.filter((t) => t.ev === FALL_EV.stung).flatMap((t) => ((f) => (f === null ? [] : [{ follower: f, n: t.n, sinks: sunk.has(f) }]))(of(t))),
    ring: at < 0 ? null : { places: told[at]!.n, sinks: told.slice(at).flatMap((t) => (t.ev === FALL_EV.room ? (fish(t) ?? []) : [])) },
    next: es.enc.outcome === null ? showsNow(es, s, blind.map(Number)) : [],
    drops: sum(FALL_EV.drop),
    mana: { more: waits + sum(FALL_EV.mana), food: sum(FALL_EV.paid) },
  };
}

/**
 * How hard each turn of the hunt from the next one to the first of its frenzy is, and in that the next one: all its strikes come to, played on from here
 * on a copy with nobody told anything and Maren past hurting. So what it grows, eats and is joined by until then is in it, and a turn after
 * the hunt has ended is 0. Empty where it has no frenzy to come, or strikes in the dark.
 */
export function hardAhead(game: Game, state: GameState): readonly number[] {
  if (state.screen.screen !== "encounter") return [];
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  copy.run.maxHp += UNHURT - copy.run.hp;
  copy.run.hp = UNHURT;
  const es = encSim({ game, state: copy, log: createLog(false) });
  const s = fallOf(es);
  const { enc } = es;
  const hunter = enc.enemies.find((e) => foeOf(game, e.enemy)?.role === "hunter");
  if (s === null || hunter === undefined || enc.outcome !== null || enc.enemies.some((e) => mechHidesIntent(es, e.uid))) return [];
  const last = frenziesFrom(s, foeOf(game, hunter.enemy)!);
  const from = enc.turn;
  if (!Number.isFinite(last)) return [];
  return Array.from({ length: Math.max(1, last - from) }, () => {
    if (enc.outcome !== null) return 0;
    // No card of hers has a part in it, and a hand too full would be asked about.
    enc.pending = null;
    enc.piles.hand = [];
    endTurnThroughEnemyTurn(es, "");
    if (es.enc.outcome === null) startPlayerTurn(es);
    return es.enc.outcome === null ? showsNow(es, s, []).reduce((n, x) => n + x.amount, 0) : 0;
  });
}

/** Health that no hunt takes. */
const UNHURT = 1_000_000;
/** How many other cards are tried on top at most: with the first, an answer in a few thousandths of a second on a full floor. */
const OTHERS = 6;
/** The ways of `redrawOtherwise` that are tried: all, or as many of them as unlike as can be. */
function dealt(state: GameState, kind: UnseenKind): readonly number[] {
  const ways = waysUnseen(state, kind), n = Math.min(ways, OTHERS);
  return Array.from({ length: n }, (_, i) => Math.floor((i * ways) / n));
}
/** What of a card nobody has seen a rule reads as it comes: its kind, and how dear it is. */
const kindIn = (game: Game): UnseenKind => (c) => {
  const card = cardOf(game, c.card);
  const cost = card === null ? null : faceAt(card, c.tier).cost;
  return cost === null ? "" : `${card!.kind} ${wholeCost(cost)}`;
};

/**
 * Null where the action is not legal. For END TURN, `after` is the state as the hunt's turn has ended and before the next
 * draw. `unread`: foes whose move she has not seen though this state would show it, as it stands only in a forecast (a Glow
 * follower she still holds).
 */
export function ahead(game: Game, state: GameState, action: Action, unread: readonly EnemyUid[] = []): Ahead<GameState> | null {
  if (state.screen.screen !== "encounter") return null;
  const now = encSim({ game, state, log: createLog(false) });
  const s = fallOf(now);
  if (s === null || problemOf(now, s, action) !== null) return null;

  const ends = action.t === "endTurn";
  const blind = now.enc.enemies.filter((e) => unread.includes(e.uid) || mechHidesIntent(now, e.uid)).map((e) => e.uid);
  let draws = 0;
  let from: number | null = null;
  /** The action on a copy dealt so. `way`: its look at the deck, if it asks for one, is answered with that card of those shown, and it goes on. */
  const playing = (deal: (copy: GameState) => void, way: number | null): Playing<GameState> => {
    const copy = cloneState(state);
    deal(copy);
    const told: Told[] = [];
    const drawn: number[] = [];
    const log = hearing((x) => told.push(x), () => {
      if (way !== null) return;
      draws += 1;
      from ??= told.length;
    }, () => drawn.push(told.length));
    const es = encSim({ game, state: copy, log });
    if (ends) for (const e of es.enc.enemies) if (blind.includes(e.uid as EnemyUid)) e.intent = null;
    let hunt: number | null = null;
    run(es, action, () => {
      hunt = told.length;
    });
    for (let looks = way === null ? [] : scryMenu(es.enc); looks.length > 0; looks = scryMenu(es.enc)) placeScried(es, looks[way! % looks.length]!);
    return { told, drawn, after: copy, hunt, ...(ends ? startsAfter(game, copy, now.enc.piles.unseen, blind) : NOTHING_STARTS) };
  };

  const first = playing((copy) => redrawPiles(copy, SCREEN_SEED), null);
  const unknown = { draws, from };
  // Regression (who planned by hand, 2026-12-23): "54 damage will reach you" of 63, as she had 54 left, and she thought a guard for 1 would do.
  const falls = ends && first.after.screen.screen === "encounter" && first.after.screen.enc.outcome === "loss";
  const whole = !falls ? null : playing((copy) => {
    redrawPiles(copy, SCREEN_SEED);
    copy.run.maxHp += UNHURT - copy.run.hp;
    copy.run.hp = UNHURT;
  }, null);
  let others: readonly Playing<GameState>[] | null = null;
  const played = (): readonly Playing<GameState>[] => {
    const kind = kindIn(game);
    return (unknown.draws === 0 ? [] : dealt(state, kind)).map((way) => playing((copy) => redrawOtherwise(copy, way, kind), way));
  };
  return { ...first, unknown, others: () => (others ??= played()), blind: ends ? blind.map(Number) : [], whole };
}

/** Who would sink because the floor is full: a follower by its id, the card itself, or one that it brings, by its name. */
export type Goes = number | "itself" | { readonly brings: string };
/** Who goes where the card is cast whole (a trick and a guest too), and where it is cast young. */
export type Room = { readonly young: boolean; readonly goes: readonly Goes[] };
/** With this many places open no card is asked: few bring more bodies at once. */
const OPEN = 4;
/**
 * Who would sink to make room, beside the one whose place she gives it, if she played this card now, or could pay for it:
 * read off the play run ahead, up to the first card nobody has seen. One that she can cast both whole and young is asked both ways, for a young one is another size.
 * No card is asked while another is on its way to its place, as in a look it opened.
 */
export function roomFor(es: EncSim, s: FallState, uid: CardUid): readonly Room[] {
  if (floorNow(es, s) - s.followers.length >= OPEN || es.enc.phase !== "player" || es.enc.pending !== null || es.enc.piles.resolving !== null) return [];
  const state = cloneState(es.state);
  const at = encSim({ game: es.game, state, log: createLog(false) });
  const copy = fallOf(at)!;
  let ways = fallPlays.menu(at, copy, uid);
  if (ways.length === 0) {
    copy.mana.any += 99;
    ways = fallPlays.menu(at, copy, uid);
  }
  const isYoung = ({ how }: (typeof ways)[number]): boolean => {
    const read = parseHow(how);
    return !isRefused(read) && read.way.way === "young";
  };
  return [false, true].flatMap((young): Room[] => {
    const way = ways.find((w) => isYoung(w) === young);
    const a = way === undefined ? null : ahead(es.game, state, { t: "play", card: uid, target: way.target, how: way.how });
    if (a === null) return [];
    // Who it was is told as it sinks.
    const was = (id: number): Was | undefined => a.told.find((t) => t.ev === FALL_EV.sink && t.who !== undefined && "f" in t.who && t.who.f === id)?.was;
    const read = parseHow(way!.how);
    const place = isRefused(read) ? undefined : read.place;
    const goes = a.told.slice(0, a.unknown.from ?? a.told.length).flatMap((t): Goes[] => {
      if (t.ev !== FALL_EV.room || t.who === undefined || !("f" in t.who) || t.who.f === place) return [];
      if (t.who.f < s.nextId) return [t.who.f];
      const it = was(t.who.f);
      return it === undefined || it.card === (uid as number) ? ["itself"] : [{ brings: creatureName(es.game, it.key, it.tier) }];
    });
    return [{ young, goes }];
  });
}
