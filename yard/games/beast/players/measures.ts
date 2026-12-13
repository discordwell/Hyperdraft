// The forks' measures (bible/forks.json: each fork's `measure`), as pure functions of the records record.ts writes.
// Each count is the synthesis simulation's (docs/yard/beast/mechanic/synthesis/sim.py `act`, `actRow`, `fight`), on the
// real modules. A measure reports; it judges nothing: a fork's `direction` is read by the probes stage (T5).
//
// A share or a ratio with nothing under it is null, never 0: "no route cleared an act" is not "the plain deck cleared
// none of what the route did". Every measure also counts the fights run to the cap (record.ts `TURN_CAP`), which fork
// door-price's direction reads and every fork's reader should see.

import type { ActRecord, FightRecord, TurnRecord } from "./record.ts";

export type Share = number | null;

const r4 = (x: number): number => Math.round(x * 10_000) / 10_000;
export const share = (n: number, of: number): Share => (of === 0 ? null : r4(n / of));
export const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : r4(xs.reduce((a, x) => a + x, 0) / xs.length));
const count = <T>(xs: readonly T[], p: (x: T) => boolean): number => xs.reduce((a, x) => a + (p(x) ? 1 : 0), 0);
/** a over b, or null when b is 0. */
export const over = (a: number, b: number): Share => share(a, b);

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

// ---- the counts of an act, a fight and a turn ------------------------------------------------------------------------

export type ActsRow = {
  readonly acts: number;
  readonly cleared: number;
  readonly share: Share;
  /** Health as the act ended, 0 for one lost (sim.py `act`'s hp). */
  readonly hpLeft: number | null;
  /** Where the acts lost fell: the fight each was lost in, and how many (sim.py `actRow`'s `fell`). */
  readonly fell: Readonly<Record<string, number>>;
};

/** Acts of one group: how many, how many cleared, health left, and where each lost one fell. */
export function actsOf(as: readonly ActRecord[]): ActsRow {
  const lost = as.filter((a) => !a.cleared);
  const fell: Record<string, number> = {};
  for (const a of lost) {
    const at = a.fights.at(-1)?.fight ?? "none";
    fell[at] = (fell[at] ?? 0) + 1;
  }
  const cleared = as.length - lost.length;
  return { acts: as.length, cleared, share: share(cleared, as.length), hpLeft: mean(as.map((a) => a.hpEnd)), fell };
}

/** Each deck's acts, for one player. */
export const actsByDeck = (as: readonly ActRecord[], player: string): Record<string, ActsRow> => byKey(as.filter((a) => a.player === player), (a) => a.deck, actsOf);

/** Fights won, health lost in a won one, and the turns a won one took. */
export function wins(fs: readonly FightRecord[]) {
  const won = fs.filter((f) => f.won);
  return { fights: fs.length, won: share(won.length, fs.length), hpLostWon: mean(won.map((f) => f.hpStart - f.hpEnd)), turnsWon: mean(won.map((f) => f.turns.length)) };
}

/** What a player did at the door, a fight: doors held and the health paid at them, and bursts (16.2's last two rows). */
export function doors(fs: readonly FightRecord[]) {
  const ts = fs.flatMap((f) => [...f.turns]);
  return {
    fights: fs.length,
    heldAFight: fs.length === 0 ? null : r4(count(ts, (t) => t.door === "hold") / fs.length),
    paidAFight: fs.length === 0 ? null : r4(ts.reduce((n, t) => n + t.paid, 0) / fs.length),
    burstsAFight: fs.length === 0 ? null : r4(count(ts, (t) => t.burst) / fs.length),
  };
}

/** Every fight these records played, an act's own among them. */
const fightsIn = (fs: readonly FightRecord[], as: readonly ActRecord[]): FightRecord[] => [...fs, ...as.flatMap((a) => [...a.fights])];

/** Fights run to the cap, of every fight played. */
export function capped(fs: readonly FightRecord[], as: readonly ActRecord[]): { readonly fights: number; readonly capped: number } {
  const all = fightsIn(fs, as);
  return { fights: all.length, capped: count(all, (f) => f.capped) };
}

/**
 * The health each turn of a fight cost: the turn's health less the next turn's, or less the fight's end for its last.
 * A fight run to the cap stopped with no end, so its last turn is left out.
 */
export function turnCosts(f: FightRecord): number[] {
  const ts: readonly TurnRecord[] = f.turns;
  const out = ts.map((t, i) => t.hp - (ts[i + 1]?.hp ?? f.hpEnd));
  return f.capped ? out.slice(0, -1) : out;
}

/** The best of these decks by acts cleared, the first named on a tie; null when none was played. */
export function bestOf(rows: Readonly<Record<string, ActsRow>>, decks: readonly string[]): { readonly deck: string; readonly cleared: number } | null {
  let best: { deck: string; cleared: number } | null = null;
  for (const d of decks) {
    const r = rows[d];
    if (r !== undefined && (best === null || r.cleared > best.cleared)) best = { deck: d, cleared: r.cleared };
  }
  return best;
}

const cleared = (rows: Readonly<Record<string, ActsRow>>, deck: string): number => rows[deck]?.cleared ?? 0;

// ---- each fork's measure --------------------------------------------------------------------------------------------

/** The names a measure reads its records by: the forks' players and decks (players/forks.ts gives them). */
export type Names = {
  readonly reference: string;
  readonly careless: string;
  readonly slow: string;
  readonly starter: string;
  readonly plain: readonly string[];
  readonly cover: string;
  readonly show: string;
  readonly volume: string;
  readonly showMakers: string;
  readonly draw3: string;
};

/**
 * door-price: the careless player's acts of Act 1 with the starter, beside the reference player's, and the fights run
 * to the cap; with what each did at the door.
 */
export function doorPrice(acts: readonly ActRecord[], n: Names) {
  const of = (p: string) => acts.filter((a) => a.player === p);
  const atDoor = (p: string) => doors(of(p).flatMap((a) => [...a.fights]));
  return { careless: actsOf(of(n.careless)), reference: actsOf(of(n.reference)), doors: { careless: atDoor(n.careless), reference: atDoor(n.reference) }, ...capped([], acts) };
}

/**
 * cell-bars: the careless player's acts of Act 1 with the starter, as door-price reads them; beside it the reference
 * player's health lost in a won fight over the eight fights from full health (and his acts).
 */
export function cellBars(fights: readonly FightRecord[], acts: readonly ActRecord[], n: Names) {
  const of = (p: string) => acts.filter((a) => a.player === p);
  return { careless: actsOf(of(n.careless)), reference: actsOf(of(n.reference)), referenceFights: wins(fights.filter((f) => f.player === n.reference)), ...capped(fights, acts) };
}

/** hype-rule: acts of Act 2 cleared by the Show's makers alone over those cleared by its whole deck. */
export function hypeRule(acts: readonly ActRecord[], n: Names) {
  const decks = actsByDeck(acts, n.reference);
  return { decks, makersOverShow: over(cleared(decks, n.showMakers), cleared(decks, n.show)), ...capped([], acts) };
}

/** push: acts of Act 2 cleared by the Show and by the Volume, each over the best of the seven plain decks'. */
export function push(acts: readonly ActRecord[], n: Names) {
  const decks = actsByDeck(acts, n.reference);
  const best = bestOf(decks, n.plain);
  return { decks, bestPlain: best, showOverBest: over(cleared(decks, n.show), best?.cleared ?? 0), volumeOverBest: over(cleared(decks, n.volume), best?.cleared ?? 0), ...capped([], acts) };
}

/** The turns of fork left's early window, from the first: 1 to 3; the late window is 4 and later. */
export const LEFT_EARLY = 3;

/**
 * left: the health the slow player loses a turn in the ordinary rooms with the plain cover deck, by the turns the fight
 * has taken: each turn's mean, the early window's (turns 1 to 3), the late window's (4 and later) and the late less the
 * early (a wait that costs more the longer it is held reads above 0); beside it the reference player's acts of Act 1
 * with the starter.
 */
export function left(fights: readonly FightRecord[], acts: readonly ActRecord[], n: Names) {
  const slow = fights.filter((f) => f.player === n.slow);
  const costs = slow.flatMap((f) => turnCosts(f).map((cost, i) => ({ turn: f.turns[i]!.turn, cost })));
  const byTurn = [...groupBy(costs, (c) => String(c.turn))].map(([turn, cs]) => ({ turn: Number(turn), turns: cs.length, cost: mean(cs.map((c) => c.cost)) })).sort((a, b) => a.turn - b.turn);
  const early = costs.filter((c) => c.turn <= LEFT_EARLY).map((c) => c.cost);
  const late = costs.filter((c) => c.turn > LEFT_EARLY).map((c) => c.cost);
  const e = mean(early);
  const l = mean(late);
  return {
    slow: { ...wins(slow), byTurn, early: { turns: early.length, cost: e }, late: { turns: late.length, cost: l }, rise: e === null || l === null ? null : r4(l - e) },
    reference: actsOf(acts.filter((a) => a.player === n.reference)),
    ...capped(fights, acts),
  };
}

/** draw-back: acts of Act 2 cleared by the plain deck with three Read Me the Rules over the better route's. */
export function drawBack(acts: readonly ActRecord[], n: Names) {
  const decks = actsByDeck(acts, n.reference);
  const better = bestOf(decks, [n.show, n.volume]);
  return { decks, betterRoute: better, draw3OverBetter: over(cleared(decks, n.draw3), better?.cleared ?? 0), ...capped([], acts) };
}

/** gate: acts of Act 2 cleared by the best of the seven plain decks over each route's; beside it each route's acts. */
export function gate(acts: readonly ActRecord[], n: Names) {
  const decks = actsByDeck(acts, n.reference);
  const best = bestOf(decks, n.plain);
  const b = best?.cleared ?? 0;
  return {
    decks,
    bestPlain: best,
    overShow: over(b, cleared(decks, n.show)),
    overVolume: over(b, cleared(decks, n.volume)),
    routes: { [n.show]: decks[n.show]?.share ?? null, [n.volume]: decks[n.volume]?.share ?? null },
    ...capped([], acts),
  };
}
