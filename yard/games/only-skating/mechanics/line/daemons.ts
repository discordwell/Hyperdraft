// What each of the gods' daemons does (docs/yard/only-skating/daemons.md, 4): it all goes by how she ends her turns and by what is in
// her line, so it is the line's. Who of them is there, and for which debt, is the debt's (`debt/daemons.ts`), which the line only
// reads; their numbers are `debt/tuning.ts`. One deed each, in his own fight on the road and beside any act's boss.
//
// What he hits for is worked out wherever his move is shown and as it lands, from the fight as it stands then (`foeAttack`), so the
// number over his head is what comes if she rides on, and what a landing makes of it stands on that LAND, off the copy that plays it.
//
// One who stands there for no debt and no card (the Collector's own, content/act3.ts) has his blow and no deed.

import type { EncSim, EnemyUid, FoeAttack, FoeTrait, SizedAttack } from "../../../../packages/core/src/index.ts";
import { emitMech, enemyByUid } from "../../../../packages/core/src/index.ts";
import { PAST, blowTimes, DAEMONS, HALF, HALVES, NAMES, daemonAt, daemonOf, healthAt, nameIn, numberAt, numbersOf, swallowsAt, timesAt } from "../debt/daemons.ts";
import type { DaemonKey } from "../debt/daemons.ts";
import { debtTuning } from "../debt/tuning.ts";
import { daemonBy, daemonsStanding, debtOf } from "../state.ts";
import type { DaemonNumbers, DaemonOn, DeedView, Ended, LineState, PerAct, Watched } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { lastTrick } from "./effects.ts";
import { oneWay } from "./payload.ts";
import { aimedAt, asSheRides, keeps, newKind, watchedOf } from "./watched.ts";

/** One of them on the board, by uid: his key, and his place in the debt's list, or null there for one who stands for nothing. */
type His = { readonly key: DaemonKey; readonly on: DaemonOn | null };
function hisOf(es: EncSim, uid: number): His | null {
  const e = enemyByUid(es, uid as EnemyUid);
  return e === null || daemonOf(es.game.content.enemies[e.enemy]) === null ? null : { key: e.enemy as string as DaemonKey, on: daemonBy(es, uid) ?? null };
}

/** One of his numbers in this act, on this setting: a blow, or one that goes by how much she deals, which Regular has as it has his health. */
const blow = (es: EncSim, n: PerAct | undefined, on: DaemonOn | null): number => numberAt(debtTuning(es.game), n, es.run.act, es.run.difficulty === "hard", "blow", on?.times);
const size = (es: EncSim, n: PerAct | undefined, on: DaemonOn | null): number => numberAt(debtTuning(es.game), n, es.run.act, es.run.difficulty === "hard", "health", on?.times);
const numbers = (es: EncSim, key: DaemonKey): DaemonNumbers => numbersOf(debtTuning(es.game), key);
/** His blow: as many times itself as he is, unless no Block stops it. */
const hitOf = (es: EncSim, key: DaemonKey, on: DaemonOn | null): number => numberAt(debtTuning(es.game), numbers(es, key).hit, es.run.act, es.run.difficulty === "hard", "blow", blowTimes(key, on?.times));

/** Whether she has landed this turn, however the turn ends. */
const landed = (s: LineState): boolean => s.landedOn.length > 0 || s.landedWith !== null;
/** How the turn went, for what comes of it: as it ended, while they have theirs; in hers, as it would with a ride now. */
const turnOf = (es: EncSim, s: LineState): NonNullable<Watched["end"]> => watchedOf(s).end ?? asSheRides(es, s, oneWay(es, s));

// ---- the small ones ------------------------------------------------------------------------------------------------------

/** Whether the Heels are in the air: every second turn of the fight, once they do anything at all. */
const upNow = (es: EncSim, on: DaemonOn): boolean => es.enc.turn % 2 === 0 && on.from <= es.enc.turn;
/** Whether one of them is out of reach of any landing, and why, in a sentence. */
export const daemonOut = (es: EncSim, uid: number): boolean => ((h) => h?.key === "heel" && h.on !== null && upNow(es, h.on))(hisOf(es, uid));
export const IN_THE_AIR: FoeTrait = { id: "in_the_air", name: "In the air", says: "Nothing you land reaches her this turn, and as it ends she comes down on you." };

/** Whoever of a key stands first, by uid: of the Skinners the one who swings at a landing. */
const firstOf = (es: EncSim, key: DaemonKey): number | undefined => daemonsStanding(es).find((x) => hisOf(es, x.uid)?.key === key && enemyByUid(es, x.uid as EnemyUid)?.justIn !== true)?.uid;

// ---- Hill Bomb: the longer she leaves him alone, the harder he comes ------------------------------------------------------

/** What Hill Bomb hits for after so many turns of hers without a landing on him: twice as much for each, up to his most. */
const doubled = (es: EncSim, left: number, on: DaemonOn): number => ((n) => Math.min(blow(es, n.most, on), blow(es, n.hit, on) * 2 ** Math.min(left, 30)))(numbers(es, "hill_bomb"));
/** As her turn starts: the turns running each of them has been left alone. */
export function leftAlone(es: EncSim, s: LineState): Readonly<Record<string, number>> {
  const { left } = watchedOf(s), turn = es.enc.turn - 1;
  return Object.fromEntries(daemonsStanding(es).flatMap((x) => (hisOf(es, x.uid)?.key !== "hill_bomb" ? [] : [[x.uid, s.landedOn.includes(x.uid) || x.from > turn ? 0 : (left[x.uid] ?? 0) + 1]])));
}

// ---- Old Bellyful: a small landing is a meal ---------------------------------------------------------------------------------

/** What a landing has to reach now or he swallows it: his number, and never more than what he has left, or he would swallow one that fells him and she would sit there and wait. */
const underNow = (es: EncSim, uid: number, on: DaemonOn): number =>
  Math.min(swallowsAt(debtTuning(es.game), es.run.act, debtOf(es)?.here?.is === "gate" ? "gate" : "road", es.run.difficulty === "hard", on.times), enemyByUid(es, uid as EnemyUid)?.hp ?? 0);
/** What a landing of `n` is on him who swallows: all of it gone in (`deals` 0), or all of it and what he has in there with it; null for anybody else. */
export function onBelly(es: EncSim, s: LineState, uid: number, n: number): { readonly deals: number; readonly belly: number } | null {
  const his = hisOf(es, uid);
  if (his?.key !== "old_bellyful" || his.on === null) return null;
  const has = watchedOf(s).belly[uid] ?? 0;
  return n < underNow(es, uid, his.on) ? { deals: 0, belly: has + n } : { deals: n + has, belly: 0 };
}
/** The landing has come down on him: it lies in his belly, or what lay there is out. */
export function swallows(es: EncSim, s: LineState, uid: number, n: number): void {
  const on = onBelly(es, s, uid, n);
  if (on === null) return;
  keeps(s, { belly: { ...watchedOf(s).belly, [uid]: on.belly } });
  if (on.deals === 0 && n > 0) emitMech(es, LINE, LINE_EV.swallowed, n, () => `${nameIn(es, uid)} swallows it.`, { foe: uid as EnemyUid });
}

// ---- Told You So: what he has seen her do ------------------------------------------------------------------------------------

/** What his boards say of each turn of the fight, from the first to this one: out of the roll he came with, and never the same three times running. */
function boardsTo(roll: number, turn: number): readonly Ended[] {
  const says = (t: number): Ended => {
    let h = Math.imul((roll ^ Math.imul(t, 2654435761)) >>> 0, 2246822519) >>> 0;
    h ^= h >>> 13;
    return (Math.imul(h, 3266489917) >>> 16) % 2 === 0 ? "land" : "ride";
  };
  const out: Ended[] = [];
  for (let t = 1; t <= turn; t++) {
    const now = says(t);
    out.push(out.at(-1) === now && out.at(-2) === now ? (now === "land" ? "ride" : "land") : now);
  }
  return out;
}
/** His three boards: this turn's, and the next two. */
const BOARDS = 3;
const boardsNow = (es: EncSim, on: DaemonOn): readonly Ended[] => boardsTo(on.roll ?? 0, es.enc.turn + BOARDS - 1).slice(-BOARDS);

// ---- Butcher's Bill ---------------------------------------------------------------------------------------------------------

/** Whether the axe is what comes this turn: the first of his two moves (content/gods.ts), and the whip after it, by turns. */
const axeNow = (es: EncSim, uid: number): boolean => (enemyByUid(es, uid as EnemyUid)?.intent?.action as string | undefined) === "butchers_bill_0";
/** What the landings on him this turn have knocked off the axe. */
const knocked = (es: EncSim, s: LineState, { uid, ...on }: DaemonOn): number => ((n) => blow(es, n.less, { uid, ...on }) * Math.floor((watchedOf(s).landed[uid] ?? 0) / Math.max(1, size(es, n.per, { uid, ...on }))))(numbers(es, "butchers_bill"));

// ---- his blow ------------------------------------------------------------------------------------------------------------

/** What he hits her for now: so many blows of so much, and whether they go past her Block, which are those she could have kept off altogether. */
type Blows = { readonly each: number; readonly times: number; readonly past?: true };
const KINDS_ALL = 4;
function blowsOf(es: EncSim, s: LineState, uid: number, { key, on }: His): Blows {
  const n = numbers(es, key);
  if (key === HALF) return { each: blow(es, n.halfHit, on), times: 1 };
  const each = hitOf(es, key, on), past = PAST.has(key) ? { past: true as const } : {};
  // One of the Collector's has his blow and no deed.
  if (on === null) return { each, times: 1 };
  switch (key) {
    case "skinner":
      return { each, times: landed(s) && firstOf(es, key) !== uid ? 0 : 1 };
    case "weeper":
      return { each, times: on.bodies };
    case "heel":
      return { each, times: upNow(es, on) ? 1 : 0 };
    case "hill_bomb":
      return { each: doubled(es, s.landedOn.includes(uid) ? 0 : (watchedOf(s).left[uid] ?? 0), on), times: 1 };
    case "good_boy":
      // What runs on to him from a landing on another is no landing on him: he stands beside those who have to be felled first, and felling them would get her bitten.
      return { each, times: aimedAt(s, uid) && s.landedOn.includes(uid) ? 1 : 0, ...past };
    case "seen_it":
      return { each, times: newKind(s) ? 0 : 1, ...past };
    case "fine_print": {
      const { worth } = turnOf(es, s);
      return { each: worth * each, times: worth > 0 ? 1 : 0, ...past };
    }
    case "butchers_bill":
      return { each: axeNow(es, uid) ? Math.max(0, each - knocked(es, s, on)) : blow(es, n.whip, on), times: 1 };
    case "too_much":
      return { each, times: Math.max(0, KINDS_ALL - turnOf(es, s).kinds.length) };
    case "told_you_so": {
      const { how, forced } = turnOf(es, s);
      return { each, times: !forced && boardsNow(es, on)[0] === how ? 1 : 0, ...past };
    }
    default:
      return { each, times: 1 };
  }
}

/** His attack as it would land now, or null for a foe who is none of the gods'. What he hits for as he steps in, and a card's or a place's say in it, are another's. */
export function daemonBlow(es: EncSim, s: LineState, uid: EnemyUid, as: FoeAttack): SizedAttack | null {
  const his = hisOf(es, uid as number);
  if (his === null) return null;
  const { each, times, past } = blowsOf(es, s, uid as number, his);
  return { ...as, amount: each, times, ...(past === true ? { flags: [...as.flags, "past"] } : {}) };
}

/** What stands on one of them now beside what he says of himself. */
export function daemonTraits(es: EncSim, uid: number): readonly FoeTrait[] {
  return daemonOut(es, uid) ? [IN_THE_AIR] : [];
}

/** Each of them who stands here for a debt or a card, as what he does stands now. */
export function deedsNow(es: EncSim, s: LineState): readonly DeedView[] {
  const w = watchedOf(s), t = turnOf(es, s);
  return daemonsStanding(es).flatMap((on): DeedView[] => {
    const { uid } = on, his = hisOf(es, uid), e = enemyByUid(es, uid as EnemyUid);
    if (his === null || e === null) return [];
    const { key } = his, n = numbers(es, key), b = blowsOf(es, s, uid, his), waits = e.justIn || e.intent === null;
    const more = (): Partial<DeedView> => {
      switch (key) {
        case "skinner": return { first: firstOf(es, key) === uid };
        case "heel": return { up: upNow(es, on) };
        case "hill_bomb": return { left: w.left[uid] ?? 0 };
        case "seen_it": return { seen: w.before, fresh: newKind(s) };
        case "fine_print": return { card: lastTrick(s)?.uid ?? null, times: hitOf(es, key, on) };
        case "butchers_bill": return axeNow(es, uid) ? { axe: true, off: knocked(es, s, on) } : { axe: false };
        case "old_bellyful": return { under: underNow(es, uid, on), belly: w.belly[uid] ?? 0 };
        case "too_much": return { held: t.kinds };
        case "told_you_so": return { boards: boardsNow(es, on) };
        default: return {};
      }
    };
    return [{ uid, key, hits: waits || b.each === 0 ? 0 : b.times, each: b.each, past: b.past === true, ...more() }];
  });
}

// ---- who is still to come of them --------------------------------------------------------------------------------------------

/** Whether one of these, felled, leaves somebody: two halves climb out of a Two-for-One. */
export const comesApartNow = (es: EncSim, fells: readonly number[]): boolean => fells.some((uid) => ((h) => h?.key === DAEMONS.hands.small && h.on !== null)(hisOf(es, uid)));
/** Whether a landing that fells these, and sends these home, still leaves one of the gods' to come, without the room's own lots: halves, or the next debt's daemon beside a boss. */
export const moreOfHis = (es: EncSim, fells: readonly number[]): boolean => (debtOf(es)?.waiting.length ?? 0) > 0 || comesApartNow(es, fells);

/** Who of the gods' comes at once as these are felled and those sent home (`went`), each in a sentence: the halves, and beside a boss the next debt's daemon. */
export function comesThen(es: EncSim, fells: readonly number[], went: ReadonlySet<number>): readonly string[] {
  const debt = debtOf(es), falls = fells.filter((uid) => !went.has(uid)), apart = falls.filter((uid) => comesApartNow(es, [uid])).length;
  const gone = daemonsStanding(es).some((x) => x.debt > 0 && (went.has(x.uid) || falls.includes(x.uid))), next = debt?.owed.find((d) => d.id === debt.waiting[0]);
  return [
    ...(apart === 0 ? [] : [apart === 1 ? "Two halves climb out of him." : "Two halves climb out of each of them."]),
    ...(!gone || next === undefined ? [] : [`${NAMES[daemonAt(next.god, es.run.act, "gate")].one} steps in.`]),
  ];
}

/** The health of those of them who are still to come: owed from the first turn, so having one come costs the test player nothing. */
export function daemonsToCome(es: EncSim): number {
  const debt = debtOf(es);
  if (debt === null) return 0;
  const t = debtTuning(es.game), hard = es.run.difficulty === "hard", act = Number(es.run.act);
  const gate = debt.waiting.reduce((n, id) => n + ((d) => (d === undefined ? 0 : healthAt(t, daemonAt(d.god, act, "gate"), act, "gate", hard, timesAt(t, d.held))))(debt.owed.find((x) => x.id === id)), 0);
  return gate + daemonsStanding(es).reduce((n, x) => n + (hisOf(es, x.uid)?.key === DAEMONS.hands.small ? HALVES * healthAt(t, HALF, act, "road", hard, x.times) : 0), 0);
}
