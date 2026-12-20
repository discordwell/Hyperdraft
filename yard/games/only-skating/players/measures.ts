// Each fork's measure (bible/forks.json `measure`) and the readings every arm reports, as pure functions of the records
// (record.ts), so a test reads them on made-up records and the chunk command on played ones. Nothing here plays or
// judges: a measure reports its numbers with their counts, and the probes stage reads them by the fork's `direction`.
//
// On every arm, over its base runs: LN315's five readings (`readings`) and what T5's rows ask (`rows`): wins by the
// deck's lead kind and among runs that land no 720 (LN641); the starter-alone level (LN640); blessings taken and offers
// refused by act (LN642); each blessing taken (LN573); each god's debts and how they ended (Q2); a feat's landing against
// the strongest landing that is no feat, by act (LN647); how turns end and what the god tricks cover (LN350, LN655);
// fights by length (LN655); the secret ending (LN643).

import { FOES } from "../content/keys.ts";
import type { Bar, BarRead, Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import type { FightRecord, RunRecord, TurnRecord, WaitRecord } from "./record.ts";

export type Records = {
  readonly runs: readonly RunRecord[];
  /** Fights played alone (not inside a run): a placed player's. */
  readonly fights: readonly FightRecord[];
  readonly waits: readonly WaitRecord[];
};

export const NO_RECORDS: Records = { runs: [], fights: [], waits: [] };

/**
 * What a measure reads beside the records, given by players/forks.ts at run time: whether a bar holds a feat in an act
 * (mechanics/feats.ts `featsOn`), the blessings a run may hold (`DebtTuning.perRun`), the turns a waiter rides on
 * (`waitTurns`), the turn `fights.safe-wait` reads a wait at (`waitAt`, LIMITS `wait.turns`) and what a waited turn must
 * cost there (`waitCost`, harness/targets.ts `wait.cost`): read there at run time, never written here.
 */
export type MeasureCtx = { readonly featOn: (bar: BarRead, act: number) => boolean; readonly perRun: number; readonly waitTurns: number; readonly waitAt: number; readonly waitCost: number };

export type Measures = Readonly<Record<string, unknown>>;

// ---- small sums ---------------------------------------------------------------------------------------------------------

/** A count of a whole: `k` of `n` and the share, to three places (null of none). */
export type Share = { readonly k: number; readonly n: number; readonly share: number | null };
export const shareOf = (k: number, n: number): Share => ({ k, n, share: n === 0 ? null : Math.round((1000 * k) / n) / 1000 });

const r2 = (x: number): number => Math.round(x * 100) / 100;
export const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : r2(xs.reduce((a, b) => a + b, 0) / xs.length));
const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
export function median(xs: readonly number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return r2(s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2);
}

type Acts = "1" | "2" | "3" | "4";
const ACTS: readonly Acts[] = ["1", "2", "3", "4"];
const byAct = <T>(f: (act: number) => T): Readonly<Record<Acts, T>> => ({ "1": f(1), "2": f(2), "3": f(3), "4": f(4) });
const byKind = <T>(f: (k: Kind) => T): Readonly<Record<Kind, T>> => ({ spin: f("spin"), grind: f("grind"), hands: f("hands"), flip: f("flip") });

export const won = (r: RunRecord): boolean => r.result === "won";
export const wins = (runs: readonly RunRecord[]): Share => shareOf(runs.filter(won).length, runs.length);

/**
 * Runs won by `a` less runs won by `b`, in points, paired by seed (a seed's runs in each are averaged first): the mean
 * over the seeds both hold, with two standard errors. Null where no seed is in both.
 */
export type Paired = { readonly points: number; readonly pm: number; readonly seeds: number };
export function paired(a: readonly RunRecord[], b: readonly RunRecord[]): Paired | null {
  const per = (xs: readonly RunRecord[]) => {
    const m = new Map<number, { k: number; n: number }>();
    for (const r of xs) {
      const x = m.get(r.seed) ?? { k: 0, n: 0 };
      x.n++;
      if (won(r)) x.k++;
      m.set(r.seed, x);
    }
    return m;
  };
  const [pa, pb] = [per(a), per(b)];
  const d = [...pa.entries()].flatMap(([s, x]) => {
    const y = pb.get(s);
    return y === undefined ? [] : [(100 * x.k) / x.n - (100 * y.k) / y.n];
  });
  if (d.length === 0) return null;
  const m = d.reduce((s, x) => s + x, 0) / d.length;
  const v = d.length < 2 ? 0 : d.reduce((s, x) => s + (x - m) ** 2, 0) / (d.length - 1);
  return { points: r2(m), pm: r2(2 * Math.sqrt(v / d.length)), seeds: d.length };
}

/** Health a fight cost: in less out; a fight lost costs what she came in with. */
export const healthLost = (f: FightRecord): number => f.hpStart - (f.won ? f.hpEnd : 0);

const isPlain = (f: FightRecord): boolean => f.tier === "normal";
const isBoss = (f: FightRecord): boolean => f.tier === "boss";

/** Runs by tag (the population's part): "run" is the arm as it stands, by the reference player. */
export const tagged = (r: Records, tag: string): readonly RunRecord[] => r.runs.filter((x) => x.tag === tag);
export const baseRuns = (r: Records): readonly RunRecord[] => tagged(r, "run");

/** The act of a run's first debt let go by a feat, or null. */
export const firstLetGo = (run: RunRecord): number | null => run.fights.find((f) => f.letGo > 0)?.act ?? null;

const seven20s = (run: RunRecord): number => sum(run.fights.map((f) => f.seven20s));
const turnsOf = (fights: readonly FightRecord[]): readonly TurnRecord[] => fights.flatMap((f) => f.turns);
/** Debts opened at the gods' offer (a blessing taken), as against a card or a foe. */
const taken = (run: RunRecord) => run.debts.filter((d) => d.from === "stash" || d.from === "rest" || d.from === "pump");

// ---- LN315's five readings ----------------------------------------------------------------------------------------------

/** The parties whose fights change the end of the turn, from the turns read against the matched neutral foes (LN352). */
export type Parties = {
  readonly byParty: Readonly<Record<string, Share>>;
  /** Parties whose ends differ on a fifth of turns or more, and on under a tenth (LN352's readings). */
  readonly fifthOrMore: readonly string[];
  readonly underTenth: readonly string[];
};

/** A fifth and a tenth: LN352's two readings of how often a party changes her turn's end. */
export const CHANGES_AT = 0.2;
export const BARELY_AT = 0.1;

/** The Bailiffs' party, as the content keys it (ask T7-story-ids may rename it; this follows). */
export const BAILIFFS: string = FOES.bailiff_spin.party;

/** The party a turn is met against: its fight's, and the Bailiffs' where a Bailiff of hers stood. */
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
      if (t.bailiff && f.party !== BAILIFFS) add(BAILIFFS, differs);
    }
  if (read.size === 0) return null;
  const byParty = Object.fromEntries([...read.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([p, x]) => [p, shareOf(x.k, x.n)]));
  const at = (f: (s: number) => boolean) => Object.entries(byParty).filter(([, s]) => s.share !== null && f(s.share)).map(([p]) => p);
  return { byParty, fifthOrMore: at((s) => s >= CHANGES_AT), underTenth: at((s) => s < BARELY_AT) };
}

export type Readings = {
  readonly runs: number;
  /** 1: runs that let a debt go, the act of each run's first, debts let go and 720s a run. */
  readonly letGo: { readonly runs: Share; readonly firstAct: Readonly<Record<Acts | "never", number>>; readonly perRun: number | null; readonly seven20sPerRun: number | null };
  /** 2: runs that took a blessing, and the wins of those against runs that never did. */
  readonly power: { readonly took: Share; readonly wonTook: Share; readonly wonNever: Share };
  /** 3: what a debt costs when it lands (Bailiffs at a boss and outside one, the health their hits took, most health cut and tolls a run) against what the power gave (health a plain fight with a blessing working, and with none). */
  readonly debtCost: {
    readonly bailiffs: { readonly atBoss: number; readonly outside: number };
    readonly hpPerBailiff: number | null;
    readonly cutPerRun: number | null;
    readonly tollPerRun: number | null;
    readonly plainHealth: { readonly working: number | null; readonly none: number | null };
  };
  /** 4: the cruise (LN296): runs whose first let-go is in Act 1, their wins and their plain fights' health by act, against the rest. */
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
  const firstAct: Record<Acts | "never", number> = { "1": 0, "2": 0, "3": 0, "4": 0, never: 0 };
  for (const r of runs) firstAct[String(firstLetGo(r) ?? "never") as Acts | "never"] += 1;
  const took = runs.filter((r) => taken(r).length > 0);
  const never = runs.filter((r) => taken(r).length === 0);
  const bailiffs = sum(fights.map((f) => f.bailiffs));
  const plain = fights.filter(isPlain);
  const act1 = runs.filter((r) => firstLetGo(r) === 1);
  const rest = runs.filter((r) => firstLetGo(r) !== 1);
  return {
    runs: runs.length,
    letGo: {
      runs: shareOf(runs.filter((r) => firstLetGo(r) !== null).length, runs.length),
      firstAct,
      perRun: mean(runs.map((r) => sum(r.fights.map((f) => f.letGo)))),
      seven20sPerRun: mean(runs.map(seven20s)),
    },
    power: { took: shareOf(took.length, runs.length), wonTook: wins(took), wonNever: wins(never) },
    debtCost: {
      bailiffs: { atBoss: sum(fights.filter(isBoss).map((f) => f.bailiffs)), outside: sum(fights.filter((f) => !isBoss(f)).map((f) => f.bailiffs)) },
      hpPerBailiff: bailiffs === 0 ? null : r2(sum(fights.map((f) => f.bailiffHp)) / bailiffs),
      cutPerRun: mean(runs.map((r) => sum(r.debts.map((d) => d.cut)))),
      tollPerRun: mean(runs.map((r) => sum(r.debts.map((d) => d.toll)))),
      plainHealth: { working: mean(plain.filter((f) => f.working > 0).map(healthLost)), none: mean(plain.filter((f) => f.working === 0).map(healthLost)) },
    },
    cruise: { act1: { won: wins(act1), plain: plainByAct(act1) }, rest: { won: wins(rest), plain: plainByAct(rest) } },
    parties: parties(fights),
  };
}

// ---- what T5's rows ask -------------------------------------------------------------------------------------------------

/** A run's god-trick covers by kind: rides on which the Ride on button named a riding god trick. */
const GOD_TRICK_KIND = { lastRail: "grind", deadHang: "hands", fourUnder: "flip", seven20: "spin" } as const;

/** Fights by how many turns they ran: 1, 2, 3, and 4 or more. */
export const LENGTHS = ["1", "2", "3", "4+"] as const;
export const lengthOf = (f: FightRecord): (typeof LENGTHS)[number] => (f.turns.length >= 4 ? "4+" : (String(Math.max(1, f.turns.length)) as "1" | "2" | "3"));

export type FightLengths = Readonly<Record<(typeof LENGTHS)[number], { readonly fights: number; readonly won: Share; readonly health: number | null }>>;
export function fightLengths(fights: readonly FightRecord[]): FightLengths {
  const of = (l: string) => fights.filter((f) => lengthOf(f) === l);
  return Object.fromEntries(LENGTHS.map((l) => [l, { fights: of(l).length, won: shareOf(of(l).filter((f) => f.won).length, of(l).length), health: mean(of(l).map(healthLost)) }])) as FightLengths;
}

/** LN647: by act, the mean of what a landing with a feat on its bar dealt, against each fight's strongest landing with none. */
export function featDamage(runs: readonly RunRecord[], featOn: MeasureCtx["featOn"]) {
  const fights = runs.flatMap((r) => r.fights);
  return byAct((a) => {
    const of = fights.filter((f) => f.act === a);
    const lands = of.flatMap((f) => f.turns.filter((t) => t.end === "land").map((t) => ({ f, t, feat: featOn(t.bar, a) })));
    const strongest = of.flatMap((f) => {
      const xs = f.turns.filter((t) => t.end === "land" && !featOn(t.bar, a)).map((t) => t.deals);
      return xs.length === 0 ? [] : [Math.max(...xs)];
    });
    return {
      feat: { landings: lands.filter((x) => x.feat).length, deals: mean(lands.filter((x) => x.feat).map((x) => x.t.deals)) },
      strongestOther: { fights: strongest.length, deals: mean(strongest), most: strongest.length === 0 ? null : Math.max(...strongest) },
    };
  });
}

export type Rows = {
  /** LN641: wins by the deck's lead kind as the run ended ("none": no lead), of runs that landed no 720 and of those that did, and of no-720 runs by lead. */
  readonly byLead: Readonly<Record<string, Share>>;
  readonly no720: Share;
  readonly with720: Share;
  readonly no720ByLead: Readonly<Record<string, Share>>;
  /** LN642: blessings taken and offers refused (none taken), by act; the most a run held; runs holding three or more, and every one a run may hold. */
  readonly offers: {
    readonly takenByAct: Readonly<Record<Acts, number>>;
    readonly refusedByAct: Readonly<Record<Acts, Share>>;
    readonly most: number;
    readonly threeOrMore: Share;
    readonly full: Share;
  };
  /** LN573: each blessing taken, by id. */
  readonly byBlessing: Readonly<Record<string, number>>;
  /** Q2: each god's debts: opened, let go by a feat, handed back, owed at the run's end, most health cut and tolls. */
  readonly debtsByGod: Readonly<Record<Kind, { readonly opened: number; readonly letGo: number; readonly handedBack: number; readonly owed: number; readonly cut: number; readonly toll: number }>>;
  /** LN647. */
  readonly featDamage: ReturnType<typeof featDamage>;
  /** LN350, LN655: how turn ends fall; rides each god trick covered, wipe-outs, Grip spent and held hits never paid, a run. */
  readonly turns: {
    readonly ends: Readonly<Record<TurnRecord["end"], Share>>;
    readonly coversPerRun: Readonly<Record<Kind, number | null>>;
    readonly wipeOutsPerRun: number | null;
    readonly gripPerRun: number | null;
    /** Held hits a won fight ended with, never paid (Dead Hang, promise 14), a run. */
    readonly heldUnpaidPerRun: number | null;
  };
  /** LN655. */
  readonly lengths: FightLengths;
  /** LN643: runs that skated with Velvet. */
  readonly secret: Share;
};

export function rows(runs: readonly RunRecord[], c: MeasureCtx): Rows {
  const fights = runs.flatMap((r) => r.fights);
  const turns = turnsOf(fights);
  const leads = [...new Set(runs.map((r) => r.lead ?? "none"))].sort();
  const byLeadOf = (xs: readonly RunRecord[]) => Object.fromEntries(leads.map((l) => [l, wins(xs.filter((r) => (r.lead ?? "none") === l))]));
  const no720 = runs.filter((r) => seven20s(r) === 0);
  const offers = runs.flatMap((r) => r.offers);
  const byBlessing: Record<string, number> = {};
  for (const d of runs.flatMap(taken)) if (d.blessing !== null) byBlessing[d.blessing] = (byBlessing[d.blessing] ?? 0) + 1;
  const debts = runs.flatMap((r) => r.debts);
  const ends = ["land", "ride", "stay", "skate"] as const;
  return {
    byLead: byLeadOf(runs),
    no720: wins(no720),
    with720: wins(runs.filter((r) => seven20s(r) > 0)),
    no720ByLead: byLeadOf(no720),
    offers: {
      takenByAct: byAct((a) => runs.flatMap(taken).filter((d) => d.act === a).length),
      refusedByAct: byAct((a) => {
        const of = offers.filter((o) => o.act === a);
        return shareOf(of.filter((o) => o.taken === 0).length, of.length);
      }),
      most: runs.reduce((m, r) => Math.max(m, r.mostBlessings), 0),
      threeOrMore: shareOf(runs.filter((r) => r.mostBlessings >= 3).length, runs.length),
      full: shareOf(runs.filter((r) => r.mostBlessings >= c.perRun).length, runs.length),
    },
    byBlessing: Object.fromEntries(Object.entries(byBlessing).sort(([a], [b]) => a.localeCompare(b))),
    debtsByGod: byKind((k) => {
      const of = debts.filter((d) => d.god === k);
      return { opened: of.length, letGo: of.filter((d) => d.end === "letGo").length, handedBack: of.filter((d) => d.end === "handedBack").length, owed: of.filter((d) => d.end === "owed").length, cut: sum(of.map((d) => d.cut)), toll: sum(of.map((d) => d.toll)) };
    }),
    featDamage: featDamage(runs, c.featOn),
    turns: {
      ends: Object.fromEntries(ends.map((e) => [e, shareOf(turns.filter((t) => t.end === e).length, turns.length)])) as Rows["turns"]["ends"],
      coversPerRun: byKind((k) => mean(runs.map((r) => turnsOf(r.fights).filter((t) => t.godTrick !== null && GOD_TRICK_KIND[t.godTrick] === k).length))),
      wipeOutsPerRun: mean(runs.map((r) => turnsOf(r.fights).filter((t) => t.wipedOut).length)),
      gripPerRun: mean(runs.map((r) => sum(turnsOf(r.fights).map((t) => t.grip)))),
      heldUnpaidPerRun: mean(runs.map((r) => sum(r.fights.filter((f) => f.won && f.turns.length > 0).map((f) => f.turns[f.turns.length - 1]!.heldIn)))),
    },
    lengths: fightLengths(fights),
    secret: shareOf(runs.filter((r) => r.skated).length, runs.length),
  };
}

// ---- the level (LN640) ---------------------------------------------------------------------------------------------------

/** Runs by the act they ended in, and the share that died in Act 1 or 2: the starter alone must, before a reading is trusted (LN640). */
export function level(runs: readonly RunRecord[]) {
  return {
    runs: runs.length,
    endedIn: byAct((a) => runs.filter((r) => !won(r) && r.act === a).length),
    won: wins(runs),
    diedEarly: shareOf(runs.filter((r) => !won(r) && r.act <= 2).length, runs.length),
    actsCleared: mean(runs.map((r) => r.actsCleared)),
  };
}

// ---- the forks' measures ------------------------------------------------------------------------------------------------

/** A placed player's fights by its deck plan and fight (`<plan>@<case>`): won, Velvet stopped, the Receiver met, skated (the secret ending), health lost. */
export function placed(fights: readonly FightRecord[]) {
  const decks = [...new Set(fights.map((f) => `${f.deck}@${f.fight}`))].sort();
  return Object.fromEntries(
    decks.map((d) => {
      const of = fights.filter((f) => `${f.deck}@${f.fight}` === d);
      const n = of.length;
      return [d, { fights: n, won: shareOf(of.filter((f) => f.won).length, n), velvet: shareOf(of.filter((f) => f.velvet).length, n), receiver: shareOf(of.filter((f) => f.receiver).length, n), skated: shareOf(of.filter((f) => f.skated).length, n), health: mean(of.map(healthLost)) }];
    }),
  );
}

/**
 * Fork bargain: the six questions (synthesis 3), each arm on its own; T5 shows the two side by side.
 * 1. A debt bites before the boss: Bailiffs and the health their hits took outside a boss, a run; the staller's runs
 *    against the reference's, paired by seed.
 * 2. Each god's debts let go by a feat against the arm's price (most health cut, tolls).
 * 3. The power with no debt (each blessing woken and its debt dropped as it is taken) and with it, each against never.
 * 4. Runs won by the weighing, by taking every offer and by never, and by the lookahead's rollouts in the weighing's
 *    place (LN345, LN642); the eight-blessing road; each blessing forced alone against never (LN573, LN642).
 * 5. The secret ending: runs that skated, and the placed player at the Last Park by kit (LN626, LN643).
 * 6. Runs won by lead kind, and among runs that land no 720 (LN641).
 */
export function bargain(r: Records, c: MeasureCtx) {
  const base = baseRuns(r);
  const never = tagged(r, "offer-never");
  const forcedTags = [...new Set(r.runs.map((x) => x.tag).filter((t) => t.startsWith("forced:")))].sort();
  const outside = (xs: readonly RunRecord[]) => ({
    bailiffs: mean(xs.map((x) => sum(x.fights.filter((f) => !isBoss(f)).map((f) => f.bailiffs)))),
    health: mean(xs.map((x) => sum(x.fights.filter((f) => !isBoss(f)).map((f) => f.bailiffHp)))),
  });
  const rowsOf = rows(base, c);
  return {
    q1: { outsideBoss: outside(base), stall: { won: wins(tagged(r, "stall")), againstBase: paired(tagged(r, "stall"), base) } },
    q2: rowsOf.debtsByGod,
    q3: { unbound: { won: wins(tagged(r, "unbound")), againstNever: paired(tagged(r, "unbound"), never) }, bound: { won: wins(base), againstNever: paired(base, never) } },
    q4: {
      byOffer: { weighed: wins(base), always: wins(tagged(r, "offer-always")), never: wins(never), lookahead: wins(tagged(r, "lookahead")) },
      weighedAgainstNever: paired(base, never),
      alwaysAgainstNever: paired(tagged(r, "offer-always"), never),
      refusedByAct: { weighed: rowsOf.offers.refusedByAct, lookahead: rows(tagged(r, "lookahead"), c).offers.refusedByAct },
      road: { full: shareOf(base.filter((x) => x.mostBlessings >= c.perRun).length, base.length), free: shareOf(base.filter((x) => x.free).length, base.length), wonFree: wins(base.filter((x) => x.free)) },
      forced: Object.fromEntries(forcedTags.map((t) => [t.slice("forced:".length), { won: wins(tagged(r, t)), againstNever: paired(tagged(r, t), never) }])),
    },
    q5: { skated: rowsOf.secret, placed: placed(r.fights.filter((f) => f.tag === "placed")) },
    q6: { byLead: rowsOf.byLead, no720: rowsOf.no720, with720: rowsOf.with720, no720ByLead: rowsOf.no720ByLead },
  };
}

/** Runs won by each deck plan, and by family (strict, splash, mix), with each family's runs. */
export function byPlan(r: Records) {
  const planned = r.runs.filter((x) => x.tag.startsWith("plan:"));
  const plans = [...new Set(planned.map((x) => x.tag.slice("plan:".length)))].sort();
  const family = (f: string) => planned.filter((x) => x.tag.slice("plan:".length).split("-")[0] === f);
  return {
    plans: Object.fromEntries(plans.map((p) => [p, wins(planned.filter((x) => x.tag === `plan:${p}`))])),
    families: { strict: wins(family("strict")), splash: wins(family("splash")), mix: wins(family("mix")) },
    runsOf: { strict: family("strict"), splash: family("splash"), mix: family("mix") },
  };
}

/** A waiter's reading by waited turn (LN644): health lost (mean and middle fight), the hit held, and fights a landing would have ended. */
export function waiting(waits: readonly WaitRecord[], c: MeasureCtx) {
  const decks = [...new Set(waits.map((w) => w.deck))].sort();
  return Object.fromEntries(
    decks.map((d) => {
      const of = waits.filter((w) => w.deck === d);
      const at = (i: number) => of.filter((w) => w.waited > i);
      const byTurn = Array.from({ length: c.waitTurns }, (_, i) => ({
        turn: i + 1,
        fights: at(i).length,
        lost: mean(at(i).map((w) => w.lostBy[i]!)),
        middle: median(at(i).map((w) => w.lostBy[i]!)),
        held: mean(at(i).map((w) => w.heldBy[i]!)),
        fellsAll: shareOf(at(i).filter((w) => w.fellsAllBy[i] === true).length, at(i).length),
      }));
      // What a waited turn costs where fights.safe-wait reads it: the middle fight's health at `waitAt`, a turn.
      const there = byTurn[c.waitAt - 1] ?? null;
      const perTurn = there === null || there.middle === null ? null : r2(there.middle / there.turn);
      return [d, { fights: of.length, byTurn, heldNeverPaid: mean(of.filter((w) => w.won).map((w) => w.heldUnpaid)), perTurn, pays: perTurn === null ? null : perTurn >= c.waitCost, won: shareOf(of.filter((w) => w.won).length, of.length) }];
    }),
  );
}

/** Fork god-tricks: whole runs by deck plan; the waiters (LN644); fights by length on the arm's runs (LN655). */
export function godTricks(r: Records, c: MeasureCtx) {
  const p = byPlan(r);
  return { plans: p.plans, families: p.families, waiters: waiting(r.waits, c), lengths: fightLengths(baseRuns(r).flatMap((x) => x.fights)) };
}

/** Fork signature: whole runs by deck plan; one kind and a splash less a strict one-kind deck, and less an even mix, paired by seed (LN510, LN645). */
export function signature(r: Records) {
  const p = byPlan(r);
  return { plans: p.plans, families: p.families, splashLessStrict: paired(p.runsOf.splash, p.runsOf.strict), splashLessMix: paired(p.runsOf.splash, p.runsOf.mix) };
}

/** The 540 census (LN512, LN646): for each deck, how far its runs get: bosses beaten, each act's boss beaten, the fight each fell to. */
export function census(r: Records) {
  const tags = [...new Set(r.runs.map((x) => x.tag).filter((t) => t.startsWith("census:")))].sort();
  return Object.fromEntries(
    tags.map((t) => {
      const of = tagged(r, t);
      const fellTo: Record<string, number> = {};
      for (const x of of) {
        const last = x.fights.at(-1);
        if (!won(x) && last !== undefined && !last.won) fellTo[last.fight] = (fellTo[last.fight] ?? 0) + 1;
      }
      return [t.slice("census:".length), { runs: of.length, actsCleared: mean(of.map((x) => x.actsCleared)), beat: byAct((a) => shareOf(of.filter((x) => x.actsCleared >= a).length, of.length)), won: wins(of), fellTo }];
    }),
  );
}

/** Fork spin-on: the 540 census, and the arm's drafted runs. */
export function spinOn(r: Records) {
  return { census: census(r), drafted: wins(baseRuns(r)) };
}

/** The measure each fork reports, by its id. */
export const FORK_MEASURES: Readonly<Record<string, (r: Records, c: MeasureCtx) => Measures>> = {
  bargain,
  "god-tricks": godTricks,
  signature,
  "spin-on": spinOn,
};

/** A fork's measure on its records, beside LN315's readings, T5's rows and the starter-alone level on the arm's runs. */
export function measuresOf(fork: string, records: Records, c: MeasureCtx): { readonly measure: Measures; readonly readings: Readings; readonly rows: Rows; readonly level: ReturnType<typeof level> } {
  const m = FORK_MEASURES[fork];
  if (m === undefined) throw new Error(`players/measures.ts: no measure for fork ${fork}`);
  const runs = baseRuns(records);
  return { measure: m(records, c), readings: readings(runs), rows: rows(runs, c), level: level(tagged(records, "starter-alone")) };
}

/** A bar as a plain record (for tests and records made by hand). */
export const bar = (b: Partial<Bar>): Bar => ({ spin: b.spin ?? 0, grind: b.grind ?? 0, hands: b.hands ?? 0, flip: b.flip ?? 0 });
export const KIND_LIST: readonly Kind[] = KINDS;
