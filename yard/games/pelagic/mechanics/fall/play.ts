// What she does in her turn, as core asks for it: each card's ways to be played (`plays`), what a card does (`cardOp`)
// and where it goes (`playedTo`), and the acts that are no card's (`acts`): a follower's Act, the ink, the stones'
// colours (rules 3, 6, 8, 9). The texts of what a play names are mechanics/how.ts's.
//
// `menu` lists the ways a good player would weigh, the likeliest first; `problem` takes every legal one. While the stones
// wait for their colours nothing else is legal.
//
// A trick is heard as it is played, before it does anything ("when you play a trick" comes first); its own line is then
// done whole, and what that set off comes after.

import type { Acts, CardFace, CardUid, EncSim, EnemyUid, Mechanic, PlayedTo, Plays, PlayWay } from "../../../../packages/core/src/index.ts";
import { enemyByUid, toDiscard } from "../../../../packages/core/src/index.ts";
import { ARM } from "../../content/keys.ts";
import { actText, howText, isRefused, parseAct, parseHow } from "../how.ts";
import type { Ask, Cause, Colour, Face, FallAct, FallCard, FallState, Follower, How, Thing, Way } from "../types.ts";
import { COLOURS, FALL_EV, PLAY } from "../types.ts";
import { hardestStrike } from "./block.ts";
import { cardByUid, cardOf, faceAt, wholeCost, wordsOf, youngOf } from "./data.ts";
import { PULLEY, allMine, biggest, byId, bySize, cardsOwn, causeOf, floorStatic, floorSum, guestsMost, has, isFoe, isFollower, isKin, keepsakeOf, keepsakeStatic, keptStatic, kinBySize, ready, sizeOf, smallest, sourcesOf, stands, theHunter, topOf, wordsNow } from "./floor.ts";
import type { Aim, Body, CardLine, CardRef, PlaceRef, Words } from "./lines.ts";
import { Ctx, exprOf } from "./lines.ts";
import { CAST, castColours, costFree, costNow, pay, payProblem } from "./mana.ts";
import { PLACELESS, floorNow, ownHears } from "./own.ts";
import type { Named } from "./queue.ts";
import { NOTHING_NAMED, THRICE, atOnce, firstId, happen, oneThing, tell } from "./queue.ts";
import { castOnce } from "./run.ts";
import { seen } from "./stand.ts";
import { actWords, playWords } from "./say.ts";
import { LOOKED, costOf, dearest, handOf, homeOf, kindOf, lies, looked, moveCard, moved, spentOf } from "./verbs/card.ts";
import { lay } from "./verbs/ground.ts";
import { FREE, INKED, NEXT_FREE, PLAYED, SAILS, armSpared } from "./verbs/index.ts";
import { ROSE_NOW, cheaper, copy, join, leastFirst, rise } from "./verbs/join.ts";
import { dazzle } from "./verbs/mark.ts";
import { hit } from "./verbs/strike.ts";
import { fallTuning } from "./tuning.ts";

const WAITS = "choose your stones' colours first";
const waits = (s: FallState): boolean => s.stones.colours === null;

// ---- what she names ---------------------------------------------------------------------------------------------------------

type Pick = { readonly target: number | null; readonly things: readonly Thing[] };
const NO_PICK: Pick = { target: null, things: [] };

/** A named thing as the lines hold it, or null for one that is not there. */
function thingOf(es: EncSim, s: FallState, x: Thing): Aim | null {
  if (x.t === "p") return { place: x.id };
  if (x.t === "f") return s.followers.find((f) => f.id === x.id) ?? null;
  if (x.t === "s") return s.sources.some((l) => l.card === x.id) ? { uid: x.id } : null;
  return es.run.deck[x.id as CardUid] === undefined ? null : { uid: x.id };
}
function namedOf(es: EncSim, s: FallState, p: Pick): Named {
  const foe = p.target === null ? null : enemyByUid(es, p.target as EnemyUid);
  const aims = [...(foe === null ? [] : [foe]), ...p.things.flatMap((x) => thingOf(es, s, x) ?? [])];
  return aims.length === 0 ? NOTHING_NAMED : { aim: aims[0]!, aims, picked: aims.length };
}

const WANTS: Readonly<Record<Ask["of"], string>> = {
  foe: "a foe", kin: "a kin", mine: "a follower", any: "a creature", spent: "a card in your spent pile", hand: "a card in your hand", sources: "a source you have laid", place: "an empty place on your floor", home: "a card you left at home",
};
const NOBODY_HOME = "you have no card at home";
const isPlace = (x: Aim): x is PlaceRef => "place" in x;
/** Whether an ask takes this one thing. `me`: who asks. */
function takes(es: EncSim, s: FallState, ask: Ask, me: Follower | CardRef, x: Aim, t: Thing["t"] | "e"): boolean {
  if (isPlace(x)) return ask.of === "place" && closable(es, s) > 0 && !(s.signs?.at ?? []).includes(x.place) && x.place <= fallTuning(es.game).floor;
  switch (ask.of) {
    case "place":
      return false;
    case "home":
      if (t !== "c" || !homeOf(es, s).includes((x as CardRef).uid)) return false;
      break;
    case "foe":
      if (t !== "e") return false;
      break;
    case "kin":
      if (!isFoe(x) || !isKin(es, x)) return false;
      break;
    case "mine":
      if (t !== "f" || (isFollower(me) && x === topOf(s, me))) return false;
      break;
    case "any":
      if (t !== "f" && !(isFoe(x) && isKin(es, x))) return false;
      break;
    case "spent":
      if (t !== "c" || lies(es, (x as CardRef).uid, s) !== "spent") return false;
      break;
    case "hand":
      if (t !== "c" || lies(es, (x as CardRef).uid, s) !== "hand" || (!isFollower(me) && (x as CardRef).uid === me.uid)) return false;
      break;
    case "sources":
      if (t !== "s") return false;
      break;
  }
  if (isFoe(x) && x.hp <= 0) return false;
  if (ask.that === undefined) return true;
  const c = new Ctx(es, s, { by: "rule", key: "ask" });
  c.me = me;
  c.it = x;
  return Boolean(exprOf(ask.that)(c));
}
/** Why these are not what it asks for, or null. `least`: how many it cannot do without. */
function askProblem(es: EncSim, s: FallState, ask: Ask | undefined, me: Follower | CardRef, p: Pick, least: number): string | null {
  const n = (p.target === null ? 0 : 1) + p.things.length;
  if (ask === undefined) return n === 0 ? null : "it asks for nothing";
  if (n < least) return ask.of === "home" && homeOf(es, s).length === 0 ? NOBODY_HOME : `it wants ${WANTS[ask.of]}`;
  if (ask.most !== "any" && n > ask.most) return `it takes ${ask.most} at most`;
  if (ask.of === "place" && n > closable(es, s)) return closable(es, s) === 0 ? noneCloses(es, s) : `only ${closable(es, s)} of your places can close`;
  if (p.target !== null) {
    const foe = enemyByUid(es, p.target as EnemyUid);
    if (foe === null || !takes(es, s, ask, me, foe, "e")) return `it wants ${WANTS[ask.of]}`;
  }
  for (const x of p.things) {
    const thing = thingOf(es, s, x);
    if (thing === null || !takes(es, s, ask, me, thing, x.t)) return `it wants ${WANTS[ask.of]}`;
  }
  return null;
}

/** All that an ask would take, one by one: foes the hunter first, followers the biggest first, cards the dearest first. */
function each(es: EncSim, s: FallState, ask: Ask, me: Follower | CardRef): readonly Pick[] {
  const foes = (): Pick[] => es.enc.enemies.filter((e) => takes(es, s, ask, me, e, "e")).map((e) => ({ target: e.uid, things: [] }));
  const thing = (t: Thing["t"], ids: readonly number[]): Pick[] => ids.flatMap((id) => (takes(es, s, ask, me, thingOf(es, s, { t, id })!, t) ? [{ target: null, things: [{ t, id }] }] : []));
  const mine = (): Pick[] => thing("f", eachBySize(es, s).map((f) => f.id));
  const cards = (uids: readonly number[]): Pick[] => thing("c", unlike([...uids].sort((a, b) => costOf(es, b) - costOf(es, a)), (u) => `${es.run.deck[u as CardUid]?.card} ${es.run.deck[u as CardUid]?.tier}`));
  switch (ask.of) {
    case "foe":
    case "kin":
      return foes();
    case "mine":
      return mine();
    case "any":
      return [...foes(), ...mine()];
    case "spent":
      return cards(spentOf(es, s));
    case "hand":
      return cards(es.enc.piles.hand.map((h) => h.uid));
    case "sources":
      return thing("s", s.sources.map((x) => x.card));
    case "home":
      return cards(homeOf(es, s));
    case "place":
      return closesFirst(es, s).slice(0, closable(es, s)).map((x) => ({ target: null, things: [x] }));
  }
}
/**
 * How many of her empty places she can close: all of them but the last place of all, for with none open nobody could ever
 * join, in this fight and in the next.
 */
const closable = (es: EncSim, s: FallState): number => Math.max(0, floorNow(es, s) - Math.max(1, s.followers.length));
const noneCloses = (es: EncSim, s: FallState): string => (s.followers.length >= floorNow(es, s) ? "none of your places is empty" : "your last place stays open");
/** The places whose sign a player would hang first where she does not care which: the last to be taken. */
const closesFirst = (es: EncSim, s: FallState): readonly Thing[] =>
  Array.from({ length: fallTuning(es.game).floor }, (_, i): Thing => ({ t: "p", id: fallTuning(es.game).floor - i })).filter((x) => !(s.signs?.at ?? []).includes(x.id));
/** Her followers, the biggest first, one of each that are alike in every way she could care for. */
const eachBySize = (es: EncSim, s: FallState): readonly Follower[] => unlike(bySize(es, s), looksOf);
/** What tells one of hers from another: a card is itself, and two bodies with none are alike where they are in every way. */
const looksOf = (f: Follower): string => (f.guests.length > 0 || f.card !== null ? String(f.id) : `${f.key} ${f.tier} ${f.power} ${f.toughness} ${f.growth} ${f.damage} ${f.stung} ${f.isNew} ${f.tapped} ${f.quick} ${f.pump.power} ${f.pump.toughness} ${f.more}`);
function unlike<T>(xs: readonly T[], as: (x: T) => string): readonly T[] {
  const seen = new Set<string>();
  return xs.filter((x) => {
    const k = as(x);
    return seen.has(k) ? false : seen.add(k) !== undefined;
  });
}

/** The sets worth weighing for an ask that takes several: the first one, two, three of them by what she would miss least, and all. */
function sets(es: EncSim, s: FallState, ask: Ask, me: Follower | CardRef, least: number): readonly Pick[] {
  const most = Math.min(ask.most === "any" ? 99 : ask.most, ask.of === "place" ? closable(es, s) : 99);
  const ids: readonly Thing[] =
    ask.of === "place"
      ? closesFirst(es, s)
    : ask.of === "mine"
      ? [...s.followers].sort((a, b) => sizeOf(es, s, a) - sizeOf(es, s, b) || b.joined - a.joined).map((f) => ({ t: "f", id: f.id }))
      : ask.of === "sources"
        ? s.sources.map((x) => ({ t: "s", id: x.card }))
        : [...(ask.of === "spent" ? spentOf(es, s) : ask.of === "home" ? homeOf(es, s) : (es.enc.piles.hand.map((h) => h.uid) as readonly number[]))].sort((a, b) => missed(es, s, a) - missed(es, s, b)).map((id) => ({ t: "c", id }));
  const all = ids.filter((x) => takes(es, s, ask, me, thingOf(es, s, x)!, x.t));
  const out: Pick[] = [];
  for (let k = Math.max(1, least); k <= Math.min(all.length, most); k++) out.push({ target: null, things: all.slice(0, k) });
  if (ask.of === "mine" && all.length > 1) {
    // Those with something to do as they join, or as they go: the sets she takes back or sinks for their own sake.
    const f = (x: Thing): Follower => s.followers.find((y) => y.id === x.id)!;
    const does = all.filter((x) => ["joins", "sinks", "leaves", "lifted"].some((w) => wordsNow(es, f(x)).on[w as "joins"]?.some((l) => l.whom === "me") === true));
    const fry = all.filter((x) => f(x).key === "fry");
    const carded = all.filter((x) => f(x).card !== null);
    for (const xs of [does, fry, carded, [...all].reverse().slice(0, Math.max(2, least))]) if (xs.length >= Math.max(1, least) && xs.length <= most) out.push({ target: null, things: xs });
  }
  if (least === 0) out.push(NO_PICK);
  return unlike(out, (p) => p.things.map((x) => `${x.t}${x.id}`).sort().join("."));
}
/** How much she would miss a card of her hand: a source she cannot lay soon least, then what she cannot pay for, then by cost. */
function missed(es: EncSim, s: FallState, uid: number): number {
  // Nothing plays a Silt, so nothing is lost with it.
  if (kindOf(es, uid) === null) return -1;
  if (kindOf(es, uid) === "source") {
    const others = es.enc.piles.hand.filter((h) => h.uid !== uid && kindOf(es, h.uid) === "source").length;
    return sourcesOf(s) >= 5 || others > 1 ? 0 : sourcesOf(s) >= 3 || others === 1 ? 1.5 : 4;
  }
  const cost = costOf(es, uid);
  // One that fills the ink is worth the more the more that takes.
  return 2 + Math.min(cost, 6) * 0.4 - Math.max(0, cost - sourcesOf(s) - 1) + (fillsInk(es, s, uid) > 0 ? inkTakes(es, s) - 1 : 0);
}

const picks = (es: EncSim, s: FallState, ask: Ask | undefined, me: Follower | CardRef, needs: boolean): readonly Pick[] => {
  if (ask === undefined) return [NO_PICK];
  if (ask.most !== 1) return sets(es, s, ask, me, ask.least);
  const all = each(es, s, ask, me);
  return ask.least === 0 || (all.length === 0 && !needs) ? [...all, NO_PICK] : all;
};

// ---- playing a card -------------------------------------------------------------------------------------------------------------

const hasWord = (face: Face, kw: string): boolean => face.keywords.some((k) => k.kw === kw);
/** Followers another may ride on. */
const hosts = (es: EncSim, s: FallState): readonly Follower[] => s.followers.filter((f) => f.guests.length < guestsMost(es, s, f));
/** What a card asks for in this way: one cast young has no words yet. */
const askIn = (face: Face, way: Way): Ask | undefined => (way.way === "young" ? undefined : face.ask);
/** How many it cannot be let go without. A trick, and a source, wants what it names; a follower wants it where there is one, and joins all the same where there is none. */
const leastOf = (es: EncSim, s: FallState, uid: number, card: FallCard, ask: Ask | undefined): number =>
  ask === undefined || (card.kind === "follower" && each(es, s, ask, { uid }).length < ask.least) ? 0 : ask.least;

function wayProblem(es: EncSim, s: FallState, uid: number, card: FallCard, face: Face, way: Way): string | null {
  if (way.way === "young" && (card.kind !== "follower" || youngOf(face) === 0)) return "it is never young";
  if (way.way === "guest") {
    if (!hasWord(face, "guest")) return "it is no guest";
    const host = s.followers.find((f) => f.id === way.host);
    if (host === undefined) return "there is nobody there to ride on";
    if (!hosts(es, s).includes(host)) return "it carries all the guests it can";
  }
  if (card.kind === "source") return s.lays > 0 ? null : "you can lay no more sources this turn";
  return payProblem(es, s, costNow(es, s, uid, way.way === "young"));
}

const isFull = (es: EncSim, s: FallState): boolean => s.followers.length >= floorNow(es, s);
/**
 * Whether a card played so must be told whose place it takes: a follower that stands by itself, on a full floor (rules 4; the
 * lead, 2026-12-24, of a stranger one of whose ghosts was gone without a word: "she says who goes"). One that sinks whom it
 * names as it joins (Barrel Shrimp) makes its own room.
 */
export function wantsPlace(es: EncSim, s: FallState, uid: number, card: FallCard, way: Way): boolean {
  if (card.kind !== "follower" || way.way === "guest" || !isFull(es, s)) return false;
  const { card: key, tier } = es.run.deck[uid as CardUid]!;
  return way.way === "young" || wordsOf(es.game, key, tier).on.joins?.some((l) => l.whom === "me" && l.aimFor === "sinks") !== true;
}
/** Why a card cannot take the place it names, or cannot come while it names none, or null. */
function placeProblem(es: EncSim, s: FallState, uid: number, card: FallCard, { way, place, least }: How): string | null {
  if (!wantsPlace(es, s, uid, card, way)) return place === undefined && least === undefined ? null : card.kind !== "follower" || way.way === "guest" ? "it takes no place on your floor" : "your floor has room for it";
  if (least === true) return null;
  if (place === undefined) return "your floor is full: say whose place it takes";
  return s.followers.some((f) => f.id === place) ? null : "there is nobody whose place it could take";
}

const WHOLE: Way = { way: "whole" };
const YOUNG: Way = { way: "young" };

/** Whether young is a way of its own now: not where the whole one can be paid for and costs no more, for who would. A play that says young is taken all the same. */
export const youngAsked = (es: EncSim, s: FallState, uid: number, card: FallCard, face: Face): boolean =>
  youngOf(face) > 0 && (wholeCost(costNow(es, s, uid, true)) < wholeCost(costNow(es, s, uid)) || wayProblem(es, s, uid, card, face, WHOLE) !== null);

/** Why none of hers can trade with the hunter's hardest strike. */
function weakerProblem(es: EncSim, s: FallState): string {
  const hard = hardestStrike(es, s);
  return hard === null ? "the hunter shows no strike this turn" : `none of yours has less power than its hardest strike, ${hard.amount}`;
}

/** Why this card cannot be played now in any way, or null. */
export function fallCanPlay(es: EncSim, s: FallState, uid: CardUid, _face?: CardFace): string | null {
  if (waits(s)) return WAITS;
  const card = cardByUid(es, uid);
  if (card === null) return "nothing plays it";
  const face = faceAt(card.data, card.tier);
  const whole = wayProblem(es, s, uid, card.data, face, WHOLE);
  const young = youngOf(face) === 0 ? whole : wayProblem(es, s, uid, card.data, face, YOUNG);
  if (whole !== null && young !== null) return young === whole ? whole : `${young}, even young`;
  if (!armSpared(es) && wordsOf(es.game, card.key, card.tier).on.cast?.some((l) => l.calls.has("arm")) === true) return `an arm costs Maren ${ARM.health} health, and she has ${es.run.hp}`;
  const { ask } = face;
  if (ask === undefined || leastOf(es, s, uid, card.data, ask) === 0) return null;
  const there = ask.most === 1 ? each(es, s, ask, { uid }).length : sets(es, s, ask, { uid }, ask.least).length;
  if (there > 0) return null;
  if (ask.that?.includes("hardest") === true) return weakerProblem(es, s);
  // "A card" would be a lie over a spent pile of tricks and sources.
  if (ask.of === "place") return noneCloses(es, s);
  if (ask.of === "home") return NOBODY_HOME;
  return `there is not ${ask.of === "spent" && ask.that?.includes("follower(") === true ? "a follower in your spent pile" : WANTS[ask.of]}`;
}

export const fallPlays: Plays<FallState> = {
  menu: (es, s, uid) => {
    if (waits(s)) return [];
    const card = cardByUid(es, uid);
    if (card === null) return [];
    const face = faceAt(card.data, card.tier);
    const ways: Way[] = [];
    if (wayProblem(es, s, uid, card.data, face, WHOLE) === null) {
      if (hasWord(face, "guest")) for (const f of eachBySize(es, s)) if (hosts(es, s).includes(f)) ways.push({ way: "guest", host: f.id });
      ways.push(WHOLE);
    }
    if (youngAsked(es, s, uid, card.data, face) && wayProblem(es, s, uid, card.data, face, YOUNG) === null) ways.push(YOUNG);
    return ways.flatMap((way) => {
      const places = wantsPlace(es, s, uid, card.data, way) ? unlike(leastFirst(es, s), looksOf).map((f) => f.id) : [undefined];
      return picks(es, s, askIn(face, way), { uid }, card.data.kind !== "follower").flatMap((p) => places.map((place): PlayWay => ({ target: p.target as EnemyUid | null, how: howText({ way, things: p.things, ...(place === undefined ? {} : { place }) }) })));
    });
  },
  problem: (es, s, uid, { target, how }) => {
    if (waits(s)) return WAITS;
    const card = cardByUid(es, uid);
    if (card === null) return "nothing plays it";
    const parsed = parseHow(how);
    if (isRefused(parsed)) return parsed.refused;
    const face = faceAt(card.data, card.tier);
    const ask = askIn(face, parsed.way);
    return wayProblem(es, s, uid, card.data, face, parsed.way) ?? placeProblem(es, s, uid, card.data, parsed) ?? askProblem(es, s, ask, { uid }, { target, things: parsed.things }, leastOf(es, s, uid, card.data, ask));
  },
  name: (es, s, uid, way) => playWords(es, s, uid, way),
};

/** The whole card: it is paid for, and does all it does. */
function play(es: EncSim, s: FallState, uid: CardUid, target: EnemyUid | null, how: string): void {
  const card = cardByUid(es, uid);
  const parsed = parseHow(how);
  if (card === null || isRefused(parsed)) throw new Error(`card ${uid} cannot be played so`);
  const { kind } = card.data;
  const { way, place } = parsed;
  const named = namedOf(es, s, { target, things: parsed.things });
  const cause: Cause = { by: "card", key: card.key, id: uid };
  s.playing = { card: uid, to: kind === "trick" ? "discard" : "exhausted" };
  castOnce(es, uid);
  if (kind !== "source") pay(es, s, uid, costNow(es, s, uid, way.way === "young"), cause);
  seen(es, s, null);
  if (kind === "trick" && s.flags[NEXT_FREE] !== undefined) {
    // One that costs nothing without it leaves it for the next.
    delete s.flags[NEXT_FREE];
    if (costFree(costNow(es, s, uid))) s.flags[NEXT_FREE] = 1;
  }
  if (s.memo[String(uid)]?.off !== undefined) delete s.memo[String(uid)]!.off;
  s.ledger.turn.cards += 1;
  if (kind !== "source") castColours(es, s, card.data.colours);
  oneThing(es, s, () => {
    atOnce(es, s, { what: "plays", who: { c: uid }, n: s.ledger.turn.cards, cause });
    if (es.enc.outcome !== null) return;
    if (kind === "source") {
      s.lays -= 1;
      lay(es, s, uid, cause, named);
    }
    else if (kind === "follower") cast(es, s, uid, way, named, cause, place);
    else playTrick(es, s, uid, named, cause);
  });
}

function cast(es: EncSim, s: FallState, uid: number, way: Way, named: Named, cause: Cause, place?: number): void {
  const first = s.flags[CAST.follower] === undefined;
  const firstOf = (name: string): boolean => first && keepsakeStatic(es, s, name) > 0;
  const f = join(es, s, { card: uid, ...(way.way === "young" ? { young: true as const } : {}) }, { cause, quick: firstOf("first_less"), named, ...(place === undefined ? {} : { place }), ...(firstOf("first_thrice") ? { keepsake: keepsakeOf(es, s, "first_thrice") } : {}), ...(way.way === "guest" ? { host: way.host } : {}) });
  if (firstOf("first_thrice")) s.flags[THRICE] = f.id;
  const twin = keepsakeStatic(es, s, "twin");
  if (twin > 0 && costOf(es, uid) >= twin && s.flags[TWIN] === undefined) {
    s.flags[TWIN] = 1;
    copy(es, s, f, { by: "keepsake", key: "twin_pearl" });
  }
  if (firstOf("first_rise")) s.flags[`${PULLEY}${uid}`] = 1;
  if (["first_less", "first_thrice", "first_rise"].some(firstOf)) s.flags[CAST.follower] = 1;
}
/** Twin Pearl has had its follower this fight. */
export const TWIN = "twin";

/** A trick she took hold of this turn, by its card. */
const TAKEN = "turn.taken.";
/** How many times more the next trick she plays this turn happens, for a card that says so (Same Again). */
export const AGAIN = "turn.again";
const firstFree = (es: EncSim, s: FallState): boolean => keepsakeStatic(es, s, "firsttrick_free") > 0 && s.flags[CAST.trick] === undefined;
/** How often the next trick she plays would happen. */
export function trickTimes(es: EncSim, s: FallState): number {
  // The first OTHER trick of the turn: a trick she holds does not count its own playing.
  const first = s.kept.length > 0 ? keptStatic(es, s, "firstagain", (k) => s.ledger.turn.tricks === (s.flags[`${TAKEN}${k.card}`] ?? 0)) : 0;
  return 1 + (s.flags[AGAIN] ?? 0) + first + (firstFree(es, s) ? 1 : 0);
}
/** She plays a trick: it is heard, then it happens, once or as often as other cards say. */
function playTrick(es: EncSim, s: FallState, uid: number, named: Named, cause: Cause): void {
  const times = trickTimes(es, s);
  delete s.flags[AGAIN];
  if (firstFree(es, s)) s.flags[CAST.trick] = 1;
  atOnce(es, s, { what: "trick", who: { c: uid }, n: 1, cause });
  happens(es, s, uid, named, cause, times);
  // Counted once the play is over: one that happens twice is played once.
  const card = cardByUid(es, uid)!;
  if (wordsOf(es.game, card.key, card.tier).on.cast?.some((l) => l.calls.has("comeback")) === true) s.flags[`${PLAYED}${uid}`] = (s.flags[`${PLAYED}${uid}`] ?? 0) + 1;
}
/** A trick a follower lets out: it happens, free, and nothing hears it played. */
export function castTrick(es: EncSim, s: FallState, uid: number, o: { readonly times: number; readonly cause: Cause }): void {
  const card = cardByUid(es, uid);
  if (card === null) return;
  happens(es, s, uid, ITSELF, { by: "card", key: card.key, id: uid }, o.times);
  if (lies(es, uid, s) === "floor" && !s.kept.some((k) => k.card === uid)) moveCard(es, s, uid, "spent");
}

function happens(es: EncSim, s: FallState, uid: number, named: Named, cause: Cause, times: number): void {
  const card = cardByUid(es, uid)!;
  const words = wordsOf(es.game, card.key, card.tier);
  if (stays(words)) {
    const before = heldChanges(es, s);
    // It stays in one of Maren's arms, and hears what it does as it is played. Twice is two of it.
    for (let i = 0; i < Math.min(times, 9); i++) s.kept.push({ card: uid, key: card.key, tier: card.tier, num: 0 });
    s.flags[`${TAKEN}${uid}`] = 1;
    moveCard(es, s, uid, "floor");
    tell(es, s, FALL_EV.arm, uid, { who: { c: uid }, cause });
    const after = heldChanges(es, s);
    if (after.rise > before.rise) tell(es, s, FALL_EV.given, after.rise, { cause, gives: "allrise" });
    for (const [c, n] of after.costs) if (n !== before.costs.get(c)) tell(es, s, FALL_EV.given, n, { who: { c }, cause, gives: "costs" });
  }
  for (let i = 0; i < Math.min(times, 99); i++) for (const line of words.on.cast ?? []) runLine(es, s, line, { uid }, named, cause);
}
/** What a trick may change by being held, beside what it does later (Night Rise): how many of hers can rise, and what each card of her hand costs. */
const heldChanges = (es: EncSim, s: FallState): { readonly rise: number; readonly costs: ReadonlyMap<number, number> } =>
  es.log.enabled
    ? { rise: s.followers.filter((f) => has(es, s, f, "rise")).length, costs: new Map(handOf(es).map((c) => [c, wholeCost(costNow(es, s, c))])) }
    : { rise: 0, costs: new Map() };
/** Whether a trick is one "for the rest of the fight". */
const stays = (w: Words): boolean => w.armed !== null || Object.values(w.on).some((lines) => lines.some((l) => l.where === "keep"));

/** A line of a card that is no body yet, with what she named; what it set off is finished before this returns. */
export function runLine(es: EncSim, s: FallState, line: CardLine, me: CardRef | Follower, named: Named, cause: Cause): void {
  if (es.enc.outcome !== null) return;
  oneThing(es, s, () => {
    const c = new Ctx(es, s, cause);
    c.me = me;
    [c.aim, c.aims, c.picked] = namedNow(es, s, named === ITSELF ? pickedAlone(es, s, me) : named);
    if (c.aim === null && line.aimFor !== null) c.aim = itself(es, s, line, me);
    if (line.cond === null || line.cond(c)) line.run!(c);
  });
}
/** What she named as it is now (`aim`, `aims`, `picked`): a follower that has left and joined again is followed to its new body, and `aim` is null where what it named is gone. */
export function namedNow(es: EncSim, s: FallState, { aim, aims, picked }: Named): [Named["aim"], Named["aims"], Named["picked"]] {
  const now = (x: Aim): Aim => {
    if (!isFollower(x) || stands(s, x)) return x;
    return allMine(s).find((f) => (x.card === null ? f.card === null && firstId(s, f) === firstId(s, x) : f.card === x.card)) ?? x;
  };
  const first = aim === null ? null : now(aim);
  return [isThere(es, s, first) ? first : null, aims.map(now), picked];
}
function isThere(es: EncSim, s: FallState, x: Aim | null): boolean {
  if (x === null) return false;
  if (isPlace(x)) return true;
  if (isFollower(x)) return stands(s, x);
  return isFoe(x) ? x.hp > 0 && es.enc.enemies.includes(x) : lies(es, x.uid, s) !== "floor" || s.sources.some((l) => l.card === x.uid) || homeOf(es, s).includes(x.uid);
}
/** What a card picks when what she named is gone, or nothing could be asked (rules 3): only where it asks for one thing and needs it. */
function itself(es: EncSim, s: FallState, line: CardLine, me: CardRef | Follower): Aim | null {
  const card = isFollower(me) ? null : cardByUid(es, me.uid);
  const face = card === null ? null : faceAt(card.data, card.tier);
  const ask = isFollower(me) ? wordsNow(es, me).face?.actAsk : face?.ask;
  if (ask === undefined || ask.least === 0 || ask.most !== 1) return null;
  if (ask.of === "kin") return kinBySize(es, s)[0] ?? null;
  if (ask.of === "spent") {
    const uid = dearest(es, spentOf(es, s), "follower");
    return uid === null ? null : { uid };
  }
  if (ask.of === "home") {
    const uid = dearest(es, homeOf(es, s));
    return uid === null ? null : { uid };
  }
  if (ask.of === "foe" || line.aimFor === "hurts") {
    const hunter = theHunter(es);
    return hunter === null ? null : enemyByUid(es, hunter);
  }
  const but = isFollower(me) ? me : null;
  // The biggest of those that will do, where not every one does.
  if (ask.that !== undefined && line.aimFor === "helps") return thingOf(es, s, each(es, s, ask, me)[0]?.things[0] ?? { t: "f", id: 0 });
  return line.aimFor === "sinks" ? smallest(es, s, but) : biggest(es, s, but);
}

/** What a card names that nobody played: it was set aside, or a follower lets it out. Where it asks for several it picks them itself (`pickedAlone`). */
const ITSELF: Named = { aim: null, aims: [], picked: 0 };
/**
 * Of a card that asks for several and plays itself: as few as it may take, one at least, each picked as the rule `aim` has it.
 * Regression (played on the Mac, 2026-12-24): One Body, Quake and their like took nobody, did nothing and were spent.
 */
function pickedAlone(es: EncSim, s: FallState, me: CardRef | Follower): Named {
  const card = isFollower(me) ? null : cardByUid(es, me.uid);
  const ask = card === null ? undefined : faceAt(card.data, card.tier).ask;
  if (ask === undefined || ask.most === 1) return NOTHING_NAMED;
  const n = Math.max(1, ask.least), hers = [...bySize(es, s)];
  const sinks = card !== null && wordsOf(es.game, card.key, card.tier).on.cast?.some((l) => l.calls.has("down")) === true;
  const of: readonly Aim[] =
    ask.of === "place" ? closesFirst(es, s).slice(0, closable(es, s)).map((x) => ({ place: x.id }))
    : ask.of === "mine" ? (sinks ? hers.reverse() : hers)
    : ask.of === "sources" ? s.sources.map((x) => ({ uid: x.card }))
    : ask.of === "hand" ? [...handOf(es)].sort((a, b) => missed(es, s, a) - missed(es, s, b)).map((uid) => ({ uid }))
    : [];
  const aims = of.slice(0, n);
  return aims.length < n ? NOTHING_NAMED : { aim: aims[0]!, aims, picked: aims.length };
}

/** As her turn starts: the cards set aside whose wait is over are played, and what a keepsake has kept comes back to her hand. */
export function playAside(es: EncSim, s: FallState): void {
  for (const a of s.aside.filter((x) => x.turn <= es.enc.turn)) {
    s.aside.splice(s.aside.indexOf(a), 1);
    const card = cardByUid(es, a.card);
    if (card === null) continue;
    const cause: Cause = { by: "card", key: card.key, id: a.card };
    tell(es, s, FALL_EV.aside, a.card, { who: { c: a.card }, cause });
    s.ledger.turn.cards += 1;
    atOnce(es, s, { what: "plays", who: { c: a.card }, n: s.ledger.turn.cards, cause });
    if (es.enc.outcome !== null) return;
    if (card.data.kind === "follower") oneThing(es, s, () => void join(es, s, { card: a.card }, { cause }));
    else if (card.data.kind === "source") lay(es, s, a.card, cause);
    else {
      playTrick(es, s, a.card, ITSELF, cause);
      if (lies(es, a.card, s) === "floor" && !s.kept.some((k) => k.card === a.card)) moveCard(es, s, a.card, "spent");
    }
  }
  for (const k of Object.keys(s.flags)) {
    if (!k.startsWith(SAILS)) continue;
    delete s.flags[k];
    const uid = Number(k.slice(SAILS.length));
    if (lies(es, uid, s) !== "spent") continue;
    moveCard(es, s, uid, "hand");
    cheaper(es, s, uid, { n: FREE, until: es.enc.turn });
    tell(es, s, FALL_EV.back, 1, { who: { c: uid }, cause: { by: "keepsake", key: "torn_sail" } });
  }
}

export const fallCardOp: NonNullable<Mechanic<FallState>["cardOp"]> = {
  apply: (es, s, ev, _n, { card, target, how }) => {
    if (ev === LOOKED) return looked(es, s);
    if (ev !== PLAY) throw new Error(`the fall does no card's ${ev}`);
    play(es, s, card, target, how ?? "");
    moved(es, s);
  },
  text: () => "",
};

/** Where the card just played goes: whatever moved it said so. */
export function fallPlayedTo(_es: EncSim, s: FallState, card: CardUid): PlayedTo | null {
  const to = s.playing?.card === card ? s.playing.to : null;
  s.playing = null;
  return to;
}

// ---- a follower's Act, the ink, the stones ----------------------------------------------------------------------------------------

/** How many cards the next ink takes. */
export const inkTakes = (es: EncSim, s: FallState, before = s.ledger.fight.inks): number => Math.max(1, before + 1 - floorSum(es, s, "ink_less"));
/** What a card's cloud does, by colour; empty for one of no colour, where she picks. */
export function cloudsOf(es: EncSim, uid: number): readonly Colour[] {
  const card = cardByUid(es, uid);
  if (card === null) return [];
  return card.data.kind === "source" && keepsakeStatic(es, NO_STATE, "ink_source_all") > 0 ? COLOURS : card.data.colours;
}
/** A keepsake's static that reads nothing of the fight needs none of it. */
const NO_STATE = {} as FallState;

type InkAct = Extract<FallAct, { act: "ink" }>;

/**
 * Only ever set on a copy of the fight that is asked (client/turn.tsx `ahead`, `idleInk`): the ink is still being told, may be
 * short of cards and of places, and does what those it has do; a ghost with no place comes and sinks nobody (`placeless`). At 2 its last card does nothing.
 */
export const SO_FAR = "ink.sofar";
/**
 * Takes those of an ink so far that still want a place off the floor of the copy, and says what they are: the last to join.
 * One that the ink sets off (Shape in the Ink, Squid Pen) has the place of its last ghost, so it is that one who waits.
 */
export function placeless(es: EncSim, s: FallState): readonly string[] {
  if (s.flags[PLACELESS] === undefined) return [];
  delete s.flags[PLACELESS];
  const wait = [...s.followers].sort((a, b) => a.joined - b.joined).slice(floorNow(es, s));
  for (const f of wait) s.followers.splice(s.followers.indexOf(f), 1);
  return wait.map((f) => f.key);
}
type ActAct = Extract<FallAct, { act: "act" }>;

/** Whether a card counts in the ink as every card still missing, all of one colour (1) or each of its own (2); 0 for any other. */
export const fillsInk = (es: EncSim, s: FallState, card: number): 0 | 1 | 2 => Math.min(2, cardsOwn(es, s, card, "ink_rest")) as 0 | 1 | 2;
/** The cards of an ink as they go into the cloud: the last of them as often as cards are missing, where it counts as those. */
function inCloud(es: EncSim, s: FallState, cards: InkAct["cards"]): InkAct["cards"] {
  const last = cards.at(-1);
  if (last === undefined || s.flags[SO_FAR] !== undefined || cards.at(-2)?.card === last.card || fillsInk(es, s, last.card) === 0) return cards;
  return [...cards, ...Array<typeof last>(Math.max(0, inkTakes(es, s) - cards.length)).fill(last)];
}
function inkProblem(es: EncSim, s: FallState, a: InkAct): string | null {
  if (s.ledger.turn.inked > 0) return "you have inked this turn";
  const takes = inkTakes(es, s);
  const given = inCloud(es, s, a.cards);
  const last = given.at(-1)!;
  const short = s.flags[SO_FAR] !== undefined;
  for (const [i, { card, colour }] of given.entries()) {
    const fills = fillsInk(es, s, card);
    if (fills > 0 && card !== last.card) return "a card that counts as every one still missing is given last";
    if (fills === 0 && given[i - 1]?.card === card) return "a card goes into the ink once, in one colour";
    if (fills === 1 && colour !== last.colour) return "it counts as every card still missing, all in one colour";
  }
  if (short ? given.length > takes : given.length !== takes) return `this ink takes ${takes === 1 ? "one card" : `${takes} cards`}`;
  for (const { card, colour } of given) {
    if (!es.enc.piles.hand.some((h) => (h.uid as number) === card)) return "an ink takes cards from your hand";
    const own = cloudsOf(es, card);
    if (own.length === 0 && colour === undefined) return "a card of no colour wants the colour you pick, said after its name: (Glow), (Drift) or (Heat)";
    if (own.length > 0 && colour !== undefined) return "a card with a colour does its own";
  }
  const [places, want] = [a.places ?? [], placesFor(es, s, given)];
  if (a.least === true && want > 0) return null;
  if ((short ? places.length > want : places.length !== want) || a.least === true) return want === 0 ? "its ghosts find room on your floor" : `your floor is full: say whose ${want === 1 ? "place its ghost takes" : `${want} places its ghosts take`}`;
  return places.every((id) => s.followers.some((f) => f.id === id)) ? null : "there is nobody whose place it could take";
}
const isDrift = (es: EncSim, { card, colour }: InkAct["cards"][number]): boolean => (colour === undefined ? cloudsOf(es, card).includes("drift") : colour === "drift");
/** How many of these cards' ghosts find no place free on her floor: she says whose place each takes, as far as there are any. */
export function placesFor(es: EncSim, s: FallState, cards: InkAct["cards"]): number {
  return lacking(cards.filter((c) => isDrift(es, c)).length * cloudTimes(es, s), floorNow(es, s), s.followers.length);
}
/** How many of those who come find no place free on a floor of so many with so many on it, as far as there is one to give each. */
export const lacking = (come: number, floor: number, stand: number): number => Math.min(Math.max(0, come - Math.max(0, floor - stand)), stand);
/** How often each card of an ink does what it does. */
export const cloudTimes = (es: EncSim, s: FallState): number => (floorStatic(es, s, "ink_twice") > 0 ? 2 : 1);
function actProblem(es: EncSim, s: FallState, a: ActAct): string | null {
  const f = byId(s, a.follower);
  if (f === null) return "that follower is not on your floor";
  const w = wordsNow(es, f);
  if (w.on.act === undefined) return "it has no Act";
  if (topOf(s, f).tapped) return "it is tired this turn";
  if (!ready(es, s, f)) return "it is new: it can Act from your next turn";
  return askProblem(es, s, w.face?.actAsk, f, a, w.face?.actAsk?.least ?? 0);
}
/** Why this one cannot rise now, or null: it rises once a turn, from standing ready. */
export function riseProblem(es: EncSim, s: FallState, id: number): string | null {
  const f = s.followers.find((x) => x.id === id);
  if (f === undefined) return "that follower is not on your floor";
  if (!has(es, s, f, "rise")) return "it has no Rise, or no card to rise as";
  if (f.tapped) return "it is tired this turn";
  if (!ready(es, s, f)) return "it is new: it can rise from your next turn";
  return s.flags[`${ROSE_NOW}${f.card}`] === 1 ? "it has risen this turn" : null;
}
function stonesProblem(s: FallState, colours: readonly Colour[]): string | null {
  if (!waits(s)) return "your stones have their colours";
  return colours.length === s.stones.n ? null : `you have ${s.stones.n === 1 ? "one stone" : `${s.stones.n} stones`}`;
}

/** An ink: the cards go into the cloud, and each does what its colour does. */
function ink(es: EncSim, s: FallState, a: InkAct): void {
  const { fight, turn } = s.ledger;
  const given = inCloud(es, s, a.cards);
  turn.inked = 1;
  fight.inks += 1;
  fight.inkcards += given.length;
  const by: Cause = { by: "rule", key: "ink" };
  const clouds = given.map(({ card, colour }) => ({ card, colours: colour === undefined ? cloudsOf(es, card) : [colour] }));
  tell(es, s, FALL_EV.ink, fight.inks, { cause: by });
  for (const card of new Set(a.cards.map((c) => c.card))) {
    s.flags[`${INKED}${card}`] = 1;
    toDiscard(es, card as CardUid);
  }
  const times = cloudTimes(es, s);
  const places = [...(a.places ?? [])];
  ownHears(es, s, "inked", clouds.length * times);
  oneThing(es, s, () => {
    for (let i = 0; i < times; i++)
      for (const [k, { card, colours }] of clouds.entries()) {
        if (s.flags[SO_FAR] === 2 && k === clouds.length - 1) continue;
        const cause: Cause = { by: "card", key: es.run.deck[card as CardUid]!.card, id: card };
        for (const colour of colours) {
          if (es.enc.outcome !== null) break;
          tell(es, s, FALL_EV.cloud, card, { who: { c: card }, colour, cause });
          cloud(es, s, colour, cause, places);
        }
      }
    happen(es, s, { what: "ink", who: null, n: fight.inks, cause: by });
  });
}
/** `places`: whose places are given to the ghosts that find none free, the first to the first of them. */
function cloud(es: EncSim, s: FallState, colour: Colour, cause: Cause, places: number[]): void {
  const t = fallTuning(es.game).ink;
  if (colour === "glow") for (const e of [...es.enc.enemies]) dazzle(es, s, e.uid, cause);
  // Each ghost of an ink joins, is answered and makes room before the next, as with a card that brings several.
  else if (colour === "drift") {
    const place = isFull(es, s) ? places.shift() : undefined;
    if (place === undefined && s.flags[SO_FAR] !== undefined && isFull(es, s)) s.flags[PLACELESS] = (s.flags[PLACELESS] ?? 0) + 1;
    oneThing(es, s, () => void join(es, s, { key: "ghost", power: 0, toughness: t.ghost }, { cause, ...(place === undefined ? {} : { place }) }));
  }
  else {
    hit(es, s, "kins", t.kin, cause);
    hit(es, s, "hunter", t.hunter, cause);
  }
}

/** The inks worth weighing: for each thing the clouds could do together, the two sets of cards she would miss least. */
function inks(es: EncSim, s: FallState): readonly string[] {
  const n = inkTakes(es, s);
  if (s.ledger.turn.inked > 0) return [];
  const { hand } = es.enc.piles;
  type Given = { readonly card: number; readonly colour?: Colour; readonly missed: number };
  // The cards that do the same, the least missed first. One of no colour does any of the three, and stands with each.
  const kinds = new Map<string, Given[]>();
  const add = (does: string, g: Given): void => {
    const of = kinds.get(does);
    if (of === undefined) kinds.set(does, [g]);
    else of.push(g);
  };
  const all = hand.map((h) => ({ card: h.uid as number, missed: missed(es, s, h.uid) })).sort((a, b) => a.missed - b.missed);
  const cards = all.filter((c) => fillsInk(es, s, c.card) === 0);
  for (const c of cards) {
    const own = cloudsOf(es, c.card);
    if (own.length > 0) add(own.map((x) => x[0]).sort().join(""), c);
    else for (const colour of COLOURS) add(colour[0]!, { ...c, colour });
  }
  const groups = [...kinds];
  type Way = { readonly missed: number; readonly cards: readonly Given[] };
  const best = new Map<string, readonly Way[]>();
  const alike = (g: Given): string => `${es.run.deck[g.card as CardUid]!.card} ${es.run.deck[g.card as CardUid]!.tier} ${g.colour}`;
  /** So many of each kind: the ones missed least, and the same with the one that costs least to change for the next of its kind. */
  const weigh = (counts: readonly number[]): void => {
    const taken: Given[] = [];
    const free = (of: readonly Given[], than?: Given): Given | undefined => of.find((g) => !taken.some((t) => t.card === g.card) && (than === undefined || alike(g) !== alike(than)));
    const lastOf: (Given | undefined)[] = [];
    for (const [i, [, of]] of groups.entries())
      for (let k = 0; k < counts[i]!; k++) {
        const g = free(of);
        if (g === undefined) return;
        taken.push(g);
        lastOf[i] = g;
      }
    const sum = taken.reduce((m, g) => m + g.missed, 0);
    let next: Way | null = null;
    for (const [i, [, of]] of groups.entries()) {
      const out = lastOf[i];
      const into = out === undefined ? undefined : free(of, out);
      if (out === undefined || into === undefined) continue;
      const m = sum - out.missed + into.missed;
      if (next === null || m < next.missed) next = { missed: m, cards: taken.map((g) => (g === out ? into : g)) };
    }
    const does = groups.flatMap(([d], i) => Array<string>(counts[i]!).fill(d)).join("").split("").sort().join("");
    best.set(does, [...(best.get(does) ?? []), { missed: sum, cards: taken }, ...(next === null ? [] : [next])].sort((a, b) => a.missed - b.missed).slice(0, 2));
  };
  const share = (i: number, left: number, counts: readonly number[]): void => {
    if (i === groups.length - 1) weigh([...counts, left]);
    else for (let k = Math.min(left, groups[i]![1].length); k >= 0; k--) share(i + 1, left - k, [...counts, k]);
  };
  if (cards.length >= n) share(0, n, []);
  // One that counts as every card missing: alone, and, where it is of one colour, after one other of each kind.
  const filled = unlike(all.filter((c) => fillsInk(es, s, c.card) > 0), alike).flatMap((c): readonly Way[] => {
    const as = (colours: readonly Colour[]): readonly Given[] => colours.map((colour) => ({ ...c, colour }));
    if (fillsInk(es, s, c.card) === 2) return mixes(n).map((m) => ({ missed: c.missed, cards: as(m) }));
    const first = n === 1 ? [] : groups.flatMap(([, [g]]) => (g === undefined ? [] : [g]));
    return COLOURS.flatMap((colour) => [{ missed: c.missed, cards: as(Array<Colour>(n).fill(colour)) }, ...first.map((g) => ({ missed: g.missed + c.missed, cards: [g, ...as(Array<Colour>(n - 1).fill(colour))] }))]);
  });
  const ordinary = [...best.values()]
    .flat()
    .sort((a, b) => a.missed - b.missed)
    .slice(0, 16);
  return [...ordinary, ...filled]
    .flatMap((x) => {
      const given = x.cards.map(({ card, colour }) => ({ card, ...(colour === undefined ? {} : { colour }) }));
      return placeSets(es, s, placesFor(es, s, given)).map((places) => actText({ act: "ink", cards: given, places }));
    });
}
/** Every way to give `n` clouds their colours, their order aside. */
const mixes = (n: number): readonly (readonly Colour[])[] =>
  n === 0 ? [[]] : mixes(n - 1).flatMap((m) => COLOURS.filter((c) => m.length === 0 || COLOURS.indexOf(c) >= COLOURS.indexOf(m.at(-1)!)).map((c) => [...m, c]));
/** The places worth giving to `n` ghosts: for one, each of hers; for more, those who would be missed least. */
const placeSets = (es: EncSim, s: FallState, n: number): readonly (readonly number[])[] =>
  n === 0 ? [[]] : n === 1 ? unlike(leastFirst(es, s), looksOf).map((f) => [f.id]) : [leastFirst(es, s).slice(0, n).map((f) => f.id)];

/** Every way to colour her stones, the colours her deck wants most first. */
function stoneWays(es: EncSim, s: FallState): readonly string[] {
  const wants = { glow: 0, drift: 0, heat: 0 };
  for (const inst of Object.values(es.run.deck)) {
    const card = cardOf(es.game, inst.card);
    if (card !== null && card.kind !== "source") for (const c of COLOURS) wants[c] += faceAt(card, inst.tier).cost.pips[c] ?? 0;
  }
  const order = [...COLOURS].sort((a, b) => wants[b] - wants[a]);
  let ways: Colour[][] = [[]];
  for (let i = 0; i < s.stones.n; i++) ways = ways.flatMap((w) => order.filter((c) => w.length === 0 || order.indexOf(c) >= order.indexOf(w[w.length - 1]!)).map((c) => [...w, c]));
  // One of each colour before two of the same.
  return ways.sort((a, b) => new Set(b).size - new Set(a).size).map((colours) => actText({ act: "stones", colours }));
}

export const fallActs: Acts<FallState> = {
  menu: (es, s) => {
    if (waits(s)) return stoneWays(es, s);
    const out: string[] = [];
    for (const top of s.followers)
      for (const f of [top, ...top.guests]) {
        const w = wordsNow(es, f);
        if (w.on.act === undefined || !ready(es, s, f)) continue;
        const { actAsk } = w.face!;
        for (const p of picks(es, s, actAsk, f, true)) out.push(actText({ act: "act", follower: f.id, target: p.target, things: p.things }));
      }
    for (const f of eachBySize(es, s)) if (riseProblem(es, s, f.id) === null) out.push(actText({ act: "rise", follower: f.id }));
    return [...out, ...inks(es, s)];
  },
  problem: (es, s, payload) => {
    const a = parseAct(payload);
    if (isRefused(a)) return a.refused;
    if (a.act === "stones") return stonesProblem(s, a.colours);
    if (waits(s)) return WAITS;
    if (a.act === "rise") return riseProblem(es, s, a.follower);
    return a.act === "ink" ? inkProblem(es, s, a) : actProblem(es, s, a);
  },
  name: (es, s, payload) => actWords(es, s, payload),
  apply: (es, s, payload) => {
    const a = parseAct(payload);
    if (isRefused(a)) throw new Error(a.refused);
    if (a.act === "stones") {
      s.stones.colours = [...a.colours];
      for (const c of a.colours) s.mana[c] += 1;
      tell(es, s, FALL_EV.stones, a.colours.length, { cause: { by: "rule", key: "stones" } });
      return;
    }
    if (a.act === "ink") ink(es, s, a);
    else if (a.act === "rise") {
      const f = byId(s, a.follower)!;
      s.flags[`${ROSE_NOW}${f.card}`] = 1;
      oneThing(es, s, () => rise(es, s, f, { by: "rule", key: "rise" }));
    }
    else {
      const f = byId(s, a.follower)!;
      const named = namedOf(es, s, a);
      topOf(s, f).tapped = true;
      tell(es, s, FALL_EV.act, f.id, { who: { f: f.id }, cause: causeOf(f) });
      for (const line of wordsNow(es, f).on.act ?? []) runLine(es, s, line, f, named, causeOf(f));
    }
    moved(es, s);
  },
};
