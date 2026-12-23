// Whole runs: the reference player's own (the gauntlet, the bounds and the gap are read from them), each kind of
// action between fights always or never taken, and the line the tool found against the reference.

import type { Difficulty, Game } from "@yard/core";
import * as core from "@yard/core";
import type { Lab } from "./arms.ts";
import { upgrades } from "./arms.ts";
import type { Config, Finding } from "./discover.ts";
import type { Force, Guide, RunRecord } from "./harvest.ts";
import { startOf } from "./harvest.ts";
import type { Pool } from "./pool.ts";
import type { Bounds } from "./search.ts";
import { distance } from "./search.ts";
import type { ModeRow, RelicRow, UpgradeRow, Value } from "./stages.ts";
import { COPIES, READ_COPIES } from "./stages.ts";
import type { Est } from "./stats.ts";
import { estimate, fmt, median, paired, quantile, shrink, sign } from "./stats.ts";
import { tagCounts } from "./tags.ts";
import type { Build, Fight, Gauntlet, Mask, Pilot, Uses } from "./types.ts";

const CHUNK = 5;

/** Who plays a harvest's fights and ranks its choices: the reference, unless a pilot is given. */
export async function harvest(pool: Pool, cfg: Config, seeds: readonly number[], force: readonly Force[], guide: Guide | null, uses: boolean, pilot?: Pilot): Promise<RunRecord[]> {
  const chunks: number[][] = [];
  for (let i = 0; i < seeds.length; i += CHUNK) chunks.push(seeds.slice(i, i + CHUNK));
  const parts = await pool.all("harvest", chunks.map((c) => ({ game: cfg.game, shape: { masks: [], stress: 1 }, bot: pilot?.bot ?? cfg.reference, rules: pilot?.rules ?? [], seeds: c, difficulty: cfg.difficulty, act: cfg.act, force, guide, uses })));
  return parts.flat();
}

/**
 * The lab's fights, "chosen from where the reference player dies" (audit-players way A): from every tier other than
 * the commonest one (the fights a run is built for), the `perTier` cases that cost the reference most HP (a death
 * costs the HP it went in with), each entered at the median HP the reference entered it at. A game with one tier gets
 * its four costliest cases.
 */
export function gauntletFrom(records: readonly RunRecord[], difficulty: Difficulty, perTier = 2): Fight[] {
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
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
  const common = [...tiers].sort((a, b) => b[1] - a[1])[0]?.[0];
  const floor = Math.max(2, Math.ceil(records.length / 50));
  const costly = [...by].filter(([, x]) => x.hp.length >= floor).sort((a, b) => mean(b[1].lost) - mean(a[1].lost));
  let picked = [...new Set(costly.map(([, x]) => x.tier))].filter((t) => t !== common).flatMap((t) => costly.filter(([, x]) => x.tier === t).slice(0, perTier));
  if (picked.length === 0) picked = costly.slice(0, 4);
  return picked.sort((a, b) => a[0].localeCompare(b[0])).map(([id, x]) => ({ case: id, difficulty, hp: Math.round(median(x.hp)) }));
}

/** Every boss an act can field, read from the act's own definition: each variant's case and the fallback. */
export function bossesOf(game: Game, act: number): string[] {
  const def = game.content.acts.find((a) => a.act === act);
  if (def === undefined) return [];
  return [...new Set<string>(core.bossesOf(def).flatMap(core.casesOfBoss))].sort();
}

/**
 * The gauntlet of a run layer (DESIGN.md 4.2, item 5): every boss of the act, and the `deathFights` other cases where
 * the reference's runs died most (ties by HP lost). `records` are runs on seeds of their own, the same at every seed
 * of a discovery, so two seeds read their claims on the same fights. Each case is entered at the median HP the
 * reference entered it with; a boss its runs never met, at the median HP they entered any boss with. With no boss and
 * no death it falls back to the costliest cases of each tier (gauntletFrom).
 *   Why: at one seed the gauntlet missed the boss where 16 of the reference's 31 deaths happened, at the other seed it
 *   held that boss and missed another (yard/notes/discover-verify.md).
 */
export function gauntletOf(game: Game, act: number, difficulty: Difficulty, records: readonly RunRecord[], deathFights: number, maxHp: number): Fight[] {
  const entered = new Map<string, number[]>();
  const lost = new Map<string, number[]>();
  const deaths = new Map<string, number>();
  for (const r of records) {
    for (const f of r.fights) {
      entered.set(f.case, [...(entered.get(f.case) ?? []), f.hpStart]);
      lost.set(f.case, [...(lost.get(f.case) ?? []), f.hpStart - f.hpEnd]);
    }
    const last = r.fights[r.fights.length - 1];
    if (!r.survived && last !== undefined) deaths.set(last.case, (deaths.get(last.case) ?? 0) + 1);
  }
  const bosses = bossesOf(game, act);
  const dying = [...deaths]
    .filter(([c]) => !bosses.includes(c))
    .sort((a, b) => b[1] - a[1] || mean(lost.get(b[0]) ?? []) - mean(lost.get(a[0]) ?? []))
    .slice(0, deathFights)
    .map(([c]) => c);
  const picked = [...bosses, ...dying];
  if (picked.length === 0) return gauntletFrom(records, difficulty);
  const bossEntries = bosses.flatMap((c) => entered.get(c) ?? []);
  const hpOf = (c: string): number => {
    const seen = entered.get(c);
    if (seen !== undefined && seen.length > 0) return Math.round(median(seen));
    return bossEntries.length > 0 ? Math.round(median(bossEntries)) : maxHp;
  };
  return picked.sort((a, b) => a.localeCompare(b)).map((c) => ({ case: c, difficulty, hp: hpOf(c) }));
}

/**
 * What a run can hold, from the builds the reference player's surviving runs took into their last fight (the 90th
 * percentile of each count). Copies of one card: at least the copies the lab reads (READ_COPIES). The reference's runs
 * rarely hold three of a card because its draft reads cards one at a time, so its runs alone would keep the search
 * from a card that pays at three; an act offers a card often enough for a run that wants three to take them.
 */
export function boundsFrom(game: Game, difficulty: Difficulty, records: readonly RunRecord[]): Bounds {
  const start = startOf(game, difficulty).build;
  const last = records.filter((r) => r.fights.length > 0).map((r) => r.fights[r.fights.length - 1]!.build);
  if (last.length === 0) return { adds: 8, removals: 0, upgrades: 2, relics: 0, copies: READ_COPIES };
  const d = last.map((b) => distance(start, b));
  const q = (xs: number[]): number => Math.round(quantile(xs, 0.9));
  const most = (b: Build): number => {
    const n = new Map<string, number>();
    for (const [c] of b.deck) n.set(c, (n.get(c) ?? 0) + 1);
    for (const [c] of start.deck) n.delete(c);
    return Math.max(0, ...n.values());
  };
  return { adds: q(d.map((x) => x.adds)), removals: q(d.map((x) => x.removals)), upgrades: q(last.map(upgrades)), relics: q(last.map((b) => b.relics.length)), copies: Math.max(READ_COPIES, q(last.map(most))) };
}

/** An arm of whole runs against the reference on the same seeds: survival in points, HP as the act ended, and what the build it leaves is worth on harder fights. */
export type ArmEst = { readonly survive: Est; readonly hp: Est; readonly later: Est; readonly runs: number };

export type ActionRow = {
  readonly kind: string;
  /** Decisions where it was on offer beside another kind, and the share of those where the reference took it. */
  readonly offered: number;
  readonly taken: number;
  /** Forced on (`always`, or `instead` of its sibling kinds) and forced off, each against the reference's own choices. */
  readonly on: { readonly mode: Force["mode"]; readonly est: ArmEst } | null;
  readonly never: ArmEst | null;
};

export type GapRow = { readonly where: string; readonly reference: string; readonly strongest: string; readonly worth: string };

export type PickRow = { readonly item: string; readonly offered: number; readonly taken: number };

export type RunsReport = {
  readonly reference: { readonly runs: number; readonly survive: number; readonly hpEnd: number; readonly deaths: Readonly<Record<string, number>>; readonly builds: { readonly median: number; readonly best: number; readonly n: number } };
  readonly actions: readonly ActionRow[];
  readonly guided: { readonly est: ArmEst; readonly pilot: Pilot; readonly force: readonly Force[]; readonly survive: number; readonly referenceSurvive: number } | null;
  readonly picks: readonly PickRow[];
  readonly upgradePicks: readonly PickRow[];
  readonly usage: Readonly<Record<string, Uses>>;
  readonly gap: readonly GapRow[];
  readonly later: { readonly stress: number; readonly fights: readonly string[] };
  readonly findings: readonly Finding[];
};

/** The forced arms, played before the lab's stages: what each kind of action is worth, and what a run spent each way can hold. */
export type Arms = {
  readonly ref: readonly RunRecord[];
  readonly later: Gauntlet;
  readonly refLater: readonly number[];
  readonly actions: readonly ActionRow[];
  /** One set of bounds for each way of spending a run that was played, none inside another. */
  readonly boxes: readonly { readonly label: string; readonly bounds: Bounds }[];
};

export type RunsInput = {
  readonly pool: Pool;
  readonly cfg: Config;
  readonly game: Game;
  readonly lab: Lab;
  readonly records: readonly RunRecord[];
  readonly arms: Arms;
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
  /** The pilot the lab ended with: the reference's search with what the lab learned (leaf numbers, usage rules). */
  readonly pilot: Pilot;
  readonly log: (line: string) => void;
};

/** The stand-in for what comes after the act: every enemy's HP times this, on the three fights that cost the reference most. */
const LATER_STRESS = 1.5;
const LATER_FIGHTS = 3;

/** A run's value past the act: its leaving build on the later fights, or minus the death for a run that died. */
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
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);

/** Values by id from several lists of estimates, each list shrunk toward its own mean, then averaged by id. */
function shrunk(lists: readonly (readonly { readonly id: string; readonly est: Est; readonly per: number }[])[]): Map<string, number> {
  const out = new Map<string, number[]>();
  for (const list of lists) {
    const s = shrink(list.map((x) => ({ ...x.est, mean: x.est.mean / x.per, se: x.est.se / x.per })));
    list.forEach((x, i) => out.set(x.id, [...(out.get(x.id) ?? []), s[i]!]));
  }
  return new Map([...out].map(([id, v]) => [id, mean(v)]));
}

/** An arm is better than the reference when the build it leaves is worth more and no fewer runs survive; worse when either falls. */
const better = (a: ArmEst | null): boolean => a !== null && sign(a.later) > 0 && sign(a.survive) >= 0;
const worse = (a: ArmEst | null): boolean => a !== null && (sign(a.later) < 0 || sign(a.survive) < 0);

export async function actionArms(pool: Pool, cfg: Config, game: Game, lab: Lab, records: readonly RunRecord[], log: (line: string) => void): Promise<Arms> {
  const n = Math.min(cfg.budget.armRuns, records.length);
  const ref = records.slice(0, n);
  const seeds = ref.map((r) => r.seed);

  // The later fights: the gauntlet's fights that cost the reference most.
  const cost = new Map<string, number[]>();
  for (const r of records) for (const f of r.fights) cost.set(f.case, [...(cost.get(f.case) ?? []), f.hpStart - f.hpEnd]);
  const costly = [...lab.gauntlet.fights].sort((a, b) => mean(cost.get(b.case) ?? []) - mean(cost.get(a.case) ?? [])).slice(0, LATER_FIGHTS);
  const later: Gauntlet = { ...lab.gauntlet, fights: costly, shuffles: 1, seedBase: lab.gauntlet.seedBase + 500_000 };
  const refLater = await laterValues(lab, later, ref);

  // Each kind of action between fights: how often it is on offer beside another kind, and what it is offered with.
  const offered = new Map<string, { offered: number; taken: number; with: Map<string, number> }>();
  for (const r of records) {
    for (const d of r.decisions) {
      if (d.kinds.length < 2) continue;
      for (const k of d.kinds) {
        const o = offered.get(k) ?? { offered: 0, taken: 0, with: new Map<string, number>() };
        o.offered++;
        if (d.chosen === k) o.taken++;
        o.with.set(d.kinds.join(" "), (o.with.get(d.kinds.join(" ")) ?? 0) + 1);
        offered.set(k, o);
      }
    }
  }
  const type = (k: string): string => k.split(":")[0]!;
  const kinds = [...offered].filter(([, o]) => o.offered >= records.length / 4).sort((a, b) => b[1].offered - a[1].offered);
  const boxes: { label: string; bounds: Bounds }[] = [{ label: "the reference's own runs", bounds: boundsFrom(game, cfg.difficulty, records) }];
  const run = async (force: Force): Promise<ArmEst> => {
    const runs = await harvest(pool, cfg, seeds, [force], null, false);
    boxes.push({ label: `${force.mode} ${force.kind}`, bounds: boundsFrom(game, cfg.difficulty, runs) });
    return armEst(runs, ref, await laterValues(lab, later, runs), refLater);
  };
  const actions: ActionRow[] = await Promise.all(
    kinds.map(async ([kind, o]): Promise<ActionRow> => {
      const sibling = [...offered.keys()].some((k) => k !== kind && type(k) === type(kind));
      // Two kinds only ever offered against each other mirror: never one is always the other, so only the never arms run.
      const sets = [...o.with.keys()].map((s) => s.split(" "));
      const mirror = sets.every((s) => s.length === 2) && new Set(sets.flat()).size === 2;
      const onMode: Force["mode"] | null = o.taken === o.offered || mirror ? null : sibling ? "instead" : "always";
      const [on, never] = await Promise.all([onMode === null ? null : run({ kind, mode: onMode }), o.taken === 0 ? null : run({ kind, mode: "never" })]);
      return { kind, offered: o.offered, taken: o.taken / o.offered, on: on === null || onMode === null ? null : { mode: onMode, est: on }, never };
    }),
  );
  log(`whole runs: ${actions.length} kinds of action forced on ${n} seeds`);
  // A set of bounds inside another adds no build.
  const inside = (a: Bounds, b: Bounds): boolean => a.adds <= b.adds && a.removals <= b.removals && a.upgrades <= b.upgrades && a.relics <= b.relics && a.copies <= b.copies;
  const kept = boxes.filter((x, i) => !boxes.some((y, k) => k !== i && inside(x.bounds, y.bounds) && (!inside(y.bounds, x.bounds) || k < i)));
  return { ref, later, refLater, actions, boxes: kept };
}

export async function runsStage(x: RunsInput): Promise<RunsReport> {
  const { pool, cfg, game, lab, records, log } = x;
  const { ref, later, refLater, actions } = x.arms;
  const n = ref.length;
  void refLater;

  // The reference player's builds in the lab: the median deck against the best the search found.
  const refBuilds = records.filter((r) => r.survived && r.fights.length > 0).slice(0, 16).map((r) => r.fights[r.fights.length - 1]!.build);
  const refValues = await Promise.all(refBuilds.map(async (b) => estimate(await lab.values(b)).mean));
  const bestValue = estimate(await lab.values(x.best)).mean;

  // The line the tool found, as a whole-run player: its values in place of the reference's draft, the lab's pilot in
  // its fights, and every kind of action whose forced arm left a better run.
  const cardValue = shrunk([x.weak.map((v) => ({ id: v.card, est: v.est, per: COPIES })), [...x.strongIn, ...x.strongOut].map((v) => ({ id: v.card, est: v.est, per: 1 }))]);
  const relicValue = shrunk([x.relicWeak.map((r) => ({ id: r.relic, est: r.est, per: 1 })), x.relicStrong.map((r) => ({ id: r.relic, est: r.est, per: 1 }))]);
  const upValue = shrunk([x.upWeak.map((u) => ({ id: u.card, est: u.est, per: u.copies })), x.upgradeEach.map((u) => ({ id: u.card, est: u.est, per: u.copies }))]);
  const guide: Guide = { cards: Object.fromEntries(cardValue), relics: Object.fromEntries(relicValue), upgrades: Object.fromEntries(upValue), skipBelow: 0, maxCopies: Math.max(...x.arms.boxes.map((b) => b.bounds.copies)) };
  const force: Force[] = actions.flatMap((a): Force[] => (a.on !== null && better(a.on.est) ? [{ kind: a.kind, mode: a.on.mode }] : better(a.never) ? [{ kind: a.kind, mode: "never" }] : []));
  const fresh = Array.from({ length: n }, (_, i) => cfg.seed * 100_000 + 50_000 + i);
  const [refFresh, guidedRuns] = await Promise.all([harvest(pool, cfg, fresh, [], null, false), harvest(pool, cfg, fresh, force, guide, false, x.pilot)]);
  const freshLater = await laterValues(lab, later, refFresh);
  const guidedEst = armEst(guidedRuns, refFresh, await laterValues(lab, later, guidedRuns), freshLater);
  log(`whole runs: the guided line ${fmt(guidedEst.survive)} points of survival, later value ${fmt(guidedEst.later)}`);

  // Actions that stand out, each run again on the fresh seeds.
  const findings: Finding[] = [];
  const flag = async (kind: Finding["kind"], f: Force, est: ArmEst, holds: (a: ArmEst) => boolean, claim: string): Promise<void> => {
    const runs = await harvest(pool, cfg, fresh, [f], null, false);
    const again = armEst(runs, refFresh, await laterValues(lab, later, runs), freshLater);
    // A choice between fights is played out by whole runs; the second pilot plays fights, so it does not read these.
    const ok = holds(again);
    findings.push({ kind, subject: [f.kind], claim, est: est.later, bar: null, confirm: again.later, second: null, holds: ok, failed: ok ? null : "held-out" });
  };
  await Promise.all(
    actions.flatMap((a) => {
      const out: Promise<void>[] = [];
      if (a.on !== null && better(a.on.est)) {
        out.push(flag("action-high", { kind: a.kind, mode: a.on.mode }, a.on.est, better, a.on.mode === "instead" ? "taking it in place of its sibling choices beats the reference's own mix (later value)" : "taking it whenever it is on offer beats the reference's own mix (later value)"));
      }
      if (better(a.never)) out.push(flag("action-low", { kind: a.kind, mode: "never" }, a.never!, better, "never taking it beats the reference's own mix (later value)"));
      if (a.never !== null && worse(a.never) && a.taken >= 0.95) out.push(flag("action-high", { kind: a.kind, mode: "never" }, a.never, worse, "always right: the reference takes it nearly every time, and never taking it is worse (later value)"));
      return out;
    }),
  );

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
        if (d.took.includes(item)) p.taken++;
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
  const byValue = [...cardValue].map(([card, v]) => ({ card, v })).sort((a, b) => b.v - a.v);
  const floor = Math.max(5, records.length / 20);
  for (const c of byValue.slice(0, 15)) {
    const p = picks.get(c.card);
    if (c.v > 0 && p !== undefined && p.offered >= floor && p.taken / p.offered < 0.5) gap.push({ where: `card reward: ${c.card}`, reference: rate(picks, c.card), strongest: "takes it", worth: `+${c.v.toFixed(1)} HP a fight a copy` });
  }
  for (const c of byValue.slice(-15)) {
    const p = picks.get(c.card);
    if (c.v < 0 && p !== undefined && p.offered >= floor && p.taken / p.offered >= 0.5) gap.push({ where: `card reward: ${c.card}`, reference: rate(picks, c.card), strongest: "skips it", worth: `${c.v.toFixed(1)} HP a fight a copy` });
  }
  for (const f of x.findings) {
    if (!f.holds || (f.kind !== "spend" && f.kind !== "never-play")) continue;
    const u = usage[f.subject[0]!];
    const seen = u === undefined || u.drawn === 0 ? "never drew it" : `plays it ${pct(u.played / u.drawn)} and spends it ${pct(u.spent / u.drawn)} of the times it is drawn`;
    gap.push({ where: `in a fight: ${f.subject[0]}`, reference: seen, strongest: f.kind === "spend" ? "spends it for its text" : "never plays it", worth: `${fmt(f.confirm ?? f.est)} HP a fight` });
  }
  const ups = [...upValue].map(([card, v]) => ({ card, v })).sort((a, b) => b.v - a.v);
  for (const c of ups.slice(0, 6)) {
    const p = upgradePicks.get(c.card);
    if (c.v > 0 && p !== undefined && p.offered >= floor && p.taken / p.offered < 0.25) gap.push({ where: `upgrade: ${c.card}`, reference: rate(upgradePicks, c.card), strongest: "upgrades it first", worth: `+${c.v.toFixed(1)} HP a fight` });
  }
  const topUpgraded = [...upgradePicks].filter(([, p]) => p.offered >= floor).sort((a, b) => b[1].taken / b[1].offered - a[1].taken / a[1].offered).slice(0, 3);
  for (const [card, p] of topUpgraded) {
    const v = upValue.get(card);
    if (v !== undefined && v <= 0 && p.taken / p.offered >= 0.25) gap.push({ where: `upgrade: ${card}`, reference: rate(upgradePicks, card), strongest: "upgrades something else", worth: `${v.toFixed(1)} HP a fight` });
  }
  for (const a of actions) {
    const arm = a.on !== null && better(a.on.est) ? a.on.est : better(a.never) ? a.never : null;
    if (arm === null) continue;
    gap.push({ where: `between fights: ${a.kind}`, reference: `takes it at ${pct(a.taken)} of ${a.offered} chances`, strongest: arm === a.never ? "never takes it" : a.on!.mode === "instead" ? "takes it in place of its sibling choices" : "always takes it", worth: `later value ${fmt(arm.later)}, survival ${fmt(arm.survive)} points` });
  }
  const refTags = new Map<string, number>();
  for (const b of refBuilds) for (const [t, k] of tagCounts(game, b.deck)) refTags.set(t, (refTags.get(t) ?? 0) + k / refBuilds.length);
  const bestTags = tagCounts(game, x.best.deck);
  const diffs = [...new Set([...refTags.keys(), ...bestTags.keys()])].map((t) => ({ t, d: (bestTags.get(t) ?? 0) - (refTags.get(t) ?? 0) })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 6);
  for (const d of diffs) {
    gap.push({ where: `the build: cards with ${d.t}`, reference: `${(refTags.get(d.t) ?? 0).toFixed(1)} on average`, strongest: `${bestTags.get(d.t) ?? 0}`, worth: `the best build is worth ${(bestValue - median(refValues)).toFixed(1)} HP a fight more than the reference's median build` });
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
    guided: { est: guidedEst, pilot: x.pilot, force, survive: guidedRuns.filter((r) => r.survived).length / n, referenceSurvive: refFresh.filter((r) => r.survived).length / n },
    picks: row(picks),
    upgradePicks: row(upgradePicks),
    usage,
    gap,
    later: { stress: LATER_STRESS, fights: later.fights.map((f) => f.case) },
    findings,
  };
}
