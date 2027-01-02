// What the fight's numbers would be with a card of hers played: the card is played on a copy of the fight by the engine's
// own step, and the copy is read as the page reads the fight (engine.tsx `observe`: every end of the turn stepped too), so
// a number shown before is the number shown after. Nothing here reckons.
//
// The copy knows no more than she does: how the cards nobody has seen lie is drawn again, and a move somebody hides is
// made up. Where a card draws or asks her to choose, it is played once for each kind of card that could be on top and for
// each answer she could give, and what does not come the same in all of them is `UNSURE`.
//
// All of a hand is worked out behind the page, a few ms at a time, once the fight stands as it is (`ahead`): by the time
// the pointer is over a card its numbers are there.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ActionDef, CardUid, EnemyUid, EnemyView, Game, GameState, IntentView, LegalAction, LogEntry } from "../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, createLog, defOf, encSim, gameForRun, intentHidden, legalAction, legalActions, redrawOtherwise, redrawPiles, step, waysUnseen } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { engine, stateOf } from "./engine.tsx";
import type { Bill, BillPart, Blow } from "./bill.ts";
import { billNumbers } from "./bill.ts";
import type { ThingLands } from "./land.tsx";
import { landsOn } from "./land.tsx";
import { leavesAt, outOf, sumOf, upAt } from "./line.tsx";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import type { DeedView, LineView, SpotFigure, SpotSign, SpotTrickView, TimesPart } from "../mechanics/types.ts";
import { barCounted } from "../mechanics/line/bar.ts";
import { PRINTED, cardLineOf, costShown } from "../mechanics/line/data.ts";
import { foursOf, timesNow } from "../mechanics/line/landing.ts";
import { lineOf } from "../mechanics/state.ts";
import { LINE, LINE_EV, leadOf } from "../mechanics/types.ts";
import type { Bring, Brings, Piece } from "./brought.ts";
import { pieceOf } from "./brought.ts";
import type { Extra } from "./tally.ts";
import { tallyOf } from "./tally.ts";
import type { End, Kind, Model, SkateObs, TookBy } from "./shape.tsx";
import { DROP, KINDS, mechOf, pageObs } from "./shape.tsx";
import { askingIn } from "./asks.tsx";
import { trickIn, wouldDo } from "./spot-board.tsx";
import type { HandCard } from "./table.tsx";

export type Maybe<T> = T | typeof UNSURE;

/** What one end of the turn comes to, as its button says it. */
export type EndNumbers = {
  readonly deals: N | null;
  /** The foe it is landed on, what it leaves him at, the health he gets back up with, and whether it puts him down for good. */
  readonly foe: number | null;
  readonly leaves: N;
  readonly up: N | null;
  readonly down: Maybe<boolean>;
  /** He is out of the fight with it, and hasn't fallen (`Took.goes`). */
  readonly goes: Maybe<boolean>;
  /** Everybody who is out of the fight with it, by uid. */
  readonly out: Readonly<Record<string, Maybe<true>>>;
  /** What has a hand in what becomes of each, by uid: only her blow, or the rule that does (`Took.by`). */
  readonly by: Readonly<Record<string, Maybe<TookBy | "blow">>>;
  /** The cards it puts on top of her draw pile, by uid (`End.back`). */
  readonly back: Readonly<Record<string, Maybe<true>>>;
  /** The tricks it makes better for good, by uid (`End.fixes`). */
  readonly fixes: Readonly<Record<string, Maybe<true>>>;
  /** How many lots it keeps out (`End.door`); null where no card of its line asks. */
  readonly door: Maybe<{ readonly shuts: N } | null>;
  /** It keeps everybody still to come out (`End.alone`). */
  readonly alone: Maybe<boolean>;
  /** What the thing it is landed on gives each of them, of what the line comes to (`End.gives`); null on anything else. */
  readonly gives: Maybe<{ readonly n: N; readonly of: N; readonly pours?: N; readonly rest?: N } | null>;
  /** The health it leaves each it does anything to, by uid. */
  readonly left: Readonly<Record<string, N>>;
  /** What some of them do then, by uid (`End.signs`). */
  readonly signs: Readonly<Record<string, Maybe<SpotSign>>>;
  readonly wins: Maybe<boolean>;
  readonly goesOn: Maybe<boolean>;
  /** It does the spot's trick. */
  readonly trick: Maybe<boolean>;
  /** The number of what that does, as its mark writes it; null where it has none. */
  readonly mark: Maybe<string | null>;
  readonly after: Maybe<End["after"]>;
  /** What it takes off her for certain where the rest is hidden (`End.own`). */
  readonly own: N;
  /** Health she has more by it (`End.gains`). */
  readonly gains: N;
  /** Each cause of what it takes (bill.ts). */
  readonly bill: Maybe<{ readonly blows: Readonly<Record<string, N | null>>; readonly parts: Readonly<Record<string, Maybe<{ readonly [K in keyof BillPart]: K extends "n" ? N : BillPart[K] }>>> }>;
};

/** An end's bill where every number in it can be known; else null. */
export function sureOf(bill: EndNumbers["bill"] | undefined): Bill | null {
  if (bill === undefined || bill === UNSURE) return null;
  const blows = Object.entries(bill.blows).map(([uid, n]) => ({ uid: Number(uid), n })), parts = Object.values(bill.parts);
  return blows.some((b) => b.n === UNSURE) || parts.some((p) => p === UNSURE || p.n === UNSURE) ? null : { blows: blows as Blow[], parts: parts as BillPart[] };
}

/** The numbers of a fight's page that a card can change. */
export type Numbers = {
  /** Her health. */
  readonly hp: N;
  readonly energy: N;
  readonly block: N;
  readonly draw: N;
  /** What each card of the hand costs whichever of the turn it is, by uid (`fullCost`). */
  readonly costs: Readonly<Record<string, Maybe<number | null>>>;
  readonly line: { /** The trick the long hand has. */ readonly his: Maybe<NonNullable<LineView["mark"]>["has"] & object | null>; readonly points: N; readonly times: N; readonly plain: N; readonly parts: Maybe<readonly TimesPart[]>; /** What the multiplier was made of before each card of it (`LineView.times`). */ readonly was: Maybe<LineView["times"]["was"]>; readonly bar: Readonly<Record<Kind, N>>; /** What of her hand a landing counts besides (`LineView.inHand`). */ readonly inHand: Readonly<Record<Kind, N>> | null; /** Whether each kind has its star, and which leads. */ readonly stars: Readonly<Record<Kind, Maybe<boolean>>>; readonly lead: Maybe<Kind | null>; readonly grip: N; /** The tricks played this turn. */ readonly tricks: N; readonly held: N; /** The next closing-in hit. */ readonly closing: N; readonly sand: N; /** What it lands for, and what comes into that after the plain cards (tally.ts). */ readonly total: N; readonly more: Maybe<readonly Maybe<Extra>[]>; /** The cards in it. */ readonly cards: Maybe<readonly Maybe<LineView["cards"][number]>[]> };
  /** What each who stands there asks, by his uid (in the last fight each debt, by its id): each feat's tricks as they would be had, and whether the landing pays with it. */
  readonly debts: Readonly<Record<string, Maybe<readonly Maybe<{ readonly feat: string; readonly tricks: readonly { readonly kind: Kind | null | typeof UNSURE; readonly has: Maybe<boolean> }[]; readonly pays: Maybe<boolean> }>[]>>>;
  readonly spot: { readonly state: string; readonly does: Maybe<boolean>; /** How much of it the line does (`SpotDid.n`): which bell. Null where it does nothing. */ readonly n: Maybe<number | null>; readonly note: string | null; readonly noteBad: Maybe<boolean>; /** Its own list (`SpotTrickView.on`). */ readonly on: Maybe<readonly N[]>; /** Its sign: the number that counts and each mark's, by what it does. */ readonly sign: { readonly n: string | null; readonly bad: Maybe<boolean>; readonly marks: Readonly<Record<string, string | null>>; /** Which of its prices she would pay, by where that tag hangs; null for none of them. */ readonly tag: Maybe<number | null> }; /** The kind the place's net goes to next (`SpotNet`). */ readonly nets: Maybe<Kind | null> } | null;
  /** What the blow of each of the gods' daemons hangs on, by uid. */
  readonly deeds: Readonly<Record<string, Maybe<{ readonly [K in keyof DeedView]: Maybe<DeedView[K]> }>>>;
  /** Those who stand against her, by uid: the health each has, and the move each shows and what stands on him, whole (`IntentView`, his traits, as text: known altogether or not at all). */
  readonly foes: Readonly<Record<string, Maybe<{ readonly hp: N; readonly move: Maybe<string>; readonly stands: Maybe<string> }>>>;
  /** Each end of the turn open then, by its key. */
  readonly ends: Readonly<Record<string, Maybe<EndNumbers>>>;
};

const starsOf = (has: readonly Kind[]): Readonly<Record<Kind, boolean>> => Object.fromEntries(KINDS.map((k) => [k, has.includes(k)])) as Record<Kind, boolean>;
/** The kinds that have their star for certain. */
export const starsIn = (line: Pick<Numbers["line"], "stars">): readonly Kind[] => KINDS.filter((k) => line.stars[k] === true);

/** A fight's numbers with a card played, and the kinds that card brings to their four or has lead a ride: what it lands itself in the middle of her turn too (brings.tsx). */
export type Played = Numbers & { readonly leaps: readonly Kind[]; /** What the line comes to next turn if she rides on after it; null where nobody can know it. It takes as long as the play itself, so it is worked out once it is asked. */ readonly keeps: () => N | null };
/** The kinds a step landed an Ultimate of. */
const landedIn = (log: readonly LogEntry[]): readonly Kind[] => log.flatMap((x) => ("block" in x ? landedIn(x.children) : x.e === "mech" && x.by === LINE && x.ev === LINE_EV.ultimate ? [KINDS[x.n]!] : []));

/** What an end has some of them do, by uid (`End.signs`). */
export const signsBy = (e: End | null | undefined): EndNumbers["signs"] => Object.fromEntries((e?.signs ?? []).map((s) => [s.foe, s]));

/** Where the tag hangs that her line would pay, or null. */
export const litTag = (sign: SpotFigure): number | null => ((i) => (i < 0 ? null : i))((sign.tags ?? []).findIndex((t) => t.lit === true));

/** A fight's numbers as its page shows them; null off a fight. */
export function numbersOf(o: SkateObs): Numbers | null {
  const mech = mechOf(o);
  if (o.screen.view !== "encounter" || mech === null) return null;
  const v = mech.line;
  const trick = v.spot.trick;
  const hp = new Map(o.screen.enemies.map((e) => [e.uid as number, e.hp]));
  const ends = (o.turn?.ends ?? []).map((e): [string, EndNumbers] => {
    const on = e.took.find((t) => t.uid === e.foe);
    return [e.key, { deals: e.deals, foe: e.foe, leaves: e.foe === null ? 0 : leavesAt(e, hp.get(e.foe) ?? 0), up: upAt(e), down: on !== undefined && outOf(on), goes: on?.goes === true, out: Object.fromEntries(e.took.filter(outOf).map((t) => [t.uid, true as const])), by: Object.fromEntries(e.took.map((t) => [t.uid, t.by ?? ("blow" as const)])), back: Object.fromEntries((e.back ?? []).map((uid) => [uid, true as const])), fixes: Object.fromEntries((e.fixes?.of ?? []).map((uid) => [uid, true as const])), door: e.door === undefined ? null : { shuts: e.door.shuts }, alone: e.alone === true, gives: e.gives ?? null, left: Object.fromEntries(e.took.map((t) => [t.uid, leavesAt({ foe: t.uid, took: e.took }, hp.get(t.uid) ?? 0)])), signs: signsBy(e), wins: e.wins, goesOn: e.goesOn === true, trick: e.trick !== undefined, mark: e.trick?.mark?.n ?? null, after: e.after, own: e.own ?? 0, gains: e.gains ?? 0, bill: billNumbers(e.bill) }];
  });
  return {
    hp: o.run.hp,
    energy: o.screen.energy,
    block: o.screen.block,
    draw: o.screen.window.length + o.screen.unseenCount,
    costs: Object.fromEntries(o.screen.hand.map((c) => [c.uid, fullCost(c, o)])),
    line: { his: v.mark?.has ?? null, ...sumOf(v), ...tallyOf(v), parts: v.times.parts, was: v.times.was, bar: { ...v.bar }, inHand: v.inHand === null ? null : { ...v.inHand }, stars: starsOf(v.stars), lead: v.lead, grip: v.grip, tricks: v.tricksThisTurn, held: v.held, closing: v.closing.next, sand: v.marks.sand, cards: v.cards },
    debts: Object.fromEntries(askingIn(mech.debt).map((a) => [a.id, a.ways])),
    deeds: Object.fromEntries(v.daemons.map((d) => [d.uid, d])),
    spot: trick === null ? null : { state: trick.state, does: wouldDo(o.turn, trick), n: trickIn(o.turn), note: trick.note, noteBad: trick.noteBad, on: trick.on, sign: { n: trick.sign.n ?? null, bad: trick.sign.bad === true, marks: Object.fromEntries(trick.sign.marks.map((m) => [m.does, m.n ?? null])), tag: litTag(trick.sign) }, nets: trick.net?.next ?? null },
    foes: Object.fromEntries(o.screen.enemies.map((e) => [e.uid, { hp: e.hp, move: JSON.stringify(e.intent), stands: JSON.stringify(e.traits ?? []) }])),
    ends: Object.fromEntries(ends),
  };
}

type Json = string | number | boolean | null | undefined | readonly Json[] | { readonly [k: string]: Json };
const record = (x: Json): x is { readonly [k: string]: Json } => typeof x === "object" && x !== null && !Array.isArray(x);
/** What two ways it could go have in common, number by number. */
function common(a: Json, b: Json): Json {
  if (Object.is(a, b)) return a;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => common(x as Json, b[i] as Json));
  if (record(a) && record(b)) return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, common(a[k], b[k])]));
  return UNSURE;
}

/** Whether a step showed her a card nobody had seen, or put the piles in an order nobody knows. */
const turnedUp = (log: readonly LogEntry[]): boolean => log.some((x) => ("block" in x ? turnedUp(x.children) : x.e === "shuffled" || (x.e === "cardMoved" && x.from === "unseen")));

/** The foes who hide their moves from her now. */
const hiding = (g: Game, state: GameState): readonly EnemyUid[] => {
  const es = encSim({ game: g, state, log: createLog(false) });
  return es.enc.enemies.filter((e) => intentHidden(es, e.uid)).map((e) => e.uid);
};
/** A copy with those moves made up, and nothing on it of the ones they have: none at all, or the heaviest hit each of them knows. What is not the same with both is not hers to know. */
function madeUp(g: Game, copy: GameState, who: readonly EnemyUid[], heavy: boolean): void {
  if (copy.screen.screen !== "encounter") return;
  for (const e of copy.screen.enc.enemies) {
    if (!who.includes(e.uid) || e.intent === null) continue;
    const hit = (a: ActionDef): number => Math.max(-1, ...a.effect.flatMap((op) => (op.op === "attack" && typeof op.amount === "number" ? [op.amount] : [])));
    const [top] = [...(g.content.enemies[e.enemy]?.pattern.actions ?? [])].sort((a, b) => hit(b) - hit(a));
    e.intent = heavy && top !== undefined ? { ...e.intent, action: top.id } : null;
  }
}

/** One way a card's play goes, as far as it has gone: the fight, and the kinds an Ultimate of which it has landed. */
type Way = { readonly s: GameState; readonly landed: readonly Kind[] };
const goes = (r: ReturnType<typeof step>, landed: readonly Kind[] = []): Way | null => (r.ok ? { s: r.state, landed: [...landed, ...landedIn(r.events)] } : null);
const asks = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.pending !== null;
/** The fight as each way of answering what the card asks leaves it. */
function* answers(g: Game, way: Way): Generator<Way> {
  if (!asks(way.s)) return yield way;
  for (const l of legalActions(g, way.s)) {
    const on = goes(step(g, way.s, l.action), way.landed);
    if (on !== null) yield* answers(g, on);
  }
}
/** The same, and first of all as the last answer to each question leaves it (none of them, or no more): there may be more ways than are played, and those begin with her picking every card. */
function* answered(g: Game, way: Way): Generator<Way> {
  let last = way;
  while (asks(last.s)) {
    const l = legalActions(g, last.s).at(-1), on = l === undefined ? null : goes(step(g, last.s, l.action), last.landed);
    if (on === null) break;
    last = on;
  }
  if (last !== way && !asks(last.s)) yield last;
  yield* answers(g, way);
}

/** Which kinds have their star in a fight, and which leads: null off one. */
type Fours = Pick<LineView, "stars" | "lead">;
function foursIn(g: Game, state: GameState): Fours | null {
  if (state.screen.screen !== "encounter") return null;
  const es = encSim({ game: g, state, log: createLog(false) }), line = lineOf(es);
  return line === null ? null : { stars: foursOf(es, line), lead: leadOf(barCounted(es, line.bar)) };
}
/** The kinds that have their four, or lead a ride with it, after a play and had not before; `landed`: those the play itself lands in the middle of her turn. A lead of spins does nothing for a ride. */
const leapsTo = (was: Fours, { s, landed }: Way, is: Fours | null): readonly Kind[] =>
  s.run.hp <= 0 ? [] : KINDS.filter((k) => (!was.stars.includes(k) && (landed.includes(k) || is?.stars.includes(k) === true)) || (k !== "spin" && is?.lead === k && was.lead !== k));

/** The most ways one card is played: more kinds of card than this on top of her pile are taken evenly. */
const WAYS = 12;

/**
 * A card's play looked ahead, one copy at a time, each `yield` a place to stop for the page: what the fight's numbers are
 * after it, or null where she does not live through it.
 */
export function* playing(state: GameState, key: string): Generator<undefined, Played | null> {
  const g = gameForRun(game, state.run);
  const play = legalAction(g, state, key);
  if (play === null || play.action.t !== "play") return null;
  const was = foursIn(g, state);
  const came: SkateObs[] = [];
  let all: Numbers | null = null, keeps: N | null | undefined = undefined, leaps: readonly Kind[] = was === null ? [] : KINDS;
  /** The fight is over with it: won, none of them stands and nothing is left to count; or it takes the last of her health. */
  const over = (s: GameState): Numbers | null => {
    const now = numbersOf(engine.observe(state));
    return now === null ? null : { ...now, hp: s.run.hp, ...(s.run.hp > 0 ? { foes: {} } : {}) };
  };
  const meet = (way: Way): boolean => {
    const then = engine.observe(way.s) as SkateObs, lies = numbersOf(then), n = lies ?? over(way.s);
    if (lies !== null) came.push(then);
    if (leaps.length > 0) leaps = leapsTo(was!, way, foursIn(g, way.s)).filter((k) => leaps.includes(k));
    all = n === null ? null : all === null ? n : (common(all as Json, n as Json) as Numbers);
    return n !== null;
  };
  const dealt = (deal: (copy: GameState) => void) => {
    const copy = cloneState(state);
    deal(copy);
    return step(g, copy, play.action);
  };
  const hides = hiding(g, state);
  const first = dealt((copy) => {
    redrawPiles(copy, SCREEN_SEED);
    madeUp(g, copy, hides, false);
  });
  if (!first.ok) return null;
  const ways = turnedUp(first.events) ? waysUnseen(state) : 0;
  // What a landing would count of the cards it draws is not hers to know, however alike the few ways it is played come out.
  if (ways > 0) {
    const had = keptOf(state, first.events), [way] = answered(g, goes(first)!), bare = way === undefined ? null : without(way.s, (uid) => !had.has(uid));
    if (bare !== null && bare !== way!.s) {
      if (!meet({ ...way!, s: bare })) return null;
      // Nor however many of a kind she could draw: two spins on top, which none of the few ways had, made it a 720 (2026-12-28).
      for (const k of KINDS) if (!meet({ ...way!, s: drawnMost(way!.s, had, k) })) return null;
    }
  }
  let left = WAYS;
  for (const way of answered(g, goes(first)!)) {
    if (!meet(way)) return null;
    yield;
    if (--left <= 0) break;
  }
  if (hides.length > 0) {
    const r = dealt((copy) => {
      redrawPiles(copy, SCREEN_SEED);
      madeUp(g, copy, hides, true);
    });
    if (r.ok) for (const way of answered(g, goes(r)!)) if (!meet(way)) return null;
    yield;
  }
  for (let i = 0; i < Math.min(ways, WAYS); i++) {
    const r = dealt((copy) => redrawOtherwise(copy, Math.floor((i * ways) / Math.min(ways, WAYS))));
    if (!r.ok) return null;
    // One answer in each: the first copy has had them all.
    const [way] = answered(g, goes(r)!);
    if (way === undefined || !meet(way)) return null;
    yield;
  }
  return all === null ? null : { ...(all as Numbers), leaps, keeps: () => (keeps === undefined ? (keeps = came.map((o) => ridden(o)?.total ?? null).reduce<N | null | undefined>((a, b) => (a === undefined || a === b ? b : UNSURE), undefined) ?? null) : keeps) };
}

/** What the multiplier is made of, where every number of that can be known. */
export const sureParts = <T,>(parts: Maybe<T>): T | null => (parts === UNSURE || JSON.stringify(parts).includes(`"${UNSURE}"`) ? null : parts);
/** What her line is as the page counts it: what multiplies it is made of, and which cards lie in it; null off a fight. */
type Lies = { readonly parts: readonly TimesPart[]; readonly cards: readonly number[] };
/** What a play brings to the multiplier. Null where that stays, and where the line she had is gone with it: landed, or out of the fight. */
function brought(was: Lies | null, then: Lies | null): Piece | null {
  if (was === null || then === null || !was.cards.every((uid) => then.cards.includes(uid))) return null;
  const piece = pieceOf(was.parts, then.parts);
  return piece.adds === 0 ? null : piece;
}
function liesIn(g: Game, state: GameState): Lies | null {
  if (state.screen.screen !== "encounter") return null;
  const es = encSim({ game: g, state, log: createLog(false) }), line = lineOf(es);
  return line === null ? null : { parts: timesNow(es, line), cards: line.cards.map((c) => c.uid) };
}
const linesIn = (n: Numbers): Lies | null => {
  const parts = sureParts(n.line.parts), cards = sureParts(n.line.cards);
  return parts === null || cards === null ? null : { parts, cards: cards.map((c) => (c as LineView["cards"][number]).uid) };
};
/** What several ways of one play all bring: the kinds each of them brings to its four, and the piece where it is the same in all. */
const inAll = (ways: readonly Bring[]): Bring => ({
  four: KINDS.filter((k) => ways.length > 0 && ways.every((w) => w.four.includes(k))),
  piece: ways.every((w) => w.piece?.adds === ways[0]!.piece?.adds) ? (ways[0]?.piece ?? null) : null,
});

/**
 * What each other card of the hand would bring with this one played first. A card that leaves her something to answer says
 * nothing of the rest. Null where nothing is known of it.
 */
function* bringsAfter(state: GameState, key: string): Generator<undefined, Brings | null> {
  const g = gameForRun(game, state.run), play = legalAction(g, state, key);
  if (play === null) return null;
  const copy = cloneState(state);
  redrawPiles(copy, SCREEN_SEED);
  madeUp(g, copy, hiding(g, state), false);
  const r = step(g, copy, play.action);
  if (!r.ok || asks(r.state)) return null;
  const hand = keptOf(state, r.events);
  // Nor what is left to bring where a landing counts what this one has drawn.
  if (without(r.state, (uid) => !hand.has(uid)) !== r.state) return null;
  const was = foursIn(g, r.state), lay = liesIn(g, r.state), all = new Map<number, Bring>();
  if (was === null) return all;
  for (const l of legalActions(g, r.state)) {
    if (l.action.t !== "play" || !hand.has(l.action.card as number)) continue;
    const uid = l.action.card as number, known = all.get(uid), ways: Bring[] = known === undefined ? [] : [known];
    let left = WAYS;
    for (const way of answered(g, goes(step(g, r.state, l.action))!)) {
      ways.push({ four: leapsTo(was, way, foursIn(g, way.s)), piece: brought(lay, liesIn(g, way.s)) });
      if ((inAll(ways).four.length === 0 && inAll(ways).piece === null) || --left <= 0) break;
    }
    all.set(uid, inAll(ways));
    yield;
  }
  return all;
}

/** The page as riding on leaves it, once for a page. Null where she cannot ride, does not live through it, or something in it is hidden from her. */
function rode(o: SkateObs): SkateObs | null {
  if (!RODE.has(o)) RODE.set(o, rideOf(o));
  return RODE.get(o)!;
}
const RODE = new WeakMap<SkateObs, SkateObs | null>();
function rideOf(o: SkateObs): SkateObs | null {
  const state = stateOf(o), key = o.turn?.sticker ?? null;
  if (state === null || key === null || o.turn?.ends.find((e) => e.key === key)?.after == null) return null;
  const g = gameForRun(game, state.run), copy = cloneState(state), ride = legalAction(g, copy, key);
  if (ride === null) return null;
  redrawPiles(copy, SCREEN_SEED);
  const r = step(g, copy, ride.action, { events: false });
  return r.ok ? engine.observe(unheld(r.state)) : null;
}
/** The fight a turn later as far as she can know it: under Hand-Me-Downs a landing counts a hand nobody has dealt yet, and what that adds comes on top. */
export const unheld = (s: GameState): GameState => without(s, () => true);
/** The fight without the cards of her hand that `out` names, where a landing counts her hand (Hand-Me-Downs); anywhere else as it is. */
function without(s: GameState, out: (uid: number) => boolean): GameState {
  if (s.screen.screen !== "encounter" || !s.run.relics.some((r) => (r as string) === "hand_me_downs") || !s.screen.enc.piles.hand.some((h) => out(h.uid as number))) return s;
  const copy = cloneState(s);
  if (copy.screen.screen === "encounter") copy.screen.enc.piles.hand = copy.screen.enc.piles.hand.filter((h) => !out(h.uid as number));
  return copy;
}
/** The cards of her hand that stay in it through what happens: one she puts away and draws again (Switch Up) is one nobody could say she draws. */
function keptOf(s: GameState, log: readonly LogEntry[]): ReadonlySet<number> {
  const left = new Set<number>(), read = (all: readonly LogEntry[]): void => all.forEach((x) => ("block" in x ? read(x.children) : x.e === "cardMoved" && x.from === "hand" ? void left.add(x.card as number) : undefined));
  read(log);
  return new Set([...handOf(s)].filter((uid) => !left.has(uid)));
}
/** The fight with the cards she has drawn changed for those of `k` most symbols that she might have: whatever nobody has seen, what a Scry of this card has shown, and what is spent, which may have been dealt again. */
function drawnMost(s: GameState, had: ReadonlySet<number>, k: Kind): GameState {
  const copy = cloneState(s);
  if (copy.screen.screen !== "encounter") return s;
  const { piles } = copy.screen.enc, kept = piles.hand.filter((h) => had.has(h.uid as number)), n = piles.hand.length - kept.length;
  const puts = (uid: CardUid): number => {
    const c = copy.run.deck[uid], d = c === undefined ? null : cardLineOf(game, defOf(game, copy.run, uid));
    return d === null ? 0 : (d.symbols[c!.tier > 0 ? 1 : 0][k] ?? 0);
  };
  const pool = [...piles.hand.map((h) => h.uid).filter((uid) => !had.has(uid as number)), ...piles.unseen, ...piles.window, ...piles.discard].sort((a, b) => puts(b) - puts(a)), drawn = pool.slice(0, n);
  Object.assign(piles, { hand: [...kept, ...drawn.map((uid) => ({ uid, paired: false }))], unseen: piles.unseen.filter((uid) => !drawn.includes(uid)), window: piles.window.filter((uid) => !drawn.includes(uid)), discard: piles.discard.filter((uid) => !drawn.includes(uid)) });
  return copy;
}
/** The cards of a fight's hand, by uid. */
const handOf = (s: GameState): ReadonlySet<number> => new Set(s.screen.screen === "encounter" ? s.screen.enc.piles.hand.map((h) => h.uid as number) : []);

/** The line as riding on leaves it: its numbers, and the cards still on it, by uid. */
export type Ridden = Numbers["line"];
/**
 * The line as riding on leaves it, for as long as the ride is pointed at: what Decay takes off the multiplier is seen
 * before it is gone. Null as `rode` is.
 */
export function ridden(o: SkateObs): Ridden | null {
  const next = rode(o);
  return next === null ? null : (numbersOf(next)?.line ?? null);
}

/** The place's thing and her line: what it takes, what the line comes to, and the landing on it, where that is one. */
export type ThingStands = { readonly wants: number; readonly comes: number; readonly lands: ThingLands | null; readonly chalked: SpotTrickView["chalked"] };
export function thingStands(o: SkateObs | null): ThingStands | null {
  const line = o === null ? undefined : mechOf(o)?.line, end = o?.turn?.ends.find((e) => e.kind === "thing");
  if (line === undefined || line.wants === null || line.spot.trick === null) return null;
  return { wants: line.wants, comes: line.comes?.deals ?? 0, lands: end === undefined ? null : landsOn(end), chalked: line.spot.trick.chalked };
}
/** How that is next turn, for as long as the ride is pointed at: to land today or to ride is the one against the other. */
export const thingNext = (o: SkateObs): ThingStands | null => thingStands(rode(o));

/** The same at once. */
export function played(state: GameState, key: string): Played | null {
  const it = playing(state, key);
  for (;;) {
    const r = it.next();
    if (r.done === true) return r.value;
  }
}

// ---- behind the page ---------------------------------------------------------------------------------------------------------

/** What is left of a frame that a copy may still be begun in, in ms: one takes about 5, on a slow machine 20. */
const ROOM = 6;
/** The page has this long to be idle before the work goes on anyway. */
const PATIENCE = 60;
/**
 * A page that was not idle for so long gives the work this share of that time, and `MOST` ms at the most. Regression (played on a slow machine,
 * 2026-12-28): at two frames a second one copy was made in each, and the cards Manual had drawn told nothing for seconds.
 */
const SHARE = 0.25, MOST = 100;
/** Has `go` done once the page is idle, or was not for `PATIENCE`; `more`: whether there is time for another copy. */
const later = (go: (more: () => boolean) => void): void => {
  const asked = performance.now();
  const at = (left: () => number) => {
    const from = performance.now(), share = Math.min((from - asked) * SHARE, MOST);
    go(() => left() > ROOM || performance.now() - from < share);
  };
  if (typeof requestIdleCallback === "function") requestIdleCallback((d) => at(() => d.timeRemaining()), { timeout: PATIENCE });
  else setTimeout(() => at(() => 0), 8);
};

/** The hand of the fight as it stands, card by card. */
class Ahead {
  private of: SkateObs | null = null;
  private readonly known = new Map<string, Played | null>();
  private readonly afters = new Map<string, Brings | null>();
  /** What is still to be worked out: every play of the hand, and then what each would leave the others to do. */
  private queue: ({ readonly key: string; readonly work: Generator<undefined, Played | null>; readonly after?: undefined } | { readonly key: string; readonly after: Generator<undefined, Brings | null> })[] = [];
  private readonly heard = new Set<() => void>();
  private rides: N | null | undefined = undefined;

  readonly subscribe = (f: () => void): (() => void) => {
    this.heard.add(f);
    return () => void this.heard.delete(f);
  };

  /** Works out the plays of this fight, unless it is at them already. */
  begin(o: SkateObs): void {
    if (this.of === o) return;
    this.of = o;
    this.known.clear();
    this.afters.clear();
    this.rides = undefined;
    this.queue = [];
    const state = stateOf(o);
    if (state === null || o.screen.view !== "encounter") return;
    const plays = o.legal.filter((l: LegalAction) => l.action.t === "play").map((l) => l.key as string);
    this.queue = [...plays.map((key) => ({ key, work: playing(state, key) })), ...plays.map((key) => ({ key, after: bringsAfter(state, key) }))];
    this.go(o);
  }

  /** What her line comes to next turn if she rides on; undefined while that is not worked out. */
  keeps(o: SkateObs): N | null | undefined {
    return this.of !== o ? undefined : this.rides;
  }
  /** The numbers with this play made; undefined while they are not worked out, and then it goes before the rest. */
  read(o: SkateObs, key: string): Played | null | undefined {
    if (this.of !== o) return undefined;
    return this.known.get(key);
  }
  /** What the rest of the hand would bring after this play; undefined while that is not worked out. */
  after(o: SkateObs, key: string): Brings | null | undefined {
    return this.of !== o ? undefined : this.afters.get(key);
  }
  first(key: string): void {
    this.queue.sort((a, b) => Number(b.key === key) - Number(a.key === key));
  }

  /** Goes on with this fight until all is known or another is begun, each with a go of its own: one that never comes back holds up no other. */
  private go(o: SkateObs): void {
    later((more) => {
      if (this.of !== o) return;
      if (this.rides === undefined) {
        this.rides = ridden(o)?.total ?? null;
        for (const f of this.heard) f();
        if (!more()) return this.go(o);
      }
      do {
        const at = this.queue[0];
        if (at === undefined) return;
        if (at.after === undefined) {
          const r = at.work.next();
          if (r.done !== true) continue;
          this.known.set(at.key, r.value);
        } else {
          const r = at.after.next();
          if (r.done !== true) continue;
          this.afters.set(at.key, r.value);
        }
        this.queue.shift();
        for (const f of this.heard) f();
      } while (more());
      this.go(o);
    });
  }
}
export const ahead = new Ahead();

/** What the fight's page shows of a card: the numbers now and with it played. */
export type Would = { readonly now: Numbers; readonly then: Numbers & Partial<Pick<Played, "keeps">> };

/** Every play of a card, with whom it is for. */
const playsOf = (o: SkateObs, uid: number): readonly { readonly key: string; readonly target: number | null }[] => o.legal.flatMap((l) => (l.action.t === "play" && (l.action.card as number) === uid ? [{ key: l.key as string, target: l.action.target as number | null }] : []));

/** The play that is looked at: a card's own, or the one on the foe it is held over, or on the only one it can be for. */
export function playLooked(o: SkateObs, uid: number, over: number | null): string | null {
  const plays = playsOf(o, uid);
  return (plays.find((p) => p.target === null) ?? plays.find((p) => p.target === over) ?? (plays.length === 1 ? plays[0] : undefined))?.key ?? null;
}

/** The foe a card is held over (`over`, his `data-drop`), by uid. */
const foeAt = (o: SkateObs, over: string | null): number | null => (over === null || o.screen.view !== "encounter" ? null : ((o.screen.enemies.find((e) => DROP.foe(e.uid as number) === over)?.uid as number | undefined) ?? null));

/** What the page says of a card, and whether what stands there now it said before: then nothing on it goes out, waits or runs up to its number again (num.tsx `Foretold`). */
export type Looked = { readonly would: Would | null; readonly said: boolean };

/** What a fight's page keeps from one drawing to the next: the last play she looked at, on which page, with what it promised; and the page that promise came true on. */
export type Promised = { last: { readonly page: SkateObs; readonly play: string; readonly then: Numbers } | null; came: SkateObs | null };

/**
 * What a drawing of the page says: `looks`, the play looked at there with its numbers. What a card promised as she let it
 * go stands until the page shows what came of it (`page` is `newest` then), and that is no news.
 * Regression (2026-12-23, filmed): it was gone for half a second meanwhile, the line back at 0 and no landing at any foe's feet.
 */
export function saysOf(kept: Promised, m: Pick<Model, "obs" | "shown" | "play">, looks: { readonly play: string; readonly then: Numbers } | null): Looked {
  const page = pageObs(m), { last } = kept;
  if (page === null) return { would: null, said: false };
  const would = (then: Numbers): Would | null => ((now) => (now === null ? null : { now, then }))(numbersOf(page));
  if (page !== m.obs) {
    if (last === null || last.page !== page || last.play !== m.play) return { would: null, said: false };
    kept.came = m.obs;
    return { would: would(last.then), said: false };
  }
  if (looks !== null) kept.last = { page, ...looks };
  return { would: looks === null ? null : would(looks.then), said: page === kept.came };
}

/**
 * What the page's numbers would be with the card she looks at (`uid`) played, on the foe it is held over (`over`, his
 * `data-drop`). Null with no card, for one she cannot play, and while something else plays out on the stage.
 */
export function useWould(m: Model, uid: number | null, over: string | null): Looked {
  const o = m.obs;
  const kept = useRef<Promised>({ last: null, came: null });
  useEffect(() => {
    if (o !== null) ahead.begin(o);
  }, [o]);
  const still = o !== null && pageObs(m) === o && m.shell.replayKind === null;
  const key = !still || uid === null ? null : playLooked(o, uid, foeAt(o, over));
  const get = () => (key === null || o === null ? null : ahead.read(o, key));
  const then = useSyncExternalStore(ahead.subscribe, get, get);
  useEffect(() => {
    if (key !== null && then === undefined) ahead.first(key);
  }, [key, then]);
  // One that is for any of them, over none yet: what it takes of her health whoever it is for is known already.
  const each = still && uid !== null && key === null ? playsOf(o, uid).map((p) => p.key) : [];
  const costs = () => (o === null ? null : healthOfAll(each.map((k) => ahead.read(o, k))));
  const hp = useSyncExternalStore(ahead.subscribe, costs, costs);
  const says = saysOf(kept.current, m, key === null || then == null ? null : { play: key, then });
  if (says.would !== null || hp === null || o === null) return says;
  const now = numbersOf(o);
  return now === null ? says : { ...says, would: { now, then: { ...now, hp } } };
}

/** What a ride keeps: what her line comes to next turn, and with the card looked at; null while nobody can know it, or she has nothing on it. */
export type Keeps = { readonly n: N; readonly would: boolean };
export function useKeeps(m: Model, would: Would | null): Keeps | null {
  const o = m.obs, get = () => (o === null ? undefined : ahead.keeps(o)), now = useSyncExternalStore(ahead.subscribe, get, get), asks = would?.then.keeps;
  // The card she looks at has the page first, and this after it.
  const [known, know] = useState<{ readonly of: () => N | null; readonly n: N | null } | null>(null), then = asks === undefined || known?.of !== asks ? undefined : known.n;
  useEffect(() => {
    if (asks === undefined) return;
    let off = false;
    later(() => void (off || know({ of: asks, n: asks() })));
    return () => void (off = true);
  }, [asks]);
  if (o === null || pageObs(m) !== o || m.shell.replayKind !== null) return null;
  const lies = (mechOf(o)?.line.cards.length ?? 0) > 0 || (then !== undefined && then !== null && then !== 0), n = then === undefined ? now : then;
  return n == null || !lies ? null : { n, would: then !== undefined && then !== now };
}

/** What a card held would do on each it can be for, by his `data-drop`, before it is over any of them; empty for one that is for nobody. */
export function useOnEach(m: Model, uid: number | null): ReadonlyMap<string, Would> {
  const o = m.obs, still = o !== null && pageObs(m) === o && m.shell.replayKind === null;
  const plays = !still || uid === null ? [] : playsOf(o, uid).filter((p) => p.target !== null);
  const known = () => plays.filter((p) => ahead.read(o!, p.key) != null).length;
  useSyncExternalStore(ahead.subscribe, known, known);
  const now = plays.length === 0 ? null : numbersOf(o!);
  return new Map(now === null ? [] : plays.flatMap(({ key, target }): [string, Would][] => ((then) => (then == null ? [] : [[DROP.foe(target!), { now, then }]]))(ahead.read(o!, key))));
}

/** What a card brings with every way it can be played (`ways`, null where she does not live through one), from the fight's numbers `now`. */
function bringOf(now: Numbers | null, ways: readonly (Played | null)[]): Bring {
  const lay = now === null ? null : linesIn(now);
  return inAll(ways.map((w) => (w === null ? { four: [], piece: null } : { four: w.leaps, piece: brought(lay, linesIn(w)) })));
}
/** What each card of the hand would bring, played now on whomever it can be for. A card not worked out yet is left out. */
export function bringsNow(o: SkateObs): Brings {
  const now = numbersOf(o);
  return new Map((o.screen.view === "encounter" ? o.screen.hand : []).flatMap(({ uid }): [number, Bring][] => {
    const ways = playsOf(o, uid as number).map((p) => ahead.read(o, p.key));
    return ways.some((w) => w === undefined) ? [] : [[uid as number, bringOf(now, ways as (Played | null)[])]];
  }));
}
const same = (a: Bring | undefined, b: Bring | undefined): boolean => (a?.piece?.adds ?? 0) === (b?.piece?.adds ?? 0) && (a?.four ?? []).join() === (b?.four ?? []).join();
/**
 * What each card of the hand brings to the multiplier and to its four, as it is told on the card (brings.tsx): played now;
 * and while she looks at one that can be played (`uid`, over `over`), once that one is, for the others. While the page plays
 * out what she did, they stay as they were; a turn that is over takes them with it, for the line they were reckoned for is gone.
 * What a card had before the last play stays on it while it is worked out anew, for a blink and no longer. Regression (played
 * by mouse on a slow machine, 2026-12-28): +0.5 stood on a card seconds after the trick that would have doubled it was played,
 * and it brought +0.25.
 */
export function useBrings(m: Model, uid: number | null, over: string | null): Brings {
  const o = m.obs, still = o !== null && pageObs(m) === o && m.shell.replayKind === null, kept = useRef<{ readonly turn: number | null; readonly brings: Brings }>({ turn: null, brings: NONE });
  const key = !still || uid === null ? null : playLooked(o, uid, foeAt(o, over));
  const turn = o?.screen.view === "encounter" ? o.screen.turn : null;
  /** The page that has stood for longer than a blink: a card it has not worked out yet says nothing. */
  const [stood, setStood] = useState<SkateObs | null>(null);
  useEffect(() => {
    if (!still) return;
    const t = setTimeout(() => setStood(o), BLINK);
    return () => clearTimeout(t);
  }, [o, still]);
  /** Without what she looks at: a card not worked out yet has what it had this turn. */
  const own = (): Brings => {
    if (!still) return kept.current.brings;
    const now = bringsNow(o);
    if (stood === o) return now;
    return new Map([...[...(kept.current.turn === turn ? kept.current.brings : NONE)].filter(([x]) => !now.has(x) && playsOf(o, x).length > 0), ...now]);
  };
  const tells = (): Brings => {
    const now = own(), all = new Map(now);
    if (still) for (const [x, b] of (key === null ? null : ahead.after(o, key)) ?? []) if (x !== uid && !same(b, now.get(x))) all.set(x, { ...b, anew: true });
    return all;
  };
  // The page is drawn again only when what a card says is another, and not for each card worked out.
  const said = () => JSON.stringify([...tells()].filter(([, b]) => b.piece !== null || b.four.length > 0).sort(([a], [b]) => a - b));
  useSyncExternalStore(ahead.subscribe, said, said);
  useEffect(() => void (kept.current = { turn: still ? turn : kept.current.turn, brings: own() }));
  return tells();
}
/** So long a card says what it said before, in ms: a hand is worked out by then on any machine a run is played on at its pace. */
const BLINK = 350;
const NONE: Brings = new Map();

/** What a card held that is for nobody of theirs would do, while it is over what takes it for something else (the Wood Chipper); null for one that is for a foe. */
export function useOnHer(m: Model, uid: number | null): Would | null {
  const o = m.obs, key = o === null || pageObs(m) !== o || m.shell.replayKind !== null || uid === null ? null : (playsOf(o, uid).find((p) => p.target === null)?.key ?? null);
  const get = () => (key === null || o === null ? null : (ahead.read(o, key) ?? null));
  const then = useSyncExternalStore(ahead.subscribe, get, get), now = then === null || o === null ? null : numbersOf(o);
  return now === null || then === null ? null : { now, then };
}

/** The move one of them would show with a card played that turns him to another (You're Doing Great); null where he keeps his own, or nobody can know. */
export function turnsTo(w: Would, uid: number): IntentView | null {
  const [now, then] = [w.now.foes[uid], w.then.foes[uid]].map((f) => (f === undefined || f === UNSURE || f.move === UNSURE ? null : (JSON.parse(f.move) as IntentView | null)));
  return now == null || then == null || now.action === then.action ? null : then;
}

/** What would stand on one of them with a card played, where that is not what does now (the hour the Gatehouse Clock strikes); null where it is, or nobody can know. */
export function standsWith(w: Would, uid: number): NonNullable<EnemyView["traits"]> | null {
  const now = w.now.foes[uid], then = w.then.foes[uid];
  return now === undefined || now === UNSURE || then === undefined || then === UNSURE || then.stands === UNSURE || then.stands === now.stands ? null : (JSON.parse(then.stands) as NonNullable<EnemyView["traits"]>);
}

/** Her health after a card that could be for any of several, where it is the same whoever it is for; else null. */
export function healthOfAll(ways: readonly (Numbers | null | undefined)[]): N | null {
  const all = ways.map((w) => w?.hp);
  return all[0] === undefined || all[0] === UNSURE || all.some((x) => x !== all[0]) ? null : all[0];
}

/** Whether the card changes no number of the page, not even her energy; that it leaves the hand is no number. */
export const doesNothing = (w: Would): boolean => JSON.stringify({ ...w.now, costs: null }) === JSON.stringify({ ...w.then, costs: null });

type Costs = Pick<HandCard, "uid" | "card" | "tier" | "cost">;
/** So much, or all the energy she holds where that is what playing it spends (data.ts `costShown`). */
const spends = (h: Costs, o: SkateObs, cost: number | null): number | null =>
  costShown(game.content.cards[h.card as keyof typeof game.content.cards], h.tier, cost, { ...PRINTED, ...(o.screen.view === "encounter" ? { energy: o.screen.energy } : {}), brings: mechOf(o)?.line.brings ?? {} }, h.uid);
/** What a card of her hand costs whichever of the turn it is: what is off the first one alone is off none of them here. It hangs at the wheel (fight.tsx `OnceOff`). */
const fullCost = (h: Costs, o: SkateObs): number | null => spends(h, o, mechOf(o)?.line.once.full[String(h.uid)] ?? h.cost);

/**
 * The number on the coin of a card in her hand. The one that is up says what its play takes now. The others say what they cost
 * whichever of the turn they are, and with one looked at what they would then (Impossible with one more on the line).
 * Regression (two cold readers, 2026-12-25): under Up the Sleeve three cards that cost 1 each said 0, and were read as free all
 * three. A coin that said 1 on the first of them, played for nothing, was wondered at the day before: so the one that is up says 0.
 */
export function coinOf(h: Costs, o: SkateObs, w: Would | null, up: boolean): number | null {
  if (up) return spends(h, o, h.cost);
  const then = w?.then.costs[h.uid];
  return typeof then === "number" ? then : fullCost(h, o);
}

/** What this end would come to once the card is played, whether it is there now or not; null where there is none then, or nothing of it can be known. */
export function endWith(w: Would, key: string): EndNumbers | null {
  const then = w.then.ends[key];
  return then === undefined || then === UNSURE ? null : then;
}

/**
 * What a landing on this foe would come to once the card is played, where the line is empty and none stands under his health
 * yet; null where there is none then either, or nothing of it can be known.
 */
export function landsWith(w: Would | null, key: string): EndNumbers | null {
  return w === null || w.now.ends[key] !== undefined ? null : endWith(w, key);
}

/** The end of this key with the card played: undefined where nothing is looked at, null where the card takes it away. */
export function endThen(w: Would | null, key: string): { readonly now: EndNumbers; readonly then: EndNumbers | null } | undefined {
  const now = w?.now.ends[key];
  if (w === null || now === undefined || now === UNSURE) return undefined;
  const then = w.then.ends[key];
  return { now, then: then === undefined ? null : then === UNSURE ? NOTHING_SURE : then };
}
/** The tricks of her line, and the card she looks at, that go back on top of her draw pile (From the Top), by uid: those that card would have put there, else those of the end she points at. */
export function goesBack(o: SkateObs, w: Would | null, asked: string | null): ReadonlySet<number> {
  if (w === null) return new Set((o.turn?.ends ?? []).flatMap((e) => (e.key === asked ? (e.back ?? []) : [])));
  const of = (n: Numbers): string[] => Object.values(n.ends).flatMap((e) => (e === UNSURE ? [] : Object.keys(e.back))), now = new Set(of(w.now));
  return new Set(of(w.then).filter((uid) => !now.has(uid)).map(Number));
}
/** Those, and the tricks a landing makes better for good (High Five), whichever end she points at. */
export function litTricks(o: SkateObs, w: Would | null, asked: string | null): ReadonlySet<number> {
  const fixed = w === null ? (o.turn?.ends ?? []).flatMap((e) => e.fixes?.of ?? []) : Object.values(w.then.ends).flatMap((e) => (e === UNSURE ? [] : Object.keys(e.fixes).map(Number)));
  return new Set([...goesBack(o, w, asked), ...fixed]);
}
/** How many of the lots still to come stay out, as far as she can tell now (On the Nose, the trick of a place nobody else comes to after it): by the end she points at, else by the one that keeps out the most; with the card she looks at played. */
export function staysOut(o: SkateObs, w: Would | null, asked: string | null): number {
  const line = mechOf(o)?.line, all = line === undefined || line.next.length === 0 ? 0 : 1 + line.nextThen.length;
  const outBy = (door: EndNumbers["door"], alone: EndNumbers["alone"]): number => (alone === true ? all : door === null || door === UNSURE || door.shuts === UNSURE ? 0 : door.shuts);
  const by = new Map(w === null ? (o.turn?.ends ?? []).map((e) => [e.key as string, outBy(e.door ?? null, e.alone === true)]) : Object.entries(w.then.ends).map(([key, e]) => [key, e === UNSURE ? 0 : outBy(e.door, e.alone)]));
  return (asked === null ? undefined : by.get(asked)) ?? Math.max(0, ...by.values());
}
const NOTHING_SURE: EndNumbers = { deals: UNSURE, foe: null, leaves: UNSURE, up: null, down: false, goes: false, out: {}, by: {}, back: {}, fixes: {}, door: null, alone: false, gives: UNSURE, left: {}, signs: {}, wins: false, goesOn: false, own: 0, trick: false, mark: UNSURE, after: UNSURE, gains: 0, bill: UNSURE };
