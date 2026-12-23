// The damage census's tables (damage-census.ts): fights by tier and by case, and whole runs with the builds they left.

import type { CaseTier } from "@yard/core";
import type { BuildFight, CensusRun, DamageFight } from "./damage-census.ts";

const q = (xs: readonly number[], p: number): number => {
  if (xs.length === 0) return Number.NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
};
const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((a, b) => a + b, 0) / xs.length);
const f1 = (x: number): string => (Number.isNaN(x) ? "-" : x.toFixed(1));
const f0 = (x: number): string => (Number.isNaN(x) ? "-" : x.toFixed(0));
const pc = (n: number, d: number): string => (d === 0 ? "-" : `${((100 * n) / d).toFixed(0)}%`);

/** A turn's damage: your hits in it, plus the Bleeding it left that ticked in the enemy turn after. */
export function turnDamage(f: DamageFight): number[] {
  const n = Math.max(f.turns, f.hit.length, f.bleed.length);
  return Array.from({ length: n }, (_, i) => (f.hit[i] ?? 0) + (f.bleed[i] ?? 0));
}

/** One line of the fight table: the fights given, read as the census reads them. */
export type FightLine = {
  readonly fights: number;
  readonly won: number;
  readonly lost: number;
  readonly killed: number;
  readonly capped: number;
  readonly passed: number;
  readonly turnsMedian: number;
  readonly turnsMean: number;
  readonly hpLost: number;
  readonly turnMedian: number;
  readonly turnP90: number;
  readonly turnMax: number;
  readonly bestMedian: number;
  readonly bestP90: number;
  readonly bestMax: number;
  readonly grit3: number;
  readonly grit6: number;
  readonly gritAny: number;
  readonly maxGrit: number;
  readonly bleed3: number;
  readonly bleed6: number;
  readonly bleedShare: number;
  readonly exposedShare: number;
  readonly killMedian: number;
  readonly killMean: number;
  readonly killed6: number;
};

export function fightLine(fs: readonly DamageFight[]): FightLine {
  // A fight with no enemy in its case (a fire, a chase) has no damage to read.
  const fought = fs.filter((f) => f.main !== null);
  const turns = fought.flatMap((f) => turnDamage(f).slice(0, Math.max(1, f.turns)));
  const best = fought.map((f) => Math.max(0, ...turnDamage(f)));
  const at = (k: 0 | 1, pick: (f: DamageFight) => readonly [number | null, number | null]) => fs.map((f) => pick(f)[k]).filter((x): x is number => x !== null);
  const total = fs.reduce((a, f) => a + f.hit.reduce((x, y) => x + y, 0) + f.bleed.reduce((x, y) => x + y, 0), 0);
  const bleed = fs.reduce((a, f) => a + f.bleed.reduce((x, y) => x + y, 0), 0);
  const exposed = fs.reduce((a, f) => a + f.onExposed / 3, 0);
  const kills = fs.map((f) => f.mainKill).filter((x): x is number => x !== null);
  return {
    fights: fs.length,
    won: fs.filter((f) => f.result === "won").length,
    lost: fs.filter((f) => f.result === "lost").length,
    killed: fs.filter((f) => f.result === "killed").length,
    capped: fs.filter((f) => f.result === "capped").length,
    passed: fs.filter((f) => f.way === "passed").length,
    turnsMedian: q(fs.map((f) => f.turns), 0.5),
    turnsMean: mean(fs.map((f) => f.turns)),
    hpLost: mean(fs.map((f) => Math.max(0, f.hpStart - f.hpEnd))),
    turnMedian: q(turns, 0.5),
    turnP90: q(turns, 0.9),
    turnMax: turns.length === 0 ? Number.NaN : Math.max(...turns),
    bestMedian: q(best, 0.5),
    bestP90: q(best, 0.9),
    bestMax: best.length === 0 ? Number.NaN : Math.max(...best),
    grit3: mean(at(0, (f) => f.gritAt)),
    grit6: mean(at(1, (f) => f.gritAt)),
    gritAny: fs.filter((f) => f.maxGrit > 0).length / Math.max(1, fs.length),
    maxGrit: fs.length === 0 ? Number.NaN : Math.max(...fs.map((f) => f.maxGrit)),
    bleed3: mean(at(0, (f) => f.bleedAt)),
    bleed6: mean(at(1, (f) => f.bleedAt)),
    bleedShare: total === 0 ? 0 : bleed / total,
    exposedShare: total === 0 ? 0 : exposed / total,
    killMedian: q(kills, 0.5),
    killMean: mean(kills),
    killed6: kills.filter((k) => k <= 6).length / Math.max(1, fs.length),
  };
}

const HEAD = "fights  won lost kill cap  passed  turns med/mean  HP lost  turn dmg med/P90/max  best turn med/P90/max  Grit t3/t6 (any, max)  Bleed t3/t6  share Bleed/Exposed  main killed med/mean (by t6)";

function row(label: string, l: FightLine): string {
  return `${label.padEnd(30)} ${String(l.fights).padStart(5)} ${String(l.won).padStart(4)} ${String(l.lost).padStart(4)} ${String(l.killed).padStart(4)} ${String(l.capped).padStart(3)}  ${pc(l.passed, l.won).padStart(6)}  ${f0(l.turnsMedian).padStart(5)} / ${f1(l.turnsMean).padEnd(5)}  ${f1(l.hpLost).padStart(6)}  ${`${f0(l.turnMedian)}/${f0(l.turnP90)}/${f0(l.turnMax)}`.padStart(19)}  ${`${f0(l.bestMedian)}/${f0(l.bestP90)}/${f0(l.bestMax)}`.padStart(20)}  ${`${f1(l.grit3)}/${f1(l.grit6)} (${pc(l.gritAny * 100, 100)}, ${f0(l.maxGrit)})`.padStart(21)}  ${`${f1(l.bleed3)}/${f1(l.bleed6)}`.padStart(11)}  ${`${pc(l.bleedShare * 100, 100)}/${pc(l.exposedShare * 100, 100)}`.padStart(17)}  ${`${f1(l.killMedian)}/${f1(l.killMean)} (${pc(l.killed6 * 100, 100)})`.padStart(18)}`;
}

/** The fight table: by tier, then by case (most fights first). */
export function fightTableLines(fs: readonly DamageFight[]): string[] {
  const out = [`${"".padEnd(30)} ${HEAD}`];
  for (const tier of ["normal", "elite", "boss"] as CaseTier[]) {
    const t = fs.filter((f) => f.tier === tier);
    if (t.length > 0) out.push(row(tier, fightLine(t)));
  }
  const byCase = new Map<string, DamageFight[]>();
  for (const f of fs) byCase.set(f.case, [...(byCase.get(f.case) ?? []), f]);
  for (const [c, list] of [...byCase.entries()].sort((a, b) => b[1].length - a[1].length)) out.push(row(c, fightLine(list)));
  return out;
}

/** Fight-mode results by build: each build's line over its fights (in order of build id). */
export function byBuildLines(fs: readonly BuildFight[]): string[] {
  const out: string[] = [];
  const ids = [...new Set(fs.map((f) => f.build))].sort((a, b) => a - b);
  for (const id of ids) out.push(row(`build ${id}`, fightLine(fs.filter((f) => f.build === id))));
  return out;
}

const count = (rs: readonly CensusRun[], pick: (r: CensusRun) => Readonly<Record<string, number>>[]): Map<string, number> => {
  const m = new Map<string, number>();
  for (const r of rs) for (const rec of pick(r)) for (const [k, v] of Object.entries(rec)) m.set(k, (m.get(k) ?? 0) + v);
  return m;
};

const top = (m: Map<string, number>, n: number, per: number): string => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ${(v / per).toFixed(2)}`).join(", ");

/** Whole runs: survival, act damage, days off, elites, the Study's picks, Spit on Your Hands' plays and spends, and the leaving builds. */
export function runLines(rs: readonly CensusRun[]): string[] {
  const n = rs.length;
  const won = rs.filter((r) => r.fightRun.result === "won");
  const actDmg = rs.map((r) => r.fightRun.fights.reduce((a, f) => a + Math.max(0, f.hpStart - f.hpEnd), 0));
  const elites = mean(rs.map((r) => r.fightRun.fights.filter((f) => f.tier === "elite").length));
  const off = (k: "rest" | "study" | "fence") => mean(rs.map((r) => r.fightRun.offDuty[k]));
  const studied = new Map<string, number>();
  for (const r of rs) for (const c of r.studied) studied.set(c, (studied.get(c) ?? 0) + 1);
  const played = count(rs, (r) => r.fights.map((f) => f.played));
  const spent = count(rs, (r) => r.fights.map((f) => f.spent));
  const spit = "spit_on_your_hands";
  const leaving = new Map<string, number>();
  for (const r of won) for (const c of r.build.deck) leaving.set(c.card, (leaving.get(c.card) ?? 0) + 1);
  const relics = new Map<string, number>();
  for (const r of won) for (const x of r.build.relics) relics.set(x, (relics.get(x) ?? 0) + 1);
  const deaths = new Map<string, number>();
  for (const r of rs) for (const f of r.fightRun.fights) if (f.result === "lost") deaths.set(f.case, (deaths.get(f.case) ?? 0) + 1);
  const bossHp = rs.map((r) => r.fightRun.bossHp).filter((x): x is number => x !== null);
  return [
    `runs ${n}: won ${won.length} (${pc(won.length, n)}); act damage ${f1(mean(actDmg))} (median ${f0(q(actDmg, 0.5))}, P90 ${f0(q(actDmg, 0.9))}); HP as the boss starts ${f1(mean(bossHp))}`,
    `deaths: ${[...deaths.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`,
    `a run: elites ${f1(elites)}; Study ${off("study").toFixed(2)} (upgrades ${(mean(rs.map((r) => r.studied.length))).toFixed(2)}), Rest ${off("rest").toFixed(2)}, Fence ${off("fence").toFixed(2)}`,
    `Study upgraded (a run): ${top(studied, 12, n)}`,
    `Spit on Your Hands a run: played ${((played.get(spit) ?? 0) / n).toFixed(2)}, spent ${((spent.get(spit) ?? 0) / n).toFixed(2)}`,
    `played most (a run): ${top(played, 14, n)}`,
    `spent most (a run): ${top(spent, 14, n)}`,
    `leaving builds (${won.length}): deck ${f1(mean(won.map((r) => r.build.deck.length)))}, upgraded ${f1(mean(won.map((r) => r.build.deck.filter((c) => c.upgraded).length)))}, relics ${f1(mean(won.map((r) => r.build.relics.length)))}`,
    `leaving decks hold (a build): ${top(leaving, 24, Math.max(1, won.length))}`,
    `leaving relics (a build): ${top(relics, 12, Math.max(1, won.length))}`,
  ];
}

/** The card-arms file's shape that `inOutValues` reads (bin/card-arms.ts writes it). */
export type CardArmsFile = {
  readonly cards: Readonly<Record<string, { readonly prefer: { readonly hpDiff: number }; readonly omit: { readonly hpDiff: number } }>>;
};

/**
 * Each card's forced in-and-out value from a card-arms file (bible part 3 section 4, Tier 1): the HP the act ends on
 * when the card is always taken, minus when it is never taken, each arm paired by seed with the same base (a run not
 * won ends on 0, so a death weighs its whole HP).
 */
export function inOutValues(arms: CardArmsFile): Record<string, number> {
  return Object.fromEntries(Object.entries(arms.cards).map(([card, a]) => [card, a.prefer.hpDiff - a.omit.hpDiff]));
}

/**
 * Luck (BRIEF 5.11: "you want to avoid a scenario where only the luckiest runs get through"): each run's first three
 * card rewards scored by `values` (a card's forced in-and-out value: the best offered, never below skipping's 0, summed
 * over the three), the runs split into quartiles of that score, and each quartile's survival and act damage.
 */
export function luckLines(rs: readonly CensusRun[], values: Readonly<Record<string, number>>): string[] {
  const scored = rs.map((r) => {
    const picks = r.fightRun.picks.slice(0, 3);
    const score = picks.reduce((a, p) => a + Math.max(0, ...p.options.map(([card, , partner]) => (values[card] ?? 0) + (partner === undefined ? 0 : (values[partner] ?? 0)))), 0);
    const act = r.fightRun.fights.reduce((a, f) => a + Math.max(0, f.hpStart - f.hpEnd), 0);
    const boss = r.fightRun.fights.find((f) => f.tier === "boss");
    return { score, won: r.fightRun.result === "won", act, bossHp: boss === undefined ? null : boss.hpStart };
  });
  const sorted = [...scored].sort((a, b) => a.score - b.score);
  const out = ["quartile (by the first three rewards' value)  runs  score range   won                         act damage  HP into the boss (reached)"];
  for (let k = 0; k < 4; k++) {
    const part = sorted.slice(Math.floor((k * sorted.length) / 4), Math.floor(((k + 1) * sorted.length) / 4));
    const w = part.filter((x) => x.won).length;
    const p = w / Math.max(1, part.length);
    const se = Math.sqrt((p * (1 - p)) / Math.max(1, part.length));
    out.push(`Q${k + 1} ${k === 0 ? "(poorest)" : k === 3 ? "(best)    " : "          "}                         ${String(part.length).padStart(4)}  ${f1(part[0]?.score ?? Number.NaN).padStart(5)}-${f1(part[part.length - 1]?.score ?? Number.NaN).padEnd(5)}  ${`${w} (${(100 * p).toFixed(1)}% [${(100 * Math.max(0, p - 1.96 * se)).toFixed(1)}, ${(100 * Math.min(1, p + 1.96 * se)).toFixed(1)}])`.padEnd(26)}  ${f1(mean(part.map((x) => x.act))).padStart(10)}  ${f1(mean(part.flatMap((x) => (x.bossHp === null ? [] : [x.bossHp]))))} (${part.filter((x) => x.bossHp !== null).length})`);
  }
  return out;
}

/** A paired difference B - A over items both arms hold, with its 95% interval (normal, by the pairs' SD). */
function paired(a: ReadonlyMap<number, number>, b: ReadonlyMap<number, number>): { n: number; mean: number; lo: number; hi: number; a: number; b: number } {
  const ds: number[] = [];
  const as: number[] = [];
  const bs: number[] = [];
  for (const [k, x] of a) {
    const y = b.get(k);
    if (y === undefined) continue;
    ds.push(y - x);
    as.push(x);
    bs.push(y);
  }
  const m = mean(ds);
  const sd = Math.sqrt(ds.reduce((acc, d) => acc + (d - m) ** 2, 0) / Math.max(1, ds.length - 1));
  const half = (1.96 * sd) / Math.sqrt(Math.max(1, ds.length));
  return { n: ds.length, mean: m, lo: m - half, hi: m + half, a: mean(as), b: mean(bs) };
}

/**
 * Two census files of whole runs on the same seeds, paired by seed (sim:damage ab A.json B.json): survival, act
 * damage, and per tier the HP a fight cost, its turns, its best turn and the turn its largest enemy fell (each tier's
 * fights in a run averaged, so a run is one pair).
 */
export function abLines(a: readonly CensusRun[], b: readonly CensusRun[]): string[] {
  const per = (rs: readonly CensusRun[], f: (r: CensusRun) => number | null): Map<number, number> => {
    const m = new Map<number, number>();
    for (const r of rs) {
      const v = f(r);
      if (v !== null && !Number.isNaN(v)) m.set(r.fightRun.seed, v);
    }
    return m;
  };
  const tierMean = (r: CensusRun, tier: CaseTier, g: (f: DamageFight) => number | null): number | null => {
    const xs = r.fights.filter((f) => f.tier === tier).map(g).filter((x): x is number => x !== null);
    return xs.length === 0 ? null : mean(xs);
  };
  const line = (label: string, f: (r: CensusRun) => number | null, scale = 1): string => {
    const p = paired(per(a, f), per(b, f));
    return `${label.padEnd(34)} A ${(p.a * scale).toFixed(2).padStart(7)}  B ${(p.b * scale).toFixed(2).padStart(7)}  B-A ${(p.mean * scale).toFixed(2).padStart(6)} [${(p.lo * scale).toFixed(2)}, ${(p.hi * scale).toFixed(2)}]  (${p.n} pairs)`;
  };
  const out = [line("won (points)", (r) => (r.fightRun.result === "won" ? 1 : 0), 100), line("act damage", (r) => r.fightRun.fights.reduce((x, f) => x + Math.max(0, f.hpStart - f.hpEnd), 0))];
  for (const tier of ["normal", "elite", "boss"] as CaseTier[]) {
    out.push(line(`${tier}: HP lost a fight`, (r) => tierMean(r, tier, (f) => Math.max(0, f.hpStart - f.hpEnd))));
    out.push(line(`${tier}: turns`, (r) => tierMean(r, tier, (f) => f.turns)));
    out.push(line(`${tier}: best turn`, (r) => tierMean(r, tier, (f) => (f.main === null ? null : Math.max(0, ...turnDamage(f))))));
    out.push(line(`${tier}: damage a turn`, (r) => tierMean(r, tier, (f) => (f.main === null || f.turns === 0 ? null : turnDamage(f).reduce((x, y) => x + y, 0) / f.turns))));
    if (tier !== "normal") out.push(line(`${tier}: turn its largest enemy fell`, (r) => tierMean(r, tier, (f) => f.mainKill)));
  }
  return out;
}
