// The landing: what it deals, item by item, and dealing it (synthesis 2.3, 2.10; promises 1, 3, 5, 11, 12, 17, 30, 52).
// `landingOf` is the one reckoning: `observe` shows it and `deal` deals the same number (promise 3). Unit `line-bar`.
//
// The sum, in order (2.3): trick points times the line's multiplier (spin's figure, its spot curve at a
// spin spot, the 720 its jump at four; and on top of it the additions for each trick and for the kinds, LN665 and LN666),
// and plain points after, or with the tricks' before it where a card says so (Back to Basics); Trench Wheels' points for each ride she paid for, the Strongbox's for her coin and the Cleaver's for the landings before it; then Blood In and the Dark God's Wheels as shares of the whole; then what the landing counts under Encore (`boards.ts`); rounded down
// once; then the marks last, the Bought's fifth and the lord's sand. Edge counts one more spin. A part's or a blessing's flat points are no trick's, so spin does
// not multiply them; a card's own (Shrine Nose, Cracked Deck) are its trick points, added as it is played (`cardop.ts`).
//
// A landing is an attack on each foe it reaches (core `computeHit`, `dealHit`): it hits the foe named, and what fells a
// foe carries on through the next foe's Block, to its right and then round from the left. Velvet's health stops at her
// floor, and nothing carries past her, at her floor or above it: the line brings no foe in. Her Highness comes out when
// she is hit at 1 (`payload.ts` reads `landedOn`).

import type { CardUid, EffectSource, EncSim, EnemyUid, EventLog } from "../../../../packages/core/src/index.ts";
import { cloneState, computeHit, dealHit, defOf, emitMech, encSim, enemyByUid, hitFactors, statusTableOf } from "../../../../packages/core/src/index.ts";
import { blessingsCounted, blessingWorks, daemonsStanding, lineOf } from "../state.ts";
import type { Bar, BarRead, BlessingId, Kind, Landing, LandingItem, LineCard, LineState, LineTuning, TallyStep, TimesPart } from "../types.ts";
import { KINDS, LINE, LINE_EV, barSize, emptyBar, kindsOn } from "../types.ts";
import { barLands, blessingSize, holds, ridesOf, spotPays, timesOf, timesParts } from "./bar.ts";
import { encoreTimes } from "./boards.ts";
import { moreOfHis, onBelly, swallows } from "./daemons.ts";
import { cardLineOf, foeLineOf, symbolsAt } from "./data.ts";
import { GODS, keepers, listens, loseHealth, plainCounts, spinsCounted, timesMore } from "./effects.ts";
import { partNow } from "./fit.ts";
import { stopsAt, getsUpWith, keepsDown, landedOnHabit, seenShare, shrugsOff } from "./habits.ts";
import { fliesAbout, fliesRaise } from "./marks.ts";
import { notesAimed, notesLanded } from "./watched.ts";
import { partDid } from "./parts.ts";
import { aimed } from "./payload.ts";
import type { ThingNow } from "./spots.ts";
import { beforeBlow, bossesHere, spotAdds, spotCounts, spotMultiplies, spotOut, spotRestSkips, withTrick } from "./spots.ts";
import { shareWord } from "./say.ts";
import { numberWord } from "./words.ts";
import type { Falls } from "./spot-verbs.ts";
import { callOff, lotsLeft, theirs } from "./spot-verbs.ts";
import { offLine } from "./foes.ts";
import { lineTuning } from "./tuning.ts";
import { roundsIn } from "./wheel.ts";

/** The line's own source in the narration: "loses 25 to the line". */
export const LINE_SOURCE: EffectSource = { src: "module", id: LINE };

/** The Bought's mark (2.12): her next landing is a fifth smaller. */
export const MARK_TAKES = 1 / 5;

/** One rounding, at the end; the nudge keeps an exact product (21 x 20/3) from flooring a hair under. */
const floorOf = (x: number): number => Math.floor(x + 1e-9);

/** A multiplier as the Land button says it: "1.5", "4", "4.67". */
const said = (x: number): string => String(Math.round(x * 100) / 100);

/** Whether a foe is Velvet, whose health the line stops at her floor (2.10). */
export function isVelvet(es: EncSim, uid: EnemyUid): boolean {
  const e = enemyByUid(es, uid);
  return e !== null && foeLineOf(es.game, e.enemy)?.role === "velvet";
}

/** What a landing counts of the line: the points the multiplier is put on (its tricks', and its plain cards' too under Back to Basics), the plain points that go on after it, the tricks left out in somebody's frame, and how many times over each card's points count. */
export type Counted = { readonly tricks: number; readonly plain: number; readonly framed: ReadonlySet<LineCard>; readonly times: (card: LineCard) => number };

/**
 * What of the line a landing on `foe` counts: every card but a trick that sticks to another foe while he stands
 * (`LineCard.framed`); with no foe named, every card that sticks to no one. The place may count a trick more than once, or
 * not at all (spots.ts `spotCounts`).
 */
export function counted(es: EncSim, s: LineState, foe: number | null): Counted {
  const framed = new Set(s.cards.filter((c) => c.framed !== undefined && c.framed !== foe && (enemyByUid(es, c.framed as EnemyUid)?.hp ?? 0) > 0));
  const place = spotCounts(es, s, foe);
  const times = (c: LineCard): number => (framed.has(c) ? 0 : c.plain ? 1 : place(c));
  const tricks = Math.max(0, s.trickPoints + s.cards.reduce((n, c) => n + (c.plain ? 0 : c.points * (times(c) - 1)), 0));
  return plainCounts(es, s) ? { tricks: tricks + s.plainPoints, plain: 0, framed, times } : { tricks, plain: s.plainPoints, framed, times };
}

/** What each card of the line put on the bar that is still there: what decay has taken is taken from the oldest cards that put it there. */
export function heldPuts(s: LineState): Bar[] {
  const bar = { ...s.bar };
  return [...s.cards].reverse().map((c) => {
    const put = emptyBar();
    for (const k of KINDS) {
      put[k] = Math.min(bar[k], c.put[k]);
      bar[k] -= put[k];
    }
    return put;
  }).reverse();
}

/**
 * The same with what its own words put there besides (`LineCard.also`), for what the page says of each card. Regression
 * (2026-12-25, somebody new to it): the spins Tre Flip lays by its words stood before the first card, so the line seemed to
 * have begun at more than twice what it had, and Tre Flip to have brought next to nothing.
 */
const saidPuts = (s: LineState): readonly Bar[] => heldPuts({ ...s, cards: s.cards.map((c) => (c.also === undefined ? c : { ...c, put: Object.fromEntries(KINDS.map((k) => [k, c.put[k] + c.also![k]])) as Bar })) });

/** The bar as each card of the line went onto it, and as the last left it: first what lies there and no card of the line put there (a landing left it, a blessing brought it). */
function barsOf(s: LineState): readonly Bar[] {
  const bar = { ...s.bar }, puts = saidPuts(s);
  for (const put of puts) for (const k of KINDS) bar[k] -= put[k];
  return [{ ...bar }, ...puts.map((put) => {
    for (const k of KINDS) bar[k] += put[k];
    return { ...bar };
  })];
}

/**
 * The line with its first `n` cards in it: what the others brought beside their symbols is not there yet, which is a Grip for
 * each hand trick and what their words gave, what they have put on the multiplier, and what holds while they lie there.
 */
function lineWith(s: LineState, bars: readonly Bar[], n: number): LineState {
  const cards = s.cards.slice(0, n), rest = s.cards.slice(n), gave = { ...s.gave }, there = new Set(cards.map((c) => c.uid));
  let { mult } = s;
  for (const { uid } of rest) {
    if (there.has(uid)) continue;
    mult -= gave[String(uid)] ?? 0;
    delete gave[String(uid)];
  }
  const grips = bars.at(-1)!.hands - bars[n]!.hands + rest.reduce((g, c) => g + (c.grips ?? 0), 0);
  return { ...s, cards, mult, gave, grip: Math.max(0, s.grip - grips) };
}

/** What the multiplier is made of with the first `n` cards of the line in it, and what the place adds there (`hour`). */
function partsWith(es: EncSim, s: LineState, bars: readonly Bar[], n: number, hour: number): readonly TimesPart[] {
  const line = lineWith(s, bars, n), read = barLands(es, s, bars[n]!), spins = spinsCounted(es, line, read);
  return timesParts(lineTuning(es.game), read, spins, spotPays(s, "spin"), timesMore(es, line, read, spins, hour));
}

/**
 * The line put together again a card at a time, for the landing's play-back: what the points and the multiplier stood at
 * once each card was in it (`barsOf`); what no card of the line put on the bar is there from the first. The last step is
 * the landing's own points and parts, and what the place adds comes in with it.
 */
export function tallyOf(es: EncSim, s: LineState, whole: readonly TimesPart[], line: Counted): readonly TallyStep[] {
  const bars = barsOf(s);
  let tricks = 0;
  let plain = 0;
  const all = plainCounts(es, s);
  return s.cards.map((c, i) => {
    if (c.plain) {
      plain += all ? 0 : c.points - (c.into ?? 0);
      tricks += all ? c.points : (c.into ?? 0);
    } else tricks += c.points * line.times(c);
    const last = i === s.cards.length - 1, parts = last ? whole : partsWith(es, s, bars, i + 1, 0);
    return { uid: c.uid, key: c.key, points: last ? line.tricks : tricks, times: timesOf(parts), parts, plain: last ? line.plain : plain, ...(c.round === undefined || c.kept === true ? {} : { round: c.round }) };
  });
}

/**
 * What the multiplier was made of before each card of the line, as everything but the line stands now: from one to the next,
 * and from the last to the whole, is what a card brought to it. A trick's hour is its own; one that stayed from an earlier
 * landing has none, since the hand has dropped. Regression (somebody who foretold every line of Act 1, 2026-12-25): at the
 * Gatehouse Clock an Ollie in the hand said +1.59 and over the line +0.59, and the line seemed to have begun at the hour it had now.
 */
export function timesWas(es: EncSim, s: LineState): readonly (readonly TimesPart[])[] {
  const bars = barsOf(s);
  return s.cards.map((_, i) => partsWith(es, s, bars, i, spotAdds(es, s, s.cards.slice(i).filter((c) => c.kept !== true && barSize(c.put) > 0).length)));
}

/** What the line's multiplier is made of as the bar stands, its line empty or not. */
export function timesNow(es: EncSim, s: LineState): readonly TimesPart[] {
  const t = lineTuning(es.game);
  const bar = barLands(es, s);
  const spins = spinsCounted(es, s, bar);
  return timesParts(t, bar, spins, spotPays(s, "spin"), timesMore(es, s, bar, spins));
}

/**
 * The kinds that have their four on this bar, as a landing counts it (`barLands`, `spinsCounted`): each lands as an
 * Ultimate, the spins as a 720. The star by the sum, the one on a card that would bring it, and what a landing says of itself go by this.
 */
export function foursOf(es: EncSim, s: LineState, bar: BarRead = barLands(es, s)): readonly Kind[] {
  const { seven20 } = lineTuning(es.game);
  return KINDS.filter((k) => (k === "spin" ? spinsCounted(es, s, bar) >= seven20 : bar[k] >= FOUR));
}
/** 2026-12-19, LN509 (the owner's number, as mechanics/feats.ts reads it): four of a kind is an Ultimate. */
const FOUR = 4;

/** What a foe has hit her for since she last landed on it, by the Hit List. */
export const owedBy = (s: Pick<LineState, "owes">, foe: EnemyUid): number => (s.owes ?? []).find((x) => x.foe === (foe as number))?.n ?? 0;

/**
 * The landing on `foe` as it stands: trick points times the multiplier, plain
 * points after, the 720, blessings (Edge, Blood In) and parts (the Wheels, Trench Wheels), then sand
 * and the mark last; the foes it fells in carry order, Velvet stopping at 1; Dead Hang's held hit it would pay; and the
 * spot's trick where it does it. With no `foe` it is on the thing in the row (`on`, spots.ts `targetNow`), and each of them gets his share of it, or all the thing holds.
 */
export const landingOf = (es: EncSim, s: LineState, foe: number | null, on: ThingNow | null = null): Landing => landed(es, s, foe, on, true);

/** The same with no play-back in it (`tally`), for whoever reckons with a landing and shows it to nobody: that is a third of its price. */
export const landingUntold = (es: EncSim, s: LineState, foe: number | null, on: ThingNow | null = null): Landing => landed(es, s, foe, on, false);

/** Whom a landing keeps out by the cards of its line, a lot for each without which the room wouldn't clear; null where none asks, nobody is to come, or it doesn't clear with them either. */
function doorOf(es: EncSim, s: LineState, clears: (line: LineState) => boolean): NonNullable<Landing["door"]> | null {
  const toCome = lotsLeft(es), ask = toCome === 0 ? [] : keepers(es, s);
  if (ask.length === 0 || !clears(s)) return null;
  const without = (c: LineCard): LineState => {
    const rest = { ...s, cards: [...s.cards], bar: { ...s.bar } };
    offLine(rest, c);
    return rest;
  };
  const shuts = Math.min(toCome, ask.filter((c) => !clears(without(c))).length);
  return { shuts, says: shuts === 0 ? "Whoever is next comes in, for the room would clear anyway." : shuts === 1 ? "Whoever is next stays out." : `The next ${numberWord(shuts)} lots stay out.` };
}

/** What the line comes to, item by item, and what that does to them. */
function comesTo(es: EncSim, s: LineState, foe: number | null, on: ThingNow | null) {
  const t = lineTuning(es.game);
  const items: LandingItem[] = [];
  const bar = barLands(es, s);
  const spins = spinsCounted(es, s, bar);
  const parts = timesNow(es, s);
  const times = timesOf(parts);
  const seven20 = spins >= t.seven20;
  const line = counted(es, s, foe);
  items.push({ what: "tricks", n: line.tricks, words: String(line.tricks) });
  if (times !== 1) items.push({ what: "spin", n: times, words: `× ${said(times)}` });
  if (seven20) items.push({ what: "seven20", n: t.spin[spotPays(s, "spin") ? "spot" : "plain"].at720, words: "a 720" });
  if (line.plain > 0) items.push({ what: "plain", n: line.plain, words: `+ ${line.plain}` });
  let sum = line.tricks * times + line.plain;

  if (holds(es, "trench_wheels")) {
    const n = t.parts.trenchFlat + t.parts.trenchWheels * ridesOf(s);
    sum += n;
    items.push({ what: "part", n, words: `+ ${n} for ${ridesOf(s) > 0 ? "the rides" : "the Trench Wheels"}`, by: "trench_wheels" });
  }
  // The Best Trick Medal: her biggest trick is counted once more, at what the line multiplies by.
  const best = holds(es, "best_trick_medal") ? Math.floor(Math.max(0, ...s.cards.filter((c) => !c.plain).map((c) => c.points * line.times(c))) * times) : 0;
  if (best > 0) {
    sum += best;
    items.push({ what: "part", n: best, words: `+ ${best} for the biggest trick`, by: "best_trick_medal" });
  }
  // The Strongbox: the coin in her pocket as she lands.
  const boxed = holds(es, "strongbox") ? partNow(es, "strongbox") : 0;
  if (boxed > 0) {
    sum += boxed;
    items.push({ what: "part", n: boxed, words: `+ ${boxed} for the coin`, by: "strongbox" });
  }

  // The Cleaver: each landing of the fight hits harder than the last.
  const cleaved = holds(es, "cleaver") ? t.parts.cleaver * s.landings : 0;
  if (cleaved > 0) {
    sum += cleaved;
    items.push({ what: "part", n: cleaved, words: `+ ${cleaved} for the Cleaver`, by: "cleaver" });
  }

  // The Hit List: what this foe has hit her for since she last landed on it.
  const owed = foe !== null && holds(es, "crossed_ledger") ? owedBy(s, foe as EnemyUid) : 0;
  if (owed > 0) {
    sum += owed;
    items.push({ what: "part", n: owed, words: `+ ${owed} it owes you`, by: "crossed_ledger" });
  }

  if (blessingWorks(es, "bloodIn")) {
    const share = blessingSize(es, "bloodIn", "share", 1 / 3);
    sum *= 1 + share;
    items.push({ what: "blessing", n: 1 + share, words: `× ${said(1 + share)} for Blood In` });
  }
  const held = holds(es, "gods_wheels") ? blessingsCounted(es) : 0;
  if (held > 0) {
    const n = 1 + t.parts.wheelsShare * held;
    sum *= n;
    items.push({ what: "part", n, words: `× ${said(n)} for the blessings`, by: "gods_wheels" });
  }
  // An encore is so many of the whole landing, rounded as it was.
  const encore = encoreTimes(es.game, s);
  if (encore > 1) items.push({ what: "board", n: encore, words: `× ${encore} for the encore` });
  // So is what the place makes of it: so many of the whole landing.
  const place = spotMultiplies(es, s);
  if (place !== null) items.push({ what: "place", n: place.n, words: `× ${place.n} ${place.words}` });
  let deals = floorOf(sum) * encore * (place?.n ?? 1);
  if (s.marked) {
    const before = deals;
    deals = floorOf(deals * (1 - MARK_TAKES));
    items.push({ what: "mark", n: before - deals, words: `- ${before - deals} for Off Balance` });
  }
  if (s.sand > 0) {
    const n = Math.min(deals, s.sand);
    deals -= n;
    items.push({ what: "sand", n, words: `- ${n} sand` });
  }
  const comes = deals, falls = on?.all === undefined ? null : on.falls(deals);
  if (on?.share !== undefined) {
    deals = floorOf(deals * on.share);
    items.push({ what: "thing", n: on.share, words: `${shareWord(on.share)} on each` });
  } else if (falls !== null) {
    deals = falls.pours.reduce((n, x) => n + x, 0);
    items.push({ what: "thing", n: deals, whole: true, words: falls.words });
  }

  return { deals, comes, falls, items, line, parts, times, seven20, carry: reckon(es, s, foe as EnemyUid | null, deals, falls) };
}

function landed(es: EncSim, s: LineState, foe: number | null, on: ThingNow | null, told: boolean): Landing {
  const { deals, comes, falls, items, line, parts, times, seven20, carry } = comesTo(es, s, foe, on);
  const door = doorOf(es, s, (x) => (x === s ? carry : comesTo(es, x, foe, on).carry).clears), endsFight = carry.clears && lotsLeft(es) === (door?.shuts ?? 0);
  const from = told && s.cards.length > 0 ? timesOf(partsWith(es, s, barsOf(s), 0, 0)) : 1;
  const landing: Landing = {
    deals,
    trickPoints: line.tricks,
    plainPoints: line.plain,
    times,
    parts,
    tally: told ? tallyOf(es, s, parts, line) : [],
    ...(from === 1 ? {} : { from }),
    seven20,
    items,
    fells: carry.fells,
    up: carry.up,
    ...(carry.flies.length === 0 ? {} : { flies: carry.flies }),
    takes: carry.takes,
    hurts: carry.hurts,
    endsFight,
    ...(door === null ? {} : { door }),
    heldLands: endsFight ? 0 : s.held,
    ...(on === null ? {} : { comes }),
    ...(falls === null ? {} : { pours: falls.pours, ...(falls.rest === undefined ? {} : { rest: falls.rest }) }),
    ...((rounds) => (rounds === 0 ? {} : { rounds }))(roundsIn(s.cards)),
  };
  return withTrick(es, s, foe, landing, carry.clears);
}

/** What it lands on each of them it reaches, and that as the one landing it is: each has the whole of it against his own Block, and nothing carries on. Reads, never writes. */
const onEach = (es: EncSim, s: LineState): readonly { readonly uid: EnemyUid; readonly landing: Landing }[] => es.enc.enemies.filter((e) => e.hp > 0 && inReach(es, s).includes(e.uid)).map((e) => ({ uid: e.uid, landing: landingUntold(es, s, e.uid) }));
export function landingOnAll(es: EncSim, s: LineState): Landing {
  const each = onEach(es, s), { door: _, flies: __, ...first } = each[0]!.landing, { fells, up, flies } = felledBy(es, each);
  const clears = (x: Pick<ReturnType<typeof felledBy>, "fells" | "up">): boolean => x.up.length === 0 && !moreOfHis(es, x.fells) && es.enc.enemies.every((e) => e.hp <= 0 || x.fells.includes(e.uid));
  const door = doorOf(es, s, (x) => clears(felledBy(es, x === s ? each : onEach(es, x))));
  const endsFight = each.some((x) => x.landing.endsFight) || (clears({ fells, up }) && lotsLeft(es) === (door?.shuts ?? 0));
  return { ...first, fells, up, ...(flies.length === 0 ? {} : { flies }), endsFight, ...(door === null ? {} : { door }), heldLands: endsFight ? 0 : s.held };
}
/** Whom such a landing fells, each by his own blow, and who of them gets back up. */
function felledBy(es: EncSim, each: ReturnType<typeof onEach>): { readonly fells: EnemyUid[]; readonly up: EnemyUid[]; readonly flies: readonly number[] } {
  // Each of the landings by itself leaves the others standing, and the flies would be about it: what they do goes by all of them together.
  const own = each.filter((x) => x.landing.fells.includes(x.uid)), fells = own.map((x) => x.uid), up = own.filter((x) => x.landing.up.includes(x.uid) && x.landing.flies === undefined).map((x) => x.uid), flies = fliesRaise(es, fells, up);
  return { fells, up: flies.length > 0 ? fells : up, flies };
}

/** What the line as it stands lands on the first of the fight's own, or with none of them up on whoever else stands there, or null with nothing on it: for whatever goes by its size, whoever it is on. */
export function landsNow(es: EncSim, s: LineState): Landing | null {
  const first = theirs(es)[0] ?? es.enc.enemies.find((e) => e.hp > 0)?.uid;
  return s.cards.length === 0 || first === undefined ? null : landingUntold(es, s, first);
}

/** Those a landing can reach, left to right: all of them but one the place has put out of reach. */
const inReach = (es: EncSim, s: LineState): EnemyUid[] => es.enc.enemies.map((e) => e.uid).filter((uid) => !spotOut(es, s, uid as number));

/** Those a landing on the thing in the row reaches: whoever any landing does, and where the thing `tips` over them, whoever stood behind it too. */
const under = (es: EncSim, s: LineState, tips: boolean): EnemyUid[] => (tips ? es.enc.enemies.map((e) => e.uid) : inReach(es, s));

/**
 * The foes a landing on `at` reaches, in order: it, then those on its right, then round from the left (promise 5), but nobody the place has what is left pass by,
 * nobody on a base of his own, and nobody past one who holds the rope (habits.ts `STOPS`); one the place has put out of reach is passed over. None for a foe not on the board.
 */
export function carryOrder(es: EncSim, s: LineState, at: EnemyUid): EnemyUid[] {
  const uids = inReach(es, s);
  const i = uids.indexOf(at);
  if (i < 0) return [];
  const order = [at, ...[...uids.slice(i + 1), ...uids.slice(0, i)].filter((uid) => stopsAt(es, uid) !== "base" && !spotRestSkips(es, s, uid as number, at as number))];
  const rope = order.findIndex((uid) => stopsAt(es, uid) === "rope");
  return rope < 0 ? order : order.slice(0, rope + 1);
}

/** What of a landing on a thing is over once all of it has gone over, on this one of them. */
const restOn = (falls: Pick<Falls, "rest"> | null, uid: EnemyUid): number => (falls?.rest?.foe === (uid as number) ? falls.rest.n : 0);

/** What a hit of `base` from the line is on this foe: core's own reckoning, as `dealHit` makes it. */
function hitOn(es: EncSim, foe: EnemyUid, base: number): number {
  const e = enemyByUid(es, foe);
  if (e === null) return base;
  return computeHit(base, es.enc.player.statuses, e.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
}

/** The least of `left` that hits this foe for `need` or more: 0 for no need (`hitOn` grows with what it is given). */
function leastFor(es: EncSim, foe: EnemyUid, left: number, need: number): number {
  if (need <= 0) return 0;
  if (hitOn(es, foe, left) < need) return left;
  let lo = 0;
  let hi = left;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    // Past 2^53 two neighbours have no number between them.
    if (mid <= lo || mid >= hi) break;
    if (hitOn(es, foe, mid) >= need) hi = mid;
    else lo = mid;
  }
  return hi;
}

/**
 * One foe's part of a landing of `left` (base, before its Block): what is dealt to it, whether it falls, and what goes
 * on. Velvet takes no more than takes her to her floor, and nothing goes on past her.
 */
function onFoe(es: EncSim, s: LineState, uid: EnemyUid, reaches: number): { readonly dealt: number; readonly fells: boolean; readonly on: number } {
  const e = enemyByUid(es, uid)!;
  const less = seenShare(es, s, uid, reaches);
  const own = floorOf(reaches / less), belly = onBelly(es, s, uid as number, own), left = belly?.deals ?? own;
  const amount = hitOn(es, uid, left);
  const through = amount - Math.min(e.block, amount);
  const floor = isVelvet(es, uid) ? lineTuning(es.game).velvetFloor : 0;
  if (floor > 0 && through >= e.hp - floor) {
    const room = Math.max(0, e.hp - floor);
    return { dealt: through > room ? leastFor(es, uid, left, room + e.block) : left, fells: false, on: 0 };
  }
  if (left === 0 || shrugsOff(es, uid, left)) return { dealt: 0, fells: false, on: 0 };
  if (through < e.hp) return { dealt: left, fells: false, on: 0 };
  const used = leastFor(es, uid, left, e.hp + e.block);
  // Kicker: what carries on is doubled, at each foe it carries on past.
  // What he had swallowed stays with him: no more goes on than came.
  return { dealt: used, fells: true, on: Math.min(reaches, reaches + (left - own) - used * less) * (holds(es, "kicker") ? lineTuning(es.game).parts.kicker : 1) };
}

/**
 * The health a foe the landing does not fell stands at once a landing of `deals` reaches it first: what its Block lets
 * through comes off, Velvet stops at her floor (promise 30), and one it does not impress loses nothing. Reads, never writes; for the Land button's words.
 */
export function standsAt(es: EncSim, s: LineState, uid: EnemyUid, deals: number): number {
  const e = enemyByUid(es, uid)!;
  if (shrugsOff(es, uid, deals)) return e.hp;
  const own = floorOf(deals / seenShare(es, s, uid, deals)), amount = hitOn(es, uid, onBelly(es, s, uid as number, own)?.deals ?? own);
  const through = amount - Math.min(e.block, amount);
  const floor = isVelvet(es, uid) ? Math.min(e.hp, lineTuning(es.game).velvetFloor) : 0;
  return Math.max(floor, e.hp - through);
}

/** Blood In's health, the price of a landing: paid as she lands and before the hits. One that ends the fight pays it too (T5 r7 finding 5; core `loseHp` takes nothing once the fight has an outcome). */
function paysBlood(es: EncSim, s: LineState): void {
  if (blessingWorks(es, "bloodIn")) loseHealth(es, s, blessingSize(es, "bloodIn", "hp", 1), GODS);
}
/**
 * The fight as the hits of a landing find it, and whom that price has felled by then: for a loss Knee Pads give Block, and for Block Gravel Rash
 * hits them. It is the fight itself where nothing she has out answers Block. Regressions (dealt, 2027-01-02): LAND left somebody standing whom
 * the landing felled, and where the price felled the one she aimed at it was to fell the next one too, and hit nobody.
 */
function onceBled(es: EncSim, s: LineState): { readonly es: EncSim; readonly s: LineState; readonly fell: readonly EnemyUid[] } {
  if (!blessingWorks(es, "bloodIn") || !listens(es, s, "blockGained")) return { es, s, fell: [] };
  const fell: EnemyUid[] = [], log: EventLog = { enabled: true, emit: (e) => void (e.e === "defeated" && fell.push(e.enemy as EnemyUid)), open() {}, close() {}, take: () => [] };
  const at = encSim({ game: es.game, state: cloneState(es.state), log }), line = Object.assign(lineOf(at)!, structuredClone(s));
  paysBlood(at, line);
  return { es: at, s: line, fell };
}

/** The foes a landing of `deals` on `at` fells, in order, and which of them get back up (with no `at`, each of them gets the whole of it and nothing carries on, and where a thing tips (`falls`) it comes down on whoever stood behind it too, and what is over goes on into the one of them it says); what it takes off the foes in all, the health one would have got back up with among it; whether it clears the room for good, and whether that ends the fight (no wave is left to come). Reads, never writes. */
function reckon(now: EncSim, line: LineState, aim: EnemyUid | null, deals: number, falls: Falls | null = null): { readonly fells: EnemyUid[]; readonly up: readonly EnemyUid[]; readonly flies: readonly number[]; readonly takes: number; readonly hurts: Readonly<Record<number, number>>; readonly clears: boolean } {
  const { es, s, fell } = onceBled(now, line), at = aim === null ? null : (aimed(es, s, aim) ?? aim);
  const fells: EnemyUid[] = [...fell];
  let up: EnemyUid[] = fell.filter((uid) => enemyByUid(es, uid) !== null);
  const hurts: Record<number, number> = {};
  // With a boss down his people go home, and the fight is over unless one of the gods' stands there: then those two finish it, and what is left of the landing goes on into him.
  const bosses = bossesHere(now, line), his = daemonsStanding(now).map((x) => x.uid), down = (uid: number): boolean => fells.includes(uid as EnemyUid) && !up.includes(uid as EnemyUid);
  const beaten = (): boolean => bosses.length > 0 && bosses.every(down), over = (): boolean => beaten() && his.every(down);
  let left = deals;
  let takes = 0;
  for (const uid of at === null ? under(es, s, falls !== null) : carryOrder(es, s, at)) {
    if (left <= 0 || es.enc.outcome !== null) break;
    if (beaten() && !his.includes(uid)) continue;
    const r = onFoe(es, s, uid, left + restOn(falls, uid));
    const e = enemyByUid(es, uid)!;
    const off = r.fells ? e.hp + e.block : Math.min(e.hp + e.block, hitOn(es, uid, r.dealt));
    takes += off;
    if (!r.fells) hurts[uid] = off;
    if (r.fells) {
      if (!fells.includes(uid)) fells.push(uid);
      up = up.filter((x) => x !== uid);
      // One of them who is up again by then stands as he did.
      const back = getsUpWith(es, s, e, fells.filter((x) => !up.includes(x)));
      if (back > 0 && !keepsDown(es, s, e)) up.push(uid);
      else takes += back;
    }
    // With him down, or the last of two like him, and nobody of the gods' beside him, nothing falls on anybody any more.
    if (over()) break;
    if (at === null) continue;
    left = r.on;
    if (isVelvet(es, uid)) break;
  }
  const flies = fliesRaise(es, fells, up);
  const clears = flies.length === 0 && !moreOfHis(es, fells) && (es.enc.outcome === "victory" || over() || (now.enc.enemies.length > 0 && fells.length === now.enc.enemies.length && up.length === 0));
  return { fells, up: flies.length > 0 ? fells : up, flies, takes, hurts, clears };
}

/**
 * The cards that made the landing, by share of its points (MechAbout.shares): each card its points as it joined the
 * line, and spin's part of the landing (the trick points times the multiplier less one) to the cards that print spin,
 * by the spins each prints. A card no longer in the run's deck is no card's.
 */
export function landingShares(es: EncSim, s: LineState): { readonly card: CardUid; readonly share: number }[] {
  const t = lineTuning(es.game);
  const parts = timesNow(es, s);
  const spinAdds = parts.reduce((n, p) => n + (p.what === "spin" ? p.adds : 0), 0);
  const printOfCard = (uid: number, tier: number) => {
    const def = es.run.deck[uid as CardUid] === undefined ? null : defOf(es.game, es.run, uid as CardUid);
    const d = def === null ? null : cardLineOf(es.game, def);
    return d === null ? null : symbolsAt(d, tier);
  };
  const spinsOf = (uid: number, tier: number): number => printOfCard(uid, tier)?.spin ?? 0;
  const symbolsOf = (uid: number, tier: number): number => {
    const p = printOfCard(uid, tier);
    return p === null ? 0 : KINDS.reduce((n, k) => n + p[k], 0);
  };
  const spun = s.cards.reduce((n, c) => n + spinsOf(c.uid, c.tier), 0);
  const printed = s.cards.reduce((n, c) => n + symbolsOf(c.uid, c.tier), 0);
  const counts = s.trickPoints + (plainCounts(es, s) ? s.plainPoints : 0);
  const extra = counts * spinAdds;
  // The additions (LN665) go to the cards that put symbols on the bar, by the symbols each prints.
  const mixed = counts * (parts.reduce((n, p) => n + p.adds, 0) - spinAdds);
  const byCard = new Map<CardUid, number>();
  for (const c of s.cards) {
    const uid = c.uid as CardUid;
    if (es.run.deck[uid] === undefined) continue;
    const spin = spun > 0 ? (spinsOf(c.uid, c.tier) / spun) * extra : 0;
    const mix = printed > 0 ? (symbolsOf(c.uid, c.tier) / printed) * mixed : 0;
    byCard.set(uid, (byCard.get(uid) ?? 0) + c.points + spin + mix);
  }
  return [...byCard].filter(([, n]) => n > 0).map(([card, share]) => ({ card, share }));
}

/** Whoever the landing keeps out doesn't come: settled before the blow, or the room it clears has let them in already. */
function shutOut(es: EncSim, { door }: Landing, foe?: EnemyUid): void {
  if (door === undefined || door.shuts === 0) return;
  callOff(es, door.shuts);
  emitMech(es, LINE, LINE_EV.shut, door.shuts, undefined, foe === undefined ? {} : { foe });
}

/** Deals the landing `landingOf` gives through each foe's Block, carrying on; Velvet's health stops at 1 and nothing carries past her (promise 30). Returns it. */
export function deal(es: EncSim, s: LineState, foe: number): Landing {
  const l = landingUntold(es, s, foe);
  beforeBlow(es, s, l);
  shutOut(es, l, foe as EnemyUid);
  paysBlood(es, s);
  let left = l.deals;
  s.keeps = keepsDown(es, s);
  const on = aimed(es, s, foe as EnemyUid) ?? (foe as EnemyUid);
  notesAimed(es, s, on);
  for (const uid of carryOrder(es, s, on)) {
    if (left <= 0 || es.enc.outcome !== null) break;
    if (enemyByUid(es, uid) === null) continue;
    const velvet = isVelvet(es, uid);
    left = hitWith(es, s, uid, left).on;
    if (velvet) break;
  }
  return l;
}

/** Deals the landing on the thing in the row (`landingOf` with no foe): each of them what he gets of it, against his own Block. Returns it. */
export function dealThing(es: EncSim, s: LineState, on: ThingNow): Landing {
  const l = landingUntold(es, s, null, on);
  if (on.all === undefined) beforeBlow(es, s, l);
  shutOut(es, l);
  paysBlood(es, s);
  s.keeps = keepsDown(es, s);
  // Who it reaches is settled as it falls: the thing may have been what stood in front of somebody.
  const row = under(es, s, on.all !== undefined);
  if (l.pours !== undefined) {
    pourOver(es, s, row, l.pours, l);
    return l;
  }
  for (const uid of row) {
    if (es.enc.outcome !== null) break;
    if (enemyByUid(es, uid) !== null) hitWith(es, s, uid, l.deals);
  }
  return l;
}

/**
 * What was in the thing comes down on the row, one of them after another where a landing tips several: each time a hit on
 * whoever still stands there, and together what the landing said (`onFoe` of all of it), whoever it fells; and what is over
 * goes on into the one of them it says, behind the last. None of it is her own landing: no fat spits back at it.
 */
function pourOver(es: EncSim, s: LineState, row: readonly EnemyUid[], pours: readonly number[], falls: Pick<Falls, "rest">): void {
  const all = pours.reduce((n, x) => n + x, 0);
  const onEach = row.flatMap((uid) => (enemyByUid(es, uid) === null ? [] : [{ uid, blow: reachedBy(es, s, uid, all + restOn(falls, uid)) }]));
  let gone = 0;
  for (const heat of pours) {
    for (const { uid, blow } of onEach) {
      if (es.enc.outcome !== null) break;
      const n = Math.min(heat, blow.dealt - gone);
      if (n > 0 && enemyByUid(es, uid) !== null) dealHit(es, LINE_SOURCE, { unit: "player" }, { unit: "enemy", uid }, n, true);
    }
    gone += heat;
  }
  const on = onEach.find((x) => restOn(falls, x.uid) > 0), over = (on?.blow.dealt ?? 0) - gone;
  if (on !== undefined && over > 0 && es.enc.outcome === null && enemyByUid(es, on.uid) !== null) dealHit(es, LINE_SOURCE, { unit: "player" }, { unit: "enemy", uid: on.uid }, over, true);
  for (const { blow } of onEach) blow.over();
}

/** One foe takes its part of a landing of `left`: whether it falls, and what goes on to the next. */
function hitWith(es: EncSim, s: LineState, uid: EnemyUid, left: number): { readonly fells: boolean; readonly on: number } {
  const had = enemyByUid(es, uid)!.hp, blow = reachedBy(es, s, uid, left);
  if (blow.dealt > 0) dealHit(es, LINE_SOURCE, { unit: "player" }, { unit: "enemy", uid }, blow.dealt, true);
  landedOnHabit(es, uid, had - blow.over());
  return blow;
}

/** A landing of `left` has reached a foe: what of it he takes, whether it fells him and what goes on, and, once it is dealt (`over`), what is remembered of it: the health it left him. */
function reachedBy(es: EncSim, s: LineState, uid: EnemyUid, left: number): { readonly dealt: number; readonly fells: boolean; readonly on: number; readonly over: () => number } {
  const e = enemyByUid(es, uid)!;
  const r = onFoe(es, s, uid, left);
  if (!s.landedOn.includes(uid)) s.landedOn.push(uid);
  if (r.fells && !fliesAbout(es, uid as number) && getsUpWith(es, s, e) > 0 && keepsDown(es, s, e)) s.keptDown.push(uid);
  notesLanded(es, s, uid as number, r.dealt);
  swallows(es, s, uid as number, floorOf(left));
  const over = (): number => {
    if (r.on > 0 && es.enc.outcome === null && holds(es, "kicker")) partDid(es, "kicker", r.on - Math.floor(r.on / lineTuning(es.game).parts.kicker));
    // One that fell lost all it had, whether or not it got back up.
    const leaves = r.fells ? 0 : Math.max(0, enemyByUid(es, uid)?.hp ?? 0);
    while (s.biggestOn.length < uid) s.biggestOn.push(0);
    s.biggestOn[uid - 1] = Math.max(s.biggestOn[uid - 1]!, left);
    while (s.mostTaken.length < uid) s.mostTaken.push(0);
    s.mostTaken[uid - 1] = Math.max(s.mostTaken[uid - 1]!, e.maxHp - leaves);
    return leaves;
  };
  return { ...r, over };
}

/**
 * Deals the line to every foe standing, each the whole landing against its own Block: nothing carries on. One landing:
 * Blood In is paid once, and the foes it fells are all of them it fells.
 */
export function dealAll(es: EncSim, s: LineState): Landing {
  const each = onEach(es, s), { door } = landingOnAll(es, s);
  beforeBlow(es, s, each[0]!.landing);
  if (door !== undefined) shutOut(es, { ...each[0]!.landing, door });
  paysBlood(es, s);
  const fells: EnemyUid[] = [];
  for (const { uid, landing } of each) {
    if (es.enc.outcome !== null) break;
    if (enemyByUid(es, uid) === null) continue;
    notesAimed(es, s, uid as number);
    const r = hitWith(es, s, uid, landing.deals);
    if (r.fells) fells.push(uid);
  }
  const { door: _, ...first } = each[0]!.landing;
  return { ...first, ...(door === undefined ? {} : { door }), fells, up: fells.filter((uid) => enemyByUid(es, uid) !== null), takes: each.reduce((n, x) => n + Math.min(x.landing.takes, x.landing.deals), 0), hurts: Object.assign({}, ...each.map((x) => x.landing.hurts)), endsFight: es.enc.outcome === "victory", heldLands: es.enc.outcome === null ? s.held : 0 };
}
