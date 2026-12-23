// The pilot's regret (audit-players test 4): on turn-start positions taken from the gauntlet's fights, the pilot's
// plan for the turn against the plans of a search with many times its budget, each played out to the end of the
// fight on the same re-drawn worlds, the pilot carrying on after the turn. The better plan is chosen on half of the
// worlds and its lead is read on the other half, so the noise of choosing a best among several is not counted as
// regret.

import type { Action, Game, GameState, Observation } from "@yard/core";
import type { Bot, Decision, GameRef, Plan, PublicModel } from "@yard/sim";
import { applyInPlace, botOptions, determinize, mix, nothingDone, planActions, publicModel, resolvePending, searchTurn, simOf } from "@yard/sim";
import { actionKey, legalAction, observe, payloadsOf, step } from "@yard/core";
import { gameAndBot } from "./jobs.ts";
import { fightSeed, fightStart, fightValue, playOut } from "./lab.ts";
import type { Pool } from "./pool.ts";
import type { Est } from "./stats.ts";
import { estimate } from "./stats.ts";
import { cardTags } from "./tags.ts";
import type { Build, Gauntlet, Pilot, Shape } from "./types.ts";

export type RegretJob = {
  readonly game: GameRef;
  readonly shape: Shape;
  readonly pilot: Pilot;
  readonly build: Build;
  readonly gauntlet: Gauntlet;
  /** Which fight and shuffle. */
  readonly fight: number;
  readonly shuffle: number;
  /** Turn-start positions taken from the fight, spread over its turns. */
  readonly positions: number;
  /** The judge's search: the pilot's beam and nodes times these. */
  readonly beamTimes: number;
  readonly nodesTimes: number;
  /** Plans of the judge's search tried at a position beside the pilot's own, and worlds each is played out on. */
  readonly candidates: number;
  readonly rollouts: number;
  /** The pilot's own plays ended with other spends: how many of those are tried too (the leaf picks one spend a plan). */
  readonly spends: number;
};

export type RegretRow = {
  readonly case: string;
  readonly turn: number;
  /** HP (of fight value) the better plan leads by on the held-out worlds; 0 when the pilot's own plan was chosen. */
  readonly regret: number;
  /** Tags of the cards in hand at the position. */
  readonly tags: readonly string[];
  /** What the chosen plan does that the pilot's does not, as "+play card", "-spend card". Empty when the pilot's plan was chosen. */
  readonly differs: readonly string[];
};

/** Plays a fixed list of actions while each is legal, a pending choice left to the pilot, then hands over to the pilot. */
class PlanBot implements Bot {
  readonly name = "plan";
  private at = 0;
  private dropped = false;
  private readonly plan: readonly Action[];
  private readonly then: Bot;
  constructor(plan: readonly Action[], then: Bot) {
    this.plan = plan;
    this.then = then;
  }
  reset(): void {
    this.at = 0;
    this.dropped = false;
    this.then.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    if (!this.dropped && this.at < this.plan.length) {
      const key = actionKey(this.plan[this.at]!);
      if (obs.legal.some((l) => l.key === key)) {
        this.at++;
        return { key, steps: 0, search: null };
      }
      // A choice the last play opened is the pilot's to make; anything else means the world differs from the plan's.
      const open = obs.legal.some((l) => l.action.t === this.plan[this.at]!.t);
      if (open) this.dropped = true;
    }
    return this.then.decide(obs, model);
  }
}

function signature(game: Game, state: GameState, plan: Plan): string[] {
  const card = (uid: number): string => (state.run.deck as Record<number, { card: string } | undefined>)[uid]?.card ?? `#${uid}`;
  const plays = plan.plays.flatMap((a) => (a.t === "play" ? [`play ${card(a.card as number)}${a.how === undefined ? "" : ` ${a.how}`}`] : a.t === "mech" ? [`act ${a.payload}`] : []));
  const spends = plan.end === null ? [] : payloadsOf(game).cards(plan.end).map((u) => `spend ${card(u as number)}`);
  return [...plays, ...spends].sort();
}

function differs(a: readonly string[], b: readonly string[]): string[] {
  const out: string[] = [];
  const left = [...b];
  for (const x of a) {
    const i = left.indexOf(x);
    if (i >= 0) left.splice(i, 1);
    else out.push(`+${x}`);
  }
  return [...out, ...left.map((x) => `-${x}`)];
}

export async function regretJob(job: RegretJob): Promise<RegretRow[]> {
  const { game, bot } = await gameAndBot(job.game, job.shape, job.pilot);
  const g = job.gauntlet;
  const fight = g.fights[job.fight]!;
  // The fight as the pilot plays it, every turn's start kept.
  const starts: GameState[] = [];
  let state = fightStart(game, job.build, fight, fightSeed(g, job.fight, job.shuffle));
  bot.reset();
  for (let i = 0; i < 4000 && state.screen.screen === "encounter"; i++) {
    const enc = state.screen.enc;
    if (enc.pending === null && nothingDone(enc) && starts[enc.turn] === undefined) starts[enc.turn] = state;
    const obs = observe(game, state);
    const key = bot.decide(obs, publicModel(game, state)).key;
    const r = step(game, state, legalAction(game, state, key)!.action, { events: false });
    if (!r.ok) throw new Error("regret: a legal action was rejected");
    state = r.state;
  }
  const turns = starts.map((s, t) => ({ s, t })).filter((x) => x.s !== undefined);
  const want = Math.min(job.positions, turns.length);
  const picked = Array.from({ length: want }, (_, i) => turns[Math.floor(((i + 0.5) * turns.length) / want)]!);
  const params = botOptions(job.pilot.bot).t2;
  const deep = { ...params, beam: params.beam * job.beamTimes, maxNodes: params.maxNodes * job.nodesTimes, chanceSamples: params.chanceSamples * 2 };
  const rows: RegretRow[] = [];
  for (const { s, t } of picked) {
    const sample = publicModel(game, s).sample(0);
    const own = searchTurn(game, sample, params, { steps: 0 }).plans[0]!;
    const ownSig = signature(game, s, own);
    const seen = new Set([ownSig.join("|")]);
    const plans: { plan: Plan; sig: string[] }[] = [{ plan: own, sig: ownSig }];
    for (const p of searchTurn(game, sample, deep, { steps: 0 }).plans) {
      if (plans.length > job.candidates) break;
      if (p.chance) continue;
      const sig = signature(game, s, p);
      if (seen.has(sig.join("|"))) continue;
      seen.add(sig.join("|"));
      plans.push({ plan: p, sig });
    }
    // The pilot's own plays with each other way to end the turn: what the search's leaf chose among by its own prices.
    if (job.spends > 0 && !own.chance && own.end !== null) {
      const es = simOf(game, sample);
      for (const a of own.plays) {
        applyInPlace(es, a);
        resolvePending(es, { steps: 0 });
      }
      if (es.enc.outcome === null && es.enc.pending === null) {
        let added = 0;
        for (const option of payloadsOf(game).search.seeds(es, false)) {
          if (added >= job.spends) break;
          const variant: Plan = { ...own, end: option };
          const sig = signature(game, s, variant);
          if (seen.has(sig.join("|"))) continue;
          seen.add(sig.join("|"));
          plans.push({ plan: variant, sig });
          added++;
        }
      }
    }
    const key = mix(fightSeed(g, job.fight, job.shuffle), t, 0x7e9);
    const worlds = Array.from({ length: job.rollouts }, (_, m) => determinize(game, s, mix(key, m)));
    const vals = plans.map(({ plan }) => worlds.map((w) => fightValue(playOut(game, w, new PlanBot(planActions(plan), bot)), g.death)));
    const half = Math.floor(job.rollouts / 2);
    const meanOf = (v: readonly number[], from: number, to: number): number => v.slice(from, to).reduce((a, b) => a + b, 0) / Math.max(1, to - from);
    let bestAt = 0;
    for (let i = 1; i < plans.length; i++) if (meanOf(vals[i]!, 0, half) > meanOf(vals[bestAt]!, 0, half)) bestAt = i;
    const hand = s.screen.screen === "encounter" ? s.screen.enc.piles.hand : [];
    const tags = new Set<string>();
    for (const h of hand) {
      const c = (s.run.deck as Record<number, { card: string; tier: number } | undefined>)[h.uid as number];
      if (c !== undefined) for (const tag of cardTags(game, c.card, c.tier > 0)) tags.add(tag);
    }
    rows.push({
      case: fight.case,
      turn: t,
      regret: bestAt === 0 ? 0 : meanOf(vals[bestAt]!, half, job.rollouts) - meanOf(vals[0]!, half, job.rollouts),
      tags: [...tags].sort(),
      differs: bestAt === 0 ? [] : differs(plans[bestAt]!.sig, ownSig),
    });
  }
  return rows;
}

export type RegretReport = {
  readonly positions: number;
  /** Mean HP of fight value a turn the judge's plan leads the pilot's by, on held-out worlds. */
  readonly mean: Est;
  /** Positions where the judge's plan was chosen, and where its held-out lead is above 3. */
  readonly changed: number;
  readonly over3: number;
  /** Mean regret of the positions holding each tag (tags on at least a tenth of positions). */
  readonly byTag: readonly { readonly tag: string; readonly est: Est }[];
  /** What the better plans do differently, counted over positions with a held-out lead above 1. */
  readonly differs: readonly { readonly what: string; readonly positions: number; readonly mean: number }[];
  readonly judge: { readonly beamTimes: number; readonly nodesTimes: number; readonly candidates: number; readonly rollouts: number; readonly spends: number };
};

export type RegretInput = { readonly pool: Pool; readonly game: GameRef; readonly shape: Shape; readonly pilot: Pilot; readonly build: Build; readonly gauntlet: Gauntlet; readonly positions: number; readonly log: (line: string) => void };

export async function regretStage(x: RegretInput): Promise<RegretReport> {
  const judge = { beamTimes: 4, nodesTimes: 16, candidates: 3, rollouts: 12, spends: 3 };
  const per = 3;
  const g = x.gauntlet;
  const jobs: RegretJob[] = [];
  for (let k = 0; jobs.length * per < x.positions && k < g.shuffles; k++) {
    for (let i = 0; i < g.fights.length && jobs.length * per < x.positions; i++) {
      jobs.push({ game: x.game, shape: x.shape, pilot: x.pilot, build: x.build, gauntlet: g, fight: i, shuffle: k, positions: per, ...judge });
    }
  }
  const rows = (await x.pool.all("regret", jobs)).flat();
  const tagN = new Map<string, number[]>();
  for (const r of rows) for (const t of r.tags) tagN.set(t, [...(tagN.get(t) ?? []), r.regret]);
  const diff = new Map<string, number[]>();
  for (const r of rows) if (r.regret > 1) for (const d of r.differs) diff.set(d, [...(diff.get(d) ?? []), r.regret]);
  const report: RegretReport = {
    positions: rows.length,
    mean: estimate(rows.map((r) => r.regret)),
    changed: rows.filter((r) => r.differs.length > 0).length,
    over3: rows.filter((r) => r.regret > 3).length,
    byTag: [...tagN].filter(([, v]) => v.length >= rows.length / 10).map(([tag, v]) => ({ tag, est: estimate(v) })).sort((a, b) => b.est.mean - a.est.mean),
    differs: [...diff].map(([what, v]) => ({ what, positions: v.length, mean: v.reduce((a, b) => a + b, 0) / v.length })).sort((a, b) => b.positions * b.mean - a.positions * a.mean).slice(0, 12),
    judge,
  };
  x.log(`regret: ${report.positions} positions, mean ${report.mean.mean.toFixed(2)} HP a turn, ${report.over3} over 3`);
  return report;
}
