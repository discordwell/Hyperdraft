// How much a planned route beats a random one, on a map of branching paths (core run/map.ts). The owner's golden rule
// (BRIEF 5.27) is that the paths and the kind of every stop are seen ahead "so you can basically plot your way out
// through the act"; a map whose choices do not matter keeps the letter of the rule and breaks it in spirit. The measure
// plays one bot twice on the same seeds: once as it plans its route (the run policy weighs the whole act ahead,
// policy.ts `routeFeatures`), once going on at random along the paths and deciding everything else as it would
// (`RandomRoute`). Its runs pair by seed: the gain is the planned arm's less the random arm's, with its interval.

import type { Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { RunRow } from "./metrics.ts";
import type { PublicModel } from "./model.ts";
import { mix, unit } from "./model.ts";

/** A bot that goes on along the map's paths at random, keyed by the public state, and decides everything else as `inner`. */
export class RandomRoute implements Bot {
  readonly name: string;
  private n = 0;
  private readonly inner: Bot;
  private readonly salt: number;
  constructor(inner: Bot, salt: number) {
    this.inner = inner;
    this.salt = salt;
    this.name = `${inner.name}, random route`;
  }
  reset(): void {
    this.n = 0;
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    const ways = obs.legal.filter((l) => l.action.t === "travel");
    // What the bot does before going on (a module's act between fights) it still does; only the way on is drawn.
    if (!ways.some((l) => l.key === d.key)) return d;
    this.n++;
    return { key: ways[Math.floor(unit(mix(model.key, this.salt, this.n)) * ways.length)]!.key, steps: d.steps, search: null };
  }
}

/** A mean over paired runs and its 95% interval (normal, from the paired differences' spread). */
export type Paired = { readonly mean: number; readonly lo: number; readonly hi: number };

function paired(ds: readonly number[]): Paired {
  const n = ds.length;
  const mean = n === 0 ? 0 : ds.reduce((a, x) => a + x, 0) / n;
  const sd = n < 2 ? 0 : Math.sqrt(ds.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1));
  const half = n < 2 ? 0 : (1.96 * sd) / Math.sqrt(n);
  return { mean, lo: mean - half, hi: mean + half };
}

export type RouteArm = {
  /** The share of runs won, from 0 to 1. */
  readonly won: number;
  /** The mean HP the first act's last fight starts with; a run that died before it, 0. */
  readonly lastFightHp: number;
};

export type RouteGain = {
  readonly runs: number;
  readonly planned: RouteArm;
  readonly random: RouteArm;
  /** Planned less random, paired by seed: won (as a share), and the HP the last fight starts with. */
  readonly gain: { readonly won: Paired; readonly lastFightHp: Paired };
};

const won = (r: RunRow): number => (r.result === "won" ? 1 : 0);
const lastFightHp = (r: RunRow): number => r.bossHp ?? 0;

/**
 * What `pnpm sim:route-gain` writes for a game (`runs/<game>/lab/route-gain.json`), which the band `content.route-gain`
 * reads: the content it measured, the difficulty, the player and the seeds, and the gain.
 */
export type RouteGainMeasured = {
  readonly tool: "sim:route-gain";
  readonly game: string;
  readonly contentHash: string;
  readonly difficulty: "regular" | "hard";
  readonly player: string;
  readonly seeds: string;
  readonly gain: RouteGain;
};

/** The measure over two arms' rows, paired by seed (a seed only one arm played is left out). */
export function routeGain(planned: readonly RunRow[], random: readonly RunRow[]): RouteGain {
  const bySeed = new Map(random.map((r) => [r.seed, r]));
  const pairs = planned.flatMap((p) => {
    const r = bySeed.get(p.seed);
    return r === undefined ? [] : [[p, r] as const];
  });
  const mean = (xs: readonly number[]) => (xs.length === 0 ? 0 : xs.reduce((a, x) => a + x, 0) / xs.length);
  const arm = (rows: readonly RunRow[]): RouteArm => ({ won: mean(rows.map(won)), lastFightHp: mean(rows.map(lastFightHp)) });
  return {
    runs: pairs.length,
    planned: arm(pairs.map(([p]) => p)),
    random: arm(pairs.map(([, r]) => r)),
    gain: { won: paired(pairs.map(([p, r]) => won(p) - won(r))), lastFightHp: paired(pairs.map(([p, r]) => lastFightHp(p) - lastFightHp(r))) },
  };
}

/** The measure in a few lines. */
export function formatRouteGain(g: RouteGain, label: string): string {
  const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
  const pts = (p: Paired) => `${(100 * p.mean).toFixed(1)} points [${(100 * p.lo).toFixed(1)}, ${(100 * p.hi).toFixed(1)}]`;
  const hp = (p: Paired) => `${p.mean.toFixed(1)} [${p.lo.toFixed(1)}, ${p.hi.toFixed(1)}]`;
  return [
    `route gain, ${label}: ${g.runs} seeds, each played with the route planned and at random`,
    `  won: planned ${pct(g.planned.won)}, random ${pct(g.random.won)}; gain ${pts(g.gain.won)}`,
    `  HP the first act's last fight starts with (0 if never reached): planned ${g.planned.lastFightHp.toFixed(1)}, random ${g.random.lastFightHp.toFixed(1)}; gain ${hp(g.gain.lastFightHp)}`,
  ].join("\n");
}
