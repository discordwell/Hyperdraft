// END TURN's orders (types.ts `FallPayload`), as core asks for them: what is worth listing, why one is refused, its words,
// and what the search starts from. `parsePayload` and `payloadText` are the only two that read or write its text.
//
// A follower does one thing a round: it strikes, guards one shown strike, eats or waits, and one that is not named waits.
// One that can strike or eat and still guard names the strike it goes back to beside its order. A new one guards; it
// strikes and eats only if it is Quick.

import type { CardUid, EncSim, EndTurnPayloads, EnemyUid, EventLog, Game, Json } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, cardId, cloneState, createLog, encSim, enemyByUid, enemyDef, redrawPiles } from "../../../../packages/core/src/index.ts";
import { fallOf } from "../state.ts";
import type { FallPayload, FallState, Follower, KinBlock, Order, OrderKind, StrikeRef } from "../types.ts";
import { inPlace, parsePayload, payloadText } from "../types.ts";
import type { ShownStrike } from "./block.ts";
import { canStillGuard, darkStrikes, firstToStrike, kinBlocks, shownStrikes, standingThen, strikesOn, throughLoss, wholeStrikes } from "./block.ts";
import { cardByUid, idOf } from "./data.ts";
import { byId, eatsNothing, foeRead, gulpOf, has, kinPower, leftOf, powerOf, ready, sizeOf, staticOf, strikesOf, theHunter } from "./floor.ts";
import { handExtra } from "./hand.ts";
import type { FallView } from "./observe.ts";
import { ownAsleep, ownGoesAt, ownHeeds, ownSends } from "./own.ts";
import { partsOf } from "./parts.ts";
import { eatsUpTo, playsOut } from "./round.ts";
import { fallTuning } from "./tuning.ts";
import { lastTurn } from "./verbs/join.ts";
import { nth, readNth } from "./words.ts";

const NONE = "";
const TOKENS: Readonly<Record<string, string>> = { fry: "Fry", pup: "Pup", ghost: "Ghost", kin: "Kin" };

/** A follower's name: its card's, or the plain word for one that has none. */
export function followerName(game: Game, f: Follower): string {
  return TOKENS[f.key] ?? game.content.cards[cardId(idOf(f.key))]?.name ?? f.key;
}

const byJoined = (a: Follower, b: Follower): number => a.joined - b.joined;
const floorOf = (s: FallState): readonly Follower[] => [...s.followers].sort(byJoined);

// ---- what is legal ------------------------------------------------------------------------------------------------------------

/** Why this one of the orders cannot be taken now, or null. */
function orderProblem(es: EncSim, s: FallState, o: Order, orders: readonly Order[], shown: readonly ShownStrike[]): string | null {
  const f = s.followers.find((x) => x.id === o.follower);
  if (f === undefined) return `No follower ${o.follower} stands on the floor.`;
  const who = `${followerName(es.game, f)} ${f.id}`;
  if (o.kind === "w") return null;
  if (o.at !== undefined && !partsOf(es, s).some((e) => (e.uid as number) === o.at)) return `${who} cannot be sent at ${foeName(o.at, es)}: that is no part of the hunter that stands.`;
  if (o.guards !== undefined) {
    // A dark hunter's strikes are not known to the last, and those of one that heeds her orders come and go with them: any of them may be guarded.
    const open = typeof o.guards === "string" && (shown.some((x) => x.hidden === true) || ownHeeds(es, s));
    if (shown.some((x) => x.ref === o.guards && x.flags.includes("squeeze"))) return `No guard stops a squeeze: ${who} would stand before it for nothing.`;
    if (!open && !shown.some((x) => x.ref === o.guards)) return typeof o.guards === "string" ? `The hunter shows no such strike for ${who} to guard.` : `${foeName(o.guards, es)} shows no strike for ${who} to guard.`;
  }
  if (o.kind === "g") {
    if (o.guards === undefined) return shown.every((x) => x.flags.includes("squeeze")) ? `No strike is shown for ${who} to guard.` : `Say which strike ${who} guards: ${shown.filter((x) => !x.flags.includes("squeeze")).map((x) => strikeName(x.ref, es)).join(", or ")}.`;
    if (f.tapped && !canStillGuard(es, s, f)) return `${who} is tired this round.`;
    return lastTurn(es, s, f) ? `${who} leaves as this turn ends, before the hunt strikes.` : null;
  }
  if (o.guards !== undefined && lastTurn(es, s, f)) return `${who} leaves as this turn ends, before the hunt strikes.`;
  if (o.guards !== undefined && !canStillGuard(es, s, f, orders)) return o.kind === "s" && firstToStrike(es, s, orders) !== null ? `${who} is not the first to strike, so it cannot guard too.` : `${who} cannot ${o.kind === "s" ? "strike" : "eat"} and still guard.`;
  if (o.kind === "e" && eatsNothing(es, s, f)) return `${who} eats nothing.`;
  if (ready(es, s, f)) return null;
  return f.tapped ? `${who} is tired this round.` : `${who} joined this turn: it may guard or wait, and cannot strike or eat.`;
}

/**
 * The orders of these the round takes: each one that is legal now. One that waits needs none. One that strikes or eats and
 * then guards does the first alone where there is no such strike to guard: on a forecast's copy a dark hunter shows none.
 */
export function ordersTaken(es: EncSim, s: FallState, orders: readonly Order[]): readonly Order[] {
  const shown = shownStrikes(es);
  const bare = (o: Order): Order => ({ follower: o.follower, kind: o.kind, ...(o.at === undefined || !partsOf(es, s).some((e) => (e.uid as number) === o.at) ? {} : { at: o.at }) });
  const taken = (o: Order): readonly Order[] => (orderProblem(es, s, o, orders, shown) === null ? [o] : o.guards !== undefined && o.kind !== "g" ? taken(bare(o)) : []);
  return orders.filter((o) => o.kind !== "w").flatMap(taken);
}

/** Her hand as a turn has played out: how many cards must go, and those that have come by then, the newest last, null for one that nobody has seen. */
export type HandThen = { readonly extra: number; readonly comes: readonly (number | null)[] };

/**
 * Her hand as these orders play out, up to the moment that what is over its limit goes: she names what goes before END
 * TURN, and a strike or a meal may draw. Pure, on a copy whose deck is masked.
 * Regression (three runs by hand, 2026-12-23): with the extra cards drawn as the turn ended she could name none, and they went.
 */
export function handThen(es: EncSim, s: FallState, orders: readonly Order[]): HandThen {
  const state = cloneState(es.state);
  redrawPiles(state, SCREEN_SEED);
  const unseen = new Set<number>();
  const log: EventLog = { ...createLog(false), emit: (e) => void (e.e === "cardMoved" && e.from === "unseen" && unseen.add(e.card)) };
  const at = encSim({ game: es.game, state, log });
  if (!playsOut(at, fallOf(at)!, orders)) return { extra: 0, comes: [] };
  const held = new Set(es.enc.piles.hand.map((h) => h.uid as number));
  const comes = at.enc.piles.hand.map((h) => h.uid as number).filter((uid) => !held.has(uid));
  return { extra: handExtra(at), comes: comes.map((uid) => (unseen.has(uid) || cardByUid(es, uid) === null ? null : uid)) };
}

const stonesWait = (s: FallState): boolean => s.stones.n > 0 && s.stones.colours === null;

/** Why a Dazzle cannot lie where she puts it, or null. The strikes of a hunter that heeds her orders come and go with them: any may be named. */
function lightProblem(es: EncSim, s: FallState, light: readonly StrikeRef[], shown: readonly ShownStrike[]): string | null {
  if (light.length === 0) return null;
  const hunter = theHunter(es);
  const n = hunter === null ? 0 : foeRead(s, hunter).dazzled;
  if (light.length > n) return n === 0 ? "The hunter is not Dazzled." : `Only ${n === 1 ? "one of its strikes is" : `${n} of its strikes are`} halved.`;
  if (new Set(light).size !== light.length) return "A strike is halved once.";
  const none = light.find((ref) => !ownHeeds(es, s) && !shown.some((x) => x.ref === ref && x.hidden !== true));
  return none === undefined ? null : `The hunter shows no such strike to halve.`;
}

function problemOf(es: EncSim, payload: string): string | null {
  const p = parsePayload(payload);
  if ("refused" in p) return p.refused;
  const s = fallOf(es);
  if (s === null) return payload === NONE ? null : "There is no floor in this fight to give orders on.";
  if (stonesWait(s)) return "Choose the colours of your mana stones first.";
  const shown = shownStrikes(es);
  for (const o of p.orders) {
    const why = orderProblem(es, s, o, p.orders, shown);
    if (why !== null) return why;
    if (o.kind === "e" && s.fall <= 0) return "There is no food to eat.";
  }
  const dim = lightProblem(es, s, p.light ?? [], shown);
  if (dim !== null) return dim;
  if (p.spend.length === 0) return null;
  if (new Set(p.spend).size !== p.spend.length) return "A card is named twice to give up.";
  const held = new Set<number | null>(es.enc.piles.hand.map((h) => h.uid as number));
  // What is over already needs no turn played out to say so.
  if (p.spend.length <= handExtra(es) && p.spend.every((uid) => held.has(uid))) return null;
  const { extra, comes } = handThen(es, s, p.orders);
  const missing = p.spend.find((uid) => !held.has(uid) && !comes.includes(uid));
  if (missing !== undefined) return `Card ${missing} is not in your hand to give up.`;
  return p.spend.length <= extra ? null : extra === 0 ? "Your hand will be within its limit: there is nothing to give up." : `Your hand will be ${extra} over its limit: name at most ${extra} to give up.`;
}

// ---- plans: the orders the game proposes and the search starts from ---------------------------------------------------------------

type Plan = ReadonlyMap<number, Order>;
type Floor = { readonly es: EncSim; readonly s: FallState; readonly ready: readonly Follower[]; readonly rest: readonly Follower[]; readonly strikes: readonly ShownStrike[] };

function readFloor(es: EncSim, s: FallState): Floor {
  const all = floorOf(s);
  const can = all.filter((f) => ready(es, s, f));
  return {
    es,
    s,
    ready: can,
    rest: all.filter((f) => !can.includes(f) && (!f.tapped || canStillGuard(es, s, f))),
    // A guard goes before the worst as it is, and what is halved is then one that no guard stops.
    strikes: worstFirst(wholeStrikes(es, s)),
  };
}
/** The strikes a guard can stand before, the worst first. A dark strike has no number: it is guarded as if it were the worst. */
const worstFirst = (strikes: readonly ShownStrike[]): readonly ShownStrike[] =>
  strikes.filter((x) => x.hidden === true || (x.amount > 0 && !x.flags.includes("squeeze"))).sort((a, b) => (b.hidden === true ? Infinity : b.amount) - (a.hidden === true ? Infinity : a.amount));
/** The floor with the strikes that come of these orders. */
const under = (fl: Floor, plan: Plan): Floor => (ownHeeds(fl.es, fl.s) ? { ...fl, strikes: worstFirst(strikesOn(fl.es, fl.s, [...plan.values()])) } : fl);

/** What a strike in the dark is taken to be when a guard is set before it, and how much more than its body a young one is worth keeping. */
const DARK = 12;
const YOUNG = 3;

/** What a plan of a hunter of several bodies aims at first: each of the parts, and null for its own body and then whoever has least health. */
const aims = (es: EncSim, s: FallState): readonly (number | null)[] => [null, ...partsOf(es, s).map((e) => e.uid as number)];
/** A plan's strikers sent at one body of the hunter: the hardest first, as many as fell it, and the rest wherever a strike with no aim goes. */
function aimed(fl: Floor, plan: Plan, at: number | null): Plan {
  const { es, s } = fl;
  const part = partsOf(es, s).find((e) => (e.uid as number) === at);
  if (part === undefined) return plan;
  const out = new Map(plan);
  let left = part.hp;
  const strikers = fl.ready.filter((f) => plan.get(f.id)?.kind === "s").sort((a, b) => powerOf(es, s, b) - powerOf(es, s, a));
  for (const f of strikers) {
    if (left <= 0) break;
    out.set(f.id, { ...plan.get(f.id)!, at: part.uid as number });
    left -= powerOf(es, s, f) * strikesOf(es, s, f);
  }
  return out;
}

const order = (f: Follower, kind: OrderKind, guards?: StrikeRef): Order => ({ follower: f.id, kind, ...(guards === undefined ? {} : { guards }) });

/** Each of `fs` eats while the fall lasts; the others do `rest`, or nothing. */
function eatWhileFood(fl: Floor, fs: readonly Follower[], rest: OrderKind | null, into: Map<number, Order>): void {
  let food = fl.s.fall;
  for (const f of fs) {
    if (food > 0 && !eatsNothing(fl.es, fl.s, f)) {
      into.set(f.id, order(f, "e"));
      food -= eatsUpTo(fl.es, fl.s);
    } else if (rest !== null) into.set(f.id, order(f, rest));
  }
}

/**
 * The ready followers a careful player strikes with: those with power that no kin kills as it blocks them, each read
 * against the blocks the others leave it; none where every strike would be blocked and no kin sink, since a striker is
 * tapped and guards nothing; and none at a hunter that sleeps, since what the first list says is read as what will come.
 */
function safeStrikers(fl: Floor): readonly Follower[] {
  const { es, s } = fl;
  // Regression (three players by hand, 2026-12-23): the first list woke the Hooded Seal, and it told 32 damage of a hunter that slept.
  if (ownAsleep(es, s)) return [];
  const dies = (f: Follower, b: KinBlock): boolean => {
    const kin = enemyByUid(es, b.kin as EnemyUid);
    return b.why === "kills" || b.why === "trades" || (b.why === "saves" && kin !== null && kinPower(es, s, kin) - staticOf(es, s, f, "shell") >= leftOf(es, s, f));
  };
  let out = ownSends(es, s, fl.ready.filter((f) => powerOf(es, s, f) > 0).sort((a, b) => powerOf(es, s, b) - powerOf(es, s, a)));
  for (;;) {
    const blocks = kinBlocks(es, s, out.map((f) => order(f, "s")));
    const met = new Map(blocks.map((b) => [b.striker, b]));
    const live = out.filter((f) => !met.has(f.id) || !dies(f, met.get(f.id)!));
    if (live.length < out.length) {
      out = live;
      continue;
    }
    return out.some((f) => !met.has(f.id) || has(es, s, f, "through") || met.get(f.id)!.why !== "lives") ? out : [];
  }
}

/** The plans for the ready: strike with what lives and eat with the rest; strike with all; eat first; gulpers strike; hold. */
function orderPlans(fl: Floor): readonly Plan[] {
  const { es, s, ready: can } = fl;
  const safe = new Map(safeStrikers(fl).map((f) => [f.id, order(f, "s")]));
  const strikeAll = new Map(can.map((f) => [f.id, order(f, "s")]));
  const eatFirst = new Map<number, Order>();
  eatWhileFood(fl, can, "s", eatFirst);
  const gorge = new Map(can.filter((f) => gulpOf(es, s, f) > 0).map((f) => [f.id, order(f, "s")]));
  eatWhileFood(fl, can.filter((f) => !gorge.has(f.id)), "s", gorge);
  eatWhileFood(fl, can.filter((f) => !safe.has(f.id)), null, safe);
  const hold = new Map<number, Order>();
  eatWhileFood(fl, can, null, hold);
  return [safe, strikeAll, eatFirst, gorge, hold];
}

/** Everyone on guard over the shown strikes, the biggest follower to the biggest strike, round and round; one that already strikes or eats and can still guard keeps its order. */
function spread(fl: Floor, fs: readonly Follower[], into: Map<number, Order>, strikes: readonly ShownStrike[] = fl.strikes): void {
  if (strikes.length === 0) return;
  [...fs]
    .sort((a, b) => sizeOf(fl.es, fl.s, b) - sizeOf(fl.es, fl.s, a) || a.joined - b.joined)
    .forEach((f, i) => into.set(f.id, { ...order(f, "g"), ...into.get(f.id), guards: strikes[i % strikes.length]!.ref }));
}

/**
 * Guards as a careful player sets them, the biggest strike first. The least of hers that lives through a strike stands
 * before it. Where none does, one is given up for a strike that would take as much health as it is big: the least of them,
 * since a strike stops at its first guard; or the thickest where it goes Through, and then more behind it that live through
 * what is left. A young one counts for more than the 1/1 it is, being the start of a bigger one. Where what gets by would
 * be the end of Maren, no strike is too small for a guard. Where his pack bites whoever bled, every strike of his own is
 * stopped if they all can be, and the pack, which then finds none of her blood, is left alone.
 */
function guardAsWanted(fl: Floor, fs: readonly Follower[], into: Map<number, Order>): void {
  const { es, s } = fl;
  const t = fallTuning(es.game);
  const size = new Map(fs.map((f) => [f.id, sizeOf(es, s, f) + (f.young === null ? 0 : YOUNG)]));
  const least = [...fs].sort((a, b) => size.get(a.id)! - size.get(b.id)! || powerOf(es, s, a) - powerOf(es, s, b) || b.joined - a.joined);
  const set = (all: boolean, strikes = fl.strikes): { readonly guards: ReadonlyMap<number, StrikeRef>; readonly reaches: number } => {
    const free = [...least];
    const guards = new Map<number, StrikeRef>();
    let reaches = 0;
    for (const x of strikes) {
      const goes = x.hidden === true || x.flags.includes("through");
      let left = x.hidden === true ? DARK : x.amount;
      for (let met = 0; left > 0; met++) {
        const thick = goes ? [...free].sort((a, b) => leftOf(es, s, b) - leftOf(es, s, a)) : free;
        const f = free.find((y) => leftOf(es, s, y) > left) ?? (met === 0 || all ? thick.find((y) => all || left >= size.get(y.id)!) : undefined);
        if (f === undefined) break;
        free.splice(free.indexOf(f), 1);
        guards.set(f.id, x.ref);
        left = goes ? Math.max(0, left - leftOf(es, s, f) - throughLoss(t, met)) : 0;
      }
      if (x.hidden !== true) reaches += left;
    }
    return { guards, reaches };
  };
  const dry = ownGoesAt(es, s).her ? null : set(true, fl.strikes.filter((x) => typeof x.ref === "string"));
  const calm = set(false);
  const { guards } = dry?.reaches === 0 ? dry : calm.reaches < es.run.hp ? calm : set(true);
  for (const f of fs) if (guards.has(f.id)) into.set(f.id, { ...order(f, "g"), ...into.get(f.id), guards: guards.get(f.id)! });
}

/** Who of hers may stand before a strike under a plan. One that is gone before the strikes come, eaten or at the end of its last turn, stops nothing: it waits, and another stands there. */
function staying(fl: Floor, plan: Plan): readonly Follower[] {
  const stand = standingThen(fl.es, fl.s, [...plan.values()]);
  return [...fl.ready, ...fl.rest].filter((f) => stand?.has(f.id) !== false && !lastTurn(fl.es, fl.s, f));
}
const freeUnder = (fl: Floor, plan: Plan): readonly Follower[] => {
  const orders = asJoined(fl.s, [...plan.values()]);
  return staying(fl, plan).filter((f) => !plan.has(f.id) || canStillGuard(fl.es, fl.s, f, orders));
};

/** The plan with its guards as they are wanted. */
function guardedPlan(floor: Floor, plan: Plan): Plan {
  const fl = under(floor, plan);
  const over = new Map(plan);
  guardAsWanted(fl, freeUnder(fl, plan), over);
  return over;
}

/** Everyone spread before the strikes a plan leaves, and nobody striking. */
function everyoneGuards(floor: Floor, plan: Plan): Plan {
  const all = new Map<number, Order>();
  spread(under(floor, all), staying(under(floor, plan), all), all);
  return all;
}

/** A plan's guards: none; all against the hunter's biggest strike; as they are wanted; and everyone spread, nobody striking. */
function guardPlans(floor: Floor, plan: Plan): readonly Plan[] {
  const fl = under(floor, plan);
  const wall = new Map(plan);
  spread(fl, freeUnder(fl, plan), wall, fl.strikes.filter((x) => typeof x.ref === "string").slice(0, 1));
  return [plan, wall, guardedPlan(floor, plan), everyoneGuards(floor, plan)];
}

/** Her orders with the guards of one strike in the order they joined, as every plan of the game's puts them. */
const asJoined = (s: FallState, orders: readonly Order[]): readonly Order[] => floorOf(s).flatMap((f) => orders.find((o) => o.follower === f.id) ?? []);
const asText = (s: FallState) => (plan: Plan): string => payloadText({ orders: asJoined(s, [...plan.values()]), spend: [] });

/** The distinct payloads of these that are legal, in order. */
const legal = (es: EncSim, texts: readonly string[]): readonly string[] => [...new Set(texts)].filter((t) => problemOf(es, t) === null);

function seedsOf(es: EncSim): readonly string[] {
  const s = fallOf(es);
  if (s === null) return [NONE];
  const fl = readFloor(es, s);
  // In the dark the menu guards the one strike she is told of; the search weighs guards for all there may be.
  const floors = fl.strikes.some((x) => x.hidden === true) ? [fl, { ...fl, strikes: fl.strikes.flatMap((x) => darkStrikes(es, x)) }] : [fl];
  return legal(es, [NONE, ...floors.flatMap((at) => orderPlans(at).flatMap((o) => aims(es, s).map((to) => aimed(at, o, to))).flatMap((o) => guardPlans(at, o))).map(asText(s))]);
}

/** The payload with cards to give up named, the newest first, while the hand will be over its limit. */
function withSpend(es: EncSim, s: FallState, text: string): string {
  const p = parsePayload(text);
  if ("refused" in p) return text;
  const extra = handExtra(es);
  return extra <= 0 ? text : payloadText({ ...p, spend: es.enc.piles.hand.slice(-extra).map((h) => h.uid as number) });
}

/** The proposed orders first; then every other plan with its guards as wanted, everyone on guard, and none. */
function menuOf(es: EncSim): readonly string[] {
  const s = fallOf(es);
  if (s === null) return [NONE];
  if (stonesWait(s)) return [];
  const fl = readFloor(es, s);
  const plans = orderPlans(fl);
  const guarded = plans.map((o) => guardedPlan(fl, o));
  return legal(es, [...guarded, everyoneGuards(fl, plans[plans.length - 1]!)].map(asText(s)).concat(NONE).map((t) => withSpend(es, s, t)));
}

/** One more order, to any follower the payload leaves waiting; or a strike to guard beside the order of one that can. */
function growOf(es: EncSim, payload: string): readonly string[] {
  const p = parsePayload(payload);
  const s = fallOf(es);
  if ("refused" in p || s === null || problemOf(es, payload) !== null) return [];
  const strikes = ownHeeds(es, s) ? strikesOn(es, s, p.orders, p.light) : shownStrikes(es, p.light);
  const refs = [...new Set(strikes.flatMap((x) => darkStrikes(es, x)).map((x) => x.ref))];
  const parts = partsOf(es, s).map((e) => e.uid as number);
  const more: Order[] = [];
  for (const f of floorOf(s)) {
    const now = p.orders.find((o) => o.follower === f.id && o.kind !== "w");
    if (now === undefined) more.push(order(f, "s"), order(f, "e"), ...refs.map((ref) => order(f, "g", ref)));
    else if (now.guards === undefined && (now.kind === "s" || now.kind === "e")) more.push(...refs.map((ref) => ({ ...now, guards: ref })));
    // Of a hunter of several bodies: at another of them.
    for (const o of [now ?? order(f, "s")]) if (o.kind === "s") more.push(...parts.filter((at) => at !== o.at).map((at) => ({ ...o, at })));
  }
  // A Dazzle she has not placed yet, on each of the strikes.
  const hunter = theHunter(es);
  const lights = hunter === null || foeRead(s, hunter).dazzled <= (p.light?.length ?? 0) ? [] : strikes.flatMap((x) => (typeof x.ref !== "string" || x.hidden === true || p.light?.includes(x.ref) === true ? [] : [[...(p.light ?? []), x.ref]]));
  return legal(es, [...more.map((o) => payloadText({ ...p, orders: asJoined(s, [...p.orders.filter((x) => x.follower !== o.follower), o]) })), ...lights.map((light) => payloadText({ ...p, light }))]).filter((t) => t !== payload);
}

// ---- its words, and reading them ------------------------------------------------------------------------------------------------------

/** What one does, and what several do. */
const VERB: Readonly<Record<OrderKind, readonly [one: string, several: string]>> = {
  s: ["strikes", "strike"],
  g: ["guards", "guard"],
  e: ["eats", "eat"],
  w: ["waits", "wait"],
};

/** A strike of the hunt's in words: "the hunter's strike", "the hunter's second strike", "Squid 3's strike". */
export function strikeName(ref: StrikeRef, es?: EncSim): string {
  if (typeof ref === "string") return `the hunter's ${ref === "h" ? "" : `${nth(Number(ref.slice(1)))} `}strike`;
  return `${es === undefined ? `foe ${ref}` : foeName(ref, es)}'s strike`;
}

function foeName(uid: number, es: EncSim): string {
  const e = enemyByUid(es, uid as EnemyUid);
  return `${e === null ? "Foe" : enemyDef(es.game.content, e.enemy).name} ${uid}`;
}

function nameOf(payload: string, card: (uid: CardUid) => string, fight?: EncSim): string {
  const p = parsePayload(payload);
  if ("refused" in p) return payload;
  const s = fight === undefined ? null : fallOf(fight);
  const who = (id: number): string => {
    const f = s === null ? null : byId(s, id);
    return f === null || fight === undefined ? `follower ${id}` : `${followerName(fight.game, f)} ${id}`;
  };
  // Those that do the same are said together: "Salp 6 and Salp 7 strike". Guards meet a strike one after another, in the
  // order she put them there: "Salp 6, then Moray 9 guard the hunter's strike".
  // Strikers strike in the order they are said, so two with another striker between them are said apart.
  const same: { readonly o: Order; readonly who: string[] }[] = [];
  for (const o of inPlace(p.orders)) {
    const last = same.findLast((x) => x.o.kind === o.kind && (o.kind !== "g" || x.o.guards === o.guards));
    if (last !== undefined && last.o.guards === o.guards && last.o.at === o.at) last.who.push(who(o.follower));
    else same.push({ o, who: [who(o.follower)] });
  }
  const orders = same.map(({ o, who: all }) => {
    const n = all.length > 1 ? 1 : 0;
    const guards = o.guards === undefined ? "" : `${o.kind === "g" ? "" : ` and ${VERB.g[n]}`} ${strikeName(o.guards, fight)}`;
    const each = o.guards !== undefined ? all.join(", then ") : n === 0 ? all[0]! : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
    return `${each} ${VERB[o.kind][n]}${o.at === undefined ? "" : ` at ${fight === undefined ? `foe ${o.at}` : foeName(o.at, fight)}`}${guards}`;
  });
  const parts = [orders.length === 0 ? "all wait" : orders.join(", ")];
  if (p.light !== undefined) parts.push(`halve ${p.light.map((ref) => strikeName(ref, fight)).join(", ")}`);
  if (p.spend.length > 0) parts.push(`give up ${p.spend.map((uid) => card(uid as CardUid)).join(", ")}`);
  return `End turn: ${parts.join("; ")}`;
}

/** The strike `strikeName` names, or why there is none, or null for no strike's name. */
function readStrike(text: string, at: Shown): StrikeRef | { readonly refused: string } | null {
  const m = /^(?:the hunter's (?:([a-z0-9]+) )?|(.+)'s )strike$/i.exec(text);
  if (m === null) return null;
  if (m[2] !== undefined && m[2].toLowerCase() === at.hunter?.name.toLowerCase()) return "h";
  if (m[2] !== undefined) return readWho(m[2], at.kin.map((k) => ({ name: k.name, id: k.uid })), "with the hunt");
  if (m[1] === undefined) return "h";
  const n = readNth(m[1]);
  return n < 1 ? null : n === 1 ? "h" : `h${n}`;
}

/** Those on the screen an order may name. */
type Shown = Pick<FallView, "followers" | "kin" | "hunter">;
/** Who is named: by the number, or by a name that one alone of them has. */
function readWho(text: string, of: readonly { readonly name: string; readonly id: number }[], where: string): number | { readonly refused: string } {
  const number = /^(?:.+ )?(\d+)$/.exec(text)?.[1];
  if (number !== undefined) return Number(number);
  const alike = of.filter((x) => x.name.toLowerCase() === text.toLowerCase());
  if (alike.length === 1) return alike[0]!.id;
  return { refused: alike.length === 0 ? `No ${text} stands ${where}.` : `${alike.length} called ${alike[0]!.name} stand ${where}: say which by its number.` };
}

/** A turn typed in `nameOf`'s words; null where the text is not in them. */
function readNamed(text: string, card: (named: string) => CardUid | null, at: Shown): FallPayload | { readonly refused: string } | null {
  const m = /^end turn:\s*(.+)$/i.exec(text);
  if (m === null) return null;
  const [head = "", ...rest] = m[1]!.split(";").map((x) => x.trim());
  const orders: Order[] = [];
  // Those named so far whose order comes with the last of them.
  let named: number[] = [];
  const all = /^all (strike|eat|guard)( .+)?$/i.exec(head);
  if (all !== null) {
    if (at.followers.length === 0) return { refused: "No follower stands on your floor." };
    named = at.followers.slice(0, -1).map((f) => f.id);
  }
  const said = all === null ? head : `${at.followers.at(-1)!.id} ${all[1]!}${all[2] ?? ""}`;
  for (const part of /^all wait$/i.test(head) ? [] : said.split(/,(?: then\b)?| and (?!guards? )/i).map((x) => x.trim())) {
    const o = /^(.+?)(?: (strike|guard|eat|wait)s?(?: (?:and guards? )?(.+))?)?$/i.exec(part);
    if (o === null) return null;
    const who = readWho(o[1]!, at.followers, "on your floor");
    if (typeof who !== "number") return who;
    named.push(who);
    if (o[2] === undefined) continue;
    const kind = (Object.keys(VERB) as OrderKind[]).find((k) => VERB[k][1] === o[2]!.toLowerCase())!;
    // "at Mouth 4", and then the strike it goes back to guard, if there is one.
    const sent = kind === "s" ? /^at (.+?)(?: and guards? (.+))?$/i.exec(o[3] ?? "") : null;
    const aim = sent === null ? undefined : readWho(sent[1]!, at.kin.map((k) => ({ name: k.name, id: k.uid })), "with the hunt");
    if (typeof aim === "object") return aim;
    const met = sent === null ? o[3] : sent[2];
    const guards = met === undefined ? undefined : readStrike(met, at);
    if (guards === null) return null;
    if (typeof guards === "object") return guards;
    orders.push(...named.map((follower) => ({ follower, kind, ...(aim === undefined ? {} : { at: aim }), ...(guards === undefined ? {} : { guards }) })));
    named = [];
  }
  if (named.length > 0) return null;
  const spend: number[] = [];
  const light: StrikeRef[] = [];
  for (const part of rest) {
    const dim = /^halve (.+)$/i.exec(part);
    if (dim !== null) {
      for (const named of dim[1]!.split(",").map((x) => x.trim())) {
        const ref = readStrike(named, at);
        if (ref === null || typeof ref === "number") return { refused: `"${named}" is not a strike of the hunter's to halve.` };
        if (typeof ref === "object") return ref;
        light.push(ref);
      }
      continue;
    }
    const sp = /^give up (.+)$/i.exec(part);
    if (sp === null) return null;
    for (const named of sp[1]!.split(",").map((x) => x.trim())) {
      const uid = card(named);
      if (uid === null) return { refused: `"${named}" is not a card in your hand to give up.` };
      spend.push(uid as number);
    }
  }
  return { orders, ...(light.length > 0 ? { light } : {}), spend };
}

function readTyped(typed: string, card: (named: string) => CardUid | null, view?: Json): string | { readonly refused: string } | null {
  const w = typed.trim();
  // "end" alone is the orders shown, which the text game knows (protocol names.ts).
  if (/^end( turn)?$/i.test(w)) return null;
  const words = /^end turn:/i.test(w);
  const at: Shown = (view as unknown as FallView | undefined) ?? { followers: [], kin: [], hunter: null };
  const p = words ? readNamed(w, card, at) : parsePayload(w);
  // Of a hunter of several bodies each may be struck at.
  if (p === null) return { refused: `say who does what, as in "End turn: Bosun 1 strikes, Whisk 2 and Rockfish 3 guard the hunter's strike"${at.hunter?.body == null || at.kin[0] === undefined ? "" : `, or "Bosun 1 strikes at ${at.kin[0].name} ${at.kin[0].uid}"`}` };
  if (!("refused" in p)) return payloadText(p);
  return words ? p : null;
}

export const fallEndTurn: EndTurnPayloads = {
  none: () => NONE,
  menu: menuOf,
  ready: true,
  problem: problemOf,
  name: nameOf,
  cards: (payload) => {
    const p = parsePayload(payload);
    return "refused" in p ? [] : p.spend.map((u) => u as CardUid);
  },
  read: readTyped,
  search: { seeds: seedsOf, grow: growOf },
};
