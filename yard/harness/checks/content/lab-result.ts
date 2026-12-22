// A whole-run measure's result as a check reads it (the dud census, the growth measure and the boss reading; harness
// unit HS-B): `pnpm discover:<tool> --game <id>` writes `<runs>/<game>/lab/<tool>.json`. A result that is missing, of
// other content, another engine or other players, or that left a card of the game unread is a fault by name: a check
// that read nothing has not passed. When the gate reads the game itself and the result is not the tree's, the check
// makes it first, on its slots of the worker lock, so a gate reads the tree it gates.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import { LIMITS } from "../../targets.ts";
import { madeRuns } from "../players/job-result.ts";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { HARNESS_UNREAD, inlineMeasureBarred } from "../../run/verdict.ts";
import type { Ctx, Fault, Game, RowId, Stamp } from "../types.ts";

/**
 * A measure a check found missing or stale inside `advance`, which makes none in line (harness unit HY, gap 1a: a census
 * made there ran five hours on 2026-12-14, printing nothing, with no clean way to stop it). The gate's measures job made
 * the gate's measures before its checks ran; one still missing is the job's, so the check reads nothing and holds its
 * stage with no round (run/verdict.ts HARNESS_UNREAD). A check run by hand still makes what it lacks.
 */
export function notMadeInLine(what: string, path: string): Fault {
  return { code: HARNESS_UNREAD, path, message: `nothing examined: the harness cannot read ${what}: its gate's measures job did not make it for this tree, and advance makes no measure in line`, row: null, fix: null };
}

export type LabTool = "census" | "growth" | "boss" | "pool-seen" | "cruise";

/** What every such result carries for its stamp. */
export type Stamped = { readonly tool: string; readonly contentHash: string; readonly engineHash: string; readonly playerHash: string; readonly difficulty: string; readonly players: readonly { readonly name: string; readonly what: string }[]; readonly seeds: { readonly pool: string; readonly from: number; readonly runs: number } };

export const labPath = (ctx: Ctx, tool: LabTool): string => join(madeRuns(ctx), ctx.gameId, "lab", `${tool}.json`);
/** As a verdict names it: from the yard folder, never an absolute path. */
export const labShown = (ctx: Ctx, tool: LabTool): string => join("runs", ctx.gameId, "lab", `${tool}.json`);
export const labCommand = (ctx: Ctx, tool: LabTool): string => `pnpm discover:${tool} --game ${ctx.gameId}`;

/** Runs the measure's own command, writing where the check reads; its log is kept beside the result. */
export function makeLab(ctx: Ctx, tool: LabTool): void {
  const out = labPath(ctx, tool);
  mkdirSync(dirname(out), { recursive: true });
  const argv = [join(ctx.root, "packages", "discover", "bin", `${tool}.ts`), "--game", ctx.gameId, "--workers", String(Math.max(1, ctx.workers)), "--out", out];
  const run = spawnSync(process.execPath, argv, { cwd: ctx.root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(out.replace(/\.json$/, ".log"), `${new Date().toISOString()} node ${argv.join(" ")}\nexit ${run.status}\n${run.stdout ?? ""}${run.stderr ?? ""}`);
}

export type LabRead<T> = { readonly result: T | null; readonly faults: Fault[]; readonly shown: string };

/**
 * The chunk a lab measure writing `result` stopped on (its progress file says `stopped`), in words, with the command
 * that plays it alone; null when it did not stop on one.
 */
export function stuckChunk(result: string): { readonly what: string; readonly replay: string } | null {
  const file = result.replace(/\.json$/, ".progress.json");
  if (!existsSync(file)) return null;
  try {
    const p = JSON.parse(readFileSync(file, "utf8")) as import("../../../packages/sim/src/progress.ts").Progress;
    if (p.state !== "stopped" || p.stopped === null) return null;
    const s = p.stopped;
    const fence = p.fence === null ? "" : `, past the bound of ${Math.round(p.fence.stop ?? p.fence.stuck)} s its ${p.fence.basis} finished fellows set (their upper quartile ${Math.round(p.fence.q3)} s)`;
    return { what: `chunk ${s.key} (arm ${s.arm}, seeds ${s.seeds[0]} to ${s.seeds[1]}) ran ${Math.round(s.seconds)} s${fence}, with ${p.done} of ${p.total} chunks done`, replay: s.replay };
  } catch {
    return null;
  }
}

/**
 * Reads the result, or says why it cannot be read: missing, unparsed, of another tool, of other content, another
 * engine or other players. `unread` names what the result should hold and does not.
 */
export async function readLab<T extends Stamped>(game: Game, ctx: Ctx, tool: LabTool, row: RowId, unread: (r: T) => readonly string[] = () => [], stale: (r: T) => string | null = () => null): Promise<LabRead<T>> {
  const file = labPath(ctx, tool);
  const shown = labShown(ctx, tool);
  const faults: Fault[] = [];
  const fault = (code: string, message: string, fix: string): void => void faults.push({ code, path: shown, message, row, fix });
  const cmd = labCommand(ctx, tool);
  // A measure stopped on a chunk that would not end says so first: its result is missing or of an older tree, and the
  // chunk is the cause (sim progress.ts; harness unit HW-b, gap 2).
  const stuck = stuckChunk(file);
  if (stuck !== null) fault("lab.chunk-stuck", `the ${tool} measure stopped: ${stuck.what}`, `play the chunk alone to find why it does not end (from yard/): ${stuck.replay} --watch 500; mend that, then run the measure again: ${cmd}`);
  if (!existsSync(file)) {
    fault(`content.no-${tool}`, `no ${tool} result for ${ctx.gameId}`, `run it: ${cmd}`);
    return { result: null, faults, shown };
  }
  let r: T;
  try {
    r = JSON.parse(readFileSync(file, "utf8")) as T;
    // The census and the growth measure keep each arm's runs packed as rows of numbers, each with its stamps.
    const arms = (r as { readonly arms?: unknown }).arms;
    if (Array.isArray(arms)) {
      const { unpackStamped } = await import("../../../packages/discover/src/arm-standing.ts");
      r = { ...r, arms: unpackStamped(arms) };
    }
  } catch (e) {
    fault(`content.no-${tool}`, `the ${tool} result does not parse: ${e instanceof Error ? e.message : String(e)}`, `run it again: ${cmd}`);
    return { result: null, faults, shown };
  }
  if (r.tool !== `discover:${tool}`) fault(`content.no-${tool}`, `the file is not the ${tool} measure's result`, `run it: ${cmd}`);
  else if (r.contentHash !== contentHash(game.content)) fault(`content.stale-${tool}`, `the ${tool} measure read content ${r.contentHash}; the game's is ${contentHash(game.content)}`, `run it again: ${cmd}`);
  else if (ctx.plant === null) {
    const { engineHash } = await import("../../../packages/discover/src/strength.ts");
    const { playerHash } = await import("../../../packages/discover/src/census.ts");
    const gameDir = join(ctx.root, "games", ctx.gameId);
    const engine = engineHash(ctx.root, gameDir);
    const players = playerHash(ctx.root, gameDir);
    if (r.engineHash !== engine) fault(`content.stale-${tool}`, `the ${tool} measure read the engine ${r.engineHash}; the engine is ${engine} now`, `run it again: ${cmd}`);
    else if (r.playerHash !== players) fault(`content.stale-${tool}`, `the ${tool} measure was read by players ${r.playerHash}; the players' code is ${players} now`, `run it again: ${cmd}`);
    else {
      // The measuring player is the ladder's flags as well as the sim's code (the HT check, 2026-12-11).
      const { censusPlayers } = await import("../../../packages/discover/bin/players.ts");
      const now = (await censusPlayers(ctx.gameId))[0]!;
      const was = r.players.find((p) => p.name === now.name);
      if (was !== undefined && was.what !== now.what) fault(`content.stale-${tool}`, `the ${tool} measure was played by ${was.what}; the measuring player is ${now.what} now`, `run it again: ${cmd}`);
    }
  }
  // A result read another way than the measure reads now (its own version) is read again.
  const old = faults.length === 0 ? stale(r) : null;
  if (old !== null) fault(`content.stale-${tool}`, old, `run it again: ${cmd}`);
  const missing = faults.length === 0 ? unread(r) : [];
  if (missing.length > 0) fault(`content.${tool}-unread`, `${missing.length} cards a player can be offered were not read (${missing.join(", ")})`, `run it again over every card: ${cmd}`);
  return { result: faults.length === 0 ? r : null, faults, shown };
}

/** Reads, and makes the result first when the gate reads the game itself and the result is not the tree's. */
export async function readOrMake<T extends Stamped>(game: Game, ctx: Ctx, tool: LabTool, row: RowId, unread?: (r: T) => readonly string[], stale?: (r: T) => string | null): Promise<LabRead<T>> {
  let r = await readLab<T>(game, ctx, tool, row, unread, stale);
  if (ctx.plant === null && r.result === null) {
    if (inlineMeasureBarred()) return { ...r, faults: [...r.faults, notMadeInLine(`the ${tool} measure`, r.shown)] };
    makeLab(ctx, tool);
    r = await readLab<T>(game, ctx, tool, row, unread, stale);
  }
  return r;
}

export function labStamp(ctx: Ctx, r: Stamped | null): Stamp {
  return {
    ...ctx.stamp,
    player: r === null ? "none" : r.players.map((p) => p.name).join(","),
    difficulty: r?.difficulty ?? "none",
    acts: r === null ? "none" : "whole runs",
    seeds: r === null ? "none" : `${r.seeds.pool} from ${r.seeds.from}, ${r.seeds.runs} runs an arm`,
    contentHash: r?.contentHash ?? ctx.stamp.contentHash,
  };
}

/** Where the reading of whether a measure's player is the cause (the sim's `PlayerCause`, builder A's) is kept. */
export const playerCausePath = (ctx: Ctx): string => join(madeRuns(ctx), ctx.gameId, "lab", "player-cause.json");

export type Trust = {
  /** "open": read on a budget, no reading fails on its runs and one is not settled there: said, never a fault. */
  readonly verdict: "trusted" | "player" | "blind" | "open";
  readonly reasons: readonly string[];
  readonly arm: string;
  readonly shown: string;
  /** Read on other content than the game's. */
  readonly stale?: true;
  /** Missing or stale inside `advance`, which makes no measure in line: the check reading it holds (trustFaults). */
  readonly notMade?: true;
};

/** The fault a check adds for a player's reading it could not make inside `advance`, or none. */
export const trustFaults = (t: Trust | null): Fault[] => (t?.notMade === true ? [notMadeInLine("the reading of whether the measuring player is the cause", t.shown)] : []);

/**
 * Makes the reading of whether the census's strongest player is the cause, where the checks read it (`pnpm sim:cause`
 * with the ladder's top rung as the census plays it, on Hard, over the census's runs), its log beside it. About a minute
 * on the second game (200 runs, two workers, 2026-12-11).
 */
export async function makePlayerCause(ctx: Ctx): Promise<void> {
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const flags = await censusPlayerFlags(readManifest(ctx.gameId));
  if (flags === null) return;
  const out = playerCausePath(ctx);
  mkdirSync(dirname(out), { recursive: true });
  const [bin, ...rest] = causeArgv(ctx.gameId, flags, String(Math.max(1, ctx.workers)), out);
  const argv = [join(ctx.root, bin!), ...rest];
  const run = spawnSync(process.execPath, argv, { cwd: ctx.root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(out.replace(/\.json$/, ".log"), `${new Date().toISOString()} node ${argv.join(" ")}\nexit ${run.status}\n${run.stdout ?? ""}${run.stderr ?? ""}`);
  if (run.status === 0) await stampReading(out, ctx.root, ctx.gameId);
}

/**
 * What a reading made outside the measures' own results (the player's reading, the reading of fights that cannot end)
 * was read by, beside its content: the engine and the players as the measures stamp theirs (discover's engineHash and
 * playerHash), and the measuring player's flags. The content hash alone sees neither a rule mended in a module's code
 * nor a player changed, so a stage that mended a loop in its module was read on the loop for good (the HT check,
 * 2026-12-11).
 */
export type CodeStamp = { readonly engineHash: string; readonly playerHash: string; readonly measuring: string };

/** The tree's own stamp for a game: `root` is the yard folder the gate reads. */
export async function codeStamp(root: string, gameId: string): Promise<CodeStamp> {
  const { engineHash } = await import("../../../packages/discover/src/strength.ts");
  const { playerHash } = await import("../../../packages/discover/src/census.ts");
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const gameDir = join(root, "games", gameId);
  return { engineHash: engineHash(root, gameDir), playerHash: playerHash(root, gameDir), measuring: ((await censusPlayerFlags(readManifest(gameId))) ?? []).join(" ") };
}

/** Writes the tree's stamp into a reading the gate or a stage's job made (its `code`). */
export async function stampReading(file: string, root: string, gameId: string): Promise<void> {
  if (!existsSync(file)) return;
  const r = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  writeFileSync(file, `${JSON.stringify({ ...r, code: await codeStamp(root, gameId) }, null, 1)}\n`);
}

/** Why a reading was read by other code than the tree's, or null. One with no stamp was not made by a gate or a job. */
export async function codeStale(r: { readonly code?: CodeStamp }, root: string, gameId: string): Promise<string | null> {
  if (r.code === undefined) return "it carries no stamp of the engine and the players it was read by";
  const now = await codeStamp(root, gameId);
  if (r.code.engineHash !== now.engineHash) return `it was read on the engine ${r.code.engineHash}, and the engine is ${now.engineHash} now`;
  if (r.code.playerHash !== now.playerHash) return `it was read by the players ${r.code.playerHash}, and the players' code is ${now.playerHash} now`;
  if (r.code.measuring !== now.measuring) return `it was read by ${r.code.measuring}, and the measuring player is ${now.measuring} now`;
  return null;
}

/** The census's strongest player as the ladder states it: its measuring player (packages/discover/bin/players.ts censusPlayers). */
export const censusPlayerFlags = async (m: Manifest): Promise<readonly string[] | null> => {
  const { measuringRung } = await import("../../jobs/ladder.ts");
  return measuringRung(m)?.flags ?? null;
};

/** The player-cause reading's command from yard/: the census's player on Hard over the census's runs, written to `out`. */
export const causeArgv = (gameId: string, flags: readonly string[], workers: string, out: string): string[] => [CAUSE_BIN, "--game", gameId, ...flags, "--hard", "--runs", String(LIMITS["census.runs"].value), "--workers", workers, "--out", out];

/** The player-cause reading's tool from yard/ (`pnpm sim:cause`): breadth first on a budget (harness unit ID). */
export const CAUSE_BIN = "packages/discover/bin/cause.ts";

/**
 * The reading of whether the measuring player is the cause, made first when the gate reads the game itself and the
 * reading is missing or of other content, as a gate makes the census it reads (WHY.md ask 1's check: the HS check,
 * 2026-12-11, found that no stage made it, so the second game's census was acted on though its player won no run).
 */
export async function readOrMakeTrust(ctx: Ctx, game: Game, make: (ctx: Ctx) => Promise<void> = makePlayerCause): Promise<Trust | null> {
  const t = await playerTrust(ctx, game);
  if (ctx.plant !== null || (t !== null && t.stale !== true)) return t;
  if (inlineMeasureBarred()) {
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    // A game whose ladder has no strongest rung has no such reading to make, in line or by a job.
    if ((await censusPlayerFlags(readManifest(ctx.gameId))) === null) return t;
    return { verdict: "blind", reasons: [...(t?.reasons ?? []), "its gate's measures job did not make it for this tree"], arm: t?.arm ?? "", shown: join("runs", ctx.gameId, "lab", "player-cause.json"), stale: true, notMade: true };
  }
  await make(ctx);
  return playerTrust(ctx, game);
}

/**
 * The reading of whether the measuring player is the cause (ledger LN90: "a measure taken by a player who misses such a
 * play is not trusted until the play is mended"), when the game has one: a census, growth or boss reading by a player
 * the reading names the cause is untrusted, never passed and never failed. Null when there is none.
 */
export async function playerTrust(ctx: Ctx, game: Game): Promise<Trust | null> {
  const file = playerCausePath(ctx);
  if (!existsSync(file)) return null;
  let r: { readonly tool?: string; readonly verdict?: string; readonly reasons?: readonly string[]; readonly arm?: string; readonly contentHash?: string; readonly code?: CodeStamp };
  try {
    r = JSON.parse(readFileSync(file, "utf8")) as typeof r;
  } catch {
    return null;
  }
  {
    if (r.tool !== "player-cause" || (r.verdict !== "trusted" && r.verdict !== "player" && r.verdict !== "blind" && r.verdict !== "open")) return null;
    const shown = join("runs", ctx.gameId, "lab", "player-cause.json");
    // A reading of other content says nothing of the player on this game: it is set aside, never held or trusted (the
    // HS check, 2026-12-11: a reading kept after the game changed held every measure untrusted, or trusted, for good).
    const now = contentHash(game.content);
    if (r.contentHash !== undefined && r.contentHash !== now) return { verdict: "blind", reasons: [`it was read on content ${r.contentHash}, and the game's is ${now}: read it again`], arm: r.arm ?? "", shown, stale: true };
    // Nor does a reading by other code: a rule mended in a module, or another player (the HT check, 2026-12-11).
    const old = ctx.plant === null ? await codeStale(r, ctx.root, ctx.gameId) : null;
    if (old !== null) return { verdict: "blind", reasons: [`${old}: read it again`], arm: r.arm ?? "", shown, stale: true };
    return { verdict: r.verdict, reasons: r.reasons ?? [], arm: r.arm ?? "", shown };
  }
}

/**
 * A measure's state, the player's reading beside it: a result the gate could not read fails; one read by a player that
 * is the cause, or read where its measuring player wins too little (`nobodyWins`), is untrusted.
 */
export function trustedState(readFaults: number, faults: number, enough: boolean, trust: Trust | null, losing: string | null = null): "pass" | "fail" | "untrusted" {
  if (readFaults > 0 || !enough) return "fail";
  if (trust?.verdict === "player" || losing !== null) return "untrusted";
  return faults > 0 ? "fail" : "pass";
}

/** The upper end of Wilson's 95% interval for the share `won` of `runs`. */
const shareHigh = (won: number, runs: number): number => {
  const z = 1.96;
  const p = won / runs;
  return (p + (z * z) / (2 * runs) + z * Math.sqrt((p * (1 - p)) / runs + (z * z) / (4 * runs * runs))) / (1 + (z * z) / runs);
};

/**
 * Whether the measuring player's `won` of the `runs` a measure read shows it wins under `measure.least-wins` of the
 * measure's `full` sample: the runs it read and how far that goes, or null. On the full sample (or more) the limit is
 * a count, as set. On fewer runs, a measure on a budget (harness unit ID; the IB check, refuted claim 5) the limit is
 * the same share of the full sample, and a sample says the player wins under it only when the top of the share's 95%
 * interval is under it: delve's budgeted census read its starter win 1 of 20 where its full sample reads 7 of 200, and
 * 1 of 20 cannot tell a share of 3.5% from one of 1%.
 */
export function fewWins(won: number, runs: number, full: number = runs): string | null {
  const least = LIMITS["measure.least-wins"].value;
  if (runs >= full) return won >= least ? null : `${won} of ${runs} runs`;
  if (runs === 0) return null;
  const hi = shareHigh(won, runs);
  const pct = (x: number): string => `${(100 * x).toFixed(1)}%`;
  return hi >= least / full ? null : `${won} of ${runs} runs (at most ${pct(hi)} by the share's 95% interval, under ${least} of the full ${full}, ${pct(least / full)})`;
}

/** What a reader says of a sample too small to say whether its measuring player wins enough, or null when it can. */
export function winsUnsettled(won: number, runs: number, full: number): string | null {
  const least = LIMITS["measure.least-wins"].value;
  return runs >= full || fewWins(won, runs, full) !== null ? null : `the measuring player wins ${won} of ${runs} runs, a sample of the full ${full} too small to say it wins under ${least} of ${full} (measure.least-wins): faulted nowhere`;
}

/**
 * Why a measure read where its measuring player wins too little is untrusted, or null (the HT check's "Not held" 3: on
 * the second game's build every player lost every run by act 2, and every measure was still read and printed): `won` of
 * `runs` at the measure's own point (a run's end for the census, the act's boss it reads for the growth measure), of a
 * measure whose full sample is `full` runs (`fewWins`). Under `measure.least-wins` every arm loses there, and no
 * difference it reads is the card's or the way of growing's.
 */
export function nobodyWins(won: number, runs: number, point: string, full: number = runs): string | null {
  const least = LIMITS["measure.least-wins"].value;
  const few = fewWins(won, runs, full);
  return few === null ? null : `untrusted: the measuring player wins ${few} ${point}, under the ${least} a measure is read on (measure.least-wins): every arm loses there, so no difference it reads is a card's or a way of growing's; a player must win through the acts the game has (players.wins-through)`;
}

/** The player's reading in a line for a verdict's evidence. */
export const trustSaid = (t: Trust | null): string =>
  t === null ? "whether the measuring player is the cause: not read" : t.verdict === "player" ? `untrusted: the measuring player is the cause (${t.reasons.join("; ")}; ${t.shown})` : t.verdict === "open" ? `whether the measuring player is the cause is not settled on the runs read, so faulted nowhere (${t.reasons.join("; ")}; ${t.shown})` : `the measuring player is ${t.verdict === "trusted" ? "trusted" : "not read turn by turn"} (${t.shown})`;
