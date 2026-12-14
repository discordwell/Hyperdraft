// Each fork's measure (bible/forks.json `measure`) and the readings every arm reports, as pure functions of the records
// (record.ts), so a test reads them on made-up records and the chunk command on played ones. Nothing here plays or
// judges: a measure reports its numbers with their counts, and the probes stage reads them by the fork's `direction`.
//
// On every arm (`readings`): LN315's five readings over the arm's whole runs (how often a run lets a debt go and in which
// act; the share of runs that take the gods' power and what they win against runs that never do; what a debt costs when
// it lands against what the power gave; whether a let-off turns the rest of the run into a cruise, LN296; how many
// parties change the end of the turn), and what T5's rows ask (`rows`): wins by route (LN347), wins by the offer's arm
// (LN348), the cruise with a freed gift dealt dead (LN349), the riding share and bails (LN350), gifts taken by gift
// (LN351), the parties that change the turn's end (LN352), Winded and Held a run (LN353).

import type { DummyRecord, FightRecord, RunRecord, TurnRecord } from "./record.ts";

export type Records = {
  readonly runs: readonly RunRecord[];
  /** Fights played alone (not inside a run). */
  readonly fights: readonly FightRecord[];
  readonly dummies: readonly DummyRecord[];
};

export const NO_RECORDS: Records = { runs: [], fights: [], dummies: [] };

/** The routes measure's windows and line, read from the harness at run time (players/forks.ts `measureCtx`). */
export type Windows = { readonly early: readonly [number, number]; readonly late: readonly [number, number] };
export type MeasureCtx = { readonly windows: Windows; readonly line: number; readonly halvesFor: number };

export type Measures = Readonly<Record<string, unknown>>;

// ---- small sums ---------------------------------------------------------------------------------------------------------

/** A count of a whole: `k` of `n` and the share, to three places (null of none). */
export type Share = { readonly k: number; readonly n: number; readonly share: number | null };
export const shareOf = (k: number, n: number): Share => ({ k, n, share: n === 0 ? null : Math.round((1000 * k) / n) / 1000 });

const r2 = (x: number): number => Math.round(x * 100) / 100;
export const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : r2(xs.reduce((a, b) => a + b, 0) / xs.length));
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);

type Acts = "1" | "2" | "3";
const ACTS: readonly Acts[] = ["1", "2", "3"];
const byAct = <T>(f: (act: number) => T): Readonly<Record<Acts, T>> => ({ "1": f(1), "2": f(2), "3": f(3) });

export const won = (r: RunRecord): boolean => r.result === "won";
const wins = (runs: readonly RunRecord[]): Share => shareOf(runs.filter(won).length, runs.length);

/** Health a fight cost: in less out; a fight lost costs what she came in with. */
export const healthLost = (f: FightRecord): number => f.hpStart - (f.won ? f.hpEnd : 0);

const isPlain = (f: FightRecord): boolean => f.tier === "normal";
const isBoss = (f: FightRecord): boolean => f.tier === "boss";

/** The base runs of an arm: those played as the arm stands, by the reference player. */
export const baseRuns = (r: Records): readonly RunRecord[] => r.runs.filter((x) => x.tag === "run");

/** The act of a run's first let-off, or null. */
export const firstLetOff = (run: RunRecord): number | null => run.fights.find((f) => f.letOffs > 0)?.act ?? null;

const seven20s = (run: RunRecord): number => sum(run.fights.map((f) => f.seven20s));
const turnsOf = (fights: readonly FightRecord[]): readonly TurnRecord[] => fights.flatMap((f) => f.turns);

// ---- LN315's five readings ----------------------------------------------------------------------------------------------

/** The parties whose fights change the end of the turn, from the turns read against the matched neutral foes (15.5). */
export type Parties = {
  /** Each party: the turns read against the neutral foes, and those whose end differed. */
  readonly byParty: Readonly<Record<string, Share>>;
  /** Parties whose ends differ on a fifth of turns or more, and on under a tenth (forks.json ride-pays; LN352). */
  readonly fifthOrMore: readonly string[];
  readonly underTenth: readonly string[];
};

/** A fifth: ride-pays's measure in bible/forks.json ("on a fifth of turns or more"); a tenth: LN352's lower reading. */
export const CHANGES_AT = 0.2;
export const BARELY_AT = 0.1;

/** The party a turn is met against: its fight's, and the Bailiffs' ("collectors") where one stood. */
export function parties(fights: readonly FightRecord[]): Parties | null {
  const read = new Map<string, { k: number; n: number }>();
  const add = (party: string, differs: boolean) => {
    const x = read.get(party) ?? { k: 0, n: 0 };
    x.n++;
    if (differs) x.k++;
    read.set(party, x);
  };
  for (const f of fights)
    for (const t of f.turns) {
      if (t.neutral === null) continue;
      const differs = t.neutral !== t.end;
      add(f.party, differs);
      if (t.bailiff && f.party !== "collectors") add("collectors", differs);
    }
  if (read.size === 0) return null;
  const byParty = Object.fromEntries([...read.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([p, x]) => [p, shareOf(x.k, x.n)]));
  const at = (f: (s: number) => boolean) => Object.entries(byParty).filter(([, s]) => s.share !== null && f(s.share)).map(([p]) => p);
  return { byParty, fifthOrMore: at((s) => s >= CHANGES_AT), underTenth: at((s) => s < BARELY_AT) };
}

export type Readings = {
  readonly runs: number;
  /** 1: runs that let a debt go, the act of each run's first let-off, let-offs and 720s a run. */
  readonly letOff: { readonly runs: Share; readonly firstAct: Readonly<Record<Acts | "never", number>>; readonly perRun: number | null; readonly seven20sPerRun: number | null };
  /** 2: runs that took the gods' power, and the wins of those against runs that never did. */
  readonly power: { readonly took: Share; readonly wonTook: Share; readonly wonNever: Share };
  /** 3: what a debt costs when it lands (Bailiffs, the health their hits took, gifts taken back) against what the power gave (health a plain fight with a gift working, and with none). */
  readonly debtCost: {
    readonly bailiffs: { readonly atBoss: number; readonly outside: number };
    readonly hpPerBailiff: number | null;
    readonly takenBack: number;
    readonly plainHealth: { readonly withGift: number | null; readonly without: number | null };
  };
  /** 4: the cruise (LN296): runs whose first let-off is in Act 1, their wins and their plain fights' health by act, against the rest. */
  readonly cruise: {
    readonly act1: { readonly won: Share; readonly plain: Readonly<Record<Acts, number | null>> };
    readonly rest: { readonly won: Share; readonly plain: Readonly<Record<Acts, number | null>> };
  };
  /** 5: the parties whose fights change the end of the turn, where the runs read the neutral foes. */
  readonly parties: Parties | null;
};

const plainByAct = (runs: readonly RunRecord[]): Readonly<Record<Acts, number | null>> => byAct((a) => mean(runs.flatMap((r) => r.fights.filter((f) => isPlain(f) && f.act === a).map(healthLost))));

export function readings(runs: readonly RunRecord[]): Readings {
  const fights = runs.flatMap((r) => r.fights);
  const firstAct: Record<Acts | "never", number> = { "1": 0, "2": 0, "3": 0, never: 0 };
  for (const r of runs) firstAct[String(firstLetOff(r) ?? "never") as Acts | "never"] += 1;
  const took = runs.filter((r) => r.gifts.length > 0);
  const never = runs.filter((r) => r.gifts.length === 0);
  const bailiffs = sum(fights.map((f) => f.bailiffs));
  const plain = fights.filter(isPlain);
  const act1 = runs.filter((r) => firstLetOff(r) === 1);
  const rest = runs.filter((r) => firstLetOff(r) !== 1);
  return {
    runs: runs.length,
    letOff: {
      runs: shareOf(runs.filter((r) => firstLetOff(r) !== null).length, runs.length),
      firstAct,
      perRun: mean(runs.map((r) => sum(r.fights.map((f) => f.letOffs)))),
      seven20sPerRun: mean(runs.map(seven20s)),
    },
    power: { took: shareOf(took.length, runs.length), wonTook: wins(took), wonNever: wins(never) },
    debtCost: {
      bailiffs: { atBoss: sum(fights.filter(isBoss).map((f) => f.bailiffs)), outside: sum(fights.filter((f) => !isBoss(f)).map((f) => f.bailiffs)) },
      hpPerBailiff: bailiffs === 0 ? null : r2(sum(fights.map((f) => f.bailiffHp)) / bailiffs),
      takenBack: sum(fights.map((f) => f.paid)),
      plainHealth: { withGift: mean(plain.filter((f) => f.gifts.length > 0).map(healthLost)), without: mean(plain.filter((f) => f.gifts.length === 0).map(healthLost)) },
    },
    cruise: { act1: { won: wins(act1), plain: plainByAct(act1) }, rest: { won: wins(rest), plain: plainByAct(rest) } },
    parties: parties(fights),
  };
}

// ---- what T5's rows ask -------------------------------------------------------------------------------------------------

export type Rows = {
  /** LN347: wins of the runs whose deck ended holding each route ("none": no route), of runs that never landed a 720, and of decks that never held `halvesFor` half turns. */
  readonly byRoute: Readonly<Record<string, Share>>;
  readonly never720: Share;
  readonly neverFive: Share;
  /** LN348: wins by the offer's arm the runs were played under. */
  readonly byOffer: Readonly<Record<string, Share>>;
  /** LN349: plain fights after a let-off, their health as played and with the freed gifts dealt dead. */
  readonly dead: { readonly fights: number; readonly played: number | null; readonly dead: number | null };
  /** LN350: the share of turn ends that ride, of all and of those with a line; bails and Bailiffs outside a boss a run. */
  readonly riding: { readonly ride: Share; readonly rideOfLines: Share; readonly bailsPerRun: number | null; readonly bailiffsOutsidePerRun: number | null };
  /** LN351: gifts taken (or given) by gift, and the most-taken gift's share. */
  readonly gifts: { readonly byGift: Readonly<Record<string, number>>; readonly top: string | null; readonly topShare: Share };
  /** LN352: as `readings.parties`. */
  readonly parties: Parties | null;
  /** LN353: turns Winded and Hold spent, a run; runs with any. */
  readonly windedHeld: { readonly windedPerRun: number | null; readonly heldPerRun: number | null; readonly windedRuns: Share; readonly heldRuns: Share };
};

export function rows(runs: readonly RunRecord[], halvesFor: number): Rows {
  const fights = runs.flatMap((r) => r.fights);
  const turns = turnsOf(fights);
  const routes = [...new Set(runs.flatMap((r) => (r.routes.length === 0 ? ["none"] : r.routes)))].sort();
  const byGift: Record<string, number> = {};
  for (const g of runs.flatMap((r) => r.gifts)) byGift[g.gift] = (byGift[g.gift] ?? 0) + 1;
  const total = sum(Object.values(byGift));
  const top = Object.entries(byGift).sort(([a, x], [b, y]) => y - x || a.localeCompare(b))[0] ?? null;
  const offers = [...new Set(runs.map((r) => r.offer))].sort();
  const twins = runs.flatMap((r) => r.dead.map((d) => ({ d, played: r.fights.find((f) => f.fight === d.fight && f.act === d.act) })));
  const lines = turns.filter((t) => t.end !== "none");
  const winded = (r: RunRecord) => turnsOf(r.fights).filter((t) => t.winded).length;
  const held = (r: RunRecord) => sum(turnsOf(r.fights).map((t) => t.held));
  return {
    byRoute: Object.fromEntries(routes.map((name) => [name, wins(runs.filter((r) => (r.routes.length === 0 ? name === "none" : r.routes.includes(name))))])),
    never720: wins(runs.filter((r) => seven20s(r) === 0)),
    neverFive: wins(runs.filter((r) => r.halvesMost < halvesFor)),
    byOffer: Object.fromEntries(offers.map((o) => [o, wins(runs.filter((r) => r.offer === o))])),
    dead: { fights: twins.length, played: mean(twins.flatMap((x) => (x.played === undefined ? [] : [healthLost(x.played)]))), dead: mean(twins.map((x) => healthLost(x.d))) },
    riding: {
      ride: shareOf(turns.filter((t) => t.end === "ride").length, turns.length),
      rideOfLines: shareOf(lines.filter((t) => t.end === "ride").length, lines.length),
      bailsPerRun: mean(runs.map((r) => sum(turnsOf(r.fights).map((t) => t.bailed)))),
      bailiffsOutsidePerRun: mean(runs.map((r) => sum(r.fights.filter((f) => !isBoss(f)).map((f) => f.bailiffs)))),
    },
    gifts: { byGift, top: top?.[0] ?? null, topShare: shareOf(top?.[1] ?? 0, total) },
    parties: parties(fights),
    windedHeld: {
      windedPerRun: mean(runs.map(winded)),
      heldPerRun: mean(runs.map(held)),
      windedRuns: shareOf(runs.filter((r) => winded(r) > 0).length, runs.length),
      heldRuns: shareOf(runs.filter((r) => held(r) > 0).length, runs.length),
    },
  };
}

// ---- the routes measure's reading ---------------------------------------------------------------------------------------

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

/** A deck's growth: its late damage a turn over the base's early (the routes measure's reading). */
export function growth(deck: readonly DummyRecord[], base: readonly DummyRecord[], w: Windows): number | null {
  const late = windowDealt(deck, w.late);
  const early = windowDealt(base, w.early);
  return late === null || early === null || early === 0 ? null : r2(late / early);
}

/** A route's reading three ways: with its partners, alone, and the share of random hands with its scaler that clear the line. */
export type RouteReading = { readonly line: number; readonly starter: number | null; readonly partners: number | null; readonly alone: number | null; readonly hands: Share & { readonly mean: number | null } };

export function routeReading(dummies: readonly DummyRecord[], route: string, w: Windows, line: number, pool = "dev"): RouteReading {
  const of = dummies.filter((d) => d.pool === pool);
  const base = of.filter((d) => d.deck === "starter" && d.handNo < 0);
  const hands = new Map<number, DummyRecord[]>();
  for (const d of of.filter((x) => x.tag === `hand:${route}`)) hands.set(d.handNo, [...(hands.get(d.handNo) ?? []), d]);
  const grown = [...hands.values()].map((xs) => growth(xs, base, w)).filter((g): g is number => g !== null);
  return {
    line,
    starter: growth(base, base, w),
    partners: growth(of.filter((d) => d.deck === route && d.handNo < 0), base, w),
    alone: growth(of.filter((d) => d.deck === `${route}-alone` && d.handNo < 0), base, w),
    hands: { ...shareOf(grown.filter((g) => g > line).length, grown.length), mean: mean(grown) },
  };
}

// ---- the forks' measures ------------------------------------------------------------------------------------------------

/** Fork step-720: the 720 route's reading (its partners, alone, random hands with a spin card) and wins by route. */
export function step720(r: Records, c: MeasureCtx) {
  return { route: routeReading(r.dummies, "seven-twenty", c.windows, c.line), byRoute: rows(baseRuns(r), c.halvesFor).byRoute };
}

/** 720s a run, for runs whose deck came to hold `halvesFor` half turns (spin decks) and for the rest. */
export function unwind(r: Records, c: MeasureCtx) {
  const runs = baseRuns(r);
  const read = (xs: readonly RunRecord[]) => ({ runs: xs.length, perRun: mean(xs.map(seven20s)), anyRun: shareOf(xs.filter((x) => seven20s(x) > 0).length, xs.length) });
  return { spin: read(runs.filter((x) => x.halvesMost >= c.halvesFor)), rest: read(runs.filter((x) => x.halvesMost < c.halvesFor)) };
}

/** Wins of the runs played under each offer setting (tags "run" for the arm as it stands, "offer-<arm>" for the others). */
export function offerWins(r: Records): Readonly<Record<string, Share>> {
  const tags = [...new Set(r.runs.filter((x) => x.player === "reference").map((x) => x.offer))].sort();
  return Object.fromEntries(tags.map((o) => [o, wins(r.runs.filter((x) => x.player === "reference" && x.offer === o))]));
}

/** Fork letoff-when: runs won by the weighed, take-everything and never offers on the arm. */
export function letoffWhen(r: Records) {
  return { byOffer: offerWins(r) };
}

/**
 * Fork gift-size: the cruise (LN296) as health a plain fight in the act after each run's first let-off against the
 * same run's Act 1 plain fights, with the freed gift dealt dead beside it (LN349); wins by offer; Act 1 let-off runs won.
 */
export function giftSize(r: Records) {
  const runs = baseRuns(r);
  const plain = (run: RunRecord, act: number) => run.fights.filter((f) => isPlain(f) && f.act === act).map(healthLost);
  const after = runs.flatMap((run) => {
    const a = firstLetOff(run);
    if (a === null || a >= 3) return [];
    const one = mean(plain(run, 1));
    const next = mean(plain(run, a + 1));
    return one === null || next === null ? [] : [next - one];
  });
  const twins = rows(runs, Infinity).dead;
  return {
    cruise: { runs: after.length, laterLessAct1: mean(after) },
    dead: twins,
    byOffer: offerWins(r),
    act1LetOffWon: wins(runs.filter((x) => firstLetOff(x) === 1)),
  };
}

/**
 * Fork breath: the turns she owed outside a boss, the share of them after which she was Winded (her next turn in the
 * fight) and the share on which a hit took her health; Bailiffs outside a boss; wins by offer.
 */
export function breath(r: Records) {
  const runs = baseRuns(r);
  let owed = 0;
  let windedAfter = 0;
  let hit = 0;
  for (const f of runs.flatMap((x) => x.fights).filter((x) => !isBoss(x)))
    f.turns.forEach((t, i) => {
      if (t.owed === 0) return;
      owed++;
      if (t.lost > 0) hit++;
      if (f.turns[i + 1]?.winded === true) windedAfter++;
    });
  return {
    owedTurns: owed,
    winded: shareOf(windedAfter, owed),
    hit: shareOf(hit, owed),
    bailiffsOutside: sum(runs.flatMap((x) => x.fights.filter((f) => !isBoss(f)).map((f) => f.bailiffs))),
    byOffer: offerWins(r),
  };
}

/** Fork ride-pays: the share of turn ends that ride with the starter in Act 1's plain fights and in whole runs; the parties that change the turn's end. */
export function ridePays(r: Records) {
  const starter = turnsOf(r.fights.filter((f) => f.tag === "starter-act1"));
  const runs = baseRuns(r);
  const p = parties(runs.flatMap((x) => x.fights));
  return {
    starter: shareOf(starter.filter((t) => t.end === "ride").length, starter.length),
    runs: rows(runs, Infinity).riding.ride,
    parties: p,
    changing: p === null ? null : p.fifthOrMore.length,
  };
}

/** Fork hold-reader: the Held Line's reading three ways. */
export function holdReader(r: Records, c: MeasureCtx) {
  return { route: routeReading(r.dummies, "held-line", c.windows, c.line) };
}

/** Fork quick-line: the Quick Line's reading on dev and confirm seeds, and wins by route. */
export function quickLine(r: Records, c: MeasureCtx) {
  return {
    dev: routeReading(r.dummies, "quick-line", c.windows, c.line, "dev"),
    confirm: routeReading(r.dummies, "quick-line", c.windows, c.line, "confirm"),
    byRoute: rows(baseRuns(r), c.halvesFor).byRoute,
  };
}

/** Fork draw-grows: each route's deck at its act's size against its smaller self, in fights of that act: wins and health a fight. */
export function drawGrows(r: Records) {
  const fights = r.fights.filter((f) => f.tag === "grown" || f.tag === "smaller");
  const decks = [...new Set(fights.map((f) => f.deck.replace(/-less$/, "")))].sort();
  return Object.fromEntries(
    decks.map((deck) => {
      const of = (tag: string) => fights.filter((f) => f.tag === tag && f.deck.replace(/-less$/, "") === deck);
      const read = (xs: readonly FightRecord[]) => ({ won: shareOf(xs.filter((f) => f.won).length, xs.length), health: mean(xs.map(healthLost)) });
      const [grown, smaller] = [read(of("grown")), read(of("smaller"))];
      return [deck, { grown, smaller, holds: grown.won.share === null || smaller.won.share === null ? null : grown.won.share >= smaller.won.share }];
    }),
  );
}

/** Fork scout-twice: 720s a fight in the spin deck with none, one and two Scout the Spot; the first Scout's gain and the second's. */
export function scoutTwice(r: Records) {
  const per = (n: number) => mean(r.fights.filter((f) => f.tag === "scout" && f.deck === `spin-scout-${n}`).map((f) => f.seven20s));
  const [none, one, two] = [per(0), per(1), per(2)];
  return {
    perFight: { none, one, two },
    first: none === null || one === null ? null : r2(one - none),
    second: one === null || two === null ? null : r2(two - one),
    twoOverOne: one === null || two === null || one === 0 ? null : r2(two / one),
  };
}

/** Each offer's share refused (no gift taken), by act. */
export function refused(runs: readonly RunRecord[]): Readonly<Record<Acts, Share>> {
  const offers = runs.flatMap((x) => x.offers);
  return byAct((a) => {
    const of = offers.filter((o) => o.act === a);
    return shareOf(of.filter((o) => o.taken.length === 0).length, of.length);
  });
}

/**
 * Fork offer: for each player (the run policy's reference player and the lookahead), runs won, the share of offers
 * refused by act (LN322, LN323, LN345), gifts taken by gift (LN351), the gifts taken against the menu's own answer, and
 * the share of runs that take the power and what they win against runs that never do (LN315).
 */
export function offer(r: Records) {
  const players = [...new Set(r.runs.map((x) => x.player))].sort();
  return Object.fromEntries(
    players.map((p) => {
      const runs = r.runs.filter((x) => x.player === p);
      const offers = runs.flatMap((x) => x.offers);
      return [
        p,
        {
          won: wins(runs),
          offers: offers.length,
          refused: refused(runs),
          takenAll: shareOf(offers.filter((o) => o.shown.length > 0 && o.taken.length === o.shown.length).length, offers.length),
          tookOverMenu: mean(offers.map((o) => o.taken.length - o.menu)),
          gifts: rows(runs, Infinity).gifts,
          power: readings(runs).power,
        },
      ];
    }),
  );
}

/** The measure each fork reports, by its id. */
export const FORK_MEASURES: Readonly<Record<string, (r: Records, c: MeasureCtx) => Measures>> = {
  "step-720": step720,
  unwind,
  "letoff-when": letoffWhen,
  "gift-size": giftSize,
  breath,
  "ride-pays": ridePays,
  "hold-reader": holdReader,
  "quick-line": quickLine,
  "draw-grows": drawGrows,
  "scout-twice": scoutTwice,
  offer,
};

/** A fork's measure on its records, beside LN315's readings and T5's rows on the arm's base runs. */
export function measuresOf(fork: string, records: Records, c: MeasureCtx): { readonly measure: Measures; readonly readings: Readings; readonly rows: Rows } {
  const m = FORK_MEASURES[fork];
  if (m === undefined) throw new Error(`players/measures.ts: no measure for fork ${fork}`);
  const runs = baseRuns(records);
  return { measure: m(records, c), readings: readings(runs), rows: rows(runs, c.halvesFor) };
}


