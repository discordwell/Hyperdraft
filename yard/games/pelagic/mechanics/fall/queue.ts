// One thing at a time (rules 3). Whatever happens is finished before the next thing it set off begins. Those that wait
// for it answer in this order: tricks she holds, followers in the order they joined (guests with their host), keepsakes;
// then cards whose line listens from a pile ("spent", "anywhere"). "For each" is counted as the line starts, and a line
// happens at most LINE_MOST times a turn. The dead sink between events: a follower or a kin with no toughness left, once
// the event that did it is finished.
//
// A verb does its thing at once and calls `happen` for what others may hear. `oneThing` wraps whatever she or the game
// starts (a card, an Act, an ink, a turn's start, one strike): when it returns, nothing is left to happen, except a look
// that must be asked (FallState.looks), which waits until then (`askLooks` in verbs/card.ts).
//
// Who hears an event is settled as it happens; a line then starts only if its bearer still stands, or if the event is
// about the bearer itself: one that sinks still does what it does as it sinks.

import type { EncSim, EnemyState } from "../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../packages/core/src/index.ts";
import type { Cause, Ev, FallEv, FallState, Follower, ToldOf, What, Who } from "../types.ts";
import { FALL, FALL_EV, LINE_MOST } from "../types.ts";
import { keepsakeWords, wordsOf } from "./data.ts";
import { allMine, byId, causeOf, floorStatic, hostOf, isFoe, isFollower, isKin, keptWords, leftOf, stands, topOf, wordsNow } from "./floor.ts";
import { DID, countFight, countTurn } from "./ledger.ts";
import type { Bearer, Body, CardLine, CardRef } from "./lines.ts";
import { Ctx } from "./lines.ts";
import { takeLooks } from "./verbs/card.ts";
import { sink, sinkKin } from "./verbs/join.ts";

/** What she named as she let a card go, for the lines that read it (`aim`, `aims`, `picked`). */
export type Named = { readonly aim: Body | CardRef | null; readonly aims: readonly (Body | CardRef)[]; readonly picked: number };
export const NOTHING_NAMED: Named = { aim: null, aims: [], picked: 0 };

/** The bodies of an event, where the caller has them: a creature that is gone is on no floor to be looked up. */
export type Told = { readonly body?: Body; readonly foe?: EnemyState; readonly named?: Named };

type Waiting = {
  readonly line: CardLine;
  readonly me: Bearer | null;
  readonly cause: Cause;
  readonly n: number;
  readonly it: Body | null;
  readonly sub: Body | null;
  readonly foe: EnemyState | null;
  readonly blocked: boolean;
  readonly named: Named | null;
  /** The event is about the bearer itself, so it answers though it is gone. */
  readonly own: boolean;
};
/** What waits: a line; a floor that must make room; the end of an event, where the dead sink. */
type Item = Waiting | "room" | "dead";
type Queue = { busy: boolean; items: Item[]; head: number };

const queues = new WeakMap<FallState, Queue>();
function queueOf(s: FallState): Queue {
  let q = queues.get(s);
  if (q === undefined) queues.set(s, (q = { busy: false, items: [], head: 0 }));
  return q;
}

/** Past this a chain is no chain of the game's: every line stops at LINE_MOST, so only a fault gets here. */
const STEPS_MOST = 50_000;

/** Tells the log, with whom it is about and what set it off. Costs nothing while the log is off. */
export function tell(es: EncSim, ev: FallEv, n: number, own: ToldOf): void {
  if (!es.log.enabled) return;
  const f = own.who !== undefined && "f" in own.who ? own.who.f : undefined;
  const card = own.was?.card ?? (own.who !== undefined && "c" in own.who ? own.who.c : undefined);
  const foe = own.foe !== undefined && "e" in own.foe ? own.foe.e : own.who !== undefined && "e" in own.who ? own.who.e : undefined;
  emitMech(es, FALL, ev, n, undefined, {
    ...(card === undefined || card === null ? {} : { card: card as never }),
    ...(f === undefined ? {} : { block: f }),
    ...(foe === undefined ? {} : { foe: foe as never }),
    own: own as never,
  });
}

export const whoIs = (x: Body): Who => (isFoe(x) ? { e: x.uid } : { f: x.id });

/** Events that are about a creature: a line's WHOM says whose. The rest are about her turn, and everyone who waits hears them. */
const ABOUT_A_BODY: ReadonlySet<What> = new Set<What>(["joins", "leaves", "lifted", "sinks", "eats", "strikes", "hurts", "struck", "kills", "stung", "dazzled", "hostleaves", "noroom", "grows", "survives", "massstrike"]);
/** Of those, the ones that happen to one body alone. The rest happen to the whole creature, its guests with it. */
const ONE_BODY: ReadonlySet<What> = new Set<What>(["joins", "leaves", "lifted", "sinks", "hostleaves"]);
/** Events a card can hear from a pile. */
const FROM_PILES: ReadonlySet<What> = new Set<What>(["sinks", "vents", "ink", "lifted"]);

function bodyOf(es: EncSim, s: FallState, who: Who | null | undefined): Body | null {
  if (who === null || who === undefined) return null;
  if ("f" in who) return byId(s, who.f);
  return "e" in who ? (es.enc.enemies.find((e) => (e.uid as number) === who.e) ?? null) : null;
}

function count(s: FallState, ev: Ev, body: Body | null): void {
  const l = s.ledger;
  switch (ev.what) {
    case "joins":
      return countTurn(l, "joined");
    case "lifted":
      return countTurn(l, "lifted");
    case "sinks":
      countTurn(l, "sunkany");
      countFight(l, "allsunk");
      if (body !== null && isFoe(body)) return;
      countTurn(l, "sunk");
      return countFight(l, "mysunk");
    case "trick":
      return countTurn(l, "tricks");
    case "lays":
      return countTurn(l, "laid");
    case "draws":
      return countTurn(l, "drawn", ev.n);
    case "drops":
      return countTurn(l, "dropcount");
    case "eats":
      return countTurn(l, "eaten", ev.n);
    case "vents":
      countTurn(l, "vented");
      return countTurn(l, "burned", ev.n);
    case "sourcesinks":
      return countFight(l, "sourcessunk");
    default:
      return;
  }
}

/** Whether a line of a body's, a held trick's or a keepsake's waits for this. `me` null: one with no body, for which "me" is any of hers. */
function hears(es: EncSim, s: FallState, line: CardLine, me: Follower | null, what: What, body: Body | null): boolean {
  if (!ABOUT_A_BODY.has(what)) return true;
  if (body === null) return false;
  const mine = isFollower(body);
  switch (line.whom) {
    case "any":
      return true;
    case "yours":
      return mine;
    case "kin":
      return !mine && isKin(es, body);
    case "fry":
      return mine && body.key === "fry";
    case "me":
      if (me === null) return mine;
      return mine && (body === me || (!ONE_BODY.has(what) && topOf(s, body) === topOf(s, me)));
    case "other":
      return mine && (me === null || topOf(s, body) !== topOf(s, me));
    case "host": {
      const host = me === null ? null : hostOf(s, me);
      return mine && host !== null && topOf(s, body) === host;
    }
  }
}

/** Puts those who hear it in the queue, in order. */
function gather(es: EncSim, s: FallState, ev: Ev, x: Told, into: Item[]): void {
  const what = ev.what as keyof CardOn;
  const body = x.body ?? bodyOf(es, s, ev.who);
  const foe = x.foe ?? (bodyOf(es, s, ev.foe) as EnemyState | null);
  // In a blow or a mark "it" is the other side: the foe that hit, the foe that was hit.
  const it = foe ?? body;
  const sub = foe === null ? null : body;
  const add = (lines: readonly CardLine[] | undefined, where: CardLine["where"], me: Bearer | null, f: Follower | null, cause: Cause): void => {
    if (lines === undefined) return;
    for (const line of lines) {
      if (line.where !== where || !hears(es, s, line, f, ev.what, body)) continue;
      into.push({ line, me, cause, n: ev.n, it, sub, foe, blocked: ev.blocked === true, named: body !== null && me === body ? (x.named ?? null) : null, own: f !== null && body !== null && isFollower(body) && (f === body || topOf(s, f) === topOf(s, body)) });
    }
  };
  for (const k of s.kept) add(keptWords(es, k).on[what], "keep", k, null, { by: "card", key: k.key, id: k.card });
  // One that is gone (it sank, it left) answers in its own place among the others.
  let own = body !== null && isFollower(body) && !stands(s, body) ? body : null;
  for (const f of allMine(s)) {
    if (own !== null && own.joined < topOf(s, f).joined) {
      add(wordsNow(es, own).on[what], "floor", own, own, causeOf(own));
      own = null;
    }
    const on = wordsNow(es, f).on[what];
    if (on !== undefined) add(on, "floor", f, f, causeOf(f));
  }
  if (own !== null) add(wordsNow(es, own).on[what], "floor", own, own, causeOf(own));
  for (const w of keepsakeWords(es.game, es.run)) add(w.on[what], "floor", null, null, { by: "keepsake", key: w.key });
  if (FROM_PILES.has(ev.what)) fromPiles(es, ev.what, (uid, words, spent, held) => {
    const cause: Cause = { by: "card", key: words.key, id: uid };
    const me: CardRef = { uid };
    for (const line of words.on[what] ?? []) {
      // A card in her hand hears a follower come back beside it ("in your hand too"), but for the one that came.
      const there = line.where === "anywhere" || (line.where === "spent" && spent) || (line.where === "floor" && held && ev.what === "lifted" && line.whom === "yours" && (body as Follower | null)?.card !== uid);
      if (there && hears(es, s, line, null, ev.what, body)) into.push({ line, me, cause, n: ev.n, it, sub, foe, blocked: false, named: null, own: false });
    }
  });
}
type CardOn = ReturnType<typeof wordsOf>["on"];

function fromPiles(es: EncSim, what: What, each: (uid: number, words: ReturnType<typeof wordsOf>, spent: boolean, held: boolean) => void): void {
  const { piles } = es.enc;
  const look = (uid: number, spent: boolean, held: boolean): void => {
    const inst = es.run.deck[uid as never] as { readonly card: string; readonly tier: number } | undefined;
    if (inst === undefined) return;
    const words = wordsOf(es.game, inst.card, inst.tier);
    if (words.on[what] !== undefined) each(uid, words, spent, held);
  };
  for (const u of piles.discard) look(u, true, false);
  for (const h of piles.hand) look(h.uid, false, true);
  if (what === "lifted") return;
  for (const u of piles.window) look(u, false, false);
  for (const u of piles.unseen) look(u, false, false);
}

/** Something has happened: the ledger counts it, and those who hear it wait to answer. The verbs tell the log. */
export function happen(es: EncSim, s: FallState, ev: Ev, x: Told = {}): void {
  if (es.enc.outcome !== null) return;
  const q = queueOf(s);
  count(s, ev, x.body ?? bodyOf(es, s, ev.who));
  gather(es, s, ev, x, q.items);
  q.items.push("dead");
  if (!q.busy) oneThing(es, s, () => {});
}

/** The floor makes room once those who heard the last joining have answered (rules 4). */
export function makeRoom(s: FallState): void {
  queueOf(s).items.push("room");
}

/**
 * Something happens in the middle of another thing, and what waits for it answers before that goes on: "when it strikes"
 * comes before the strike lands. What the answers set off waits its turn as ever.
 */
export function atOnce(es: EncSim, s: FallState, ev: Ev, x: Told = {}): void {
  if (es.enc.outcome !== null) return;
  count(s, ev, x.body ?? bodyOf(es, s, ev.who));
  const now: Item[] = [];
  gather(es, s, ev, x, now);
  oneThing(es, s, () => {
    for (const w of now) if (es.enc.outcome === null) begin(es, s, w as Waiting);
  });
}

/** Does `run`, then works through all it set off, and sinks the dead, until nothing waits. Inside another, it joins that one's queue. */
export function oneThing(es: EncSim, s: FallState, run: () => void): void {
  const q = queueOf(s);
  if (q.busy) return run();
  q.busy = true;
  try {
    run();
    let steps = 0;
    do {
      while (q.head < q.items.length && es.enc.outcome === null) {
        if ((steps += 1) > STEPS_MOST) throw new Error("the queue does not end");
        const item = q.items[q.head++]!;
        if (item === "dead") sinkTheDead(es, s);
        else if (item === "room") sinkForRoom(es, s);
        else begin(es, s, item);
      }
    } while (es.enc.outcome === null && (sinkTheDead(es, s) || (s.flags[ENDED] === 1 && takeLooks(es, s))));
  } finally {
    q.busy = false;
    q.items = [];
    q.head = 0;
  }
}

/**
 * The flag of a round past END TURN: nothing is asked any more. The round sets it as END TURN begins and takes it away as
 * her next turn starts; a look then takes the dearest card by itself.
 */
export const ENDED = "ended";

/** Whether a card still lies where its line listens. */
function listens(es: EncSim, line: CardLine, uid: number): boolean {
  const { piles } = es.enc;
  if (piles.discard.includes(uid as never)) return line.where !== "floor";
  if (line.where === "spent") return false;
  return piles.hand.some((h) => (h.uid as number) === uid) || piles.window.includes(uid as never) || piles.unseen.includes(uid as never);
}

const bearerId = (me: Bearer | null): string => (me === null ? "" : isFollower(me) ? (me.card === null ? `f${me.id}` : `c${me.card}`) : "uid" in me ? `c${me.uid}` : `k${me.card}`);
const bodyId = (x: Body | CardRef | null): string => (x === null ? "" : isFoe(x) ? `e${x.uid}` : bearerId(x));
/** A line's place in the ledger, by the card or body that bears it: one that sinks and joins again is the same one. */
export const usedKey = (line: CardLine, me: Bearer | null): string => `${line.id}@${bearerId(me)}`;

/** The first thing a follower does as it joins, or as it sinks, in a turn. */
const FIRST = { joins: "first joins", sinks: "first sinks" } as const;
/** The follower whose joining lines happen three times (Diver's Weight), by its id. */
export const THRICE = "thrice";

function begin(es: EncSim, s: FallState, w: Waiting): void {
  const { line, me } = w;
  if (me !== null && !w.own) {
    if (isFollower(me) ? !stands(s, me) : "uid" in me ? !listens(es, line, me.uid) : !s.kept.includes(me)) return;
  }
  const c = new Ctx(es, s, w.cause);
  c.me = me;
  c.it = w.it;
  c.sub = w.sub;
  c.foe = w.foe;
  c.n = w.n;
  c.blocked = w.blocked;
  if (w.named !== null) [c.aim, c.aims, c.picked] = [w.named.aim, w.named.aims, w.named.picked];
  if (line.cond !== null && !line.cond(c)) return;
  const { used, spent } = s.ledger;
  const key = usedKey(line, me);
  const once = line.once === "each" ? `${key}/${bodyId(w.it)}` : key;
  if (line.once === "oncefight") {
    if (spent.includes(key)) return;
    spent.push(key);
  } else if (line.once !== null && (used[once] ?? 0) > 0) return;
  const n = (used[key] ?? 0) + 1;
  if (n > LINE_MOST) return;
  used[key] = n;
  if (once !== key) used[once] = 1;
  let times = 1;
  if (line.whom === "me" && me !== null && isFollower(me) && (line.when === "joins" || line.when === "sinks")) {
    if (line.when === "joins") used[`${DID}${line.id}@${me.id}`] = 1;
    const first = FIRST[line.when];
    if (used[first] === undefined) {
      used[first] = 1;
      if (floorStatic(es, s, line.when === "joins" ? "twice_join" : "twice_sink") > 0) times = 2;
    }
    if (line.when === "joins" && s.flags[THRICE] === me.id) times = Math.max(times, 3);
  }
  tell(es, FALL_EV.sounds, 0, { cause: w.cause, ...(me !== null && isFollower(me) ? { who: { f: me.id } } : {}) });
  for (let i = 0; i < times && es.enc.outcome === null; i++) line.run!(c);
}

/** Those with no toughness left sink, the kin first. Returns whether any did. */
function sinkTheDead(es: EncSim, s: FallState): boolean {
  let any = false;
  for (const e of es.enc.enemies) if (e.hp <= 0 && isKin(es, e)) any = true;
  if (any) for (const e of [...es.enc.enemies]) if (e.hp <= 0 && isKin(es, e)) sinkKin(es, s, e, hurtBy.get(e) ?? NO_ONE);
  let mine: Follower[] | null = null;
  for (const f of s.followers) if (leftOf(es, s, f) <= 0) (mine ??= []).push(f);
  if (mine === null) return any;
  for (const f of mine) if (es.enc.outcome === null) sink(es, s, f, hurtBy.get(f) ?? NO_ONE);
  return true;
}
const NO_ONE: Cause = { by: "rule", key: "toughness" };

/** What last hurt a creature: what its sinking is told as the cause of. */
const hurtBy = new WeakMap<object, Cause>();
export const hurtFrom = (x: Body, cause: Cause): void => void hurtBy.set(x, cause);

function sinkForRoom(es: EncSim, s: FallState): void {
  const f = whoMakesRoom(es, s);
  if (f === null) return;
  const cause: Cause = { by: "rule", key: "room" };
  tell(es, FALL_EV.room, f.id, { who: { f: f.id }, cause });
  happen(es, s, { what: "noroom", who: { f: f.id }, n: 0, cause }, { body: f });
  sink(es, s, f, cause);
}
