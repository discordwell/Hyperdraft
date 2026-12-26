// On to the floor and off it. Joining, from anywhere and in any way, always happens the same way: the body stands, it does
// what it does as it joins, others hear it, and then a full floor makes room (rules 4): the one whose place she gave it
// goes, or, for one that comes by itself, a ghost or a fry as it came, else the smallest, which may be the newcomer. Who
// would go, the screen reads off the play run ahead (ahead.ts).
//
// A verb changes the floor at once and then says what happened: what answers does so after it, in the queue's order.

import type { EncSim, EnemyId, EnemyState, RunState } from "../../../../../packages/core/src/index.ts";
import { arrivalOrigin, addEnemy, defeatEnemies } from "../../../../../packages/core/src/index.ts";
import { fallRunOf } from "../../state.ts";
import type { Cause, FallState, Follower, Off, ToldOf, Was, Who } from "../../types.ts";
import { FALL_EV } from "../../types.ts";
import { hasSunk } from "../block.ts";
import { cardByUid, cardOf, faceAt, foeOf, holds, owns, wholeCost, wordsOf } from "../data.ts";
import { LOST, TOGETHER } from "../run.ts";
import { HAD, byId, causeOf, floorStatic, foeMark, foeRead, guestsMost, hostOf, isKin, keepLast, keepsakeOf, keepsakeStatic, keptStatic, kinBySize, kinPower, kinSize, lastOf, lentTo, ownStatic, powerOf, sizeOf, smallest, stands, theHunter, topOf, toughnessOf, wasOf, wordsNow, youngNeeds } from "../floor.ts";
import { foeCause, foeGrows, kinRoom, partLoses, ruleCause } from "../foes.ts";
import { ROSE, SANK } from "../ledger.ts";
import { costNow } from "../mana.ts";
import { HOLDER, floorNow, ownEatsDead, ownHears, ownKeeps } from "../own.ts";
import { isPart } from "../parts.ts";
import type { Named } from "../queue.ts";
import { ENDED, SAME, bearerId, firstId, happen, makeRoom, oneThing, tell } from "../queue.ts";
import { fallTuning } from "../tuning.ts";
import { lies, moveCard } from "./card.ts";
import { drop, grow } from "./food.ts";
import { gain } from "./ground.ts";
import { hit } from "./strike.ts";

/** The flag that says this card's follower sank this fight, and as the how-manieth (Whale Fall). */
const SUNK = "sunk ";
/** The cards of the followers that sank this fight and are off the floor now, wherever they lie, the first to sink first. Kept only for her who has a card that reads it. */
export const sunkAway = (es: EncSim, s: FallState): readonly number[] =>
  Object.entries(s.flags)
    .flatMap(([k, n]) => (k.startsWith(SUNK) ? [{ card: Number(k.slice(SUNK.length)), n }] : []))
    .filter(({ card }) => lies(es, card, s) !== "floor")
    .sort((a, b) => a.n - b.n)
    .map(({ card }) => card);

/** What joins: a card by its uid (from the hand or a pile: it leaves it), or a body with none. */
export type Newcomer =
  | { readonly card: number; readonly young?: true }
  | { readonly key: "fry" | "pup" | "ghost" | (string & {}); readonly tier?: number; readonly power: number; readonly toughness: number };
export type JoinOpts = {
  readonly cause: Cause;
  readonly quick?: boolean;
  readonly growth?: number;
  /** Aboard this follower: a guest, which takes no place. */
  readonly host?: number;
  /** Whose place she gave it on a full floor. */
  readonly place?: number;
  readonly until?: number;
  /** What she named as she let the card go, for its own joining lines. */
  readonly named?: Named;
  /** Its body, where it is not the printed one (one that joins again with less toughness). */
  readonly body?: { readonly power: number; readonly toughness: number };
  /** The keepsake that has a hand in what it does as it joins, which the log names. */
  readonly keepsake?: ToldOf["keepsake"];
  /** The food a copy of a young one still needs. */
  readonly needs?: number | null;
  /** Of a copy: the creature it is like, whose guests it has the like of. `grown`: with what they have grown. */
  readonly like?: { readonly of: Follower; readonly grown: boolean };
};

function newBody(id: number, key: string, tier: number, card: number | null, power: number, toughness: number): Follower {
  return {
    id, card, key, tier, joined: 0, power, toughness, growth: 0, damage: 0, pump: { power: 0, toughness: 0 }, isNew: true, tapped: false, quick: false, stood: 0, stung: 0, young: null,
    guests: [], held: [], num: 0, more: 0, clear: false, wake: false, until: null,
  };
}

type Size = { readonly power: number; readonly toughness: number };
/** The body a card would have on her floor, were it to join now with this one: its own words and those of all that stand are in it. `beside`: with this many fry more there. */
export function bodyToJoin(es: EncSim, s: FallState, key: string, tier: number, body: Size, beside = 0): Size {
  const f = newBody(s.nextId, key, tier, null, body.power, body.toughness);
  const then = { ...s, followers: [...s.followers, f, ...Array.from({ length: beside }, (_, i) => newBody(s.nextId + 1 + i, "fry", 0, null, 1, 1))] };
  return { power: powerOf(es, then, f), toughness: toughnessOf(es, then, f) };
}

const without = <T>(xs: T[], x: T): boolean => {
  const i = xs.indexOf(x);
  if (i >= 0) xs.splice(i, 1);
  return i >= 0;
};

/** What a card has grown before it joins: in this fight (`s`), while it was off the floor, and in the fights before it. */
export function grownBefore(run: RunState, s: FallState | null, uid: number): number {
  const at = String(uid);
  return (s?.memo[at]?.growth ?? 0) + (fallRunOf(run).grown?.[at] ?? 0);
}

/** The cards that read how often a card has joined this fight. */
const COUNT_JOINS = ["nautilus", "night_rise", "whale_fall"] as const;
/** How often each card has joined this fight, for her who has what reads it. */
function countJoin(es: EncSim, s: FallState, uid: number): void {
  if (!COUNT_JOINS.some((k) => owns(es.run, k))) return;
  const { timesjoined } = s.ledger;
  timesjoined[String(uid)] = (timesjoined[String(uid)] ?? 0) + 1;
}

/** One more has joined this fight: what the third of them has grown (Mermaid's Purse). Counted and not heard: what the third brings with it as it joins is not to be taken for the third. */
function countThird(es: EncSim, s: FallState): number {
  s.ledger.fight.joins += 1;
  return s.ledger.fight.joins % 3 === 0 ? keepsakeStatic(es, s, "third_grown") : 0;
}

export function join(es: EncSim, s: FallState, who: Newcomer, o: JoinOpts): Follower {
  const id = s.nextId;
  s.nextId += 1;
  let f: Follower;
  let growth = o.growth ?? 0;
  let { keepsake } = o;
  const third = countThird(es, s);
  if (third > 0) {
    growth += third;
    keepsake = keepsakeOf(es, s, "third_grown", third);
  }
  if ("card" in who) {
    const card = cardByUid(es, who.card);
    if (card === null || card.data.kind !== "follower") throw new Error(`card ${who.card} is no follower`);
    const face = faceAt(card.data, card.tier);
    const body = o.body ?? face.body!;
    f = newBody(id, card.key, card.tier, who.card, body.power, body.toughness);
    if (who.young === true) {
      f.power = f.toughness = 1;
      f.young = youngNeeds(es, s, face);
    } else growth += grownBefore(es.run, s, who.card);
    if (lies(es, who.card, s) === "spent") {
      const n = keepsakeStatic(es, s, "fromspent");
      if (n > 0) {
        f.quick = true;
        keepsake = keepsakeOf(es, s, "fromspent", n);
      }
      growth += n;
    }
    moveCard(es, s, who.card, "floor", o.cause);
    countJoin(es, s, who.card);
  } else {
    f = newBody(id, who.key, who.tier ?? 0, null, who.power, who.toughness);
    f.young = o.needs ?? null;
  }
  f.growth = growth;
  if (o.quick === true) f.quick = true;
  if (o.like !== undefined) f.guests = guestsLike(s, o.like.of, o.like.grown, o.until ?? null);
  if (o.until !== undefined) f.until = o.until;
  stand(es, s, f, o.cause, o.host === undefined ? null : byId(s, o.host), o.named, keepsake, o.place);
  return f;
}

/** It is the last to have joined. */
function takesPlace(s: FallState, f: Follower): void {
  s.joins += 1;
  Object.assign(f, { joined: s.joins });
}
/** The body stands, aboard its host or in a place of its own, and has joined. */
function stand(es: EncSim, s: FallState, f: Follower, cause: Cause, host: Follower | null = null, named?: Named, keepsake?: ToldOf["keepsake"], place?: number): void {
  const plain = f.key === "fry" && f.growth === 0;
  takesPlace(s, f);
  if (host === null) s.followers.push(f);
  else host.guests.push(f);
  hadKeywords(es, s, f);
  hasJoined(es, s, f, cause, named, keepsake);
  if (host === null) makeRoom(s, place, plain ? f.id : undefined);
}
/** Siphonophore, practised, has every keyword that stood this fight. */
function hadKeywords(es: EncSim, s: FallState, f: Follower): void {
  if (owns(es.run, "siphonophore")) for (const k of wordsNow(es, f).keywords) s.flags[HAD + k] = 1;
}
function hasJoined(es: EncSim, s: FallState, f: Follower, cause: Cause, named?: Named, keepsake?: ToldOf["keepsake"]): void {
  // "All followers join Quick" (The Night Rise): from her hand, again, off a host's back, or grown up.
  if (s.kept.length > 0 && keptStatic(es, s, "nightrise") > 0) f.quick = true;
  const spot = keepsakeStatic(es, s, "clean_quick");
  if (spot > 0 && s.ledger.last.bled <= spot) f.quick = true;
  const who = { f: f.id };
  tell(es, s, FALL_EV.join, f.id, { who, cause, was: lastOf(es, s, f), ...(keepsake === undefined ? {} : { keepsake }) });
  happen(es, s, { what: "joins", who, n: s.ledger.turn.joined + 1, cause }, { body: f, ...(named === undefined ? {} : { named }) });
}

/** A young one has all it needed: it stands in its whole body, with its words, and joins. */
export function growUp(es: EncSim, s: FallState, f: Follower, cause: Cause): void {
  const card = f.card === null ? null : cardByUid(es, f.card);
  const body = wordsOf(es.game, f.key, f.tier).face?.body;
  // What its body has been given beside the 1/1 it was (his sword) stays with it.
  const more = f.power - 1;
  f.young = null;
  if (body !== undefined) [f.power, f.toughness] = [body.power + more, body.toughness];
  const third = countThird(es, s);
  f.growth += third;
  if (card !== null) {
    f.growth += grownBefore(es.run, s, card.uid);
    countJoin(es, s, card.uid);
  }
  hadKeywords(es, s, f);
  tell(es, s, FALL_EV.grown, f.id, { who: { f: f.id }, cause });
  hasJoined(es, s, f, cause, undefined, third > 0 ? keepsakeOf(es, s, "third_grown", third) : undefined);
}

// ---- off the floor ------------------------------------------------------------------------------------------------------

/** Whether it keeps all it has grown wherever it goes in this fight: by its own word (Sea Cucumber), or by a keepsake's for all of hers (Whale Tooth). */
const keepsAll = (es: EncSim, s: FallState, f: Follower): boolean => ownStatic(es, s, f, "keeps") > 0 || keepsakeStatic(es, s, "all_keep") > 0;
/** What a card keeps of what its body had grown: all of it where it is said to; else what it had been given in her hand, which sinking takes. */
function keepGrowth(es: EncSim, s: FallState, f: Follower, sunk: boolean): void {
  if (f.card === null || f.young !== null) return;
  const at = String(f.card);
  if (keepsAll(es, s, f)) (s.memo[at] ??= {}).growth = f.growth;
  else if (s.memo[at]?.growth !== undefined && (sunk || wordsNow(es, f).on.lifted?.some((l) => l.calls.has("keepgrow")) !== true)) delete s.memo[at]!.growth;
}

/** Takes the body off its place. Its guests come off its back, and swim on once it has gone (`swimOn`). */
function takeOff(es: EncSim, s: FallState, f: Follower, sunk: boolean): readonly Follower[] {
  keepLast(es, s, f);
  keepGrowth(es, s, f, sunk);
  const host = hostOf(s, f);
  without(host === null ? s.followers : host.guests, f);
  const { guests } = f;
  f.guests = [];
  return guests;
}
/** The guests of one that is gone: unhurt, each hears that its host has left, and joins by itself. */
function swimOn(es: EncSim, s: FallState, host: Follower, guests: readonly Follower[], cause: Cause): void {
  for (const g of guests) {
    Object.assign(g, { damage: 0, isNew: true, tapped: host.tapped });
    takesPlace(s, g);
    s.followers.push(g);
    happen(es, s, { what: "hostleaves", who: { f: g.id }, n: host.growth, cause }, { body: g });
    hasJoined(es, s, g, cause);
    makeRoom(s);
  }
}

/** It dies: its card to the spent pile, food for its printed toughness (three at most), its guests swim on, and it sinks and leaves for all who hear. */
export function sink(es: EncSim, s: FallState, f: Follower, cause: Cause): void {
  if (!stands(s, f) || es.enc.outcome !== null) return;
  const ward = cause.key === "room" ? undefined : wardOf(es, s, f);
  if (ward !== undefined) {
    const back = ownStatic(es, s, ward, "ward") >= 2;
    const grows = ownStatic(es, s, ward, "ward_grows");
    f.damage = 0;
    delete f.holes;
    dies(es, s, ward, cause, back ? "hand" : "spent");
    grow(es, s, f, grows, causeOf(ward));
    return;
  }
  if (byHunter(es, cause) && ownKeeps(es, s)) swallowsSunk(es, s, f, cause);
  else dies(es, s, f, cause, "spent");
}
const byHunter = (es: EncSim, cause: Cause): boolean => cause.by === "foe" && cause.id === (theHunter(es) as number | null);

/** The guest that sinks in this one's place: its own; else one that does so for all her followers, which a body with no card, a fry or a ghost, is not worth to it. */
const wardOf = (es: EncSim, s: FallState, f: Follower): Follower | undefined =>
  [...f.guests, ...(f.card === null || !s.followers.includes(f) ? [] : lentTo(es, s, f))].find((g) => ownStatic(es, s, g, "ward") > 0);

function dies(es: EncSim, s: FallState, f: Follower, cause: Cause, to: "spent" | "hand"): void {
  const full = floorStatic(es, s, "fullfood");
  const own = { power: Math.max(0, f.power + f.growth), toughness: Math.max(0, f.toughness + f.growth) };
  const eaten = f.key === "ghost" || s.flags["gape"] === f.id;
  const food = eaten ? 0 : full === 0 ? Math.min(fallTuning(es.game).deathMost, Math.max(0, f.toughness)) : own.toughness + (full >= 2 ? own.power : 0);
  const guests = takeOff(es, s, f, true);
  if (f.card !== null) moveCard(es, s, f.card, to, cause);
  const who = { f: f.id };
  const was = lastOf(es, s, f);
  hasSunk(s, f);
  if (f.card !== null && TOGETHER.includes(f.key)) s.flags[`${LOST}${f.key}`] = 1;
  if (f.card !== null && owns(es.run, "whale_fall")) s.flags[`${SUNK}${f.card}`] = s.ledger.fight.mysunk + 1;
  if (f.card !== null && holds(es.run, "bit_of_amber")) s.ledger.used[`${SANK}${f.card}`] = was.power + was.toughness;
  tell(es, s, FALL_EV.sink, food, { who, cause, was });
  drop(es, s, food, causeOf(f));
  if (f.key === "fry" && (s.flags["turn.bloom"] ?? 0) > 0) hit(es, s, "hunter", s.flags["turn.bloom"]!, { by: "rule", key: "bloom" });
  if (s.flags[ENDED] !== 1) for (const x of s.sources) if (wordsOf(es.game, cardByUid(es, x.card)?.key ?? "", 0).statics?.["ribs"] !== undefined) gain(es, s, 1, { by: "card", key: cardByUid(es, x.card)!.key, id: x.card });
  happen(es, s, { what: "sinks", who, n: s.ledger.fight.mysunk + 1, cause, was }, { body: f });
  happen(es, s, { what: "leaves", who, n: f.growth, cause, was }, { body: f });
  const next = s.flags[SAVES] ?? 0;
  if (next > 0 && f.key !== "immortal_jelly") {
    delete s.flags[SAVES];
    comeBack(es, s, f, cause);
  }
  swimOn(es, s, f, guests, cause);
  if (to === "spent" && byHunter(es, cause)) ownHears(es, s, "sank", f);
}

/**
 * The hunter `by` swallows it, `n` toughness, with whoever is aboard. It has not sunk: it leaves no food, and its card lies in
 * no pile of hers until the fight is over.
 */
export function takenWhole(es: EncSim, s: FallState, f: Follower, by: Who, n: number, cause: Cause): void {
  takeOff(es, s, f, false);
  const who = { f: f.id };
  const was = lastOf(es, s, f);
  tell(es, s, FALL_EV.swallowed, n, { who, foe: by, cause, was });
  happen(es, s, { what: "leaves", who, n: f.growth, cause, was }, { body: f });
  ownHears(es, s, "swallowed", n, f);
}

// ---- held by the hunter, and out of it again: in Auntie Glim's mouth, in the Lancetfish --------------------------------------

/** The one of hers she had before the fight, by the uid of its card, or less than 0 for one that is no card in the deck: its number on the floor, with a minus. */
const FIRST_HELD = "own.first";
/**
 * The card of this key is held as the fight opens, where she has one: it lies in no pile of hers. `always`: where her deck
 * has none, the hunter holds one that is no card, since the story says it does.
 */
export function heldAtFirst(es: EncSim, s: FallState, key: string, by: Who, always = false): void {
  const uid = [...es.enc.piles.unseen, ...es.enc.piles.window].find((c) => cardByUid(es, c)?.key === key);
  const card = uid === undefined ? null : cardByUid(es, uid);
  if (uid === undefined || card === null) {
    if (!always) return;
    const own = faceAt(cardOf(es.game, key)!, 0).body!;
    s.flags[FIRST_HELD] = -s.nextId;
    (s.mouth ??= []).push(newBody(s.nextId, key, 0, null, own.power, own.toughness));
    s.nextId += 1;
    return;
  }
  const body = faceAt(card.data, card.tier).body!;
  (s.mouth ??= []).push(newBody(s.nextId, card.key, card.tier, uid, body.power, body.toughness));
  s.nextId += 1;
  s.flags[FIRST_HELD] = uid;
  moveCard(es, s, uid, "floor");
  tell(es, s, FALL_EV.mouth, 1, { who: { c: uid }, foe: by, cause: ruleCause("own") });
}
/** It is held as it is, with whoever is aboard: it has left the floor, and has not sunk. */
function held(es: EncSim, s: FallState, f: Follower, cause: Cause): { readonly who: Who; readonly cause: Cause; readonly was: Was } {
  f.guests = [...takeOff(es, s, f, false)];
  (s.mouth ??= []).push(f);
  return { who: { f: f.id }, cause, was: lastOf(es, s, f) };
}
/** It has struck her, and is in her mouth. */
export function goesIn(es: EncSim, s: FallState, who: Follower, by: Who): void {
  if (!stands(s, who) || es.enc.outcome !== null) return;
  const f = topOf(s, who);
  const own = held(es, s, f, ruleCause("own"));
  tell(es, s, FALL_EV.mouth, s.mouth!.length, { ...own, foe: by });
  oneThing(es, s, () => happen(es, s, { what: "leaves", n: f.growth, ...own }, { body: f }));
}
/** The hunter would have sunk it, and has swallowed it: it leaves no food. */
function swallowsSunk(es: EncSim, s: FallState, f: Follower, cause: Cause): void {
  const own = held(es, s, f, cause);
  tell(es, s, FALL_EV.swallowed, own.was.toughness, { ...own, foe: { e: cause.id! } });
  happen(es, s, { what: "leaves", n: f.growth, ...own }, { body: f });
}
/** Those that come out as her light does: all but the one she had before the fight. */
export const willSwimOut = (s: FallState): readonly Follower[] => (s.mouth ?? []).filter((f) => (f.card ?? -f.id) !== s.flags[FIRST_HELD]);
/** Her light is out: all who struck her join again, in the order they went in, unhurt and with all they had grown. */
export function swimOut(es: EncSim, s: FallState, by: Who): void {
  const out = willSwimOut(s);
  tell(es, s, FALL_EV.lightOut, out.length, { who: by, cause: ruleCause("own") });
  for (const f of out) letGo(es, s, f);
}
/** She lets go of the one she had before the fight: it joins, whole. */
export function letsGoFirst(es: EncSim, s: FallState, by: Who, n: number): void {
  const f = (s.mouth ?? []).find((x) => (x.card ?? -x.id) === s.flags[FIRST_HELD]);
  tell(es, s, FALL_EV.letsGo, n, { who: by, cause: ruleCause("own") });
  if (f !== undefined) letGo(es, s, f);
}
/** The hunter `by` lets go of the biggest it holds, of two the same the first it swallowed. */
export function frees(es: EncSim, s: FallState, by: Who): void {
  const size = (f: Follower): number => sizeOf(es, s, f);
  const f = (s.mouth ?? []).reduce<Follower | null>((a, b) => (a === null || size(b) > size(a) ? b : a), null);
  if (f === null) return;
  tell(es, s, FALL_EV.frees, s.mouth!.length - 1, { who: { f: f.id }, foe: by, cause: ruleCause("own"), was: lastOf(es, s, f) });
  letGo(es, s, f);
}
/** It is held no more: it joins again, unhurt and with all it had grown, its guests still aboard. */
function letGo(es: EncSim, s: FallState, f: Follower): void {
  without(s.mouth!, f);
  oneThing(es, s, () => {
    const n: Follower = { ...newBody(s.nextId, f.key, f.tier, f.card, f.power, f.toughness), young: f.young, quick: f.quick, until: f.until, guests: f.guests, growth: f.growth };
    s.nextId += 1;
    if (f.card !== null) countJoin(es, s, f.card);
    sameBearer(s, f, n);
    stand(es, s, n, ruleCause("own"));
  });
}

/**
 * The hunter `by` eats the smallest creature there is, hers or a kin; of two the same a kin, and then the last to have joined.
 * It sinks and leaves no food. Returns its power, or null where there is nothing to eat.
 */
export function eatsSmallest(es: EncSim, s: FallState, by: EnemyState): number | null {
  const cause = foeCause(es, by.uid);
  const foe = { e: by.uid as number };
  const f = smallest(es, s);
  const kin = kinBySize(es, s).at(-1);
  if (kin !== undefined && (f === null || kinSize(es, s, kin) <= sizeOf(es, s, f))) {
    const n = kinPower(es, s, kin);
    const who = { e: kin.uid as number };
    tell(es, s, FALL_EV.meal, n, { who, foe, cause, was: wasOf(es, s, who) });
    oneThing(es, s, () => sinkKin(es, s, kin, cause, true));
    return n;
  }
  if (f === null) return null;
  // One that sinks in its host's place is what he gets.
  const it = wardOf(es, s, f) ?? f;
  const was = { ...wasOf(es, s, { f: f.id }), ...(it === f ? {} : { key: it.key, power: Math.max(0, it.power + it.growth), toughness: it.toughness + it.growth }) };
  tell(es, s, FALL_EV.meal, was.power, { who: { f: it.id }, foe, cause, was });
  oneThing(es, s, () => {
    s.flags["gape"] = it.id;
    sink(es, s, f, cause);
    delete s.flags["gape"];
  });
  return was.power;
}

/** The next follower that sinks joins again (the practised Immortal Jelly's flag). */
export const SAVES = "savenext";

/** The flag of a follower that joined for this turn alone, by its id (Firefly Squid). */
export const RAISED = "turn.raised ";
/** Whether it leaves as this turn of hers ends, before the hunt strikes: a copy in the ink on its last turn, or one that joined for this turn alone. */
export const lastTurn = (es: EncSim, s: FallState, f: Follower): boolean => (f.until !== null && f.until <= es.enc.turn) || s.flags[`${RAISED}${f.id}`] === 1;
/** Those that joined for this turn alone sink, one after another. */
export function sinkRaised(es: EncSim, s: FallState, cause: Cause): void {
  for (const f of [...s.followers]) if (s.flags[`${RAISED}${f.id}`] === 1) oneThing(es, s, () => sink(es, s, f, cause));
}

/** A kin with nothing left: food for the body it came with, and it is off the board. `eaten`: whole, so it leaves none. */
export function sinkKin(es: EncSim, s: FallState, e: EnemyState, cause: Cause, eaten = false): void {
  if (es.enc.outcome !== null || !es.enc.enemies.includes(e)) return;
  const was = keepLast(es, s, e);
  const printed = e.maxHp - foeRead(s, e.uid).growth;
  const food = eaten || ownEatsDead(es, s) ? 0 : Math.min(fallTuning(es.game).deathMost, Math.max(1, printed));
  const who = { e: e.uid as number };
  defeatEnemies(es, [e.uid], "killed");
  tell(es, s, FALL_EV.sink, food, { who, cause, was });
  drop(es, s, food, cause, false);
  happen(es, s, { what: "sinks", who, n: s.ledger.fight.mysunk, cause, was }, { body: e });
  if (!eaten) ownHears(es, s, "kinSank", who, was);
}

/** Back to her hand. One with no card is gone. Returns whether anything left. */
export function lift(es: EncSim, s: FallState, who: Follower, cause: Cause, off?: Omit<Off, "from"> & Partial<Off>): boolean {
  if (!stands(s, who) || es.enc.outcome !== null) return false;
  const f = topOf(s, who);
  const guests = takeOff(es, s, f, false);
  if (f.card !== null) {
    moveCard(es, s, f.card, "hand", cause);
    if (off !== undefined && off.n > 0) cheaper(es, s, f.card, off);
  }
  goes(es, s, f, cause);
  if (f.card !== null) happen(es, s, { what: "lifted", who: { f: f.id }, n: 1, cause }, { body: f });
  swimOn(es, s, f, guests, cause);
  return true;
}
/** Marks a card that has risen this turn, by its uid: by its own Rise it goes once a turn. */
export const ROSE_NOW = "turn.rose ";
/** It rises: back to her hand, and its card costs less from then on. */
export function rise(es: EncSim, s: FallState, who: Follower, cause: Cause): void {
  const f = topOf(s, who);
  if (f.card === null || !stands(s, f) || es.enc.outcome !== null) return;
  const memo = (s.memo[String(f.card)] ??= {});
  memo.rose = (memo.rose ?? 0) + 1;
  if (fallTuning(es.game).likes.rise !== 0) s.flags[ROSE] = (s.flags[ROSE] ?? 0) + 1;
  tell(es, s, FALL_EV.rise, wholeCost(costNow(es, s, f.card)), { who: { f: f.id }, cause });
  lift(es, s, f, cause);
}
function goes(es: EncSim, s: FallState, f: Follower, cause: Cause): void {
  const who = { f: f.id };
  const was = lastOf(es, s, f);
  tell(es, s, FALL_EV.leave, f.id, { who, cause, was });
  happen(es, s, { what: "leaves", who, n: f.growth, cause, was }, { body: f });
}
/** A card costs this much less from a turn to a turn, or until it is cast; each that says so counts for its own turns. */
export function cheaper(es: EncSim, s: FallState, card: number, off: Omit<Off, "from"> & Partial<Off>): void {
  const memo = (s.memo[String(card)] ??= {});
  const { turn } = es.enc;
  memo.off = [...(memo.off ?? []).filter((x) => x.until === null || x.until >= turn), { from: turn, ...off }];
}

/** Leaves and joins again: new, unhurt, its guests still aboard, as young as it was. `growth`: with all it had grown. */
export function rejoin(es: EncSim, s: FallState, who: Follower, o: { readonly cause: Cause; readonly growth?: boolean }): Follower | null {
  if (!stands(s, who)) return null;
  const f = topOf(s, who);
  const guests = takeOff(es, s, f, false);
  const n = { ...newBody(s.nextId, f.key, f.tier, f.card, f.power, f.toughness), young: f.young, quick: f.quick, until: f.until, guests: [...guests] };
  s.nextId += 1;
  n.growth = o.growth === true || keepsAll(es, s, f) ? f.growth : f.card === null || f.young !== null ? 0 : (s.memo[String(f.card)]?.growth ?? 0);
  if (f.card !== null) countJoin(es, s, f.card);
  sameBearer(s, f, n);
  // It does what it was told as her turn ended all the same.
  s.orders = s.orders.map((x) => (x.follower === f.id ? { ...x, follower: n.id } : x));
  if (s.flags[HOLDER] === f.id) s.flags[HOLDER] = n.id;
  goes(es, s, f, o.cause);
  stand(es, s, n, o.cause);
  return n;
}
/**
 * One that sank joins again: its card from the spent pile, whole, whatever its body had come to; with no card, a body like
 * it. `off`: its power and toughness are the body's that sank, and this much off.
 */
export function comeBack(es: EncSim, s: FallState, f: Follower, cause: Cause, off: readonly [power: number, toughness: number] = [0, 0]): Follower | null {
  if (stands(s, f)) return null;
  const body = { power: f.power + off[0], toughness: f.toughness + off[1] };
  if (f.card !== null) return lies(es, f.card, s) === "spent" ? join(es, s, { card: f.card }, { cause, ...(off[0] === 0 && off[1] === 0 ? {} : { body }) }) : null;
  sameBearer(s, f, { id: s.nextId });
  return join(es, s, { key: f.key, tier: f.tier, ...body }, { cause, needs: f.young });
}
/**
 * One with no card that joins again is the same one for what happens so often a turn or once a fight: with a card, the
 * card says so. A line of its that still waits counts for it too, so it is known by its first id, not by a copy of its counts.
 */
function sameBearer(s: FallState, was: Follower, now: { readonly id: number }): void {
  if (was.card !== null) return;
  const first = firstId(s, was);
  s.flags[`${SAME}${now.id}`] = first;
  // Its first id is known for this turn; what it has done for the fight goes with it.
  const end = `@f${first}`;
  for (const k of [...s.ledger.spent]) if (k.endsWith(end)) s.ledger.spent.push(`${k.slice(0, -end.length)}@f${now.id}`);
}

// ---- a full floor -------------------------------------------------------------------------------------------------------

/**
 * Who makes room on a floor as it stands: the one whose place she gave away (`place`), while it still stands there; else a
 * ghost or a fry that has not grown, before any card of hers; else the newcomer, where it is a fry that came as a 1/1 (`plain`),
 * though a keepsake made it grow as it joined; else the smallest. Of two the same a fry goes, and of those the last to join.
 * Null while there is room.
 */
export function whoMakesRoom(es: EncSim, s: FallState, place: string | null = null, plain: number | null = null): Follower | null {
  if (s.followers.length <= floorNow(es, s)) return null;
  const given = s.followers.find((f) => bearerId(s, f) === place), least = leastFirst(es, s)[0]!;
  return given ?? (asItCame(least) ? least : (s.followers.find((f) => f.id === plain) ?? least));
}
type Goer = { readonly f: Follower; readonly small: boolean; readonly size: number };
/** A ghost or a fry as it came: it is no card of hers, and nothing was spent on it. */
const asItCame = (f: Follower): boolean => (f.key === "ghost" || f.key === "fry") && f.growth === 0 && f.guests.length === 0;
/** Hers in the order they would make room: the first goes where nobody is asked. */
export const leastFirst = (es: EncSim, s: FallState): readonly Follower[] =>
  s.followers
    .map((f): Goer => ({ f, small: asItCame(f), size: sizeOf(es, s, f) }))
    .sort((a, b) => Number(b.small) - Number(a.small) || a.size - b.size || Number(b.f.key === "fry") - Number(a.f.key === "fry") || b.f.joined - a.f.joined)
    .map((g) => g.f);

// ---- guests, copies and kin that change sides ---------------------------------------------------------------------------

/** Puts one that stands by itself aboard another, where there is room for a guest. */
export function board(es: EncSim, s: FallState, f: Follower, on: Follower): boolean {
  const host = topOf(s, on);
  if (host === f || !s.followers.includes(f) || !stands(s, host) || host.guests.length >= guestsMost(es, s, host)) return false;
  aboard(s, host, f);
  return true;
}
/** One that stood by itself is part of another: what is said of the whole creature is the host's now, its damage, its Sting and what it may do this turn. */
function aboard(s: FallState, host: Follower, f: Follower): void {
  without(s.followers, f);
  host.guests.push(f, ...f.guests);
  host.damage += f.damage;
  if (f.holes !== undefined) host.holes = (host.holes ?? 0) + f.holes;
  host.stung += f.stung;
  host.more += f.more;
  host.clear ||= f.clear;
  host.wake ||= f.wake;
  Object.assign(f, { guests: [], damage: 0, stung: 0, more: 0 });
  delete f.holes;
}
/** Several become one: one place, all their bodies, all they do. */
export function fuse(es: EncSim, s: FallState, all: readonly Follower[], cause: Cause): void {
  const [host, ...rest] = all.map((f) => topOf(s, f)).filter((f, i, xs) => xs.indexOf(f) === i && s.followers.includes(f));
  if (host === undefined) return;
  for (const f of rest) {
    aboard(s, host, f);
    host.isNew &&= f.isNew;
    host.tapped ||= f.tapped;
  }
  if (rest.length > 0) tell(es, s, FALL_EV.fused, 1 + host.guests.length, { who: { f: host.id }, cause });
}

/** A copy of a creature joins: everything it has but its card, the like of its guests aboard. `alone`: of this body without them. */
export function copy(es: EncSim, s: FallState, f: Follower, cause: Cause, o: { readonly growth?: boolean; readonly until?: number; readonly alone?: boolean } = {}): Follower {
  const grown = o.growth === true;
  return join(es, s, { key: f.key, tier: f.tier, power: f.power, toughness: f.toughness }, { cause, needs: f.young, growth: grown ? f.growth : 0, ...(o.alone === true ? {} : { like: { of: f, grown } }), ...(o.until === undefined ? {} : { until: o.until }) });
}
/** The like of a creature's guests, for a copy of it to carry: bodies with no card. `grown`: with what they have grown. `until`: they stay no longer than the copy. */
export function guestsLike(s: FallState, of: Follower, grown: boolean, until: number | null = null): Follower[] {
  return of.guests.map((g) => {
    const like = newBody(s.nextId, g.key, g.tier, null, g.power, g.toughness);
    s.nextId += 1;
    takesPlace(s, like);
    return Object.assign(like, { young: g.young, growth: grown ? g.growth : 0, until });
  });
}

/** What a kin is as a body of hers: the body it came with, and what it has eaten. */
const kinBody = (es: EncSim, s: FallState, e: EnemyState): { readonly power: number; readonly toughness: number; readonly growth: number } => {
  const { growth } = foeRead(s, e.uid);
  return { power: foeOf(es.game, e.enemy)?.power ?? 0, toughness: e.maxHp - growth, growth };
};
/** A kin comes over: it stands with her, a follower like any other. */
export function turnKin(es: EncSim, s: FallState, e: EnemyState, cause: Cause, o: { readonly quick?: boolean } = {}): Follower | null {
  if (!isKin(es, e) || !es.enc.enemies.includes(e)) return null;
  const { growth, ...body } = kinBody(es, s, e);
  taken(es, s, e, cause);
  return join(es, s, { key: e.enemy, ...body }, { cause, growth, ...o });
}

/** A kin inside one of hers, by the follower's id: its content id and what it had grown. A flag, since it is on no floor and in no pile. */
const SWALLOWED = "swallowed ";
/** It swallows a kin whole, and grows by its power. */
export function swallow(es: EncSim, s: FallState, f: Follower, e: EnemyState): number {
  if (!isKin(es, e) || !es.enc.enemies.includes(e)) return 0;
  const power = kinPower(es, s, e);
  s.flags[`${SWALLOWED}${f.id} ${e.enemy}`] = foeRead(s, e.uid).growth;
  tell(es, s, FALL_EV.swallows, power, { who: { f: f.id }, foe: { e: e.uid as number }, cause: causeOf(f) });
  taken(es, s, e, causeOf(f));
  return power;
}
/** A kin is off the board, and has not sunk. Of a part of the hunter what health it had is off all the hunter has. */
function taken(es: EncSim, s: FallState, e: EnemyState, cause: Cause): void {
  const part = isPart(s, e) ? e.hp : 0;
  defeatEnemies(es, [e.uid], "taken");
  partLoses(es, s, part, cause);
}
/** The kin it has inside, with the body each came with and what it had grown. */
export function swallowed(es: EncSim, s: FallState, f: Follower): readonly { readonly enemy: EnemyId; readonly power: number; readonly toughness: number; readonly growth: number }[] {
  const start = `${SWALLOWED}${f.id} `;
  return Object.entries(s.flags).flatMap(([k, growth]) => {
    if (!k.startsWith(start)) return [];
    const enemy = k.slice(start.length) as EnemyId;
    const hp = es.game.content.enemies[enemy]?.hp;
    return [{ enemy, power: foeOf(es.game, enemy)?.power ?? 0, toughness: typeof hp === "number" ? hp : 1, growth }];
  });
}
/** What it swallowed is out again: on the hunt's side, or on hers. */
export function spit(es: EncSim, s: FallState, f: Follower, cause: Cause, mine: boolean): void {
  for (const { enemy, power, toughness, growth } of swallowed(es, s, f)) {
    delete s.flags[`${SWALLOWED}${f.id} ${enemy}`];
    if (mine) {
      join(es, s, { key: enemy, power, toughness }, { cause, growth });
      continue;
    }
    // Regression (random fights, 2026-12-23): a seventh came out among six, which the hunt's own arrivals never do. It is gone then.
    if (s.risen || !kinRoom(es)) continue;
    const uid = addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), cast: null, ownStep: null, from: null });
    foeMark(s, uid);
    if (growth > 0) foeGrows(es, s, uid, growth);
  }
}

