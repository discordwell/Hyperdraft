// The ladder (DESIGN 4.4 and 2.2's rows for the getting-good stages): the harness's players, rung by rung, on the hard
// setting over confirm seeds, each rung on the same seeds so two rungs pair by seed. A rung's chunk is the sim's whole
// runs (`packages/sim/bin/sim-runs.ts`), on the game the manifest names. The result keeps each rung's wins with their
// interval, the acts its runs reached, each rung against the one below paired by seed, and where the top rung's runs
// die, by encounter and by act. It keeps no run's row: those stay in the chunks, which the disk plan prunes.

import type { Manifest } from "../../packages/core/node/manifest.ts";
import { LIMITS } from "../targets.ts";
import type { JobChunk, Lack } from "../cmd/job.ts";
import { fittedPolicy, jobWorkers, pairedDiff, seedBlocks, startBudget, wilson } from "./common.ts";

/** One rung: what it is, its sim flags, and the thread-seconds a whole run of it is estimated at. */
export type Rung = { readonly id: string; readonly what: string; readonly flags: readonly string[]; readonly runSeconds: number };

/** Every rung of the whole ladder, lowest first, as `rungsOf` defines them for a game with its fitted run policy. */
export const LADDER_RUNGS = ["random", "greedy", "search", "reference", "rollouts"] as const;

/**
 * The rungs, lowest first: random, greedy, the one-turn search on the prior run policy, the search with the game's own
 * leaf and its fitted drafter (the reference), and that with rollouts. The top two need the game's fitted run policy;
 * a game without one has them refused by name. The estimates are guesses; the bill after the first chunks is measured.
 */
export function rungsOf(m: Manifest): { readonly rungs: readonly Rung[]; readonly lacks: readonly Lack[] } {
  const low: Rung[] = [
    { id: "random", what: "random play", flags: ["--bot", "random"], runSeconds: 1 },
    { id: "greedy", what: "greedy play: one card at a time by the leaf", flags: ["--bot", "greedy"], runSeconds: 3 },
    { id: "search", what: "the one-turn search on the prior run policy", flags: ["--bot", "t2", "--policy", "prior"], runSeconds: 20 },
  ];
  const p = fittedPolicy(m);
  if ("lacks" in p) return { rungs: low, lacks: [{ part: "the reference's rungs: the search with this game's leaf and its fitted drafter, and that with rollouts", tool: p.lacks }] };
  return {
    rungs: [
      ...low,
      { id: "reference", what: "the search with this game's leaf and its fitted drafter: the reference", flags: ["--bot", "t2", ...p.flag], runSeconds: 20 },
      { id: "rollouts", what: "the reference with rollouts in its fights (C3)", flags: ["--bot", "c3", ...p.flag], runSeconds: 120 },
    ],
    lacks: [],
  };
}

/** Seeds a chunk plays. */
const BLOCK = 50;

/** The ladder's job for a game: every rung on the confirm seeds, the hard setting, in chunks of seeds. */
export function ladderJob(m: Manifest, o: { readonly what: string; readonly seeds?: number }): Record<string, unknown> {
  const { rungs, lacks } = rungsOf(m);
  const seeds = o.seeds ?? LIMITS["seeds.confirm"].value;
  const blocks = seedBlocks(seeds, BLOCK);
  const chunks: JobChunk[] = rungs.flatMap((r) =>
    blocks.map((b) => ({
      id: `${r.id}-${b.from}`,
      from: b.from,
      to: b.to,
      cmd: [process.execPath, "packages/sim/bin/sim-runs.ts", "--game", m.id, ...r.flags, "--hard", "--seeds", "confirm", "--from", String(b.from), "--runs", String(b.to - b.from), "--workers", "{workers}", "--out", "{out}"],
    })),
  );
  const [lo, hi] = wilson(Math.round(seeds / 2), seeds);
  return {
    what: `${o.what}: ${rungs.map((r) => r.id).join(", ")}, on the hard setting over ${seeds} confirm seeds`,
    arms: rungs.length,
    seeds,
    interval: `about ${Math.round((hi - lo) / 2)} points either way at a rate of one half`,
    chunks,
    chunkThreadSeconds: (rungs.reduce((s, r) => s + r.runSeconds, 0) / rungs.length) * BLOCK,
    workers: jobWorkers(),
    wallBudget: startBudget(),
    combine: (results: readonly unknown[]) => foldLadder(rungs, chunks, results),
    ...(lacks.length > 0 ? { lacks } : {}),
  };
}

// ---- the result --------------------------------------------------------------------------------------------------

type Row = { readonly seed: number; readonly result: string; readonly act: number; readonly bossHp: number | null };
type Enc = { readonly played: number; readonly deaths: number };
export type SimOut = { readonly rows?: readonly Row[]; readonly stats?: { readonly encounters?: Readonly<Record<string, Enc>>; readonly cards?: Readonly<Record<string, { readonly drawn: number; readonly played: number }>> } };

/**
 * A chunk's sim output, read for the fields the folds take: its rows, each with a seed, a result and an act, and its
 * encounters; and its cards when asked. A chunk that lacks one is refused by name: read as nothing, it would fold into
 * a rung that played no run, a win rate short of every run that lost the field, or no card used.
 */
export function simOutOf(chunk: string, raw: unknown, o: { readonly cards?: boolean } = {}): SimOut {
  const no = (what: string): never => {
    throw new Error(`job chunk ${chunk}: ${what}, so it cannot be folded (the sim's whole runs write it: packages/sim/bin/sim-runs.ts)`);
  };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return no("its result is not a JSON object");
  const out = raw as Record<string, unknown>;
  if (!Array.isArray(out["rows"])) return no("its result has no 'rows'");
  (out["rows"] as unknown[]).forEach((r, i) => {
    const x = (typeof r === "object" && r !== null ? r : {}) as Record<string, unknown>;
    if (typeof x["seed"] !== "number") no(`row ${i + 1} has no 'seed'`);
    if (!["won", "lost", "capped"].includes(String(x["result"]))) no(`row ${i + 1} has no 'result' of won, lost or capped`);
    if (typeof x["act"] !== "number") no(`row ${i + 1} has no 'act'`);
  });
  const stats = out["stats"];
  const has = (k: string) => typeof stats === "object" && stats !== null && typeof (stats as Record<string, unknown>)[k] === "object" && (stats as Record<string, unknown>)[k] !== null;
  if (!has("encounters")) no("its result has no 'stats.encounters'");
  if (o.cards === true && !has("cards")) no("its result has no 'stats.cards'");
  return out as SimOut;
}

/** What a set of a player's whole runs came to: wins with their interval, the acts reached, where they died. */
export function runsSummary(outs: readonly SimOut[]) {
  const rows = outs.flatMap((o) => o.rows ?? []);
  const won = rows.filter((r) => r.result === "won").length;
  const capped = rows.filter((r) => r.result === "capped").length;
  const lastAct = Math.max(1, ...rows.map((r) => r.act));
  // Runs that reached at least each act (a won run reached every act it had).
  const reached: Record<string, number> = {};
  for (let a = 1; a <= lastAct; a++) reached[`act ${a}`] = rows.filter((r) => r.result === "won" || r.act >= a).length;
  const diedInAct: Record<string, number> = {};
  for (const r of rows) if (r.result === "lost") diedInAct[`act ${r.act}`] = (diedInAct[`act ${r.act}`] ?? 0) + 1;
  const enc = new Map<string, { played: number; deaths: number }>();
  for (const o of outs)
    for (const [id, e] of Object.entries(o.stats?.encounters ?? {})) {
      const t = enc.get(id) ?? { played: 0, deaths: 0 };
      t.played += e.played;
      t.deaths += e.deaths;
      enc.set(id, t);
    }
  const dies = [...enc.entries()].filter(([, e]) => e.deaths > 0).sort((a, b) => b[1].deaths - a[1].deaths).map(([id, e]) => ({ encounter: id, deaths: e.deaths, played: e.played }));
  return { runs: rows.length, won, winRate: rows.length === 0 ? 0 : Math.round((won / rows.length) * 1000) / 10, interval: wilson(won, rows.length), capped, reached, diedInAct, dies };
}

/** Folds the chunks into the ladder: each rung, each rung against the one below by seed, the top rung's deaths. */
export function foldLadder(rungs: readonly Rung[], chunks: readonly JobChunk[], results: readonly unknown[]) {
  const byRung = new Map<string, SimOut[]>(rungs.map((r) => [r.id, []]));
  chunks.forEach((c, i) => byRung.get(c.id.slice(0, c.id.lastIndexOf("-")))?.push(simOutOf(c.id, results[i])));
  const wins = (id: string) => new Map((byRung.get(id) ?? []).flatMap((o) => o.rows ?? []).map((r) => [r.seed, r.result === "won" ? 1 : 0]));
  const table = rungs.map((r) => {
    const s = runsSummary(byRung.get(r.id) ?? []);
    return { rung: r.id, what: r.what, runs: s.runs, won: s.won, winRate: s.winRate, interval: s.interval, capped: s.capped, reached: s.reached };
  });
  const steps = rungs.slice(1).map((r, i) => {
    const below = rungs[i]!;
    const a = wins(r.id);
    const b = wins(below.id);
    const pairs = [...a.entries()].flatMap(([seed, w]) => (b.has(seed) ? [[w, b.get(seed)!] as const] : []));
    const d = pairedDiff(pairs);
    return { upper: r.id, lower: below.id, ...(d ?? { diff: null, interval: null, pairs: pairs.length }), beats: d !== null && d.interval[0] > 0 };
  });
  const top = rungs.at(-1);
  const topRuns = top === undefined ? null : runsSummary(byRung.get(top.id) ?? []);
  return { rungs: table, steps, top: top === undefined || topRuns === null ? null : { rung: top.id, diedInAct: topRuns.diedInAct, dies: topRuns.dies.slice(0, 15) } };
}
