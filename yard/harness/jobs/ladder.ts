// The ladder (DESIGN 4.4 and 2.2's rows for the getting-good stages): the harness's players, rung by rung, on the hard
// setting over confirm seeds, each rung on the same seeds so two rungs pair by seed. A rung's chunk is the sim's whole
// runs (`packages/sim/bin/sim-runs.ts`), on the game the manifest names. The result keeps each rung's wins with their
// interval, the acts its runs reached, each rung against the one below paired by seed, and where the top rung's runs
// die, by encounter and by act. It keeps no run's row: those stay in the chunks, which the disk plan prunes.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { takenUp } from "../../packages/sim/src/strongest.ts";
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

/**
 * The run search over a module's acts between fights (P4's `hub` kind: each act listed is taken on two resampled
 * futures, the act's boss played on from each) and the turn search's two probes where the module grows its rows (the
 * kill probe, the loss plateau's ranking): harness unit HT-a's measuring player. Its beam keeps one line of each outcome
 * (`--distinct 1`; ask beast T5-search-order): with the same cards in other orders kept apart, a beam of 10 held one to
 * four different lines, and a search five times as wide beat it on 5.1% of the third game's turns, 0.5% with it. One
 * decision's work is bounded in engine steps (`--max-steps`, LIMITS `search.decision-steps`; harness unit ID): the
 * measure of a live game (its late note LN394) stood at its gate on decisions of up to 624 s.
 */
export const RUN_SEARCH = ["--la-kinds", "hub", "--la-beam", "4", "--la-samples", "2", "--la-horizon", "0", "--probes", "1", "--distinct", "1", "--max-steps", String(LIMITS["search.decision-steps"].value)] as const;

/** Where a game states the beam its measuring player searches at: `{ "beam": N }`, read by `measuringRung`. */
export const searchFile = (id: string): string => join("games", id, "players", "search.json");

/** The beam the game states for its measuring player (`searchFile`), or null where it states none. */
export function searchBeam(m: Manifest): number | null {
  const shown = `yard/${searchFile(m.id)}`;
  const file = join(m.root, "yard", searchFile(m.id));
  if (!existsSync(file)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`${shown} is not JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  const beam = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>)["beam"] : undefined;
  if (typeof beam !== "number" || !Number.isInteger(beam) || beam < 1) throw new Error(`${shown} must be { "beam": N } with N a whole number of at least 1: the narrowest beam at which \`pnpm sim:cause\` reads the measuring player trusted`);
  return beam;
}

/**
 * The measuring player: the strongest player the growth measure, the boss reading, the player-cause
 * reading and the fight-ends reading play by (packages/discover/bin/players.ts, checks/content/lab-result.ts). It is
 * the reference rung, else the search rung, choosing a module's act between fights by the run search and searching its
 * turns with the two probes (RUN_SEARCH). On the second game's T4 r4 build it wins 95 of 200 bare Hard runs where the
 * lane's driver wins 91 and the search rung at beam 60 wins 18 (HT-a). Where no module lists an act between fights and
 * none grows its rows, it plays every decision as its rung does. It searches at the beam the game states, else the
 * search's own. What a game was measured to be won more by goes after that (packages/sim/players/strongest.json);
 * `measured` false leaves it out.
 */
export function measuringRung(m: Manifest, rungs: readonly Rung[] = rungsOf(m).rungs, measured = true): Rung | null {
  const r = rungs.find((x) => x.id === "reference") ?? rungs.find((x) => x.id === "search");
  if (r === undefined) return null;
  const beam = searchBeam(m);
  const bot = r.flags.indexOf("--bot");
  const { flags: more, route } = measured ? takenUp(join(m.root, "yard"), m.id) : { flags: [], route: null };
  const taken = [...more, ...(route === null ? [] : ["--route", route.name, "--route-numbers", route.numbers])];
  const flags = [...r.flags.map((f, i) => (i === bot + 1 && bot >= 0 ? "p4" : f)), ...(bot < 0 ? ["--bot", "p4"] : []), ...RUN_SEARCH, ...(beam === null ? [] : ["--beam", String(beam)]), ...taken];
  return { id: r.id, what: `${r.what}, a module's act between fights chosen by rollouts${beam === null ? "" : `, at beam ${beam}`}${taken.length === 0 ? "" : ", and what the game was won more by"} (${flags.join(" ")})`, flags, runSeconds: r.runSeconds * 10 };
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
      // Whole runs, no picture: it may run on the machine that would finish first (harness unit HY, HX's not-held 2).
      measure: true as const,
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

/** How the sim says a whole run ended (packages/sim/src/metrics.ts `RunRow.result`); "capped" and "stalled" are runs that never ended. */
const RESULTS: readonly string[] = ["won", "lost", "capped", "stalled"];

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
    // "stalled" is the sim's too (packages/sim/src/metrics.ts `RunRow.result`): a run cut off inside a fight in which the
    // player lost no health in its last turns. Block world's A5 ladder (2026-12-20) held two such runs in 300 seeds and
    // could not be folded while this list named three results.
    if (!RESULTS.includes(String(x["result"]))) no(`row ${i + 1} has no 'result' of ${RESULTS.slice(0, -1).join(", ")} or ${RESULTS.at(-1)}`);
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
  // `capped`: the runs that never ended, cut off at a cap either way; `stalled`: those of them cut off inside a fight in
  // which the player lost no health in its last turns (a fight that may have no end).
  const stalled = rows.filter((r) => r.result === "stalled").length;
  const capped = stalled + rows.filter((r) => r.result === "capped").length;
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
  return { runs: rows.length, won, winRate: rows.length === 0 ? 0 : Math.round((won / rows.length) * 1000) / 10, interval: wilson(won, rows.length), capped, stalled, reached, diedInAct, dies };
}

/** Folds the chunks into the ladder: each rung, each rung against the one below by seed, the top rung's deaths. */
export function foldLadder(rungs: readonly Rung[], chunks: readonly JobChunk[], results: readonly unknown[]) {
  const byRung = new Map<string, SimOut[]>(rungs.map((r) => [r.id, []]));
  chunks.forEach((c, i) => byRung.get(c.id.slice(0, c.id.lastIndexOf("-")))?.push(simOutOf(c.id, results[i])));
  const wins = (id: string) => new Map((byRung.get(id) ?? []).flatMap((o) => o.rows ?? []).map((r) => [r.seed, r.result === "won" ? 1 : 0]));
  const table = rungs.map((r) => {
    const s = runsSummary(byRung.get(r.id) ?? []);
    return { rung: r.id, what: r.what, runs: s.runs, won: s.won, winRate: s.winRate, interval: s.interval, capped: s.capped, stalled: s.stalled, reached: s.reached };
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
