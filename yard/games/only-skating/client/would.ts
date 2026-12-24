// What the fight's numbers would be with a card of hers played: the card is played on a copy of the fight by the engine's
// own step, and the copy is read as the page reads the fight (engine.tsx `observe`: every end of the turn stepped too), so
// a number shown before is the number shown after. Nothing here reckons.
//
// The copy knows no more than she does: how the cards nobody has seen lie is drawn again. Where a card draws or asks her
// to choose, it is played once for each kind of card that could be on top and for each answer she could give, and what
// does not come the same in all of them is `UNSURE`.
//
// All of a hand is worked out behind the page, a few ms at a time, once the fight stands as it is (`ahead`): by the time
// the pointer is over a card its numbers are there.

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { GameState, LegalAction, LogEntry } from "../../../packages/core/src/index.ts";
import { SCREEN_SEED, cloneState, gameForRun, legalAction, legalActions, redrawOtherwise, redrawPiles, step, waysUnseen } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { engine, stateOf } from "./engine.tsx";
import type { Bill, BillPart, Blow } from "./bill.ts";
import { billNumbers } from "./bill.ts";
import { alsoFall, leavesAt, sumOf, upAt } from "./line.tsx";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import type { TimesPart } from "../mechanics/types.ts";
import type { End, Kind, Model, SkateObs } from "./shape.tsx";
import { DROP, mechOf, pageObs } from "./shape.tsx";
import { wouldDo } from "./spot-board.tsx";

type Maybe<T> = T | typeof UNSURE;

/** What riding on takes off them: each kind of foe it takes as much from, with how much off each, how many they are, and how many of those it puts down. */
type RideHurts = readonly { readonly foe: string; readonly n: number; readonly of: number; readonly down: number }[];
function rideHurts(e: Pick<End, "took">, foeOf: (uid: number) => string): RideHurts {
  const out: { foe: string; n: number; of: number; down: number }[] = [];
  for (const t of e.took) {
    const n = t.hp + (t.healed ?? 0), foe = foeOf(t.uid);
    if (n <= 0) continue;
    const down = t.goes === true || (t.falls && (t.up === undefined || t.twice === true)) ? 1 : 0;
    const same = out.find((x) => x.foe === foe && x.n === n);
    if (same === undefined) out.push({ foe, n, of: 1, down });
    else Object.assign(same, { of: same.of + 1, down: same.down + down });
  }
  return out;
}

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
  /** How many others go down with him. */
  readonly also: N;
  readonly wins: Maybe<boolean>;
  readonly goesOn: Maybe<boolean>;
  readonly letsGo: N;
  /** The tricks in it, where it is the longest line of the run; 0 where it is not. */
  readonly longest: N;
  /** It does the spot's trick. */
  readonly trick: Maybe<boolean>;
  /** What riding on takes off them; nothing for a landing. */
  readonly hurts: Maybe<RideHurts>;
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
  /** What each card of the hand costs, by uid. */
  readonly costs: Readonly<Record<string, Maybe<number | null>>>;
  readonly line: { readonly points: N; readonly times: N; readonly plain: N; readonly parts: Maybe<readonly TimesPart[]>; readonly bar: Readonly<Record<Kind, N>>; readonly grip: N; readonly held: N; readonly sand: N };
  /** What each debt asks, by its id: each feat's tricks as they would be had, and whether the landing pays with it. */
  readonly debts: Readonly<Record<string, Maybe<readonly Maybe<{ readonly feat: string; readonly tricks: readonly { readonly kind: Kind | null | typeof UNSURE; readonly has: Maybe<boolean> }[]; readonly pays: Maybe<boolean>; readonly spent: Maybe<boolean> }>[]>>>;
  readonly spot: { readonly state: string; readonly does: Maybe<boolean>; readonly note: string | null; readonly noteBad: Maybe<boolean>; /** Its own list (`SpotTrickView.on`). */ readonly on: Maybe<readonly N[]>; /** Its sign: the number that counts and each mark's, by what it does. */ readonly sign: { readonly n: string | null; readonly bad: Maybe<boolean>; readonly marks: Readonly<Record<string, string | null>> } } | null;
  /** Those who stand against her, by uid: the health each has, whether a landing on him puts him down for good, and what his next move hits her for. */
  readonly foes: Readonly<Record<string, Maybe<{ readonly hp: N; readonly goesDown: Maybe<boolean>; readonly hits: N }>>>;
  /** Each end of the turn open then, by its key. */
  readonly ends: Readonly<Record<string, Maybe<EndNumbers>>>;
};

/** A fight's numbers as its page shows them; null off a fight. */
export function numbersOf(o: SkateObs): Numbers | null {
  const mech = mechOf(o);
  if (o.screen.view !== "encounter" || mech === null) return null;
  const v = mech.line;
  const trick = v.spot.trick;
  const hp = new Map(o.screen.enemies.map((e) => [e.uid as number, e.hp])), foes = new Map(o.screen.enemies.map((e) => [e.uid as number, e.enemy]));
  const ends = (o.turn?.ends ?? []).map((e): [string, EndNumbers] => {
    const on = e.took.find((t) => t.uid === e.foe);
    return [e.key, { deals: e.deals, foe: e.foe, leaves: e.foe === null ? 0 : leavesAt(e, hp.get(e.foe) ?? 0), up: upAt(e), down: on?.goes === true || (on?.falls === true && (on.up === undefined || on.twice === true)), goes: on?.goes === true, also: alsoFall(e).length, wins: e.wins, goesOn: e.goesOn === true, letsGo: e.letsGo, longest: e.longest ?? 0, trick: e.trick !== undefined, hurts: e.kind === "ride" ? rideHurts(e, (uid) => String(foes.get(uid) ?? "")) : [], after: e.after, own: e.own ?? 0, gains: e.gains ?? 0, bill: billNumbers(e.bill) }];
  });
  return {
    hp: o.run.hp,
    energy: o.screen.energy,
    block: o.screen.block,
    draw: o.screen.unseenCount,
    costs: Object.fromEntries(o.screen.hand.map((c) => [c.uid, c.cost])),
    line: { ...sumOf(v), parts: v.times.parts, bar: { ...v.bar }, grip: v.grip, held: v.held, sand: v.marks.sand },
    debts: Object.fromEntries(mech.debt.owed.map((d) => [d.id, d.ways])),
    spot: trick === null ? null : { state: trick.state, does: wouldDo(o.turn, trick), note: trick.note, noteBad: trick.noteBad, on: trick.on, sign: { n: trick.sign.n ?? null, bad: trick.sign.bad === true, marks: Object.fromEntries(trick.sign.marks.map((m) => [m.does, m.n ?? null])) } },
    foes: Object.fromEntries(o.screen.enemies.map((e) => [e.uid, { hp: e.hp, goesDown: ends.some(([, x]) => x.foe === (e.uid as number) && x.down === true), hits: (e.intent?.parts ?? []).reduce((n, p) => (p.part === "hit" ? n + p.hits * p.perHit : n), 0) }])),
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

/** The most ways one card is played: more kinds of card than this on top of her pile are taken evenly. */
const WAYS = 12;

/**
 * A card's play looked ahead, one copy at a time, each `yield` a place to stop for the page: what the fight's numbers are
 * after it, or null where she does not live through it.
 */
export function* playing(state: GameState, key: string): Generator<undefined, Numbers | null> {
  const g = gameForRun(game, state.run);
  const play = legalAction(g, state, key);
  if (play === null || play.action.t !== "play") return null;
  let all: Numbers | null = null;
  /** The fight is over with it: won, none of them stands and nothing is left to count; or it takes the last of her health. */
  const over = (s: GameState): Numbers | null => {
    const now = numbersOf(engine.observe(state));
    return now === null ? null : { ...now, hp: s.run.hp, ...(s.run.hp > 0 ? { foes: {} } : {}) };
  };
  const meet = (s: GameState): boolean => {
    const n = numbersOf(engine.observe(s)) ?? over(s);
    all = n === null ? null : all === null ? n : (common(all as Json, n as Json) as Numbers);
    return n !== null;
  };
  /** The fight as each way of answering what the card asks leaves it. */
  function* answered(s: GameState): Generator<GameState> {
    const asks = s.screen.screen === "encounter" && s.screen.enc.pending !== null;
    if (!asks) return yield s;
    for (const l of legalActions(g, s)) {
      const r = step(g, s, l.action, { events: false });
      if (r.ok) yield* answered(r.state);
    }
  }
  const dealt = (deal: (copy: GameState) => void) => {
    const copy = cloneState(state);
    deal(copy);
    return step(g, copy, play.action);
  };
  const first = dealt((copy) => redrawPiles(copy, SCREEN_SEED));
  if (!first.ok) return null;
  const ways = turnedUp(first.events) ? waysUnseen(state) : 0;
  let left = WAYS;
  for (const s of answered(first.state)) {
    if (!meet(s)) return null;
    yield;
    if (--left <= 0) break;
  }
  for (let i = 0; i < Math.min(ways, WAYS); i++) {
    const r = dealt((copy) => redrawOtherwise(copy, Math.floor((i * ways) / Math.min(ways, WAYS))));
    if (!r.ok) return null;
    // One answer in each: the first copy has had them all.
    const [s] = answered(r.state);
    if (s === undefined || !meet(s)) return null;
    yield;
  }
  return all;
}

/** The line as riding on leaves it: its numbers, and the cards still on it, by uid. */
export type Ridden = Numbers["line"] & { readonly cards: readonly number[] };
/**
 * The line as riding on leaves it, for as long as the ride is pointed at: what Decay takes off the multiplier is seen
 * before it is gone. Null where she cannot ride, does not live through it, or something in it is hidden from her.
 */
export function ridden(o: SkateObs): Ridden | null {
  const state = stateOf(o), key = o.turn?.sticker ?? null;
  if (state === null || key === null || o.turn?.ends.find((e) => e.key === key)?.after == null) return null;
  const g = gameForRun(game, state.run), copy = cloneState(state), ride = legalAction(g, copy, key);
  if (ride === null) return null;
  redrawPiles(copy, SCREEN_SEED);
  const r = step(g, copy, ride.action, { events: false });
  if (!r.ok) return null;
  const then = engine.observe(r.state), line = numbersOf(then)?.line;
  return line === undefined ? null : { ...line, cards: mechOf(then)!.line.cards.map((c) => c.uid) };
}

/** The same at once. */
export function played(state: GameState, key: string): Numbers | null {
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
const later = (go: (left: () => number) => void): void => {
  if (typeof requestIdleCallback === "function") requestIdleCallback((d) => go(() => d.timeRemaining()), { timeout: PATIENCE });
  else setTimeout(() => go(() => 0), 8);
};

/** The hand of the fight as it stands, card by card. */
class Ahead {
  private of: SkateObs | null = null;
  private readonly known = new Map<string, Numbers | null>();
  private queue: { readonly key: string; readonly work: Generator<undefined, Numbers | null> }[] = [];
  private readonly heard = new Set<() => void>();
  private busy = false;

  readonly subscribe = (f: () => void): (() => void) => {
    this.heard.add(f);
    return () => void this.heard.delete(f);
  };

  /** Works out the plays of this fight, unless it is at them already. */
  begin(o: SkateObs): void {
    if (this.of === o) return;
    this.of = o;
    this.known.clear();
    this.queue = [];
    const state = stateOf(o);
    if (state === null || o.screen.view !== "encounter") return;
    this.queue = o.legal.filter((l: LegalAction) => l.action.t === "play").map((l) => ({ key: l.key as string, work: playing(state, l.key as string) }));
    this.go();
  }

  /** The numbers with this play made; undefined while they are not worked out, and then it goes before the rest. */
  read(o: SkateObs, key: string): Numbers | null | undefined {
    if (this.of !== o) return undefined;
    return this.known.get(key);
  }
  first(key: string): void {
    this.queue.sort((a, b) => Number(b.key === key) - Number(a.key === key));
  }

  private go(): void {
    if (this.busy) return;
    this.busy = true;
    later((left) => {
      this.busy = false;
      do {
        const at = this.queue[0];
        if (at === undefined) return;
        const r = at.work.next();
        if (r.done !== true) continue;
        this.queue.shift();
        this.known.set(at.key, r.value);
        for (const f of this.heard) f();
      } while (left() > ROOM);
      this.go();
    });
  }
}
export const ahead = new Ahead();

/** What the fight's page shows of a card: the numbers now and with it played. */
export type Would = { readonly now: Numbers; readonly then: Numbers };

/** Every play of a card, with whom it is for. */
const playsOf = (o: SkateObs, uid: number): readonly { readonly key: string; readonly target: number | null }[] => o.legal.flatMap((l) => (l.action.t === "play" && (l.action.card as number) === uid ? [{ key: l.key as string, target: l.action.target as number | null }] : []));

/** The play that is looked at: a card's own, or the one on the foe it is held over, or on the only one it can be for. */
export function playLooked(o: SkateObs, uid: number, over: number | null): string | null {
  const plays = playsOf(o, uid);
  return (plays.find((p) => p.target === null) ?? plays.find((p) => p.target === over) ?? (plays.length === 1 ? plays[0] : undefined))?.key ?? null;
}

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
  const foe = over === null || o === null || o.screen.view !== "encounter" ? null : ((o.screen.enemies.find((e) => DROP.foe(e.uid as number) === over)?.uid as number | undefined) ?? null);
  const key = !still || uid === null ? null : playLooked(o, uid, foe);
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

/** Her health after a card that could be for any of several, where it is the same whoever it is for; else null. */
export function healthOfAll(ways: readonly (Numbers | null | undefined)[]): N | null {
  const all = ways.map((w) => w?.hp);
  return all[0] === undefined || all[0] === UNSURE || all.some((x) => x !== all[0]) ? null : all[0];
}

/**
 * Whether the card changes that he goes down: true where it puts him down itself or a landing on him then does, false where
 * a landing on him no longer does, null where it is as it was or cannot be known.
 */
export function fallsWith(w: Would | null, uid: number): boolean | null {
  const [now, then] = [w?.now.foes[uid], w?.then.foes[uid]];
  if (w === null || now === undefined || now === UNSURE || then === UNSURE) return null;
  if (then === undefined) return true;
  return then.goesDown === now.goesDown || then.goesDown === UNSURE ? null : then.goesDown;
}

/** What the card adds to what he hits her for next (less than nothing where it takes off it), or null where that stays as it is or can't be known. */
export function hitsMore(w: Would | null, uid: number): number | null {
  const [now, then] = [w?.now.foes[uid], w?.then.foes[uid]];
  if (now === undefined || now === UNSURE || then === undefined || then === UNSURE || now.hits === UNSURE || then.hits === UNSURE) return null;
  return then.hits === now.hits ? null : then.hits - now.hits;
}

/** Whether the card changes no number of the page, not even her energy; that it leaves the hand is no number. */
export const doesNothing = (w: Would): boolean => JSON.stringify({ ...w.now, costs: null }) === JSON.stringify({ ...w.then, costs: null });

/** What another card of the hand would cost with this one played, where that is not what it costs now (Impossible, a grind cheaper with a grind on the line); null where it stays. */
export function costWith(w: Would | null, uid: number): number | null {
  const [now, then] = [w?.now.costs[uid], w?.then.costs[uid]];
  return typeof then === "number" && then !== now ? then : null;
}

/**
 * What a landing on this foe would come to once the card is played, where the line is empty and none stands under his health
 * yet; null where there is none then either, or nothing of it can be known.
 */
export function landsWith(w: Would | null, key: string): EndNumbers | null {
  const then = w === null || w.now.ends[key] !== undefined ? undefined : w.then.ends[key];
  return then === undefined || then === UNSURE ? null : then;
}

/** The end of this key with the card played: undefined where nothing is looked at, null where the card takes it away. */
export function endThen(w: Would | null, key: string): { readonly now: EndNumbers; readonly then: EndNumbers | null } | undefined {
  const now = w?.now.ends[key];
  if (w === null || now === undefined || now === UNSURE) return undefined;
  const then = w.then.ends[key];
  return { now, then: then === undefined ? null : then === UNSURE ? NOTHING_SURE : then };
}
const NOTHING_SURE: EndNumbers = { deals: UNSURE, foe: null, leaves: UNSURE, up: null, down: false, goes: false, also: 0, wins: false, goesOn: false, letsGo: 0, longest: 0, own: 0, trick: false, hurts: UNSURE, after: UNSURE, gains: 0, bill: UNSURE };
