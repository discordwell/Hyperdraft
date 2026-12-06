// Whole runs: the reference player's own (the gauntlet, the bounds and the gap are read from them), each kind of
// action between fights always or never taken, and the line the tool found against the reference.

import type { Difficulty, Game } from "@yard/core";
import type { Lab } from "./arms.ts";
import { upgrades } from "./arms.ts";
import type { Config, Finding } from "./discover.ts";
import type { Force, Guide, RunRecord } from "./harvest.ts";
import { startOf } from "./harvest.ts";
import type { Pool } from "./pool.ts";
import type { Bounds } from "./search.ts";
import { distance } from "./search.ts";
import type { ModeRow, RelicRow, UpgradeRow, Value } from "./stages.ts";
import { COPIES } from "./stages.ts";
import type { Est } from "./stats.ts";
import { estimate, fmt, median, paired, quantile, sign } from "./stats.ts";
import { tagCounts } from "./tags.ts";
import type { Build, Fight, Gauntlet, Mask, Uses } from "./types.ts";

const CHUNK = 5;

export async function harvest(pool: Pool, cfg: Config, seeds: readonly number[], force: readonly Force[], guide: Guide | null, uses: boolean, rules: readonly Mask[] = []): Promise<RunRecord[]> {
  const chunks: number[][] = [];
  for (let i = 0; i < seeds.length; i += CHUNK) chunks.push(seeds.slice(i, i + CHUNK));
  const parts = await pool.all("harvest", chunks.map((c) => ({ game: cfg.game, shape: { masks: [], stress: 1 }, bot: cfg.reference, rules, seeds: c, difficulty: cfg.difficulty, act: cfg.act, force, guide, uses })));
  return parts.flat();
}

/**
 * The lab's fights, "chosen from where the reference player dies" (audit-players method A): every case of a tier other
 * than the commonest one (the fights a run is built for), entered at the median HP the reference player entered it at.
 * A game with one tier gets its four costliest cases.
 */
export function gauntletFrom(records: readonly RunRecord[], difficulty: Difficulty): Fight[] {
  const by = new Map<string, { tier: string; hp: number[]; lost: number[] }>();
  const tiers = new Map<string, number>();
  for (const r of records) {
    for (const f of r.fights) {
      tiers.set(f.tier, (tiers.get(f.tier) ?? 0) + 1);
      const x = by.get(f.case) ?? { tier: f.tier, hp: [], lost: [] };
      x.hp.push(f.hpStart);
      x.lost.push(f.hpStart - f.hpEnd);
      by.set(f.case, x);
    }
  }
  const common = [...tiers].sort((a, b) => b[1] - a[1])[0]?.[0];
  const floor = Math.max(2, Math.ceil(records.length / 50));
  let picked = [...by].filter(([, x]) => x.tier !== common && x.hp.length >= floor);
  if (picked.length === 0) picked = [...by].sort((a, b) => median(b[1].lost) - median(a[1].lost)).slice(0, 4);
  return picked.sort((a, b) => a[0].localeCompare(b[0])).map(([id, x]) => ({ case: id, difficulty, hp: Math.round(median(x.hp)) }));
}

/** What a run can hold, from the builds the reference player's surviving runs took into their last fight (the 90th percentile of each count). */
export function boundsFrom(game: Game, difficulty: Difficulty, records: readonly RunRecord[]): Bounds {
  const start = startOf(game, difficulty).build;
  const last = records.filter((r) => r.fights.length > 0).map((r) => r.fights[r.fights.length - 1]!.build);
  if (last.length === 0) return { adds: 8, removals: 0, upgrades: 2, relics: 0, copies: COPIES };
  const d = last.map((b) => distance(start, b));
  const q = (xs: number[]): number => Math.round(quantile(xs, 0.9));
  const most = (b: Build): number => {
    const n = new Map<string, number>();
    for (const [c] of b.deck) n.set(c, (n.get(c) ?? 0) + 1);
    for (const [c] of start.deck) n.delete(c);
    return Math.max(0, ...n.values());
  };
  return { adds: q(d.map((x) => x.adds)), removals: q(d.map((x) => x.removals)), upgrades: q(last.map(upgrades)), relics: q(last.map((b) => b.relics.length)), copies: Math.max(COPIES, q(last.map(most))) };
}

/** An arm of whole runs against the reference on the same seeds: survival in points, HP as the act ended, and what the build it leaves is worth on harder fights. */
export type ArmEst = { readonly survive: Est; readonly hp: Est; readonly later: Est; readonly runs: number };

export type ActionRow = {
  readonly kind: string;
  /** Decisions where it was on offer beside another kind, and the share of those where the reference took it. */
  readonly offered: number;
  readonly taken: number;
  readonly always: ArmEst | null;
  readonly never: ArmEst | null;
};

export type GapRow = { readonly where: string; readonly reference: string; readonly strongest: string; readonly worth: string };

export type PickRow = { readonly item: string; readonly offered: number; readonly taken: number };

export type RunsReport = {
  readonly reference: { readonly runs: number; readonly survive: number; readonly hpEnd: number; readonly deaths: Readonly<Record<string, number>>; readonly builds: { readonly median: number; readonly best: number; readonly n: number } };
  readonly actions: readonly ActionRow[];
  readonly guided: { readonly est: ArmEst; readonly rules: readonly Mask[]; readonly force: readonly Force[]; readonly survive: number; readonly referenceSurvive: number } | null;
  readonly picks: readonly PickRow[];
  readonly upgradePicks: readonly PickRow[];
  readonly usage: Readonly<Record<string, Uses>>;
  readonly gap: readonly GapRow[];
  readonly laterStress: number;
};

export type RunsInput = {
  readonly pool: Pool;
  readonly cfg: Config;
  readonly game: Game;
  readonly lab: Lab;
  readonly records: readonly RunRecord[];
  readonly best: Build;
  readonly weak: readonly Value[];
  readonly strongIn: readonly Value[];
  readonly strongOut: readonly Value[];
  readonly upgradeEach: readonly UpgradeRow[];
  readonly upWeak: readonly UpgradeRow[];
  readonly relicWeak: readonly RelicRow[];
  readonly relicStrong: readonly RelicRow[];
  readonly modeRows: readonly ModeRow[];
  readonly findings: readonly Finding[];
  readonly confirmG: Gauntlet;
  readonly log: (line: string) => void;
};

/** The stand-in for what comes after the act: every enemy's HP times this. */
const LATER_STRESS = 1.5;

/** A run's value past the act: its leaving build on the later gauntlet, or minus the death for a run that died. */
async function laterValues(lab: Lab, later: Gauntlet, runs: readonly RunRecord[]): Promise<number[]> {
  return Promise.all(
    runs.map(async (r) => {
      if (!r.survived) return -later.death;
      const v = await lab.values(r.build, { gauntlet: later, stress: LATER_STRESS });
      return v.reduce((a, b) => a + b, 0) / v.length;
    }),
  );
}

function armEst(arm: readonly RunRecord[], ref: readonly RunRecord[], armLater: readonly number[], refLater: readonly number[]): ArmEst {
  const s = (rs: readonly RunRecord[]): number[] => rs.map((r) => (r.survived ? 100 : 0));
  const h = (rs: readonly RunRecord[]): number[] => rs.map((r) => r.hpEnd);
  return { survive: paired(s(arm), s(ref)), hp: paired(h(arm), h(ref)), later: paired(armLater, refLater), runs: arm.length };
}

const pct = (x: number): string => `${Math.round(100 * x)}%`;

export async function runsStage(x: RunsInput): Promise<RunsReport> {
  const { pool, cfg, game, lab, records, log } = x;
  const B = cfg.budget;
  const later: Gauntlet = { ...lab.gauntlet, shuffles: 1, seedBase: lab.gauntlet.seedBase + 500_000 };
  const n = Math.min(B.armRuns, records.length);
  const ref = records.slice(0, n);
  const seeds = ref.map((r) => r.seed);
  const refLater = await laterValues(lab, later, ref);

  // The reference player's builds in the lab: the median deck against the best the search found.
  const refBuilds = records.filter((r) => r.survived && r.fights.length > 0).slice(0, 16).map((r) => r.fights[r.fights.length - 1]!.build);
  const refValues = await Promise.all(refBuilds.map(async (b) => estimate(await lab.values(b)).mean));
  const bestValue = estimate(await lab.values(x.best)).mean;

  // Each kind of action between fights, always and never.
  const offered = new Map<string, { offered: number; taken: number }>();
  for (const r of records) {
    for (const d of r.decisions) {
      if (d.kinds.length < 2) continue;
      for (const k of d.kinds) {
        const o = offered.get(k) ?? { offered: 0, taken: 0 };
        o.offered++;
        if (d.chosen === k) o.taken++;
        offered.set(k, o);
      }
    }
  }
  const kinds = [...offered].filter(([, o]) => o.offered >= records.length / 4).sort((a, b) => b[1].offered - a[1].offered);
  const actions: ActionRow[] = await Promise.all(
    kinds.map(async ([kind, o]): Promise<ActionRow> => {
      const arm = async (mode: Force["mode"]): Promise<ArmEst | null> => {
        // An arm the reference already plays (always taken, or never) would only repeat it.
        if ((mode === "always" && o.taken === o.offered) || (mode === "never" && o.taken === 0)) return null;
        const runs = await harvest(pool, cfg, seeds, [{ kind, mode }], null, false);
        return armEst(runs, ref, await laterValues(lab, later, runs), refLater);
      };
      return { kind, offered: o.offered, taken: o.taken / o.offered, always: await arm("always"), never: await arm("never") };
    }),
  );
  log(`whole runs: ${actions.length} kinds of action forced`);

  // The line the tool found, as a whole-run player: its values in place of the reference's draft, its usage rules in
  // the pilot, and every kind of action whose forced arm left a better run.
  const perCopy = new Map<string, number[]>();
  const put = (card: string, v: number): void => void perCopy.set(card, [...(perCopy.get(card) ?? []), v]);
  for (const v of x.weak) put(v.card, v.est.mean / COPIES);
  for (const v of [...x.strongIn, ...x.strongOut]) put(v.card, v.est.mean);
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
  const relicValue = new Map<string, number[]>();
  for (const r of [...x.relicWeak, ...x.relicStrong]) relicValue.set(r.relic, [...(relicValue.get(r.relic) ?? []), r.est.mean]);
  const upValue = new Map<string, number[]>();
  for (const u of [...x.upWeak, ...x.upgradeEach]) upValue.set(u.card, [...(upValue.get(u.card) ?? []), u.est.mean / u.copies]);
  const guide: Guide = {
    cards: Object.fromEntries([...perCopy].map(([c, v]) => [c, mean(v)])),
    relics: Object.fromEntries([...relicValue].map(([c, v]) => [c, mean(v)])),
    upgrades: Object.fromEntries([...upValue].map(([c, v]) => [c, mean(v)])),
    skipBelow: 0,
    maxCopies: boundsFrom(game, cfg.difficulty, records).copies,
  };
  const rules: Mask[] = x.findings.filter((f) => f.kind === "never-play" && f.holds).map((f) => ({ card: f.subject[0]!, mode: "noPlay" as const }));
  const better = (a: ArmEst | null): boolean => a !== null && sign(a.later) > 0 && sign(a.survive) >= 0;
  const force: Force[] = actions.flatMap((a): Force[] => (better(a.always) ? [{ kind: a.kind, mode: "always" }] : better(a.never) ? [{ kind: a.kind, mode: "never" }] : []));
  const fresh = Array.from({ length: n }, (_, i) => cfg.seed * 100_000 + 50_000 + i);
  const [refFresh, guidedRuns] = await Promise.all([harvest(pool, cfg, fresh, [], null, false), harvest(pool, cfg, fresh, force, guide, false, rules)]);
  const guidedEst = armEst(guidedRuns, refFresh, await laterValues(lab, later, guidedRuns), await laterValues(lab, later, refFresh));
  log(`whole runs: the guided line ${fmt(guidedEst.survive)} points of survival, later value ${fmt(guidedEst.later)}`);

  // What the reference picks and how it uses cards.
  const picks = new Map<string, { offered: number; taken: number }>();
  const upgradePicks = new Map<string, { offered: number; taken: number }>();
  for (const r of records) {
    for (const d of r.decisions) {
      const table = d.view === "reward" ? picks : d.view === "study" ? upgradePicks : null;
      if (table === null) continue;
      for (const item of new Set(d.offered)) {
        const p = table.get(item) ?? { offered: 0, taken: 0 };
        p.offered++;
        if (d.took === item) p.taken++;
        table.set(item, p);
      }
    }
  }
  const usage: Record<string, Uses> = {};
  for (const r of records) {
    for (const f of r.fights) {
      for (const [card, u] of Object.entries(f.uses)) {
        const t = (usage[card] ??= { drawn: 0, played: 0, spent: 0 });
        t.drawn += u.drawn;
        t.played += u.played;
        t.spent += u.spent;
      }
    }
  }

  // The gap, decision by decision.
  const gap: GapRow[] = [];
  const rate = (t: Map<string, { offered: number; taken: number }>, item: string): string => {
    const p = t.get(item);
    return p === undefined || p.offered === 0 ? "never offered" : `takes it at ${pct(p.taken / p.offered)} of ${p.offered} offers`;
  };
  const byValue = [...perCopy].map(([card, v]) => ({ card, v: mean(v) })).sort((a, b) => b.v - a.v);
  for (const c of byValue.slice(0, 12)) {
    const p = picks.get(c.card);
    if (p !== undefined && p.offered >= 5 && p.taken / p.offered < 0.5) gap.push({ where: `card reward: ${c.card}`, reference: rate(picks, c.card), strongest: "takes it", worth: `${c.v >= 0 ? "+" : ""}${c.v.toFixed(1)} HP a fight a copy` });
  }
  for (const c of byValue.filter((b) => b.v < 0)) {
    const p = picks.get(c.card);
    if (p !== undefined && p.offered >= 5 && p.taken / p.offered >= 0.5) gap.push({ where: `card reward: ${c.card}`, reference: rate(picks, c.card), strongest: "skips it", worth: `${c.v.toFixed(1)} HP a fight a copy` });
  }
  for (const f of x.findings) {
    if (!f.holds || (f.kind !== "spend" && f.kind !== "never-play")) continue;
    const u = usage[f.subject[0]!];
    const m = x.modeRows.find((r) => r.card === f.subject[0]);
    const seen = u === undefined || u.drawn === 0 ? "never drew it" : `plays it ${pct(u.played / u.drawn)} and spends it ${pct(u.spent / u.drawn)} of the times it is drawn`;
    gap.push({ where: `in a fight: ${f.subject[0]}`, reference: seen, strongest: f.kind === "spend" ? "spends it" : "never plays it", worth: `${fmt(f.confirm ?? f.est)} HP a fight${m === undefined ? "" : ` (play ${fmt(m.play)})`}` });
  }
  const ups = [...upValue].map(([card, v]) => ({ card, v: mean(v) })).sort((a, b) => b.v - a.v);
  for (const c of ups.slice(0, 5)) {
    const p = upgradePicks.get(c.card);
    if (p !== undefined && p.offered >= 5 && p.taken / p.offered < 0.25) gap.push({ where: `upgrade: ${c.card}`, reference: rate(upgradePicks, c.card), strongest: "upgrades it first", worth: `+${c.v.toFixed(1)} HP a fight` });
  }
  for (const a of actions) {
    const arm = better(a.always) ? a.always : better(a.never) ? a.never : null;
    if (arm === null) continue;
    gap.push({ where: `between fights: ${a.kind}`, reference: `takes it at ${pct(a.taken)} of ${a.offered} chances`, strongest: better(a.always) ? "always takes it" : "never takes it", worth: `later value ${fmt(arm.later)}, survival ${fmt(arm.survive)} points` });
  }
  const refTags = new Map<string, number>();
  for (const b of refBuilds) for (const [t, k] of tagCounts(game, b.deck)) refTags.set(t, (refTags.get(t) ?? 0) + k / refBuilds.length);
  const bestTags = tagCounts(game, x.best.deck);
  const diffs = [...new Set([...refTags.keys(), ...bestTags.keys()])].map((t) => ({ t, d: (bestTags.get(t) ?? 0) - (refTags.get(t) ?? 0) })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 6);
  for (const d of diffs) {
    gap.push({ where: `the build: ${d.t}`, reference: `${(refTags.get(d.t) ?? 0).toFixed(1)} cards`, strongest: `${bestTags.get(d.t) ?? 0} cards`, worth: `the best build is worth ${(bestValue - median(refValues)).toFixed(1)} HP a fight more than the reference's median build` });
  }

  const deaths: Record<string, number> = {};
  for (const r of records) if (!r.survived && r.fights.length > 0) deaths[r.fights[r.fights.length - 1]!.case] = (deaths[r.fights[r.fights.length - 1]!.case] ?? 0) + 1;
  const row = (t: Map<string, { offered: number; taken: number }>): PickRow[] => [...t].map(([item, p]) => ({ item, ...p })).sort((a, b) => b.offered - a.offered);
  return {
    reference: {
      runs: records.length,
      survive: records.filter((r) => r.survived).length / records.length,
      hpEnd: mean(records.map((r) => r.hpEnd)),
      deaths,
      builds: { median: median(refValues), best: bestValue, n: refValues.length },
    },
    actions,
    guided: { est: guidedEst, rules, force, survive: guidedRuns.filter((r) => r.survived).length / n, referenceSurvive: refFresh.filter((r) => r.survived).length / n },
    picks: row(picks),
    upgradePicks: row(upgradePicks),
    usage,
    gap,
    laterStress: LATER_STRESS,
  };
}
