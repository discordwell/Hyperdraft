// Each fork's measure from a population's records (T4 unit forks, 2026-12-19): the readings of bible/forks.json's
// `measure` lines, by fork id, each a number or a share, named as the line names it, beside the readings every arm's
// whole runs give (`runs`). A reading with nothing to read is null, never 0: a share of no turns is not a share of none.
//
// The routes readings (forks eel, vent-pay, ink-line) are the routes measure's: a deck's damage a turn over the late
// window against its base's over the late window too (the fall's `measures.baseWindow` "late": a floor that fills reads
// its own growth, so the base is read where the deck is; LN2067).

import type { DummyRecord, FightRecord, RunRecord } from "./record.ts";
import type { RouteName } from "./decks.ts";

export type Records = { readonly runs: readonly RunRecord[]; readonly fights: readonly FightRecord[]; readonly dummies: readonly DummyRecord[] };

export type MeasureCtx = {
  /** The routes measure's late window, turns from 1 (discover ROUTE_SHAPE.late). */
  readonly late: readonly [number, number];
  /** `routes.line` in yard/harness/targets.ts. */
  readonly line: number;
};

export type Reading = number | null;
export type Readings = Readonly<Record<string, Reading>>;

const round = (x: number): number => Math.round(x * 1000) / 1000;
const share = (n: number, of: number): Reading => (of === 0 ? null : round(n / of));
const mean = (xs: readonly number[]): Reading => (xs.length === 0 ? null : round(xs.reduce((a, b) => a + b, 0) / xs.length));
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
const ratio = (a: Reading, b: Reading): Reading => (a === null || b === null || b === 0 ? null : round(a / b));
const less = (a: Reading, b: Reading): Reading => (a === null || b === null ? null : round(a - b));

/** Health a fight cost her: all she came in with for a fight lost. */
export const lostIn = (f: FightRecord): number => f.hpStart - f.hpEnd;

/** The whole runs of a tag ("run": every arm's base runs). */
const runsTagged = (r: Records, tag: string): readonly RunRecord[] => r.runs.filter((x) => x.tag === tag);
const fightsOf = (runs: readonly RunRecord[]): FightRecord[] => runs.flatMap((x) => x.fights);
const shadowsOf = (runs: readonly RunRecord[], tag: string): FightRecord[] => runs.flatMap((x) => x.shadows.filter((s) => s.tag === tag));

/** What every arm's base runs read, so each fork is read on the same seeds the same way. */
export function runReadings(runs: readonly RunRecord[]): Readings {
  const fights = fightsOf(runs);
  return {
    runs: runs.length,
    "runs won": share(runs.filter((x) => x.result === "won").length, runs.length),
    "act reached": mean(runs.map((x) => x.act)),
    "fights a run": mean(runs.map((x) => x.fights.length)),
    "fights won": share(fights.filter((f) => f.won).length, fights.length),
    "fights at the turn cap": fights.filter((f) => f.capped).length,
    "turns a fight": mean(fights.map((f) => f.turns)),
    "health lost a fight": mean(fights.map(lostIn)),
    "inks a fight": mean(fights.map((f) => f.inks + f.given)),
    "bites a fight": mean(fights.map((f) => f.bites)),
    "fights where Bold is met": share(fights.filter((f) => f.bold > 0).length, fights.length),
  };
}

/** Fights played twice from the same start, paired by the run and the fight's place in it. */
function paired(base: readonly RunRecord[], tag: string): { readonly a: FightRecord; readonly b: FightRecord }[] {
  return base.flatMap((x) => x.shadows.filter((s) => s.tag === tag).flatMap((b) => (x.fights[b.at] === undefined ? [] : [{ a: x.fights[b.at]!, b }])));
}

/** What a thing held adds a fight, read on fights played again without it: fights won, and health kept. */
function adds(pairs: readonly { readonly a: FightRecord; readonly b: FightRecord }[], name: string): Readings {
  return {
    [`${name}: fights read`]: pairs.length,
    [`${name}: fights won it adds`]: share(pairs.filter((p) => p.a.won).length - pairs.filter((p) => p.b.won).length, pairs.length),
    [`${name}: health a fight it keeps`]: mean(pairs.map((p) => p.a.hpEnd - p.b.hpEnd)),
  };
}

/** The share of fights' damage dealt in the hunt's turn: a guard's power back on a kin that struck it (LN141). */
const guardShare = (fights: readonly FightRecord[]): Reading => share(sum(fights.map((f) => f.dealt.hunt)), sum(fights.map((f) => f.dealt.total)));

/** The share of quiet turns bitten (LN2073): of the turns Bold rose or would have with no Bite, those a Bite held off. */
const quietBitten = (fights: readonly FightRecord[]): Reading => share(sum(fights.map((f) => f.quietBitten)), sum(fights.map((f) => f.quiet)));

// ---- the routes measure's readings -------------------------------------------------------------------------------------

/** A deck's damage a turn over the window, each fight's window averaged, then the fights. */
export function lateOf(dummies: readonly DummyRecord[], deck: string, w: readonly [number, number]): Reading {
  const per = dummies.filter((d) => d.deck === deck).map((d) => {
    const turns = d.dealt.slice(w[0] - 1, w[1]);
    return sum(turns) / (w[1] - w[0] + 1);
  });
  return mean(per);
}

/** A route deck's reading: its damage a turn over the late window against its base's over the same window. */
export const readingOf = (r: Records, deck: string, route: RouteName, ctx: MeasureCtx): Reading => ratio(lateOf(r.dummies, deck, ctx.late), lateOf(r.dummies, `${route}-base`, ctx.late));

// ---- each fork ----------------------------------------------------------------------------------------------------------

type ForkMeasure = (r: Records, ctx: MeasureCtx) => Readings;

const MEASURES: Readonly<Record<string, ForkMeasure>> = {
  // F1: the searching player's lead over the greedy one in fights; the share of turns whose orders differ from the proposed.
  foe: (r) => {
    const base = runsTagged(r, "run");
    const pairs = paired(base, "greedy");
    const won = (fs: readonly FightRecord[]) => share(fs.filter((f) => f.won).length, fs.length);
    const fights = fightsOf(base);
    return {
      "fights read by both": pairs.length,
      "searching player's fights won": won(pairs.map((p) => p.a)),
      "greedy player's fights won": won(pairs.map((p) => p.b)),
      "searching player's lead over the greedy one in fights": less(won(pairs.map((p) => p.a)), won(pairs.map((p) => p.b))),
      "searching player's lead in health a fight": mean(pairs.map((p) => p.a.hpEnd - p.b.hpEnd)),
      "share of turns whose orders differ from the proposed orders": share(sum(fights.map((f) => f.ordersDiffer)), sum(fights.map((f) => f.orderTurns))),
    };
  },
  // F2: inks a fight; the share of fights with a second ink; runs won with ink forbidden against allowed.
  "ink-bill": (r) => {
    const base = runsTagged(r, "run");
    const fights = fightsOf(base);
    const inked = fights.filter((f) => f.firstInkTurn > 0);
    const forbidden = runsTagged(r, "no-ink");
    const won = (rs: readonly RunRecord[]) => share(rs.filter((x) => x.result === "won").length, rs.length);
    return {
      "inks a fight": mean(fights.map((f) => f.inks + f.given)),
      "inks chosen a fight": mean(fights.map((f) => f.inks)),
      "share of fights with a second ink": share(fights.filter((f) => f.inks + f.given >= 2).length, fights.length),
      "runs won with ink allowed": won(base),
      "runs won with ink forbidden": won(forbidden),
      // LN2074 and LN2069, T5's: the first chosen ink on turn 1, and fights lost short of sources.
      "share of fights whose first chosen ink came on turn 1": share(inked.filter((f) => f.firstInkTurn === 1).length, inked.length),
      "share of fights lost short of sources": share(fights.filter((f) => !f.won && f.shortOfSources).length, fights.length),
    };
  },
  // F3: the never-striking player's fights at the turn cap; the searching player's fights won; the share of quiet turns bitten.
  bold: (r) => {
    const base = runsTagged(r, "run");
    const never = shadowsOf(base, "never-strikes");
    const fights = fightsOf(base);
    return {
      "never-striking player's fights": never.length,
      "never-striking player's fights at the turn cap": never.filter((f) => f.capped).length,
      "searching player's fights won": share(fights.filter((f) => f.won).length, fights.length),
      "share of quiet turns bitten": quietBitten(fights),
    };
  },
  // F4: turns a fight, and fights at the turn cap.
  "hunter-feed": (r) => {
    const fights = fightsOf(runsTagged(r, "run"));
    return { "turns a fight": mean(fights.map((f) => f.turns)), "fights at the turn cap": fights.filter((f) => f.capped).length };
  },
  // F5: Gorge with its partners over the same partners without the Eel; the Eel alone against Shoal's and Vent's scalers alone.
  eel: (r, ctx) => ({
    "Gorge with its partners": readingOf(r, "gorge", "gorge", ctx),
    "the same partners without the Pelican Eel": readingOf(r, "gorge-partners", "gorge", ctx),
    "Gorge with its partners over the same partners without the Pelican Eel": ratio(readingOf(r, "gorge", "gorge", ctx), readingOf(r, "gorge-partners", "gorge", ctx)),
    "the Pelican Eel alone": readingOf(r, "gorge-alone", "gorge", ctx),
    "Shoal's scaler alone": readingOf(r, "shoal-alone", "shoal", ctx),
    "Vent's scaler alone": readingOf(r, "vent-alone", "vent", ctx),
  }),
  // F6: Vent with its partners over the same partners without the Keeper; Hot Plume's share of the boss-3 fight's damage.
  "vent-pay": (r, ctx) => {
    const boss3 = fightsOf(runsTagged(r, "run")).filter((f) => f.fight === "boss-3");
    return {
      "Vent with its partners": readingOf(r, "vent", "vent", ctx),
      "the same partners without the Vent Keeper": readingOf(r, "vent-partners", "vent", ctx),
      "Vent with its partners over the same partners without the Vent Keeper": ratio(readingOf(r, "vent", "vent", ctx), readingOf(r, "vent-partners", "vent", ctx)),
      "boss-3 fights read": boss3.length,
      // The share reads 0 when no deck held Hot Plume; this says whether it was played at all.
      "boss-3 fights where Hot Plume dealt damage": boss3.filter((f) => (f.dealt.cards["hot-plume"] ?? 0) > 0).length,
      "Hot Plume's share of the boss-3 fight's damage": share(sum(boss3.map((f) => f.dealt.cards["hot-plume"] ?? 0)), sum(boss3.map((f) => f.dealt.total))),
    };
  },
  // F7: Ink with its partners over Ink alone; Ink alone against routes.line.
  "ink-line": (r, ctx) => ({
    "Ink with its partners": readingOf(r, "ink", "ink", ctx),
    "Ink alone": readingOf(r, "ink-alone", "ink", ctx),
    "Ink with its partners over Ink alone": ratio(readingOf(r, "ink", "ink", ctx), readingOf(r, "ink-alone", "ink", ctx)),
    "routes.line": ctx.line,
  }),
  // F8: win rates of a one-colour, a splash and an even deck on Hard under the strong policy.
  colours: (r) => {
    const won = (tag: string) => {
      const rs = runsTagged(r, tag);
      return share(rs.filter((x) => x.result === "won").length, rs.length);
    };
    const fightsWon = (tag: string) => {
      const fs = fightsOf(runsTagged(r, tag));
      return share(fs.filter((f) => f.won).length, fs.length);
    };
    return {
      "even deck's runs won": won("run"),
      "splash deck's runs won": won("shape:splash"),
      "one-colour deck's runs won": won("shape:mono"),
      "even deck's fights won": fightsWon("run"),
      "splash deck's fights won": fightsWon("shape:splash"),
      "one-colour deck's fights won": fightsWon("shape:mono"),
    };
  },
  // F9: health saved by a deck with two looks against one (and by one against none).
  stacking: (r) => {
    const lost = (n: number) => mean(r.fights.filter((f) => f.tag === `looks-${n}`).map(lostIn));
    return {
      "health lost a fight with no look": lost(0),
      "health lost a fight with one look": lost(1),
      "health lost a fight with two looks": lost(2),
      "health saved by the first look": less(lost(0), lost(1)),
      "health saved by the second look": less(lost(1), lost(2)),
    };
  },
  // F10: where an upgrade and a new card are both offered, the share that takes the upgrade.
  practice: (r) => {
    const offers = runsTagged(r, "run").flatMap((x) => x.offers);
    const up = offers.filter((o) => o.took === "upgrade").length;
    const card = offers.filter((o) => o.took === "card").length;
    return { "offers of both": offers.length, "share that takes the upgrade": share(up, up + card), "share that takes neither": share(offers.length - up - card, offers.length) };
  },
  // F11: turns with nothing to play in the first three, and fights lost with sources unlaid.
  opening: (r) => {
    const fights = fightsOf(runsTagged(r, "run"));
    return {
      "turns with nothing to play in the first three, a fight": mean(fights.map((f) => f.nothingEarly)),
      "fights lost with sources unlaid": fights.filter((f) => !f.won && f.shortOfSources).length,
      "share of fights lost with sources unlaid": share(fights.filter((f) => !f.won && f.shortOfSources).length, fights.length),
    };
  },
  // F12: the share of runs that end with a second colour's sources, and with Heat.
  "shop-lean": (r) => {
    const runs = runsTagged(r, "run");
    const colours = (x: RunRecord) => Object.values(x.sources).filter((n) => n > 0).length;
    return {
      "share of runs that end with a second colour's sources": share(runs.filter((x) => colours(x) >= 2).length, runs.length),
      "share of runs that end with Heat": share(runs.filter((x) => x.sources.heat > 0).length, runs.length),
    };
  },
  // F13: the share of quiet turns bitten; fights where Bold is met; the never-striking player's fights at the turn cap.
  "bite-price": (r) => {
    const base = runsTagged(r, "run");
    const fights = fightsOf(base);
    const never = shadowsOf(base, "never-strikes");
    return {
      "share of quiet turns the strong policy bites on": quietBitten(fights),
      "fights where Bold is met": share(fights.filter((f) => f.bold > 0).length, fights.length),
      "never-striking player's fights": never.length,
      "never-striking player's fights at the turn cap": never.filter((f) => f.capped).length,
    };
  },
  // F14: what Hollow Stone and Lantern Shard add, against a card offer's (LN139); the guards' share with them held (LN141).
  "keeps-place": (r) => {
    const base = runsTagged(r, "run");
    const fights = fightsOf(base);
    const held = (f: FightRecord) => f.keepsakes.includes("hollow-stone") || f.keepsakes.includes("lantern-shard");
    return {
      ...adds(paired(base, "without:hollow-stone"), "Hollow Stone"),
      ...adds(paired(base, "without:lantern-shard"), "Lantern Shard"),
      ...adds(paired(base, "without:card"), "the last card taken"),
      "share of a fight's damage dealt by guards with them held": guardShare(fights.filter(held)),
      "share of a fight's damage dealt by guards without them": guardShare(fights.filter((f) => !held(f))),
    };
  },
  // F15 (2026-12-21): runs won; turns with nothing to play in the first three; fights short of sources in the first
  // four; health a fight.
  draw: (r) => {
    const runs = runsTagged(r, "run");
    const fights = fightsOf(runs);
    return {
      "runs won": share(runs.filter((x) => x.result === "won").length, runs.length),
      "turns with nothing to play in the first three, a fight": mean(fights.map((f) => f.nothingEarly)),
      "share of fights with a turn of the first four short of sources": share(fights.filter((f) => f.shortOfSources).length, fights.length),
      "health lost a fight": mean(fights.map((f) => f.hpStart - f.hpEnd)),
    };
  },
};

export const MEASURED: readonly string[] = Object.keys(MEASURES);

/** A fork's measure, beside the readings its base runs give. */
export function measuresOf(fork: string, r: Records, ctx: MeasureCtx): { readonly measure: Readings; readonly runs: Readings } {
  const m = MEASURES[fork];
  if (m === undefined) throw new Error(`no measure for fork ${fork} in players/measures.ts`);
  return { measure: m(r, ctx), runs: runReadings(runsTagged(r, "run")) };
}
