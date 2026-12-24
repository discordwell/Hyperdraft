// Every name and verb a card's line may use (rules 12), and nothing else: a line that uses another is a fault of the pack
// (lines.ts `lineFaults`). Each verb is a line or three on the heart of the engine, in the files beside this one.
//
// A name marked `count` is read once, as its line starts ("for each" is counted then); the rest are read where they stand.
// `me`: who does it. `it`: whom the event is about, or the foe on the other side of a blow or a mark. `aim`: the first
// thing she named, `aims` all of them, `picked` how many.

import type { EncSim, EnemyState, EnemyUid } from "../../../../../packages/core/src/index.ts";
import { cardId, createCard, gainPlace, healPlayer, loseHp } from "../../../../../packages/core/src/index.ts";
import { ARM } from "../../../content/keys.ts";
import { fallRunOf } from "../../state.ts";
import type { Colour, FallState, Follower, Gives } from "../../types.ts";
import { FALL_EV } from "../../types.ts";
import { cardByUid, foeOf, wholeCost, wordsOf } from "../data.ts";
import { STING_STAYS, allMine, biggest, foeRead, growthOf, hostOf, hunterOf, isFoe, isFollower, isKin, keptWords, kinBySize, kinOf, kinPower, lastOf, leftOf, powerOf, servedBy, sizeOf, smallest, sourcesOf, stands, staticOf, topOf, toughnessOf, wordsNow } from "../floor.ts";
import { foeGrows } from "../foes.ts";
import { hardestStrike, setsForth, tradeTeeth } from "../block.ts";
import { costNow } from "../mana.ts";
import type { Aim, Body, CardRef, Ctx, Fn, Name, Verb } from "../lines.ts";
import { floorNow, hushes } from "../own.ts";
import { AGAIN, castTrick } from "../play.ts";
import { DID, LAST, SANK, countTurn } from "../ledger.ts";
import { doLine, doOwn, oneThing, tell } from "../queue.ts";
import { fallTuning } from "../tuning.ts";
import { comesFromHome, costOf, dearest, dearestNow, draw, handOf, homeOf, kindOf, lies, look, moveCard, spentOf } from "./card.ts";
import { BURNED, drop, grow, gulp, vent } from "./food.ts";
import { DRY, SHUT, gain, lay, unlay } from "./ground.ts";
import { RAISED, SAVES, board, cheaper, comeBack, copy, fuse, guestsLike, join, lift, rejoin, rise, sink, sinkRaised, spit, sunkAway, swallow, turnKin } from "./join.ts";
import { cash, dazzle, doubleSting, numb, sting } from "./mark.ts";
import type { Hit } from "./strike.ts";
import { double, hit, hurt, pump, strikeNow } from "./strike.ts";

// ---- what a line hands a verb -------------------------------------------------------------------------------------------

type Any = Aim | "kins" | "foes" | "followers" | null | undefined;
const mine = (x: Any): Follower | null => (isFollower(x) ? x : null);
const foe = (x: Any): EnemyState | null => (isFoe(x) ? x : null);
/** The card a thing is: its own number, or that of the card a follower came from. */
const cardIn = (x: Any): number | null => (isFollower(x) ? x.card : typeof x === "object" && x !== null && "uid" in x && !isFoe(x) ? x.uid : null);
/** More than any heap or hand holds: what "the whole fall" and "all" say in a line (`all`). */
const MOST_AT_ONCE = 1_000_000;
const whole = (n: unknown): number => {
  const x = Math.floor(Number(n));
  return Number.isFinite(x) ? Math.max(0, Math.min(x, MOST_AT_ONCE)) : 0;
};
const me = (c: Ctx): Follower | null => mine(c.me as Any);
/** Whom a hit lands on: one that is no foe of hers (a kin gone since) is nobody. */
const target = (x: Any): Hit | null => (x === "kins" || x === "foes" ? x : isFoe(x) ? (x.uid as EnemyUid) : null);
/** The followers she named that still stand. */
const named = (c: Ctx): readonly Follower[] => c.aims.filter((x): x is Follower => isFollower(x) && stands(c.s, x));
const cards = (c: Ctx): readonly number[] => c.aims.flatMap((x) => (isFollower(x) || isFoe(x) || "place" in x ? [] : [x.uid]));
/** The places she named. */
const places = (c: Ctx): readonly number[] => c.aims.flatMap((x) => ("place" in x ? [x.place] : []));

/** A follower's cost, a card's cost. */
const cost = (c: Ctx, x: Any): number => {
  const uid = cardIn(x);
  if (uid !== null) return costOf(c.es, uid);
  if (!isFollower(x)) return 0;
  const face = wordsOf(c.es.game, x.key, x.tier).face;
  return face === null ? 0 : wholeCost(face.cost);
};
/** Her other followers that cost less than this. What has no card costs nothing. */
const cheaperThan = (c: Ctx, most: number): readonly Follower[] => {
  const top = me(c) === null ? null : topOf(c.s, me(c)!);
  return c.s.followers.filter((f) => f !== top && cost(c, f) < most);
};
const dearestSpent = (c: Ctx): CardRef | null => {
  const uid = dearest(c.es, spentOf(c.es, c.s), "follower");
  return uid === null ? null : { uid };
};

// ---- names -----------------------------------------------------------------------------------------------------------------

const count = (get: Fn): Name => ({ get, count: true });
const now = (get: Fn): Name => ({ get });
const turn = (k: keyof FallState["ledger"]["turn"]): Name => count((c) => c.s.ledger.turn[k] ?? 0);
const fight = (k: keyof FallState["ledger"]["fight"]): Name => count((c) => c.s.ledger.fight[k]);
const word = (w: string): Name => now(() => w);

export const NAMES: Readonly<Record<string, Name>> = {
  // Of this turn.
  joined: turn("joined"), sunk: turn("sunk"), sunkany: turn("sunkany"), lifted: turn("lifted"), tricks: turn("tricks"), cards: turn("cards"), drawn: turn("drawn"), laid: turn("laid"),
  vented: turn("vented"), burned: turn("burned"), eaten: turn("eaten"), dropcount: turn("dropcount"), fell: turn("fell"), mydropped: turn("mydropped"), struckcount: turn("struckcount"), inkedturn: turn("inked"), hunterbled: turn("hunterbled"),
  inkedsources: count((c) => Object.keys(c.s.flags).filter((k) => k.startsWith(INKED) && kindOf(c.es, Number(k.slice(INKED.length))) === "source").length),
  // Of the last turn, and of the fight.
  lastjoined: count((c) => c.s.ledger.last.joined),
  lastsunk: count((c) => c.s.ledger.last.sunk),
  lastbled: now((c) => c.s.ledger.last.bled),
  /** What the hunter lost last turn. */
  lasthunterbled: now((c) => c.s.ledger.last.hunterbled),
  inks: fight("inks"), inkcards: fight("inkcards"), mysunk: fight("mysunk"), allsunk: fight("allsunk"), burnedfight: count((c) => c.s.flags[BURNED] ?? 0),
  // As the line starts.
  sources: count((c) => sourcesOf(c.s)),
  heat: count((c) => sourcesOf(c.s, "heat")),
  yours: count((c) => c.s.followers.length),
  allgrown: count((c) => c.s.followers.reduce((n, f) => n + growthOf(c.s, f), 0)),
  room: count((c) => floorNow(c.es, c.s) - c.s.followers.length),
  held: count((c) => Math.max(1, c.s.kept.length)),
  unspent: count((c) => c.s.mana.glow + c.s.mana.drift + c.s.mana.heat + c.s.mana.any + c.s.sources.filter((x) => !x.rested && x.colours.length === 2).length),
  turn: count((c) => c.es.enc.turn),
  stood: count((c) => me(c)?.stood ?? 0),
  played: count((c) => c.s.flags[`${PLAYED}${cardIn(c.me as Any)}`] ?? 0),
  /** Whether this card is one of those she inks with this turn. */
  myink: now((c) => c.s.flags[`${INKED}${cardIn(c.me as Any)}`] === 1),
  // As they stand.
  /** Her places that a sign closes, those that have hung since the fight before too. */
  closed: now((c) => c.s.signs?.at.length ?? 0),
  food: now((c) => c.s.fall),
  num: now((c) => (c.me !== null && "num" in c.me ? c.me.num : 0)),
  burnednow: now((c) => c.burnt),
  big: now((c) => biggest(c.es, c.s)),
  small: now((c) => smallest(c.es, c.s)),
  big_eater: now((c) => biggest(c.es, c.s, null, true)),
  big_other: now((c) => biggest(c.es, c.s, me(c))),
  small_other: now((c) => smallest(c.es, c.s, me(c))),
  cheap: now((c) => {
    let best: Follower | null = null;
    for (const f of cheaperThan(c, cost(c, me(c)))) if (best === null || cost(c, f) > cost(c, best)) best = f;
    return best;
  }),
  big_kin: now((c) => {
    const kin = kinBySize(c.es, c.s).filter((e) => foeRead(c.s, e.uid).dazzled === 0 && foeOf(c.es.game, e.enemy)?.blind !== true);
    return kin.find((e) => !foeRead(c.s, e.uid).tapped) ?? kin[0] ?? hunterOf(c.es);
  }),
  newest: now((c) => c.s.followers.reduce<Follower | null>((a, f) => (a === null || f.joined > a.joined ? f : a), null)),
  hunter: now((c) => hunterOf(c.es)),
  /** The health Maren has lost and not had back. */
  lacks: now((c) => c.es.run.maxHp - c.es.run.hp),
  /** The hunter's hardest strike of this round; 0 where it shows none. */
  hardest: now((c) => hardestStrike(c.es, c.s)?.amount ?? 0),
  /** 1 while the hunter has half its health or less, 0 before. */
  hunterhalf: count((c) => {
    const hunter = hunterOf(c.es);
    return hunter !== null && hunter.hp * 2 <= hunter.maxHp ? 1 : 0;
  }),
  /** The card in her hand that costs most as it stands now. Null for an empty hand. */
  dear_hand: now((c) => {
    const uid = dearestNow(c.es, c.s);
    return uid === null ? null : { uid };
  }),
  lastblow: now((c) => me(c) !== null && c.s.flags[LAST_BLOW] === me(c)!.id),
  all: now(() => MOST_AT_ONCE), kins: word("kins"), foes: word("foes"), followers: word("followers"), now: word("now"), fight: word("fight"),
  // Of the event, and of what she named.
  me: now((c) => c.me), it: now((c) => c.it), sub: now((c) => c.sub ?? c.it), foe: now((c) => c.foe),
  host: now((c) => (me(c) === null ? null : hostOf(c.s, me(c)!))),
  aim: now((c) => c.aim), picked: now((c) => c.picked), n: now((c) => c.n), took: now(tookOf), blocked: now((c) => c.blocked), unguarded: now((c) => !c.blocked), raked: now((c) => c.raked),
};
/** Of a blow of `n` that met this follower, what its toughness took (rules 5): the figure the page shows over it. */
function tookOf(c: Ctx): number {
  const f = me(c);
  return f === null || !stands(c.s, f) ? c.n : Math.max(0, Math.min(c.n, c.n + leftOf(c.es, c.s, f)));
}
/** The follower whose blow felled the hunter (a flag of the fight, set as it falls). */
export const LAST_BLOW = "lastblow";

// ---- verbs -------------------------------------------------------------------------------------------------------------------

const v = (takes: string, need: number, run: Verb["run"]): Verb => ({ takes: takes === "" ? [] : takes.split(" "), need, run });

/** One of the several a line brings or lifts: it joins, is answered and makes room before the next one joins. */
const inTurn = (c: Ctx, joins: () => void): void => {
  if (c.es.enc.outcome === null) oneThing(c.es, c.s, joins);
};
const fries = (c: Ctx, n: unknown, o: { readonly quick?: boolean; readonly strike?: boolean; readonly growth?: number }): void => {
  for (let i = 0; i < Math.min(whole(n), 200); i++)
    inTurn(c, () => {
      const f = join(c.es, c.s, { key: "fry", power: 1, toughness: 1 }, { cause: c.cause, quick: o.quick === true || o.strike === true, growth: o.growth ?? 0 });
      // One that joins the strike is one more striker of this END TURN's (round.ts reads them from the orders).
      if (o.strike === true && c.s.flags["turn.ending"] === 1) c.s.orders = [...c.s.orders, { follower: f.id, kind: "s" }];
    });
};
const vents = (c: Ctx, n: unknown): number => (c.burnt = vent(c.es, c.s, whole(n), c.cause));
/** Sinks the laid sources she named, as many as `k`. Returns how many went; the line knows which, for `relay`. */
const sinkSources = (c: Ctx, k: unknown): number => {
  const all = cards(c).filter((uid) => c.s.sources.some((x) => x.card === uid)).slice(0, whole(k));
  for (const uid of all) unlay(c.es, c.s, uid, "spent", c.cause);
  c.sank.push(...all);
  return all.length;
};
/** Lays these again, one after another, as far as each still lies in the spent pile. */
const layAgain = (c: Ctx, uids: readonly number[]): void => {
  for (const uid of uids) if (lies(c.es, uid, c.s) === "spent") inTurn(c, () => void lay(c.es, c.s, uid, c.cause));
};
/** Lays the next source of her deck: its order is the shuffle's, so it is any of them, and most often one of the colour she has most of. */
const layNext = (c: Ctx): void => {
  const { window, unseen } = c.es.enc.piles;
  const uid = [...window, ...unseen].find((u) => kindOf(c.es, u) === "source");
  if (uid !== undefined) inTurn(c, () => void lay(c.es, c.s, uid, c.cause));
};
/** The spent follower she named, or the dearest there. */
const spentAim = (c: Ctx, x: Any): number | null => {
  const uid = cardIn(x);
  return uid !== null && lies(c.es, uid, c.s) === "spent" && kindOf(c.es, uid) === "follower" ? uid : (dearestSpent(c)?.uid ?? null);
};
const raise = (c: Ctx, uid: number, quick: unknown): Follower => join(c.es, c.s, { card: uid }, { cause: c.cause, quick: Boolean(quick) });
const sunkCards = (c: Ctx): readonly number[] => spentOf(c.es, c.s).filter((u) => kindOf(c.es, u) === "follower");
const takeBack = (c: Ctx, uid: number | null): void => {
  if (uid === null || lies(c.es, uid, c.s) !== "spent") return;
  moveCard(c.es, c.s, uid, "hand", c.cause);
  tell(c.es, c.s, FALL_EV.back, 1, { who: { c: uid }, cause: c.cause });
};
/** Raises these one after another, from wherever each lies, as far as it is off the floor when it comes to it. */
const raiseEach = (c: Ctx, uids: readonly number[], quick: unknown, then: (f: Follower) => void = () => {}): void => {
  for (const uid of uids) inTurn(c, () => (lies(c.es, uid, c.s) === "floor" ? undefined : then(raise(c, uid, quick))));
};
/** What a line lets her, a follower or a foe do from now on, told where it changes nothing on the floor. */
const given = (c: Ctx, gives: Gives, n: number, who?: Body): void => {
  if (n > 0) tell(c.es, c.s, FALL_EV.given, n, { cause: c.cause, gives, ...(who === undefined ? {} : { who: isFoe(who) ? { e: who.uid } : { f: topOf(c.s, who).id } }) });
};
/** One that stands is another from now on. */
const becomes = (c: Ctx, f: Follower, other: Partial<Follower>): void => {
  const was = lastOf(c.es, c.s, f);
  Object.assign(f, other);
  tell(c.es, c.s, FALL_EV.becomes, 0, { who: { f: f.id }, cause: c.cause, was });
};

const heals = (c: Ctx, n: number): void => {
  const healed = healPlayer(c.es.run, n);
  if (healed <= 0) return;
  c.es.log.emit({ e: "hp", unit: { unit: "player" }, delta: healed, after: c.es.run.hp, cause: "heal" });
  tell(c.es, c.s, FALL_EV.heals, healed, { cause: c.cause });
};
/** Who waits: no order, and not tired, for that one has Acted. */
const waiting = (c: Ctx): readonly Follower[] => c.s.followers.filter((f) => !f.tapped && leftOf(c.es, c.s, f) > 0 && !c.s.orders.some((o) => o.follower === f.id));
/** Whether Maren has the health to give an arm. */
export const armSpared = (es: EncSim): boolean => es.run.hp > ARM.health;
/** The flag of the fight that counts the arms she has given and not had back. */
export const ARMS = "arms";

/** It strikes the foe that struck: nothing steps between, and a kin does not strike back. */
const answers = (c: Ctx, f: Follower, foe: EnemyState, together = 1): number => strikeNow(c.es, c.s, f, c.cause, { together, ...(isKin(c.es, foe) ? { at: foe.uid, unhurt: true } : { clear: true }) });

export const VERBS: Readonly<Record<string, Verb>> = {
  max: v("a b", 2, (_, a, b) => Math.max(Number(a), Number(b))),
  min: v("a b", 2, (_, a, b) => Math.min(Number(a), Number(b))),
  // ---- reading a creature: one that is gone, as it last stood
  pw: v("b", 1, (c, b) => (isFollower(b) && stands(c.s, b) ? powerOf(c.es, c.s, b) : isFollower(b) || isFoe(b) ? lastOf(c.es, c.s, b).power : 0)),
  th: v("b", 1, (c, b) => (isFollower(b) && stands(c.s, b) ? toughnessOf(c.es, c.s, b) : isFollower(b) || isFoe(b) ? lastOf(c.es, c.s, b).toughness : 0)),
  gr: v("b", 1, (c, b) => (isFollower(b) && stands(c.s, b) ? growthOf(c.s, b) : isFollower(b) || isFoe(b) ? lastOf(c.es, c.s, b).growth : 0)),
  printed_th: v("b", 1, (_, b) => mine(b)?.toughness ?? 0),
  guests: v("b", 1, (c, b) => (isFollower(b) ? topOf(c.s, b).guests.length : 0)),
  timesjoined: v("b", 1, (c, b) => Math.max(1, c.s.ledger.timesjoined[String(cardIn(b) ?? "")] ?? 0)),
  floor: v("key", 1, (c, key) => allMine(c.s).filter((f) => f.key === String(key).replaceAll("-", "_")).length),
  spent: v("key", 1, (c, key) => spentOf(c.es, c.s).filter((u) => cardByUid(c.es, u)?.key === String(key).replaceAll("-", "_")).length),
  cost: v("x", 1, (c, x) => cost(c, x)),
  follower: v("x", 1, (c, x) => isFollower(x) || kindOf(c.es, cardIn(x) ?? 0) === "follower"),
  // ---- joining
  fry: v("n quick strike grown", 0, (c, n = 1, quick, strike, grown) => fries(c, n, { quick: Boolean(quick), strike: Boolean(strike), growth: whole(grown ?? 0) })),
  pup: v("n", 1, (c, n) => void join(c.es, c.s, { key: "pup", power: whole(n), toughness: whole(n) }, { cause: c.cause })),
  bed: v("", 0, (c) => {
    const uid = cardIn(c.me as Any);
    const key = uid === null ? "" : (cardByUid(c.es, uid)?.key ?? "");
    join(c.es, c.s, { key, power: 0, toughness: 3 }, { cause: c.cause });
  }),
  // With `n`, one of a name for each `n`, the first in order that is off the floor: every copy hears the same sinking.
  joinfree: v("me n", 1, (c, x, n) => {
    const uid = isFollower(x) ? null : cardIn(x);
    if (uid === null || lies(c.es, uid, c.s) === "floor") return;
    if (n !== undefined) {
      const { key, tier } = cardByUid(c.es, uid)!;
      const came = `came.${key}.${tier}`;
      if (c.s.flags[came] === whole(n)) return;
      c.s.flags[came] = whole(n);
    }
    raise(c, uid, false);
  }),
  copyjoin: v("me full", 1, (c, x, full) => void (isFollower(x) && copy(c.es, c.s, x, c.cause, { growth: Boolean(full) }))),
  ghostcopy: v("temp", 0, (c, temp) => {
    const b = biggest(c.es, c.s);
    if (b !== null) copy(c.es, c.s, b, c.cause, { growth: true, ...(temp ? { until: c.es.enc.turn + 1 } : {}) });
  }),
  rejoin: v("b dp dt", 1, (c, b, dp = 0, dt = 0) => void (isFollower(b) && comeBack(c.es, c.s, b, c.cause, [Number(dp), Number(dt)]))),
  rejoin_other: v("b", 1, (c, b) => void (isFollower(b) && rejoin(c.es, c.s, b, { cause: c.cause }))),
  rejoin_cheap: v("", 0, (c) => {
    for (const f of cheaperThan(c, cost(c, me(c)))) inTurn(c, () => void rejoin(c.es, c.s, f, { cause: c.cause }));
  }),
  rejoin_all: v("", 0, (c) => {
    const top = me(c) === null ? null : topOf(c.s, me(c)!);
    for (const f of [...c.s.followers]) if (f !== top) inTurn(c, () => void rejoin(c.es, c.s, f, { cause: c.cause, growth: true }));
  }),
  raiseup: v("x quick", 1, (c, x, quick) => {
    const uid = spentAim(c, x);
    if (uid !== null) raise(c, uid, quick);
  }),
  raise_sunk: v("quick", 0, (c, quick) => raiseEach(c, sunkAway(c.es, c.s), quick)),
  raise_small: v("most quick", 1, (c, most, quick) => {
    raiseEach(c, sunkCards(c).filter((uid) => costOf(c.es, uid) <= Number(most)), quick, (f) => (c.s.flags[`${RAISED}${f.id}`] = 1));
  }),
  sink_raised: v("", 0, (c) => sinkRaised(c.es, c.s, c.cause)),
  savenext: v("", 0, (c) => {
    c.s.flags[SAVES] = 1;
    given(c, "saves", 1);
  }),
  freejoin: v("most", 1, (c, most) => {
    const uid = dearest(c.es, handOf(c.es).filter((x) => wholeCost(costNow(c.es, c.s, x)) <= Number(most)), "follower");
    if (uid !== null) raise(c, uid, false);
  }),
  amber: v("", 0, (c) => {
    const uid = biggestSunkLast(c);
    if (uid === null) c.did = false;
    else raise(c, uid, false);
  }),
  // ---- one body and another
  board: v("me on", 2, (c, x, on) => void (isFollower(x) && isFollower(on) && board(c.es, c.s, x, on))),
  fuse: v("most", 0, (c, most = 2) => fuse(c.es, c.s, named(c).slice(0, whole(most)), c.cause)),
  hatch: v("full", 0, (c, full) => {
    const b = biggest(c.es, c.s);
    if (b === null) return;
    for (const f of c.s.followers)
      if (f.key === "fry" && f !== b) becomes(c, f, { key: b.key, tier: b.tier, power: b.power, toughness: b.toughness, young: b.young, growth: full ? Math.max(f.growth, b.growth) : f.growth, guests: [...f.guests, ...guestsLike(c.s, b, Boolean(full))] });
  }),
  split: v("full", 0, (c, full) => {
    const f = me(c);
    if (f === null || !stands(c.s, f)) return;
    if (!full) becomes(c, f, { power: Math.ceil((f.power + f.growth) / 2), toughness: Math.ceil((f.toughness + f.growth) / 2), growth: 0 });
    copy(c.es, c.s, f, c.cause, { growth: true, alone: !full });
  }),
  mimic: v("x quick", 0, (c, x, quick) => {
    const f = me(c);
    if (f === null || !stands(c.s, f)) return;
    const of = mine(x) ?? (foe(x) !== null && isKin(c.es, foe(x)!) ? foe(x) : null) ?? biggestOfAll(c, f);
    if (of === null) return;
    if (quick) f.quick = true;
    if (isFoe(of)) {
      const { growth } = foeRead(c.s, of.uid);
      becomes(c, f, { key: of.enemy, tier: 0, power: kinPower(c.es, c.s, of) - growth, toughness: of.maxHp - growth, growth });
      return;
    }
    becomes(c, f, { key: of.key, tier: of.tier, power: of.power, toughness: of.toughness, growth: of.growth, young: of.young, guests: guestsLike(c.s, of, true) });
    if (wordsNow(c.es, f).on.joins?.some((l) => l.calls.has("mimic")) !== true) doOwn(c.es, c.s, f, "joins");
  }),
  swallow: v("kin", 1, (c, x) => {
    const f = me(c);
    const e = foe(x);
    if (f !== null && e !== null && stands(c.s, f)) grow(c.es, c.s, f, swallow(c.es, c.s, f, e), c.cause);
  }),
  spit: v("mine", 0, (c, hers) => void (me(c) !== null && spit(c.es, c.s, me(c)!, c.cause, Boolean(hers)))),
  turnkin: v("kin keep", 1, (c, x, keep) => {
    const named = foe(x) !== null && isKin(c.es, foe(x)!) ? foe(x) : (kinBySize(c.es, c.s)[0] ?? null);
    if (named === null) return;
    for (const e of [named, ...kinOf(c.es).filter((k) => k !== named && k.enemy === named.enemy)]) {
      if (keep) kinCard(c, e, "run");
      turnKin(c.es, c.s, e, c.cause);
    }
  }),
  // `strikes`: once all have come over, and before a full floor makes room.
  takekin: v("strikes", 0, (c, strikes) => {
    const marked = kinOf(c.es).filter((e) => foeRead(c.s, e.uid).dazzled > 0 || foeRead(c.s, e.uid).stung > 0);
    const came = marked.flatMap((e) => turnKin(c.es, c.s, e, c.cause) ?? []);
    if (strikes) for (const f of came) if (stands(c.s, f)) strikeNow(c.es, c.s, f, c.cause, { together: came.length });
  }),
  takeit: v("kin", 1, (c, x) => void (isFoe(x) && turnKin(c.es, c.s, x, c.cause))),
  takecard: v("kin keep", 1, (c, x, keep) => {
    const uid = isFoe(x) ? kinCard(c, x, keep ? "run" : "encounter") : null;
    if (uid === null) return;
    moveCard(c.es, c.s, uid, "hand", c.cause);
    tell(c.es, c.s, FALL_EV.back, 1, { who: { c: uid }, foe: { e: Number((x as EnemyState).uid) }, cause: c.cause });
  }),
  // ---- off the floor
  sink: v("b", 1, (c, b) => void (isFollower(b) && sink(c.es, c.s, topOf(c.s, b), c.cause))),
  down: v("mana", 0, (c, mana) => {
    // One after another: who waits for a sinking hears each while it still stands itself (King Crab).
    for (const f of named(c))
      inTurn(c, () => {
        sink(c.es, c.s, f, c.cause);
        draw(c.es, c.s, 1, c.cause);
        vents(c, 1);
        if (mana) gain(c.es, c.s, 1, c.cause, "heat");
      });
  }),
  marrow: v("b both", 1, (c, b, both) => {
    if (!isFollower(b)) return;
    sink(c.es, c.s, b, c.cause);
    for (let i = 0; i < 2; i++) doOwn(c.es, c.s, b, "joins");
    // Its own sinking is the first of the two.
    if (both) doOwn(c.es, c.s, b, "sinks");
  }),
  cannibal: v("full", 0, (c, full) => {
    const f = me(c);
    if (f === null || !stands(c.s, f)) return;
    const x = smallest(c.es, c.s, f);
    if (x === null) return;
    const n = powerOf(c.es, c.s, x) + (full ? toughnessOf(c.es, c.s, x) : 0);
    sink(c.es, c.s, x, c.cause);
    grow(c.es, c.s, f, n, c.cause);
  }),
  lift: v("b off", 1, (c, b, off = 0) => void (isFollower(b) && lift(c.es, c.s, b, c.cause, { n: whole(off), until: c.es.enc.turn }))),
  lift_many: v("off", 0, (c, off = 0) => named(c).reduce((n, f) => n + (lift(c.es, c.s, f, c.cause, { n: whole(off), until: c.es.enc.turn }) ? 1 : 0), 0)),
  // She takes them back and gains what each costs, whole.
  upwell: v("draws", 0, (c, draws) => {
    const costs = named(c).map((f) => [f, cost(c, f)] as const);
    const back = costs.filter(([f]) => lift(c.es, c.s, f, c.cause));
    gain(c.es, c.s, back.reduce((n, [, k]) => n + k, 0), c.cause);
    if (draws) draw(c.es, c.s, back.length, c.cause);
  }),
  escape: v("free", 0, (c, free) => void (me(c) !== null && lift(c.es, c.s, me(c)!, c.cause, { n: free ? FREE : 0, from: c.es.enc.turn + 1, until: c.es.enc.turn + 1 }))),
  rise: v("b", 1, (c, b) => void (isFollower(b) && rise(c.es, c.s, b, c.cause))),
  // ---- doing again
  again_joins: v("turns", 1, (c, turns) => {
    for (const f of [...allMine(c.s)])
      for (const line of wordsNow(c.es, f).on.joins ?? []) {
        if (line.whom !== "me") continue;
        for (const mark of Number(turns) >= 2 ? [DID, LAST + DID] : [DID]) if (c.s.ledger.used[`${mark}${line.id}@${f.id}`] !== undefined && stands(c.s, f)) doLine(c.es, c.s, line, f);
      }
  }),
  again_newest: v("", 0, (c) => {
    const f = [...c.s.followers].sort((a, b) => b.joined - a.joined).find((x) => wordsNow(c.es, x).on.joins?.some((l) => l.whom === "me"));
    if (f !== undefined) doOwn(c.es, c.s, f, "joins");
  }),
  again: v("n", 1, (c, n) => {
    c.s.flags[AGAIN] = (c.s.flags[AGAIN] ?? 0) + Math.max(1, whole(n));
    given(c, "again", Math.max(1, whole(n)));
  }),
  allnow: v("times", 0, (c, times = 1) => {
    for (let i = 0; i < whole(times); i++)
      for (const when of ["starts", "ends"] as const) {
        for (const k of [...c.s.kept]) for (const line of keptWords(c.es, k).on[when] ?? []) doLine(c.es, c.s, line, k);
        for (const f of [...allMine(c.s)]) if (f !== c.me && stands(c.s, f)) for (const line of wordsNow(c.es, f).on[when] ?? []) doLine(c.es, c.s, line, f);
      }
  }),
  // ---- striking, and what makes a strike
  strike: v("b clear", 1, (c, b, clear) => void (isFollower(b) && strikeNow(c.es, c.s, b, c.cause, { clear: Boolean(clear) }))),
  strike_all: v("grow clear", 0, (c, grows, clear) => {
    const all = [...c.s.followers];
    // All of them strike this turn, so the first already has the last beside it.
    for (const f of all) setsForth(c.s, f);
    for (const f of all) {
      if (!stands(c.s, f) || c.es.enc.outcome !== null) continue;
      const hurts = strikeNow(c.es, c.s, f, c.cause, { clear: Boolean(clear), together: all.length }) > 0;
      if (grows && hurts) grow(c.es, c.s, f, 1, c.cause);
    }
  }),
  answer: v("b foe", 2, (c, b, x) => void (isFollower(b) && isFoe(x) && answers(c, b, x))),
  waiters: v("foe", 1, (c, x) => {
    if (!isFoe(x)) return;
    const waits = waiting(c);
    for (const f of waits) setsForth(c.s, f);
    for (const f of waits) if (x.hp > 0) answers(c, f, x, waits.length);
  }),
  growwaiters: v("n", 1, (c, n) => {
    for (const f of waiting(c)) grow(c.es, c.s, f, whole(n), c.cause);
  }),
  fight: v("b kin", 2, (c, b, x) => {
    if (!isFollower(b)) return;
    for (const e of x === "kins" ? [...kinOf(c.es)] : isFoe(x) && isKin(c.es, x) ? [x] : []) if (e.hp > 0) strikeNow(c.es, c.s, b, c.cause, { at: e.uid, unhurt: true });
  }),
  morestrike: v("b n", 2, (c, b, n) => {
    if (!isFollower(b)) return;
    topOf(c.s, b).more += whole(n);
    given(c, "strikes", whole(n), b);
  }),
  double: v("b", 1, (c, b) => void (isFollower(b) && double(c.es, c.s, b, c.cause))),
  trade: v("b all", 1, (c, b, all) => void (isFollower(b) && stands(c.s, b) && tradeTeeth(c.es, c.s, topOf(c.s, b), c.cause, Boolean(all)))),
  pump: v("b power toughness", 3, (c, b, p, t) => void (isFollower(b) && pump(c.es, c.s, b, Number(p), Number(t), c.cause))),
  pumpall: v("power toughness", 2, (c, p, t) => {
    c.s.floorPump = { power: c.s.floorPump.power + Number(p), toughness: c.s.floorPump.toughness + Number(t) };
    tell(c.es, c.s, FALL_EV.pump, Number(p), { cause: c.cause });
  }),
  wake: v("b", 1, (c, b) => {
    if (!isFollower(b) || topOf(c.s, b).wake || staticOf(c.es, c.s, b, "still_guards") > 0) return;
    topOf(c.s, b).wake = true;
    given(c, "guards", 1, b);
  }),
  wake_all: v("draws", 0, (c, draws) => {
    c.s.flags["turn.wake"] = 1;
    if (draws) c.s.flags["turn.wakedraws"] = (c.s.flags["turn.wakedraws"] ?? 0) + 1;
    given(c, "guards", 1);
  }),
  miss: v("n", 1, (c, n) => {
    c.s.flags["turn.miss"] = (c.s.flags["turn.miss"] ?? 0) + whole(n);
    given(c, "misses", whole(n));
  }),
  // ---- damage and marks
  hit: v("at n rich", 2, (c, at, n, rich = 0) => {
    const x = target(at);
    return x === null ? 0 : hit(c.es, c.s, x, whole(n), c.cause, whole(rich));
  }),
  hit_others: v("it n", 2, (c, x, n) => {
    for (const e of [...kinOf(c.es)]) if (e !== x) hit(c.es, c.s, e.uid, whole(n), c.cause);
    hit(c.es, c.s, "hunter", whole(n), c.cause);
  }),
  hurt: v("b n", 2, (c, b, n) => void (isFollower(b) && hurt(c.es, c.s, b, whole(n), c.cause))),
  sting: v("x n", 2, (c, x, n) => {
    const by = c.foe === null ? undefined : { e: c.foe.uid as number };
    if (x === "followers") for (const f of [...c.s.followers]) sting(c.es, c.s, f, whole(n), c.cause);
    else if (x === "foes" || x === "kins") {
      if (x !== "kins" && hunterOf(c.es) !== null) sting(c.es, c.s, hunterOf(c.es)!.uid, whole(n), c.cause);
      for (const e of kinOf(c.es)) sting(c.es, c.s, e.uid, whole(n), c.cause);
    } else if (isFoe(x)) sting(c.es, c.s, x.uid, whole(n), c.cause);
    else if (isFollower(x)) sting(c.es, c.s, x, whole(n), c.cause, by);
  }),
  double_sting: v("x", 1, (c, x) => {
    for (const e of x === "foes" ? c.es.enc.enemies : isFoe(x) ? [x] : []) doubleSting(c.es, c.s, e.uid, c.cause);
  }),
  cash: v("stays", 0, (c, stays) => {
    for (const e of [...c.es.enc.enemies]) if (c.es.enc.outcome === null) cash(c.es, c.s, e.uid, c.cause, Boolean(stays));
  }),
  stings_stay: v("n", 1, (c, n) => void (c.s.flags[STING_STAYS] = Math.max(c.s.flags[STING_STAYS] ?? 0, whole(n)))),
  dazzle: v("x", 1, (c, x) => {
    for (const e of x === "foes" || x === "kins" ? [...c.es.enc.enemies] : isFoe(x) ? [x] : []) if (x !== "kins" || isKin(c.es, e)) dazzle(c.es, c.s, e.uid, c.cause);
  }),
  numb: v("x fight", 1, (c, x, all) => {
    if (!isFoe(x)) return;
    numb(c.s, x.uid, Boolean(all));
    given(c, "weaker", 1, x);
  }),
  // ---- food and growth
  drop: v("n", 1, (c, n) => drop(c.es, c.s, whole(n), c.cause)),
  vent: v("n", 1, (c, n) => vents(c, n)),
  vent_each: v("n", 1, (c, n) => {
    for (let i = 0; i < Math.min(whole(n), 99) && c.es.enc.outcome === null; i++) vents(c, 1);
  }),
  boil: v("n", 1, (c, n) => {
    for (let i = 0; i < Math.min(whole(n), 99) && c.es.enc.outcome === null; i++) {
      drop(c.es, c.s, 1, c.cause);
      vents(c, 1);
    }
  }),
  gulp: v("b n", 2, (c, b, n) => (isFollower(b) ? gulp(c.es, c.s, b, whole(n), c.cause) : 0)),
  gulp_hungry: v("n", 1, (c, n) => {
    for (const f of [...c.s.followers].sort((a, b) => a.joined - b.joined)) if (c.s.ledger.used[`ate ${f.id}`] === undefined) gulp(c.es, c.s, f, whole(n), c.cause);
  }),
  feast: v("stays", 0, (c, stays) => {
    const n = c.s.fall;
    let ate = false;
    for (const f of [...c.s.followers]) ate = gulp(c.es, c.s, f, n, c.cause, "gulp", true) > 0 || ate;
    // With nobody to eat it, it lies where it was.
    if (!stays && ate) c.s.fall = Math.max(0, c.s.fall - n);
  }),
  grow: v("b n", 2, (c, b, n) => {
    if (isFollower(b)) grow(c.es, c.s, b, whole(n), c.cause);
    else if (isFoe(b)) foeGrows(c.es, c.s, b.uid, whole(n));
  }),
  growall: v("n", 1, (c, n) => {
    for (const f of [...c.s.followers]) if (f !== c.me && f !== c.it) grow(c.es, c.s, f, whole(n), c.cause);
  }),
  growhosts: v("n", 1, (c, n) => {
    for (const f of me(c) === null ? [] : [...servedBy(c.es, c.s, me(c)!)]) grow(c.es, c.s, f, whole(n), c.cause);
  }),
  ungrow: v("b", 1, (c, b) => void (isFollower(b) && shrink(c.s, topOf(c.s, b)))),
  ungrow_all: v("", 0, (c) => c.s.followers.reduce((n, f) => n + shrink(c.s, f), 0)),
  keepgrow: v("me n", 2, (c, x, n) => {
    const uid = cardIn(x);
    if (uid !== null) {
      const memo = (c.s.memo[String(uid)] ??= {});
      memo.growth = (memo.growth ?? 0) + whole(n);
      if (lies(c.es, uid, c.s) === "hand") tell(c.es, c.s, FALL_EV.grow, whole(n), { who: { c: uid }, cause: c.cause });
    }
    if (isFollower(x) && x !== c.it) grow(c.es, c.s, x, whole(n), c.cause);
  }),
  eatspent: v("", 0, (c) => {
    const f = me(c);
    const uid = dearest(c.es, spentOf(c.es, c.s));
    if (f === null || uid === null || costOf(c.es, uid) === 0 || !stands(c.s, f)) return;
    moveCard(c.es, c.s, uid, "floor", c.cause);
    f.held.push(uid);
    grow(c.es, c.s, f, costOf(c.es, uid), c.cause);
  }),
  giveback: v("", 0, (c) => {
    for (const uid of me(c)?.held.splice(0) ?? []) moveCard(c.es, c.s, uid, "hand", c.cause);
  }),
  // ---- a line's own number
  tally: v("n", 1, (c, n) => void (c.me !== null && "num" in c.me && (c.me.num += whole(n)))),
  remember: v("n", 1, (c, n) => void (c.me !== null && "num" in c.me && (c.me.num = whole(n)))),
  // ---- cards
  draw: v("n", 0, (c, n = 1) => draw(c.es, c.s, Math.min(whole(n), 99), c.cause)),
  drawfree: v("n", 1, (c, n) => {
    const had = new Set(handOf(c.es));
    draw(c.es, c.s, Math.min(whole(n), 99), c.cause);
    for (const uid of handOf(c.es)) if (!had.has(uid)) {
      cheaper(c.es, c.s, uid, { n: FREE, until: null });
      tell(c.es, c.s, FALL_EV.given, 0, { who: { c: uid }, cause: c.cause, gives: "costs" });
    }
  }),
  look: v("n spend grow", 1, (c, n, spend, grows) => look(c.es, c.s, whole(n), c.cause, { spend: Boolean(spend), ...(grows ? { grow: whole(grows) } : {}) })),
  totop: v("me", 1, (c, x) => {
    const uid = cardIn(x);
    if (uid !== null && lies(c.es, uid, c.s) === "spent") moveCard(c.es, c.s, uid, "top", c.cause);
  }),
  tohand: v("me", 1, (c, x) => takeBack(c, cardIn(x))),
  regain: v("x", 1, (c, x) => takeBack(c, spentAim(c, x))),
  regain_more: v("n", 1, (c, n) => {
    for (let i = 0; i < whole(n); i++) takeBack(c, dearestSpent(c)?.uid ?? null);
  }),
  regaintrick: v("", 0, (c) => takeBack(c, dearest(c.es, spentOf(c.es, c.s).filter((uid) => c.s.flags[`${INKED}${uid}`] !== 1), "trick"))),
  alltricks: v("free", 0, (c, free) => {
    for (const uid of [...spentOf(c.es, c.s)]) if (kindOf(c.es, uid) === "trick") takeBack(c, uid);
    if (!free) return;
    c.s.flags[NEXT_FREE] = 1;
    given(c, "free", 1);
  }),
  spend: v("n", 1, (c, n) => {
    let k = 0;
    for (const uid of cards(c)) {
      if (k >= whole(n) || lies(c.es, uid, c.s) !== "hand") continue;
      moveCard(c.es, c.s, uid, "spent", c.cause);
      k += 1;
    }
    return k;
  }),
  comeback: v("yes", 1, (c, yes) => {
    const uid = cardIn(c.me as Any);
    if (uid === null || !yes) return;
    moveCard(c.es, c.s, uid, "hand", c.cause);
    tell(c.es, c.s, FALL_EV.back, 1, { who: { c: uid }, cause: c.cause });
  }),
  wait: v("n half", 1, (c, _n, half) => {
    const uid = cards(c).find((u) => lies(c.es, u, c.s) === "hand") ?? dearest(c.es, handOf(c.es));
    if (uid === null) return;
    moveCard(c.es, c.s, uid, "floor", c.cause);
    c.s.aside.push({ card: uid, turn: c.es.enc.turn + (half ? Math.max(1, Math.ceil(costOf(c.es, uid) / 2)) : 1) });
    tell(c.es, c.s, FALL_EV.aside, uid, { who: { c: uid }, cause: c.cause });
  }),
  swallowtrick: v("", 0, (c) => {
    const f = me(c);
    const uid = dearest(c.es, handOf(c.es), "trick");
    if (f === null || uid === null || !stands(c.s, f)) return;
    moveCard(c.es, c.s, uid, "floor", c.cause);
    f.held.push(uid);
  }),
  casttrick: v("times", 0, (c, times = 1) => {
    for (const uid of me(c)?.held.splice(0) ?? []) castTrick(c.es, c.s, uid, { times: whole(times), cause: c.cause });
  }),
  cheaper: v("x n", 2, (c, x, n) => {
    const uid = cardIn(x);
    if (uid === null) return;
    cheaper(c.es, c.s, uid, { n: whole(n), until: null });
    if (lies(c.es, uid, c.s) === "hand") tell(c.es, c.s, FALL_EV.given, wholeCost(costNow(c.es, c.s, uid)), { who: { c: uid }, cause: c.cause, gives: "costs" });
  }),
  coil: v("", 0, (c) => {
    const waits = c.s.followers.filter((f) => leftOf(c.es, c.s, f) > 0 && !c.s.orders.some((o) => o.follower === f.id));
    const f = waits.reduce<Follower | null>((a, b) => (a === null || sizeOf(c.es, c.s, b) > sizeOf(c.es, c.s, a) ? b : a), null);
    if (f === null) return;
    f.coiled = true;
    given(c, "coils", 1, f);
  }),
  rejoins: v("b", 1, (c, b) => void (isFollower(b) && doOwn(c.es, c.s, b, "joins"))),
  sail: v("x", 1, (c, x) => {
    const uid = cardIn(x);
    if (uid !== null && !Object.keys(c.s.flags).some((k) => k.startsWith(SAILS))) c.s.flags[`${SAILS}${uid}`] = 1;
  }),
  // ---- sources and mana
  mana: v("n colour", 1, (c, n, colour) => gain(c.es, c.s, Math.min(whole(n), 999), c.cause, colour as Colour | undefined)),
  morelay: v("n", 1, (c, n) => {
    c.s.lays += whole(n);
    given(c, "lays", whole(n));
  }),
  /** The hunter's own rule does not count for `n` rounds, this one first. */
  hush: v("n", 1, (c, n) => hushes(c.es, c.s, whole(n), c.cause)),
  /** Her sources and her stones give nothing in one turn more, from her next on. */
  dry: v("", 0, (c) => {
    c.s.flags[DRY] = (c.s.flags[DRY] ?? 0) + 1;
    given(c, "dry", 1);
  }),
  eatsources: v("n each", 2, (c, n, each) => {
    const f = me(c);
    const k = sinkSources(c, n);
    if (f === null) return;
    f.sank = [...(f.sank ?? []), ...c.sank.splice(0)];
    grow(c.es, c.s, f, k * whole(each), c.cause);
  }),
  sinksources: v("n", 1, (c, n) => sinkSources(c, n)),
  relay: v("n", 0, (c, n) => layAgain(c, n === undefined ? (me(c)?.sank ?? []) : c.sank.splice(0, whole(n)))),
  laynext: v("", 0, (c) => layNext(c)),
  // Two of a word: she takes `n` of her sources back (it says how many went), or (Whale Tooth) this follower keeps a share of its growth.
  carry: v("n share", 1, (c, n, share) => {
    if (isFollower(n)) {
      const kept = Math.floor(n.growth * Number(share ?? 1));
      if (n.card !== null) c.s.flags[`${NEXT_GROW}${n.card}`] = kept;
      if (n.card !== null && kept > 0) tell(c.es, c.s, FALL_EV.given, kept, { who: { f: n.id }, cause: c.cause, gives: "next" });
      return 0;
    }
    let k = 0;
    for (const uid of cards(c)) if (k < whole(n) && unlay(c.es, c.s, uid, "hand", c.cause)) k += 1;
    return k;
  }),
  stone: v("n", 1, (c, n) => {
    c.s.flags[MORE_MANA] = (c.s.flags[MORE_MANA] ?? 0) + whole(n);
    // While the pool is shut, what fills it next has this in it.
    if (c.s.flags[SHUT] === 1) tell(c.es, c.s, FALL_EV.mana, whole(n), { cause: c.cause });
    else gain(c.es, c.s, whole(n), c.cause);
  }),
  // ---- the run and Maren
  heal: v("n most", 2, (c, n, most) => {
    const by = Math.min(whole(n), whole(most) - (c.s.flags["healed"] ?? 0));
    if (by <= 0) return;
    c.s.flags["healed"] = (c.s.flags["healed"] ?? 0) + by;
    heals(c, by);
  }),
  // An arm of hers for her health. With no more than it costs she keeps it, so a trick that happens twice cannot be the end of her.
  arm: v("tier", 0, (c, tier = 0) => {
    if (!armSpared(c.es)) return;
    loseHp(c.es, { unit: "player" }, ARM.health);
    c.s.touched = true;
    countTurn(c.s.ledger, "bled", ARM.health);
    c.s.flags[ARMS] = (c.s.flags[ARMS] ?? 0) + 1;
    tell(c.es, c.s, FALL_EV.gives, ARM.health, { cause: c.cause });
    const { power, toughness } = wordsOf(c.es.game, ARM.key, whole(tier)).face!.body!;
    join(c.es, c.s, { key: ARM.key, tier: whole(tier), power, toughness }, { cause: c.cause });
  }),
  // As often as she gave one and no oftener, however many like it stand there.
  armback: v("", 0, (c) => {
    if ((c.s.flags[ARMS] ?? 0) <= 0) return;
    c.s.flags[ARMS]! -= 1;
    heals(c, ARM.health);
  }),
  // She hangs a sign on each place she named that has none yet. Returns how many: one that happens twice finds them hung.
  shut: v("", 0, (c) => {
    const { signs = { at: [], old: 0, left: fallTuning(c.es.game).floor } } = c.s;
    const now = places(c).filter((p) => !signs.at.includes(p));
    if (now.length === 0) return 0;
    c.s.signs = { ...signs, at: [...signs.at, ...now], left: floorNow(c.es, c.s) - now.length };
    for (const p of now) tell(c.es, c.s, FALL_EV.signs, p, { cause: c.cause });
    return now.length;
  }),
  // A card she left at home comes to her hand.
  fetch: v("x", 1, (c, x) => {
    const uid = cardIn(x);
    if (uid === null || !homeOf(c.es, c.s).includes(uid)) return;
    comesFromHome(c.es, c.s, uid, "hand", c.cause);
    tell(c.es, c.s, FALL_EV.back, 1, { who: { c: uid }, cause: c.cause });
  }),
  // The dearest followers left at home come to the fight: so many to her hand, and the next to her spent pile.
  fromhome: v("hand spent", 2, (c, hand, spent) => {
    const home = homeOf(c.es, c.s).filter((u) => kindOf(c.es, u) === "follower");
    for (let i = 0; i < whole(hand) + whole(spent); i++) {
      const uid = dearest(c.es, home);
      if (uid === null) return;
      home.splice(home.indexOf(uid), 1);
      comesFromHome(c.es, c.s, uid, i < whole(hand) ? "hand" : "spent", c.cause);
    }
  }),
  growguards: v("n", 1, (c, n) => {
    for (const f of [...c.s.followers]) if (c.s.orders.some((o) => o.follower === f.id && o.guards !== undefined)) grow(c.es, c.s, f, whole(n), c.cause);
  }),
  rungrow: v("n", 1, (c, n) => {
    const uid = cardIn(c.me as Any);
    if (uid === null) return;
    c.s.flags[`${RUN_GROW}${uid}`] = whole(n);
    tell(c.es, c.s, FALL_EV.given, whole(n), { who: { f: me(c)!.id }, cause: c.cause, gives: "run" });
  }),
};

/** A cost taken off that leaves nothing to pay. */
export const FREE = 99;
/** How often she has played a card this fight that counts it (Jet), by its number: play.ts counts, once the play is over. */
export const PLAYED = "played ";
/** The flag of a card that went into this turn's ink, by its uid. */
export const INKED = "turn.inkof ";
/** The next trick that costs mana costs nothing (Everything She Knows). */
export const NEXT_FREE = "nextfree";
/** Mana more each turn, for the fight (Grave Goods). */
export const MORE_MANA = "moremana";
/** The one card that comes back to her hand as her next turn starts and costs nothing that turn, by its number (Torn Sail). */
export const SAILS = "sail ";
/** What a card has grown for the rest of the run (Greenland Shark), and for the next fight it joins (Whale Tooth), by its number: the run takes both as the fight closes (state.ts `wonGrowth`). */
export const RUN_GROW = "rungrow ";
export const NEXT_GROW = "nextgrow ";

function shrink(s: FallState, top: Follower): number {
  const n = growthOf(s, top);
  for (const f of [top, ...top.guests]) {
    f.growth = 0;
    // What its card keeps for it off the floor (Lanternfish) is lost with the rest.
    if (f.card !== null) delete s.memo[String(f.card)]?.growth;
  }
  return n;
}
function biggestOfAll(c: Ctx, but: Follower): Body | null {
  const hers = biggest(c.es, c.s, but);
  const [kin] = kinBySize(c.es, c.s);
  if (kin === undefined) return hers;
  return hers === null || kinPower(c.es, c.s, kin) + kin.hp > powerOf(c.es, c.s, hers) + toughnessOf(c.es, c.s, hers) ? kin : hers;
}
/** The card of the biggest follower to sink last round, as big as it was then, where it still lies in the spent pile. */
function biggestSunkLast(c: Ctx): number | null {
  let best: number | null = null;
  let size = -1;
  for (const uid of sunkCards(c)) {
    const n = c.s.ledger.used[`${LAST}${SANK}${uid}`] ?? -1;
    if (n > size) [best, size] = [uid, n];
  }
  return best;
}
/** A kin as a card with its body, made for this fight or for the run. The pack has one for each kin, under the kin's own id. */
function kinCard(c: Ctx, e: EnemyState, lifetime: "encounter" | "run"): number | null {
  const id = cardId(e.enemy);
  if (c.es.game.content.cards[id] === undefined) return null;
  const card = createCard(c.es.run, id, 0, lifetime, gainPlace(c.es.state));
  if (lifetime === "run") c.es.log.emit({ e: "cardGained", card, def: id, tier: 0, lifetime });
  return card as number;
}
