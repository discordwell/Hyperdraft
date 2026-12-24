// One thing at a time (rules 3). Whatever happens is finished before the next thing it set off begins. Those that wait
// for it answer in this order: tricks she holds, followers in the order they joined (guests with their host), keepsakes;
// then cards whose line listens from a pile ("spent", "anywhere"). "For each" is counted as the line starts, and a line
// happens at most LINE_MOST times a turn, on every body that bears it together, so a chain of copies ends too. The dead sink between events: a follower or a kin with no toughness left, once
// the event that did it is finished.
//
// A verb does its thing at once and calls `happen` for what others may hear. `oneThing` wraps whatever she or the game
// starts (a card, an Act, an ink, a turn's start, one strike): when it returns, all that this set off has happened. Inside
// another it does the same ahead of what already waits, so a strike in the middle of a card has gulped and done what it
// does as it strikes before it lands. A look that must be asked waits until nothing else does (`askLooks`, verbs/card.ts).
//
// Who hears an event is settled as it happens; a line then starts only if its bearer still stands, or if the event is
// about the bearer itself: one that sinks still does what it does as it sinks.

import type { CardId, CardUid, EncSim, EnemyState, EnemyUid } from "../../../../packages/core/src/index.ts";
import { emitMech } from "../../../../packages/core/src/index.ts";
import type { Cause, Ev, FallEv, FallState, Follower, Kept, ToldOf, What, Who } from "../types.ts";
import { FALL, FALL_EV, LINE_MOST } from "../types.ts";
import { keepsakeWords, owns, wordsOf } from "./data.ts";
import { allMine, borrowing, byId, causeOf, floorStatic, isFoe, isFollower, isKin, keptWords, leftOf, servedBy, stands, topOf, wordsNow } from "./floor.ts";
import { DID, countFight, countTurn } from "./ledger.ts";
import type { Aim, Bearer, Body, CardLine, CardRef } from "./lines.ts";
import { Ctx } from "./lines.ts";
import { namedNow, playAside } from "./play.ts";
import { fedOnce } from "./run.ts";
import { saidOf } from "./say.ts";
import { seen } from "./stand.ts";
import { comeIn, opens } from "./state.ts";
import { lies, spentOf, takeLooks } from "./verbs/card.ts";
import { lift, sink, sinkKin, sinkRaised, whoMakesRoom } from "./verbs/join.ts";

/** What she named as she let a card go, for the lines that read it (`aim`, `aims`, `picked`). */
export type Named = { readonly aim: Aim | null; readonly aims: readonly Aim[]; readonly picked: number };
export const NOTHING_NAMED: Named = { aim: null, aims: [], picked: 0 };

/**
 * The bodies of an event, where the caller has them: a creature that is gone is on no floor to be looked up. `more`: more of
 * the same blow follows, and the dead sink after the last of it.
 */
export type Told = { readonly body?: Body; readonly foe?: EnemyState; readonly named?: Named; readonly more?: true };

type Waiting = {
  readonly line: CardLine;
  readonly me: Bearer | null;
  readonly cause: Cause;
  readonly n: number;
  readonly it: Body | CardRef | null;
  readonly sub: Body | null;
  readonly foe: EnemyState | null;
  readonly blocked: boolean;
  readonly raked: boolean;
  readonly named: Named | null;
  /** The event is about the bearer itself, so it answers though it is gone. */
  readonly own: boolean;
  /** What set the event off: the card that fed this one (the deck page's lines between two cards). */
  readonly from: Cause;
};
/**
 * What waits: a line; a floor that must make room; the end of an event, where the dead sink; as her turn starts, the cards
 * set aside whose wait is over; as it ends, those that stay no longer.
 */
type Item = Waiting | { readonly /** The newcomer, where it is a fry that came as a 1/1. */ room: number | null } | "dead" | "aside" | "until";
/**
 * `steps`: how much has happened since she or the game last started something. `gives`: whose place the card she played was
 * given, by its `bearerId`, for as long as it still stands and that play goes on.
 */
type Queue = { busy: boolean; items: Item[]; head: number; steps: number; deep: number; gives: string | null };

const queues = new WeakMap<FallState, Queue>();
function queueOf(s: FallState): Queue {
  let q = queues.get(s);
  if (q === undefined) queues.set(s, (q = { busy: false, items: [], head: 0, steps: 0, deep: 0, gives: null }));
  return q;
}

/**
 * Every line stops at LINE_MOST, so every chain ends; but lines enough that each set off all the others end late. Past
 * this many steps, or this deep in one another, nothing more answers what she or the game has started: that is told, the
 * dead sink, the floor makes room, and what she played stands. No card of the pool's comes near it.
 */
const STEPS_MOST = 100_000;
const DEEP_MOST = 200;
const tooLong = (q: Queue): boolean => q.steps > STEPS_MOST || q.deep > DEEP_MOST;

/**
 * Tells the log something that has happened, with who it is about, what set it off, and the sentence for it. Costs nothing
 * while the log is off.
 */
export function tell(es: EncSim, s: FallState, ev: FallEv, n: number, own: ToldOf): void {
  if (!es.log.enabled) return;
  const f = own.who !== undefined && "f" in own.who ? own.who.f : undefined;
  const foe = own.foe !== undefined && "e" in own.foe ? own.foe.e : own.who !== undefined && "e" in own.who ? own.who.e : undefined;
  const card = own.who !== undefined && "c" in own.who ? own.who.c : undefined;
  const about = { ...(card === undefined ? {} : { card: card as CardUid }), ...(f === undefined ? {} : { block: f }), ...(foe === undefined ? {} : { foe: foe as EnemyUid }), own, retells: true } as const;
  emitMech(es, FALL, ev, n, () => saidOf(es, s, { ev, n, ...own }) ?? undefined, about);
  seen(es, s, { ev, about });
}

/** Events that are about a creature: a line's WHOM says whose. The rest are about her turn, and everyone who waits hears them. */
const ABOUT_A_BODY: ReadonlySet<What> = new Set<What>(["joins", "leaves", "lifted", "sinks", "eats", "strikes", "hurts", "struck", "kills", "stung", "dazzled", "hostleaves", "noroom", "grows", "guards"]);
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
    case "sourcesinks":
      countTurn(l, "sunkany");
      countFight(l, "sourcessunk");
      return countFight(l, "allsunk");
    case "sinks":
      countTurn(l, "sunkany");
      countFight(l, "allsunk");
      if (body !== null && isFoe(body)) return;
      countTurn(l, "sunk");
      return countFight(l, "mysunk");
    case "strikes":
      return countTurn(l, "struckcount");
    case "trick":
      return countTurn(l, "tricks");
    case "lays":
      return countTurn(l, "laid");
    case "draws":
      return countTurn(l, "drawn", ev.n);
    case "drops":
      countTurn(l, "dropcount");
      return countTurn(l, "fell", ev.n);
    case "eats":
      return countTurn(l, "eaten", ev.n);
    case "vents":
      countTurn(l, "vented");
      return countTurn(l, "burned", ev.n);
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
    case "host":
      return mine && me !== null && servedBy(es, s, me).includes(topOf(s, body));
  }
}

/** Puts those who hear it in the queue, in order. */
function gather(es: EncSim, s: FallState, ev: Ev, x: Told, into: Item[]): void {
  const what = ev.what as keyof CardOn;
  const body = x.body ?? bodyOf(es, s, ev.who);
  const foe = x.foe ?? (bodyOf(es, s, ev.foe) as EnemyState | null);
  // In a blow or a mark "it" is the other side: the foe that hit, the foe that was hit.
  const it = foe ?? body ?? (ev.who !== null && "c" in ev.who ? { uid: ev.who.c } : null);
  const sub = foe === null ? null : body;
  const add = (lines: readonly CardLine[] | undefined, where: CardLine["where"], me: Bearer | null, f: Follower | null, cause: Cause): void => {
    if (lines === undefined) return;
    for (const line of lines) {
      // "From wherever it is" is the floor too.
      if ((line.where !== where && !(where === "floor" && line.where === "anywhere")) || !hears(es, s, line, f, ev.what, body)) continue;
      into.push({ line, me, cause, n: ev.n, it, sub, foe, blocked: ev.blocked === true, raked: ev.raked === true, named: body !== null && me === body ? (x.named ?? null) : null, from: ev.cause, own: f !== null && body !== null && isFollower(body) && (f === body || topOf(s, f) === topOf(s, body)) });
    }
  };
  // A source that sinks is something that sinks, for whoever waits for anything to.
  const heard = (on: CardOn): readonly CardLine[] | undefined => (ev.what !== "sourcesinks" ? on[what] : [...(on.sourcesinks ?? []), ...(on.sinks ?? []).filter((l) => l.whom === "any")]);
  for (const k of s.kept) add(heard(keptWords(es, k).on), "keep", k, null, { by: "card", key: k.key, id: k.card });
  // One that is gone (it sank, it left) answers in its own place among the others.
  let own = body !== null && isFollower(body) && !stands(s, body) ? body : null;
  for (const f of allMine(s)) {
    if (own !== null && own.joined < topOf(s, f).joined) {
      add(heard(wordsNow(es, own).on), "floor", own, own, causeOf(own));
      own = null;
    }
    const on = heard(wordsNow(es, f).on);
    if (on !== undefined) add(on, "floor", f, f, causeOf(f));
  }
  if (own !== null) add(heard(wordsNow(es, own).on), "floor", own, own, causeOf(own));
  for (const w of keepsakeWords(es.game, es.run)) add(heard(w.on), "floor", null, null, { by: "keepsake", key: w.key });
  if (FROM_PILES.has(ev.what)) fromPiles(es, s, ev.what, (uid, words, spent, held) => {
    const cause: Cause = { by: "card", key: words.key, id: uid };
    const me: CardRef = { uid };
    for (const line of words.on[what] ?? []) {
      // A card in her hand hears a follower come back beside it ("in your hand too"), but for the one that came.
      const there = line.where === "anywhere" || (line.where === "spent" && spent) || (line.where === "floor" && held && ev.what === "lifted" && line.whom === "yours" && (body as Follower | null)?.card !== uid);
      if (there && hears(es, s, line, null, ev.what, body)) into.push({ line, me, cause, n: ev.n, it, sub, foe, blocked: false, raked: false, named: null, from: ev.cause, own: false });
    }
  });
}
type CardOn = ReturnType<typeof wordsOf>["on"];

function fromPiles(es: EncSim, s: FallState, what: What, each: (uid: number, words: ReturnType<typeof wordsOf>, spent: boolean, held: boolean) => void): void {
  const { piles } = es.enc;
  const look = (uid: number, spent: boolean, held: boolean): void => {
    const inst = es.run.deck[uid as never] as { readonly card: string; readonly tier: number } | undefined;
    if (inst === undefined) return;
    const words = wordsOf(es.game, inst.card, inst.tier);
    if (words.on[what] !== undefined) each(uid, words, spent, held);
  };
  for (const u of spentOf(es, s)) look(u, true, false);
  for (const h of piles.hand) look(h.uid, false, true);
  if (what === "lifted") return;
  for (const u of piles.window) look(u, false, false);
  for (const u of piles.unseen) look(u, false, false);
}

/** Something has happened: the ledger counts it, and those who hear it wait to answer. The verbs tell the log. */
export function happen(es: EncSim, s: FallState, ev: Ev, x: Told = {}): void {
  if (es.enc.outcome !== null) return;
  const q = queueOf(s);
  if (!q.busy) {
    oneThing(es, s, () => happen(es, s, ev, x));
    return;
  }
  if (ev.what === "starts" && es.enc.turn === 1) opens(es, s);
  count(s, ev, x.body ?? bodyOf(es, s, ev.who));
  gather(es, s, ev, x, q.items);
  if (x.more !== true) q.items.push("dead");
  if (ev.what === "starts") q.items.push("aside");
  if (ev.what === "ends") q.items.push("until");
}

/** The floor makes room once those who heard the last joining have answered (rules 4): `place` is whose the newcomer was given. That one is known by its card, for it may leave and join again before it goes. `plain`: the newcomer, where it is a fry that came as a 1/1. */
export function makeRoom(s: FallState, place?: number, plain?: number): void {
  const [q, f] = [queueOf(s), place === undefined ? null : byId(s, place)];
  if (f !== null) q.gives = bearerId(s, f);
  q.items.push({ room: plain ?? null });
}

/** Something happens and is answered before anything goes on: "when it strikes" comes before the strike lands. */
export const atOnce = (es: EncSim, s: FallState, ev: Ev, x: Told = {}): void => oneThing(es, s, () => happen(es, s, ev, x));

/** Does `run`, then works through all it set off, and sinks the dead, until nothing of it waits. */
export function oneThing(es: EncSim, s: FallState, run: () => void): void {
  const q = queueOf(s);
  const { busy, items, head } = q;
  const had = busy || !es.log.enabled ? null : borrowing(es, s);
  Object.assign(q, { busy: true, items: [], head: 0, steps: busy ? q.steps : 0, deep: q.deep + 1 });
  try {
    run();
    do {
      while (q.head < q.items.length && es.enc.outcome === null) {
        q.steps += 1;
        const item = q.items[q.head++]!;
        if (item === "dead") sinkTheDead(es, s);
        else if (item === "aside") playAside(es, s);
        else if (item === "until") stayNoLonger(es, s);
        else if ("room" in item) sinkForRoom(es, s, q, item.room);
        else if (!tooLong(q)) begin(es, s, item);
        else if (s.flags[ENOUGH] === undefined) {
          s.flags[ENOUGH] = 1;
          tell(es, s, FALL_EV.most, 0, { cause: { by: "rule", key: "most" } });
        }
      }
    } while (es.enc.outcome === null && (sinkTheDead(es, s) || (!busy && ((s.flags[ENDED] === 1 && takeLooks(es, s)) || (s.kitWaiting.length > 0 && comeIn(es, s))))));
  } finally {
    Object.assign(q, { busy, items, head, deep: q.deep - 1, ...(busy ? {} : { gives: null }) });
  }
  // What it has of the others comes and goes with them, and nobody does it: so it is told once all is done.
  if (had !== null && es.enc.outcome === null)
    for (const [id, words] of borrowing(es, s)) if (words !== (had.get(id) ?? "")) tell(es, s, FALL_EV.borrows, words === "" ? 0 : words.split(" ").length, { who: { f: id }, cause: { by: "rule", key: "borrows" } });
}

/**
 * The flag of a round past END TURN: nothing is asked any more. The round sets it as END TURN begins and takes it away as
 * her next turn starts; a look then takes the dearest card by itself.
 */
export const ENDED = "turn.ending";

/** Whether a card still lies where its line listens. */
function listens(es: EncSim, s: FallState, line: CardLine, uid: number): boolean {
  const at = lies(es, uid, s);
  return line.where === "anywhere" ? at !== "floor" : at === (line.where === "spent" ? "spent" : "hand");
}

/** The flag of a body with no card that joined again this turn, by its new id: the id it first had. */
export const SAME = "turn.same ";
/** The id by which a line knows a body with no card: one that joins again has a new id, and is the same one still. */
export const firstId = (s: FallState, f: Follower): number => s.flags[`${SAME}${f.id}`] ?? f.id;
/** Who bears a line, or strikes: a card by its number, a body with none by its first id. */
export const bearerId = (s: FallState, me: Bearer | null): string => (me === null ? "" : isFollower(me) ? (me.card === null ? `f${firstId(s, me)}` : `c${me.card}`) : "uid" in me ? `c${me.uid}` : `k${me.card}`);
const bodyId = (s: FallState, x: Body | CardRef | null): string => (x === null ? "" : isFoe(x) ? `e${x.uid}` : bearerId(s, x));

/** The flag of a turn in which a chain was cut short. */
const ENOUGH = "turn.enough";

/** The first thing a follower does as it joins, or as it sinks, in a turn. */
const FIRST = { joins: "first joins", sinks: "first sinks" } as const;
/** The follower whose joining lines happen three times (Diver's Weight), by its id. */
export const THRICE = "thrice";

function begin(es: EncSim, s: FallState, w: Waiting): void {
  const { line, me } = w;
  if (me !== null && !w.own) {
    if (isFollower(me) ? !stands(s, me) : "uid" in me ? !listens(es, s, line, me.uid) : !s.kept.includes(me)) return;
  }
  const c = new Ctx(es, s, w.cause);
  c.me = me;
  c.it = w.it;
  c.sub = w.sub;
  c.foe = w.foe;
  c.n = w.n;
  c.blocked = w.blocked;
  c.raked = w.raked;
  const names = (): void => {
    if (w.named !== null) [c.aim, c.aims, c.picked] = namedNow(es, s, w.named);
  };
  names();
  if (line.cond !== null && !line.cond(c)) return;
  const { used, spent } = s.ledger;
  // One that sinks and joins again is the same one, so what it did once it has done; how often a line happened is the line's.
  const key = `${line.id}@${bearerId(s, me)}`;
  const once = line.once === "each" ? `${key}/${bodyId(s, w.it)}` : key;
  if (line.once === "oncefight") {
    if (spent.includes(key)) return;
    spent.push(key);
  } else if (line.once !== null && (used[once] ?? 0) > 0) return;
  const so = used[line.id] ?? 0;
  if (so >= LINE_MOST) {
    if (so === LINE_MOST) tell(es, s, FALL_EV.most, so, { cause: w.cause, ...(me !== null && isFollower(me) ? { who: { f: me.id } } : {}) });
    used[line.id] = LINE_MOST + 1;
    return;
  }
  used[line.id] = so + 1;
  if (line.once !== null) used[once] = 1;
  let times = 1;
  if (line.whom === "me" && me !== null && isFollower(me) && (line.when === "joins" || line.when === "sinks")) {
    if (line.when === "joins" && owns(es.run, "follow_the_light")) used[`${DID}${line.id}@${me.id}`] = 1;
    const first = FIRST[line.when];
    if (used[first] === undefined) {
      used[first] = 1;
      if (floorStatic(es, s, line.when === "joins" ? "twice_join" : "twice_sink") > 0) times = 2;
    }
    if (line.when === "joins" && s.flags[THRICE] === me.id) times = Math.max(times, 3);
  }
  feeds(es, w);
  tell(es, s, FALL_EV.sounds, 0, { cause: w.cause, ...(me !== null && isFollower(me) ? { who: { f: me.id } } : {}) });
  for (let i = 0; i < times && es.enc.outcome === null; i++) {
    if (i > 0) names();
    line.run!(c);
  }
  // One that found nothing to do is not spent (Bit of Amber).
  if (!c.did && line.once === "oncefight") spent.splice(spent.indexOf(key), 1);
}

/** A card of hers has set off another's line: the run keeps the pair. */
function feeds(es: EncSim, w: Waiting): void {
  const isCard = (c: Cause): boolean => (c.by === "card" || c.by === "follower") && es.game.content.cards[c.key as CardId] !== undefined;
  if (w.from.key !== w.cause.key && isCard(w.from) && isCard(w.cause)) fedOnce(es, w.from.key, w.cause.key);
}

/** Does a line of this body's, or of a trick she holds, now, whatever it waits for: "it happens again". */
export function doLine(es: EncSim, s: FallState, line: CardLine, x: Follower | Kept): void {
  if (es.enc.outcome !== null) return;
  const f = isFollower(x) ? x : null;
  const c = new Ctx(es, s, isFollower(x) ? causeOf(x) : { by: "card", key: x.key, id: x.card });
  c.me = x;
  c.it = f;
  if (line.cond !== null && !line.cond(c)) return;
  tell(es, s, FALL_EV.sounds, 0, { cause: c.cause, ...(f === null ? {} : { who: { f: f.id } }) });
  line.run!(c);
}
/** Does all that this body does as it joins, or as it sinks. */
export function doOwn(es: EncSim, s: FallState, f: Follower, when: "joins" | "sinks"): void {
  for (const line of wordsNow(es, f).on[when] ?? []) {
    if (line.whom === "me") doLine(es, s, line, f);
  }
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

function sinkForRoom(es: EncSim, s: FallState, q: Queue, plain: number | null): void {
  const f = whoMakesRoom(es, s, q.gives, plain);
  if (f === null) return;
  if (bearerId(s, f) === q.gives) q.gives = null;
  const cause: Cause = { by: "rule", key: "room" };
  tell(es, s, FALL_EV.room, f.id, { who: { f: f.id }, cause });
  happen(es, s, { what: "noroom", who: { f: f.id }, n: 0, cause }, { body: f });
  sink(es, s, f, cause);
}

/** A copy in the ink, once its last turn ends, is gone, with the like of the guests it came with; and what was raised for this turn alone sinks, though who raised it is gone. */
function stayNoLonger(es: EncSim, s: FallState): void {
  const over = (f: Follower): boolean => f.until !== null && f.until <= es.enc.turn;
  for (const f of s.followers.filter(over)) {
    f.guests = f.guests.filter((g) => !over(g));
    lift(es, s, f, { by: "rule", key: "until" });
  }
  sinkRaised(es, s, { by: "rule", key: "until" });
}
