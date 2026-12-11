// The forks' measures (bible/forks.json: each fork's `measure`), as pure functions of the records record.ts writes.
// Each count is the synthesis simulation's (docs/yard/beast/mechanic/synthesis/sim.py `endTurn`, beside.py `reading`),
// on the real modules. A measure reports; it judges nothing: a fork's `direction` is read by the probes stage (T5).
//
// A share with nothing under it is null, never 0: "no door was held" is not "no door could be".

import type { ActNo } from "../../../packages/core/src/index.ts";
import type { FightOut, RouteShape } from "../../../packages/discover/src/index.ts";
import { curveOf, readingOf, windowMean } from "../../../packages/discover/src/routes.ts";
import type { ThingClass } from "../mechanics/types.ts";
import { CLASSES } from "../mechanics/types.ts";
import type { ActRecord, FightRecord, RunRecord, TurnRecord } from "./record.ts";

export type Share = number | null;

const r4 = (x: number): number => Math.round(x * 10_000) / 10_000;
export const share = (n: number, of: number): Share => (of === 0 ? null : r4(n / of));
export const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : r4(xs.reduce((a, x) => a + x, 0) / xs.length));
const sum = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0);
const count = <T>(xs: readonly T[], p: (x: T) => boolean): number => xs.reduce((a, x) => a + (p(x) ? 1 : 0), 0);
const turnsOf = (fs: readonly FightRecord[]): TurnRecord[] => fs.flatMap((f) => [...f.turns]);
const minus = (x: number | null, y: number | null): number | null => (x === null || y === null ? null : r4(x - y));
export const groupBy = <T>(xs: readonly T[], key: (x: T) => string): Map<string, T[]> => {
  const m = new Map<string, T[]>();
  for (const x of xs) {
    const k = key(x);
    let g = m.get(k);
    if (g === undefined) m.set(k, (g = []));
    g.push(x);
  }
  return m;
};
const byKey = <T, R>(xs: readonly T[], key: (x: T) => string, f: (g: readonly T[]) => R): Record<string, R> => Object.fromEntries([...groupBy(xs, key)].map(([k, g]) => [k, f(g)]));

// ---- the counts of a turn and a fight ---------------------------------------------------------------------------------

/** A card kept: at the turn's end a card is still in hand that could have been played (sim.py `turns_held_back`). */
export const keptTurn = (t: TurnRecord): boolean => t.kept > 0;

/**
 * The tally changed the line on this turn (fork hundred-days): with the tally switched off the same turn's end bursts
 * where it did not (as given: a lock that caught a pen the bars could not have held; count-up: day-bars that held a
 * push the bars alone would not), or leaves fewer bars (count-up: day-bars that held a rattle).
 */
export const tallyTurn = (t: TurnRecord): boolean => t.tally !== null && ((!t.burst && t.tally.burst) || t.tally.barsLess);

/** The pen burst at two presses running (fork burst). */
export const burstTwice = (f: FightRecord): boolean => f.turns.some((t, i) => t.burst && f.turns[i + 1]?.burst === true);

export const bursts = (f: FightRecord): number => count(f.turns, (t) => t.burst);
export const hpLost = (f: FightRecord): number => f.hpStart - f.hpEnd;
export const rattleDays = (f: FightRecord): number => sum(f.turns.map((t) => t.rattleDays));

/** Fights won, and the mean of what is asked of the fights won. */
const wins = (fs: readonly FightRecord[]) => {
  const won = fs.filter((f) => f.won);
  return { fights: fs.length, won: share(won.length, fs.length), hpLostWon: mean(won.map(hpLost)), turnsWon: mean(won.map((f) => f.turns.length)) };
};

// ---- each fork's measure --------------------------------------------------------------------------------------------

/**
 * hundred-days, by act size: the share of fights where the tally changed the line, beside the fights won, the bosses
 * won and the health lost in a won fight; and the share of fights the door locked in (as given).
 */
export function hundredDays(fights: readonly FightRecord[]) {
  return byKey(fights, (f) => `act ${f.size}`, (fs) => {
    const boss = fs.filter((f) => f.tier === "boss");
    return {
      ...wins(fs),
      tallyChanged: share(count(fs, (f) => f.turns.some(tallyTurn)), fs.length),
      locked: share(count(fs, (f) => f.turns.some((t) => t.locked)), fs.length),
      bosses: { won: count(boss, (f) => f.won), of: boss.length },
    };
  });
}

/**
 * burst, over acts with health carried, by deck: each player's acts cleared and health left (0 for an act lost); the
 * reference player's health left less greedy's (the gap); and for each player the share of fights in which the pen
 * burst at two presses running.
 */
export function burst(acts: readonly ActRecord[], reference: string, greedy: string) {
  const row = (as: readonly ActRecord[]) => {
    const fs = as.flatMap((a) => [...a.fights]);
    return { acts: as.length, cleared: share(count(as, (a) => a.cleared), as.length), hpLeft: mean(as.map((a) => a.hpEnd)), fights: fs.length, burstTwice: share(count(fs, burstTwice), fs.length) };
  };
  const of = (as: readonly ActRecord[]) => {
    const ref = row(as.filter((a) => a.player === reference));
    const gr = row(as.filter((a) => a.player === greedy));
    return { reference: ref, greedy: gr, gap: minus(ref.hpLeft, gr.hpLeft) };
  };
  return { ...of(acts), byDeck: byKey(acts, (a) => a.deck, of) };
}

/**
 * strain. The first axis: the share of the reference player's turns with a card kept, and with health carried the acts
 * the plays-everything player clears against greedy's. The second (size): with the deck an act leaves, against that
 * act's things, the fights the plays-everything player wins beside the reference player's and the turns a won fight
 * takes; the plain deck of that size against each route deck of it, fight for fight on the same shuffles; and the
 * turns the reference player's won fight takes at Act 1's size with the starter, the line the size is read against.
 */
export function strain(fights: readonly FightRecord[], acts: readonly ActRecord[], names: { readonly reference: string; readonly greedy: string; readonly everything: string; readonly plain: (size: ActNo) => string | null; readonly starter: string }) {
  const ref = fights.filter((f) => f.player === names.reference);
  const all = fights.filter((f) => f.player === names.everything);
  const cleared = (p: string) => byKey(acts.filter((a) => a.player === p), (a) => `${a.deck} at act ${a.size}`, (as) => ({ acts: as.length, cleared: share(count(as, (a) => a.cleared), as.length) }));
  const clearedAll = (p: string): Share => {
    const as = acts.filter((a) => a.player === p);
    return share(count(as, (a) => a.cleared), as.length);
  };
  const sizes = [...new Set(fights.map((f) => f.size))].sort();
  const bySize = Object.fromEntries(
    sizes.map((size) => {
      const at = (fs: readonly FightRecord[]) => fs.filter((f) => f.size === size);
      const decks = byKey(at(ref), (f) => f.deck, (fs) => {
        const everyone = at(all).filter((f) => f.deck === fs[0]!.deck);
        const r = wins(fs);
        const e = wins(everyone);
        return { reference: r, everything: e, gap: minus(r.won, e.won) };
      });
      const plain = names.plain(size);
      const key = (f: FightRecord): string => `${f.fight}|${f.seed}`;
      const plainLost = new Set(at(ref).filter((f) => f.deck === plain && !f.won).map(key));
      const plainFights = at(ref).filter((f) => f.deck === plain).length;
      const routes = plain === null ? {} : byKey(at(ref).filter((f) => f.deck !== plain), (f) => f.deck, (fs) => ({ fights: fs.length, plainLostRouteWon: count(fs, (f) => f.won && plainLost.has(key(f))), plainFights }));
      return [`act ${size}`, { decks, plainAgainstRoutes: routes }];
    }),
  );
  const starter = ref.filter((f) => f.deck === names.starter && f.size === 1);
  return {
    keptInHand: share(count(turnsOf(ref), keptTurn), turnsOf(ref).length),
    keptInHandByDeck: byKey(ref, (f) => `${f.deck} at act ${f.size}`, (fs) => share(count(turnsOf(fs), keptTurn), turnsOf(fs).length)),
    acts: { greedy: clearedAll(names.greedy), everything: clearedAll(names.everything), everythingLessGreedy: minus(clearedAll(names.everything), clearedAll(names.greedy)) },
    actsByDeck: { greedy: cleared(names.greedy), everything: cleared(names.everything) },
    size: bySize,
    starterTurnsWonAtAct1: mean(starter.filter((f) => f.won).map((f) => f.turns.length)),
  };
}

/** The door held, of the turns something is in the pen at the press and the pen holds (sim.py `holds` over `holds` and `shuts`). */
const holdShare = (ts: readonly TurnRecord[]): Share => share(count(ts, (t) => t.held), count(ts, (t) => t.held || t.shut));

/**
 * rattle, for the reference player: the share of turns the door is held of those it could be, overall, by the highest
 * class behind the door, by deck and by act size; how far apart the classes' shares are (the most less the least); and
 * the days the rattle chalks a fight.
 */
export function rattle(fights: readonly FightRecord[]) {
  const ts = turnsOf(fights);
  const byClass = Object.fromEntries(CLASSES.map((c: ThingClass) => [c, holdShare(ts.filter((t) => t.cls === c))]));
  const known = Object.values(byClass).filter((x): x is number => x !== null);
  return {
    fights: fights.length,
    held: holdShare(ts),
    byClass,
    classSpread: known.length < 2 ? null : r4(Math.max(...known) - Math.min(...known)),
    byDeck: byKey(fights, (f) => f.deck, (fs) => holdShare(turnsOf(fs))),
    bySize: byKey(fights, (f) => `act ${f.size}`, (fs) => holdShare(turnsOf(fs))),
    rattleDaysAFight: mean(fights.map(rattleDays)),
  };
}

/**
 * dare, on whole runs, by deck: the share of dare cards in hand that are played (played over played and kept at the
 * turn's end), and of the turns a dare card is in hand, those it is played on (the direction's reading); the share of
 * dares won; health lost to forfeits a fight (with those owed from a fight before, landing as the next starts); the prize money gained and what the hatch took
 * of it (money, cards, trophies); and how the run ended: won, health and cards. `lessControl` is the dare deck's less
 * its control's, for the direction's "no poorer in health and cards together".
 */
export function dare(runs: readonly RunRecord[], dares: string, control: string) {
  const row = (rs: readonly RunRecord[]) => {
    const fs = rs.flatMap((r) => [...r.fights]);
    const ts = turnsOf(fs);
    const judged = sum(ts.map((t) => t.daresJudged ?? 0));
    const lost = sum(ts.map((t) => t.daresLost ?? 0));
    return {
      runs: rs.length,
      won: share(count(rs, (r) => r.result === "victory"), rs.length),
      fights: fs.length,
      darePlayed: share(sum(ts.map((t) => t.darePlayed)), sum(ts.map((t) => t.darePlayed + t.dareKept))),
      dareTurns: share(count(ts, (t) => t.darePlayed > 0), count(ts, (t) => t.darePlayed + t.dareKept > 0)),
      daresJudged: judged,
      daresWon: share(judged - lost, judged),
      forfeitAFight: fs.length === 0 ? null : r4((sum(ts.map((t) => t.forfeit)) + sum(rs.map((r) => r.owedLanded))) / fs.length),
      goldGained: mean(rs.map((r) => r.goldGained)),
      bought: { gold: mean(rs.map((r) => r.bought.gold)), cards: mean(rs.map((r) => r.bought.cards)), relics: mean(rs.map((r) => r.bought.relics)) },
      hpEnd: mean(rs.map((r) => r.hpEnd)),
      cards: mean(rs.map((r) => r.cards)),
    };
  };
  const d = row(runs.filter((r) => r.deck === dares));
  const c = row(runs.filter((r) => r.deck === control));
  return { [dares]: d, [control]: c, lessControl: { hpEnd: minus(d.hpEnd, c.hpEnd), cards: minus(d.cards, c.cards), won: minus(d.won, c.won) } };
}

/** A lab fight of the route reading: its deck and what the routes measure reads of it (discover lab.ts `playOut`). */
export type LabOut = { readonly deck: string; readonly out: FightOut };

/**
 * The route reading (the routes measure's growth, discover routes.ts `readingOf`): the deck's damage a turn over the
 * late window against the early window's of a plain deck of its size (ask T3-routes-size), on the same stressed fights,
 * with its 90% interval by resampling fights.
 */
export function routeReading(outs: readonly LabOut[], deck: string, base: string, shape: RouteShape) {
  const of = (d: string): FightOut[] => outs.filter((o) => o.deck === d).map((o) => o.out);
  const baseEarly = windowMean(curveOf(of(base)), shape.early);
  const r = readingOf([deck], of(deck), baseEarly, shape);
  const num = (x: number): number | null => (Number.isFinite(x) ? r4(x) : null);
  return { fights: of(deck).length, late: num(r.late), baseEarly: num(baseEarly), growth: num(r.growth), lo: num(r.lo), hi: num(r.hi) };
}

/** megaphone: the Hype deck's bursts a fight and fights won at Act 2's size, its route reading, and the pot deck's bursts a fight. */
export function megaphone(fights: readonly FightRecord[], lab: readonly LabOut[], names: { readonly hype: string; readonly pot: string; readonly plain: string }, shape: RouteShape) {
  const of = (d: string) => fights.filter((f) => f.deck === d);
  return {
    hype: { fights: of(names.hype).length, won: share(count(of(names.hype), (f) => f.won), of(names.hype).length), burstsAFight: mean(of(names.hype).map(bursts)) },
    pot: { fights: of(names.pot).length, burstsAFight: mean(of(names.pot).map(bursts)) },
    routeReading: routeReading(lab, names.hype, names.plain, shape),
  };
}

/**
 * hidden, by deck: the share of the intents shown at a turn's start that are hidden, and of the hiders that act, the
 * share found (a card aimed at them) on or before the turn they first act; hiders shut in before they ever act are
 * counted apart.
 */
export function hidden(fights: readonly FightRecord[]) {
  const row = (fs: readonly FightRecord[]) => {
    const ts = turnsOf(fs);
    const hs = fs.flatMap((f) => [...f.hiders]);
    const acted = hs.filter((h) => h.acted !== null);
    return {
      fights: fs.length,
      intentsHidden: share(sum(ts.map((t) => t.hidden)), sum(ts.map((t) => t.intents))),
      hiders: hs.length,
      foundBeforeActing: share(count(acted, (h) => h.found !== null && h.acted !== null && h.found <= h.acted), acted.length),
      neverActed: count(hs, (h) => h.acted === null),
    };
  };
  return { ...row(fights), byDeck: byKey(fights, (f) => f.deck, row) };
}
