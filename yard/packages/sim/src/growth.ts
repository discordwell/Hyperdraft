// The measuring player uses the run's growth (yard/notes/delve-why/WHY.md ask 2; ledger LN86). A run grows between
// fights: rewards taken, cards bought and removed, upgrades, a module's acts (delve's forge). A player that skips the
// growth measures a game nobody plays: the second game's shipped expert priced its ore at the leaf's one-step price,
// raised its cards 4.74 times a run where the strong player raised 16.55 and the owner about 21 in a full run, and won
// 0 of 500 Hard runs where the owner won 2 of 5.
//
// The reading puts the measuring player's runs beside a person's recorded runs of the same game and difficulty: how
// often each wins, and how much of the growth each uses, read from the action keys alone (game-neutral). It fails a
// player that wins less than the person did (below the person's rate's 95% lower bound) or uses less than half the
// growth the person used a run. It runs nothing: it reads a measure's base arm and the recorded runs.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Difficulty } from "@yard/core";

/** The kinds of action between fights that grow a run, and the skip. Keyed by the action key's first word. */
export const GROWTH_KINDS = { takeCard: "taken", skipCard: "skipped", buyCard: "bought", tradeCard: "traded", removeCard: "removed", upgrade: "upgraded", mech: "hub", takeRelic: "relics", buyRelic: "relics" } as const;

export type GrowthKind = (typeof GROWTH_KINDS)[keyof typeof GROWTH_KINDS];

/** A run's (or a mean run's) acts of growth by kind. */
export type GrowthUse = Readonly<Record<GrowthKind, number>>;

export const NO_GROWTH: GrowthUse = { taken: 0, skipped: 0, bought: 0, traded: 0, removed: 0, upgraded: 0, hub: 0, relics: 0 };

/** A run's acts of growth, from the keys of the actions it took ("takeCard:x", "mech:course:raise:7", "upgrade:3"). */
export function runGrowthOf(keys: Iterable<string>): GrowthUse {
  const use: Record<GrowthKind, number> = { ...NO_GROWTH };
  for (const key of keys) {
    const kind = GROWTH_KINDS[key.split(":")[0] as keyof typeof GROWTH_KINDS];
    if (kind !== undefined) use[kind]++;
  }
  return use;
}

/** The acts that grow the run: everything but the skip. */
export const growthActs = (u: GrowthUse): number => u.taken + u.bought + u.traded + u.removed + u.upgraded + u.hub + u.relics;

/** One run as the reading takes it. */
export type GrowthRun = { readonly result: string; readonly growth: GrowthUse };

/** One side of the reading: who, its runs, how often it won, its growth a run (means). */
export type GrowthSide = { readonly who: string; readonly runs: number; readonly won: number; readonly rate: number; readonly use: GrowthUse; readonly acts: number };

export type GrowthLimits = {
  /** The share of the person's growth acts a run the measuring player must use. */
  readonly useShare: number;
  /** The least recorded runs the person's side needs to be read. */
  readonly least: number;
};

export const GROWTH_LIMITS: GrowthLimits = { useShare: 0.5, least: 3 };

export type GrowthVerdict = "trusted" | "player" | "blind";

/** The reading's result. */
export type GrowthRead = {
  readonly tool: "growth-use";
  readonly game: string;
  readonly difficulty: Difficulty;
  /** The build the player was read on (the content hash), and how many of a person's runs of other builds were left out. */
  readonly build?: string;
  readonly otherBuilds?: number;
  readonly player: GrowthSide;
  /** Null when no person's recorded run of the game on the difficulty was found. */
  readonly people: GrowthSide | null;
  readonly limits: GrowthLimits;
  readonly verdict: GrowthVerdict;
  readonly reasons: readonly string[];
};

/** A side from its runs: a run is won when its result is "won"; a run cut off (stalled, capped) is not won. */
export function growthSide(who: string, runs: readonly GrowthRun[]): GrowthSide {
  const n = runs.length;
  const won = runs.filter((r) => r.result === "won").length;
  const use = Object.fromEntries(Object.keys(NO_GROWTH).map((k) => [k, n === 0 ? 0 : runs.reduce((a, r) => a + (r.growth[k as GrowthKind] ?? 0), 0) / n])) as Record<GrowthKind, number>;
  return { who, runs: n, won, rate: n === 0 ? 0 : won / n, use, acts: growthActs(use) };
}

/** The 95% Wilson lower bound of a rate: what a few runs' rate is at least, with their noise taken off. */
export function wilsonLow(won: number, n: number): number {
  if (n === 0) return 0;
  const z = 1.96;
  const p = won / n;
  return (p + (z * z) / (2 * n) - z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
}

const f1 = (x: number) => x.toFixed(1);

/** The verdict: the player against the person, on the rate and on the growth acts a run. */
export function judgeGrowth(game: string, difficulty: Difficulty, player: GrowthSide, people: GrowthSide | null, limits: GrowthLimits = GROWTH_LIMITS): GrowthRead {
  const base = { tool: "growth-use" as const, game, difficulty, player, people, limits };
  if (people === null || people.runs < limits.least)
    return { ...base, verdict: "blind", reasons: [`${people?.runs ?? 0} of a person's recorded runs of ${game} on ${difficulty} were found; the reading needs ${limits.least}`] };
  const reasons: string[] = [];
  const low = wilsonLow(people.won, people.runs);
  if (player.rate < low)
    reasons.push(`${player.who} won ${player.won} of ${player.runs} runs (${(100 * player.rate).toFixed(1)}%), below what a person's ${people.won} of ${people.runs} is at least (${(100 * low).toFixed(1)}%)`);
  if (player.acts < limits.useShare * people.acts) {
    const kinds = (Object.keys(NO_GROWTH) as GrowthKind[]).filter((k) => k !== "skipped" && people.use[k] > 0).map((k) => `${k} ${f1(player.use[k])} against ${f1(people.use[k])}`);
    reasons.push(`${player.who} used ${f1(player.acts)} acts of the run's growth a run, under ${limits.useShare} of a person's ${f1(people.acts)} (${kinds.join("; ")})`);
  }
  return { ...base, verdict: reasons.length === 0 ? "trusted" : "player", reasons };
}

/**
 * A person's recorded runs of a game on a difficulty, read from the run log files in `dir` (BRIEF 5.13's format, the
 * client's and the text game's): finished runs played by a human, their result from the log's end and their growth from
 * the keys of their actions. Nothing is replayed. With `build` (the content hash the player is read on), only runs of
 * that build are read (the HT check: the owner's runs of the second game were of a build nobody won on any more, and
 * read beside the player as if they were of today's); the rest are counted in `other`.
 */
export function peopleRuns(dir: string, game: string, difficulty: Difficulty, build?: string): GrowthRun[] & { other?: number } {
  const all = peopleRunsOf(dir, game, difficulty);
  if (build === undefined) return all.map((r) => r.run);
  const same = all.filter((r) => r.build === build).map((r) => r.run) as GrowthRun[] & { other?: number };
  same.other = all.length - same.length;
  return same;
}

function peopleRunsOf(dir: string, game: string, difficulty: Difficulty): { readonly run: GrowthRun; readonly build: string | null }[] {
  let files: string[];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".jsonl")).sort();
  } catch {
    return [];
  }
  const out: { run: GrowthRun; build: string | null }[] = [];
  for (const f of files) {
    const lines = readFileSync(join(dir, f), "utf8").split("\n").filter((l) => l.trim() !== "");
    let head: { game?: string; setup?: { difficulty?: string }; who?: { kind?: string }; build?: { contentHash?: string } };
    let end: { summary?: { result?: string } } | null = null;
    const keys: string[] = [];
    try {
      head = JSON.parse(lines[0] ?? "{}");
      for (const l of lines.slice(1)) {
        const x = JSON.parse(l) as { t?: string; key?: string; summary?: { result?: string } };
        if (x.t === "act" && typeof x.key === "string") keys.push(x.key);
        if (x.t === "end") end = x;
      }
    } catch {
      continue;
    }
    if (head.game !== game || head.setup?.difficulty !== difficulty || head.who?.kind !== "human") continue;
    const result = end?.summary?.result;
    if (result !== "won" && result !== "lost") continue;
    out.push({ run: { result, growth: runGrowthOf(keys) }, build: head.build?.contentHash ?? null });
  }
  return out;
}
