// Each fork's measure (bible/forks.json `measure`) and LN280's four numbers (`fourNumbers`, LN287), as pure functions
// of the records (record.ts), so a test reads them on made-up records and the chunk command on played ones. Nothing here
// plays or judges: a measure reports its numbers with their counts, and the probes stage reads them by the fork's
// `direction`.
//
// The train that plays the fight (LN223, LN280's second number; synthesis 13.2) is read two ways, printed side by side:
//   - literal (the T3 referee's reading): from the first turn on which ending every turn with nothing played still wins;
//   - strict (draft-2's, the document's): the same, counted only where the foes still held half their health then.
// A later turn "differs from doing nothing" when the player played, laid or pulled the lever on it; the turns read are the
// first such turn's and every one after it in the fight.

import type { CardKey } from "../content/keys.ts";
import type { DummyRecord, FightRecord, PaybackRecord, RunRecord, TurnRecord } from "./record.ts";

export type Records = {
  readonly runs: readonly RunRecord[];
  /** Fights played alone (not inside a run). */
  readonly fights: readonly FightRecord[];
  readonly dummies: readonly DummyRecord[];
  readonly paybacks: readonly PaybackRecord[];
};

export const NO_RECORDS: Records = { runs: [], fights: [], dummies: [], paybacks: [] };

// ---- small sums ---------------------------------------------------------------------------------------------------------

/** A count of a whole: `k` of `n` and the share, to three places (null of none). */
export type Share = { readonly k: number; readonly n: number; readonly share: number | null };
export const shareOf = (k: number, n: number): Share => ({ k, n, share: n === 0 ? null : Math.round((1000 * k) / n) / 1000 });

const r2 = (x: number): number => Math.round(x * 100) / 100;
export const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : r2(xs.reduce((a, b) => a + b, 0) / xs.length));

const byAct = <T>(f: (act: 1 | 2 | 3) => T): Readonly<Record<"1" | "2" | "3", T>> => ({ "1": f(1), "2": f(2), "3": f(3) });

/** Every fight of the records: each run's, then the fights played alone. */
export const allFights = (r: Records): readonly FightRecord[] => [...r.runs.flatMap((x) => x.fights), ...r.fights];

/** Health a fight cost: in less out; a fight lost costs what Daisy came in with. */
export const healthLost = (f: FightRecord): number => f.hpStart - (f.won ? f.hpEnd : 0);

const isHard = (f: FightRecord): boolean => f.tier === "elite" || f.tier === "boss";

// ---- the train that plays the fight (LN280's second and third numbers) --------------------------------------------------

/** The first turn from which ending every turn with nothing played still won, or null; and whether it was strict. */
export function reached(f: FightRecord): { readonly at: number | null; readonly strict: boolean } {
  const i = f.turns.findIndex((t) => t.idle === "won");
  if (i < 0) return { at: null, strict: false };
  return { at: f.turns[i]!.turn, strict: f.turns[i]!.share >= 0.5 };
}

/** A turn's best play differed from doing nothing: it played, laid or pulled the lever. */
export const differs = (t: TurnRecord): boolean => t.played > 0 || t.laid.length > 0 || t.lever !== "end";

export type PlaysItself = {
  /** The share of fights reaching the state, by act, each reading. */
  readonly byAct: Readonly<Record<"1" | "2" | "3", { readonly literal: Share; readonly strict: Share }>>;
  /** Hard fights and bosses reaching it, by act. */
  readonly hard: Readonly<Record<"1" | "2" | "3", { readonly literal: Share; readonly strict: Share }>>;
  /** Runs by the act they first reach it in ("never" for none), each reading. */
  readonly firstAct: { readonly literal: Readonly<Record<string, number>>; readonly strict: Readonly<Record<string, number>> };
  /** The turns from the state on whose play differs from doing nothing, each reading. */
  readonly later: { readonly literal: Share; readonly strict: Share };
};

export function playsItself(r: Records): PlaysItself {
  const fights = allFights(r);
  const read = fights.map((f) => ({ f, ...reached(f) }));
  const shares = (xs: typeof read) => ({ literal: shareOf(xs.filter((x) => x.at !== null).length, xs.length), strict: shareOf(xs.filter((x) => x.strict).length, xs.length) });
  const first = (strict: boolean): Record<string, number> => {
    const out: Record<string, number> = { "1": 0, "2": 0, "3": 0, never: 0 };
    for (const run of r.runs) {
      const f = run.fights.find((x) => (strict ? reached(x).strict : reached(x).at !== null));
      out[f === undefined ? "never" : String(f.act)]! += 1;
    }
    return out;
  };
  const later = (strict: boolean): Share => {
    const turns = read.filter((x) => x.at !== null && (!strict || x.strict)).flatMap((x) => x.f.turns.filter((t) => t.turn >= x.at!));
    return shareOf(turns.filter(differs).length, turns.length);
  };
  return {
    byAct: byAct((a) => shares(read.filter((x) => x.f.act === a))),
    hard: byAct((a) => shares(read.filter((x) => x.f.act === a && isHard(x.f)))),
    firstAct: { literal: first(false), strict: first(true) },
    later: { literal: later(false), strict: later(true) },
  };
}

// ---- payback (LN280's first number) ---------------------------------------------------------------------------------------

export type Payback = {
  /** The first turn (1 is the turn it was coupled or played) from which coupling is ahead and stays level, or null. */
  readonly turn: number | null;
  /** Seeds read in both arms. */
  readonly n: number;
  readonly couple: readonly number[];
  readonly play: readonly number[];
};

/** The cumulative value by turn of one arm's reads, the mean over those that reached each turn. */
function curve(xs: readonly PaybackRecord[], turns: number): number[] {
  return Array.from({ length: turns }, (_, t) => mean(xs.filter((x) => x.cum.length > t).map((x) => x.cum[t]!)) ?? 0);
}

/** Each card's payback turn, on the seeds read in both arms (synthesis 13.2: ahead by half a point and level after). */
export function payback(records: readonly PaybackRecord[]): Readonly<Record<string, Payback>> {
  const out: Record<string, Payback> = {};
  const cards = [...new Set(records.map((x) => x.card))];
  for (const card of cards) {
    const of = records.filter((x) => x.card === card && x.from !== null);
    const seeds = new Set(of.filter((x) => x.arm === "couple").map((x) => x.seed));
    const both = new Set(of.filter((x) => x.arm === "play" && seeds.has(x.seed)).map((x) => x.seed));
    const c = of.filter((x) => x.arm === "couple" && both.has(x.seed));
    const p = of.filter((x) => x.arm === "play" && both.has(x.seed));
    const turns = Math.max(0, ...c.map((x) => x.cum.length), ...p.map((x) => x.cum.length));
    const a = curve(c, turns);
    const b = curve(p, turns);
    let turn: number | null = null;
    for (let t = 0; t < turns && turn === null; t++) if (a[t]! - b[t]! > 0.5 && a.slice(t).every((x, j) => x >= b[t + j]! - 0.5)) turn = t + 1;
    out[card] = { turn, n: both.size, couple: a, play: b };
  }
  return out;
}

// ---- every flatcar against half (LN280's fourth number) -----------------------------------------------------------------

export type Cost = { readonly n: number; readonly won: Share; readonly hpLost: number | null; readonly turns: number | null };

export const costOf = (fs: readonly FightRecord[]): Cost => ({
  n: fs.length,
  won: shareOf(fs.filter((f) => f.won).length, fs.length),
  hpLost: mean(fs.map(healthLost)),
  turns: mean(fs.map((f) => f.turns.length)),
});

export type Spread = { readonly full: Cost; readonly half: Cost; readonly hpSpread: number | null; readonly winSpread: number | null };

/** The fights tagged `spread-full` and `spread-half`, by act: the health and wins half the flatcars cost. */
export function spread(fights: readonly FightRecord[]): Readonly<Record<"1" | "2" | "3", Spread>> {
  return byAct((a) => {
    const full = costOf(fights.filter((f) => f.tag === "spread-full" && f.act === a));
    const half = costOf(fights.filter((f) => f.tag === "spread-half" && f.act === a));
    return {
      full,
      half,
      hpSpread: full.hpLost === null || half.hpLost === null ? null : r2(half.hpLost - full.hpLost),
      winSpread: full.won.share === null || half.won.share === null ? null : r2(full.won.share - half.won.share),
    };
  });
}

// ---- LN280's four numbers ----------------------------------------------------------------------------------------------------

export type FourNumbers = {
  readonly payback: Readonly<Record<string, Payback>>;
  readonly playsItself: PlaysItself["byAct"];
  readonly hard: PlaysItself["hard"];
  readonly differs: PlaysItself["later"];
  readonly spread: Readonly<Record<"1" | "2" | "3", Spread>>;
};

/** LN280's four numbers over an arm's records: payback by card, the train that plays the fight by act, the later turns that differ, every flatcar against half. */
export function fourNumbers(r: Records): FourNumbers {
  const p = playsItself({ ...r, fights: r.fights.filter((f) => !f.tag.startsWith("spread-")) });
  return { payback: payback(r.paybacks), playsItself: p.byAct, hard: p.hard, differs: p.later, spread: spread(r.fights) };
}

// ---- the routes measure's shape ----------------------------------------------------------------------------------------------

/** The routes measure's windows (discover ROUTE_SHAPE; targets `routes.windows`), turns from 1. */
export type Windows = { readonly early: readonly [number, number]; readonly late: readonly [number, number] };

/** Damage a turn over a window, the mean over the fights that reached each of its turns; null where none did. */
export function windowDealt(xs: readonly DummyRecord[], w: readonly [number, number]): number | null {
  const per: number[] = [];
  for (let t = w[0]; t <= w[1]; t++) {
    const m = mean(xs.filter((x) => x.turns >= t).map((x) => x.dealt[t - 1] ?? 0));
    if (m === null) return null;
    per.push(m);
  }
  return mean(per);
}

/** A deck's growth: its late damage a turn against a base's early (`pnpm discover:routes`'s reading). */
export function growth(deck: readonly DummyRecord[], base: readonly DummyRecord[], w: Windows): number | null {
  const late = windowDealt(deck, w.late);
  const early = windowDealt(base, w.early);
  return late === null || early === null || early === 0 ? null : r2(late / early);
}

// ---- the forks' measures --------------------------------------------------------------------------------------------------------

/** Fork first-fire: the starter's growth and each filler hand's against the routes line; the strict share of Act 1. */
export function firstFire(r: Records, w: Windows, line: number) {
  const base = r.dummies.filter((d) => d.tag === "starter");
  const hands = new Map<string, DummyRecord[]>();
  for (const d of r.dummies.filter((x) => x.tag === "hand")) hands.set(`${d.seed}|${d.hand.join(",")}`, [...(hands.get(`${d.seed}|${d.hand.join(",")}`) ?? []), d]);
  const grown = [...hands.values()].map((xs) => growth(xs, base, w)).filter((g): g is number => g !== null);
  return {
    line,
    starter: growth(base, base, w),
    hands: { ...shareOf(grown.filter((g) => g > line).length, grown.length), mean: mean(grown) },
    act1: playsItself(r).byAct["1"],
  };
}

/** Fork highball: by act, the lever's pulls a fight, how many of them Wide open, and the share of turns with one that does not end the fight. */
export function highball(r: Records) {
  const fights = allFights(r);
  return byAct((a) => {
    const fs = fights.filter((f) => f.act === a);
    const turns = fs.flatMap((f) => f.turns.map((t, i) => ({ t, ends: f.won && i === f.turns.length - 1 })));
    return {
      fights: fs.length,
      aFight: mean(fs.map((f) => f.turns.filter((t) => t.lever !== "end").length)),
      wide: mean(fs.map((f) => f.turns.filter((t) => t.lever === "wide").length)),
      notEnding: shareOf(turns.filter((x) => x.t.lever !== "end" && !x.ends).length, turns.length),
    };
  });
}

/** Fork plays-itself: the train that plays the fight both ways, with runs won and bosses beaten. */
export function playsItselfFork(r: Records) {
  return { ...playsItself(r), runsWon: shareOf(r.runs.filter((x) => x.result === "won").length, r.runs.length), berths: r.runs.flatMap((x) => x.berths) };
}

/** Fork car-hit: cars lost and laid again a fight by act, the cars' share of the damage in Alongside fights, the strict share. */
export function carHit(r: Records) {
  const fights = allFights(r);
  const p = playsItself(r).byAct;
  return byAct((a) => {
    const fs = fights.filter((f) => f.act === a);
    const along = fs.filter((f) => f.trouble === "alongside");
    const dealt = along.reduce((n, f) => n + f.dealt, 0);
    return {
      fights: fs.length,
      lost: mean(fs.map((f) => f.lost)),
      relaid: mean(fs.map((f) => f.relaid)),
      carShareAlongside: dealt === 0 ? null : r2(along.reduce((n, f) => n + f.carDealt, 0) / dealt),
      strict: p[String(a) as "1"].strict,
    };
  });
}

/** Fork dining-car: each jade card's pick rate by the run's drafter and its payback turn. */
export function diningCar(r: Records, jade: readonly CardKey[]) {
  const pay = payback(r.paybacks);
  const offers = r.runs.flatMap((x) => x.offers);
  return Object.fromEntries(
    jade.map((c) => {
      const offered = offers.filter((o) => o.offered.includes(c));
      return [c, { picked: shareOf(offered.filter((o) => o.taken === c).length, offered.length), payback: pay[c]?.turn ?? null }];
    }),
  );
}

/** Fork hook: the share of what the hook takes that is a starter; the Act 1 boss fight's health lost and share won. */
export function hook(r: Records, isStarter: (kind: string) => boolean) {
  const fights = allFights(r);
  const hooked = fights.flatMap((f) => f.hooked);
  const boss = fights.filter((f) => f.act === 1 && f.tier === "boss");
  return { starters: shareOf(hooked.filter(isStarter).length, hooked.length), boss: costOf(boss), runs: r.runs.length };
}

/** Fork stacking: health a fight by deck, and what the first and the second copy of each draw card save. */
export function stacking(r: Records, ladders: Readonly<Record<string, readonly [string, string, string]>>) {
  const fs = r.fights.filter((f) => f.tag === "stack");
  const lost = (deck: string): number | null => mean(fs.filter((f) => f.deck === deck).map(healthLost));
  return Object.fromEntries(
    Object.entries(ladders).map(([card, [none, one, two]]) => {
      const [h0, h1, h2] = [lost(none), lost(one), lost(two)];
      return [card, { decks: [none, one, two], hpLost: [h0, h1, h2], first: h0 === null || h1 === null ? null : r2(h0 - h1), second: h1 === null || h2 === null ? null : r2(h1 - h2) }];
    }),
  );
}

/** Fork chain: the Works' best turn and late growth on the long dummy; fights at the cap; the strict share by act. */
export function chain(r: Records, w: Windows) {
  const works = r.dummies.filter((d) => d.tag === "works");
  const best = works.map((d) => Math.max(0, ...d.dealt));
  const fights = allFights(r);
  return {
    bestTurn: { most: best.length === 0 ? null : Math.max(...best), mean: mean(best) },
    growth: growth(works, r.dummies.filter((d) => d.tag === "starter"), w),
    capped: shareOf(fights.filter((f) => f.capped).length, fights.length),
    strict: playsItself(r).byAct,
  };
}

/** Fork flying-switch: runs won and health a fight with each loadout, and each fitting's lift over none. */
export function flyingSwitch(r: Records) {
  const of = (loadout: string) => {
    const runs = r.runs.filter((x) => (x.loadout[0] ?? "none") === loadout);
    return { won: shareOf(runs.filter((x) => x.result === "won").length, runs.length), hpLost: mean(runs.flatMap((x) => x.fights.map(healthLost))) };
  };
  const [fs, bell, none] = [of("flying_switch"), of("brass_bell"), of("none")];
  const lift = (x: typeof fs): number | null => (x.won.share === null || none.won.share === null ? null : r2(x.won.share - none.won.share));
  return { flyingSwitch: fs, brassBell: bell, none, lift: { flyingSwitch: lift(fs), brassBell: lift(bell) } };
}

/** Fork hopper: the Ash deck's and the Rivet Gun deck's late damage a turn, by player. */
export function hopper(r: Records, w: Windows) {
  const players = [...new Set(r.dummies.map((d) => d.player))].sort();
  return Object.fromEntries(
    players.map((p) => {
      const late = (deck: string) => windowDealt(r.dummies.filter((d) => d.player === p && d.deck === deck), w.late);
      const [ash, rivets] = [late("ash"), late("ash-rivets")];
      return [p, { ash, rivets, over: ash === null || rivets === null ? null : r2(ash - rivets) }];
    }),
  );
}

/** Fork armour-plate: Block a fight by trouble mark, for the deck the arm plays. */
export function armourPlate(r: Records) {
  const fs = r.fights.filter((f) => f.tag === "armour");
  const marks = [...new Set(fs.map((f) => f.trouble ?? "none"))].sort();
  return { deck: [...new Set(fs.map((f) => f.deck))], byMark: Object.fromEntries(marks.map((m) => [m, { fights: fs.filter((f) => (f.trouble ?? "none") === m).length, block: mean(fs.filter((f) => (f.trouble ?? "none") === m).map((f) => f.block)) }])) };
}

/** Fork town: the Company Town's fights by deck and player: won, run to the cap, health lost. */
export function town(r: Records) {
  const fs = r.fights.filter((f) => f.tag === "town");
  const keys = [...new Set(fs.map((f) => `${f.player}|${f.deck}`))].sort();
  return Object.fromEntries(keys.map((k) => [k, { ...costOf(fs.filter((f) => `${f.player}|${f.deck}` === k)), capped: shareOf(fs.filter((f) => `${f.player}|${f.deck}` === k && f.capped).length, fs.filter((f) => `${f.player}|${f.deck}` === k).length) }]));
}

