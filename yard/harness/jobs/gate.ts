// The long measures a stage's gate reads, made by a job before its checks run (harness unit HW, gap 2). A gate check
// that found its measure missing or stale made it in line (content/lab-result.ts readOrMake, bold/strength-make.ts,
// fights/every-fight-ends.check.ts makeEnds), inside `pnpm yard advance`: the second game's A3 gate stood nine hours on
// 2026-12-13 with the session's advance blocked and nothing said. Now `advance` starts these measures as a job in the
// stage's lane, returns at once saying what it waits on, and runs the checks once the job's process is gone, when each
// reads its measure as the tree's own and makes nothing. The chunks are T5's job's own (T5.job.ts), so a gate and T5's
// job write the same files where the checks read them.
//
//   node harness/jobs/gate.ts --game <id> --runs <runs folder> --stage <id> [--stamp] [--full] -- <check id>...
// prints the job spec (harness/cmd/job.ts JobSpec, plain JSON) for the measures those checks read, or `null` when they
// read none. Run in the lane's yard/, so the game's own manifest and ladder name the measuring player.

import { readManifest } from "../../packages/core/node/manifest.ts";
import { LIMITS } from "../targets.ts";
import { type ToolChunk, causeChunk, endsChunk, labChunks, strengthChunk, tiersChunk } from "./T5.job.ts";
import { measuringRung } from "./ladder.ts";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export type MeasureId = "strength" | "strength-tiers" | "player-cause" | "census" | "pool-seen" | "growth" | "boss" | "fight-ends";

/** The order the measures run in: the player's reading first, then the census before the growth measure that reads it
 * (ask T5-growth-table: the growth table read the census of the old content at a gate). */
export const MEASURE_ORDER: readonly MeasureId[] = ["player-cause", "strength", "strength-tiers", "census", "pool-seen", "growth", "boss", "fight-ends"];

/**
 * The measures each gate check reads, and makes in line when they are not the tree's: read from the checks' own calls
 * (readOrMake, readOrMakeTrust, makeStrength, makeTiers, makeEnds). A check not listed makes none.
 */
export const GATE_MEASURES: Readonly<Record<string, readonly MeasureId[]>> = {
  "bold.far-stronger": ["strength", "strength-tiers"],
  "players.wins-through": ["census"],
  "content.player-cause": ["player-cause"],
  "content.dud-census": ["player-cause", "census"],
  "balance.growth-pays": ["player-cause", "census", "growth"],
  "content.boss-threatens": ["player-cause", "boss"],
  "fights.every-fight-ends": ["fight-ends"],
  "balance.pool-seen": ["pool-seen"],
  "content.pool-seen-census": ["pool-seen"],
  "balance.no-cruise": ["player-cause", "census"],
  // Builder B's offer arms of the census (HY, LN323 and LN324): the census's player taking every offer and leaving each.
  "content.players-weigh-an-offer-census": ["census"],
  "balance.taking-everything-loses": ["census"],
};

/** The measures a gate of these checks reads, in the order they run. */
export function measuresFor(checks: readonly string[]): readonly MeasureId[] {
  const wanted = new Set(checks.flatMap((c) => GATE_MEASURES[c] ?? []));
  return MEASURE_ORDER.filter((m) => wanted.has(m));
}

type Chunk = ToolChunk;

/**
 * The job spec that makes `measures` for `game` where its gate reads them (`runs`), or null when there are none.
 * `full`: the stage's first full measure (LN377), so every measure is asked `--full`; without it each measure keeps the
 * readings whose content is unchanged and makes the rest (LN378, the measures' default).
 */
export function gateJobSpec(game: string, runs: string, stage: string, measures: readonly MeasureId[], full = false): Record<string, unknown> | null {
  if (measures.length === 0) return null;
  const m = readManifest(game);
  const flags = measuringRung(m)?.flags ?? null;
  const yard = resolve(import.meta.dirname, "..", "..");
  const lab = new Map(labChunks(game, runs).map((c) => [c.id, c]));
  const made: Readonly<Record<MeasureId, () => Chunk | null>> = {
    strength: () => strengthChunk(game, runs),
    "strength-tiers": () => tiersChunk(game, runs),
    "player-cause": () => (flags === null ? null : causeChunk(game, runs, flags)),
    census: () => lab.get("census") ?? null,
    "pool-seen": () => lab.get("pool-seen") ?? null,
    growth: () => lab.get("growth") ?? null,
    boss: () => lab.get("boss") ?? null,
    "fight-ends": () => (flags === null ? null : endsChunk(game, runs, flags, yard)),
  };
  const chunks = measures.flatMap((x) => {
    const c = made[x]();
    return c === null ? [] : [full && c.full === true ? { ...c, cmd: [...c.cmd, "--full"] } : c];
  });
  if (chunks.length === 0) return null;
  const workers = Math.max(1, Math.floor(LIMITS["slots.sim-workers"].value / 2));
  return {
    what: `${stage}'s gate's measures${full ? ", in full" : ", changed only"}: ${chunks.map((c) => c.id).join(", ")}`,
    fixed: chunks.length,
    of: "the measures the gate's checks read",
    arms: 1,
    chunks,
    chunkThreadSeconds: 1800,
    workers,
    wallBudget: LIMITS["job.start-hours"].value * 3600,
  };
}

/**
 * What a gate's measures rest on, as one name: the game's content, the rules' and the players' code, the measuring
 * player (what a gate check holds a measure to, checks/content/lab-result.ts `readLab` and `codeStale`) and the
 * commands that make them. Two trees with one stamp have the same measures, so a job is keyed by it and not by the
 * lane's head: the fourth game's T5 gate measured for 3.6 hours on 2026-12-14, and the next advance, whose lane had
 * taken a trunk that moved in the brief alone, started every measure again from nothing under the new head's name.
 */
export async function measuresStamp(game: string, yard: string, cmds: readonly (readonly string[])[]): Promise<string> {
  const { createHash } = await import("node:crypto");
  const { contentHash } = await import("../../packages/core/src/index.ts");
  const { gameRefOf, loadGame } = await import("../../packages/discover/src/index.ts");
  const { codeStamp } = await import("../checks/content/lab-result.ts");
  const content = contentHash((await loadGame(gameRefOf(game))).content);
  const code = await codeStamp(yard, game);
  return createHash("sha256").update(JSON.stringify([content, code.engineHash, code.playerHash, code.measuring, cmds])).digest("hex").slice(0, 12);
}

async function main(argv: readonly string[]): Promise<number> {
  const at = (k: string) => {
    const i = argv.indexOf(k);
    return i < 0 ? undefined : argv[i + 1];
  };
  const game = at("--game");
  const runs = at("--runs");
  const stage = at("--stage");
  const dash = argv.indexOf("--");
  if (game === undefined || runs === undefined || stage === undefined || dash < 0) {
    console.error("usage: node harness/jobs/gate.ts --game <id> --runs <runs folder> --stage <id> [--stamp] [--full] -- <check id>...");
    return 2;
  }
  // `--full` (before the `--`): the stage's first full measure (advance.ts `measuresFirst`, run/measured.ts asking).
  const before = argv.slice(0, dash);
  const spec = gateJobSpec(game, runs, stage, measuresFor(argv.slice(dash + 1)), before.includes("--full"));
  // `--stamp` (before the `--`): the spec with the name of what its measures rest on, for the job's key (advance.ts
  // `measuresFirst`). A game that does not load gives the spec alone, and the job is keyed by the lane's head.
  if (spec !== null && before.includes("--stamp")) {
    try {
      console.log(JSON.stringify({ stamp: await measuresStamp(game, resolve(import.meta.dirname, "..", ".."), (spec["chunks"] as readonly Chunk[]).map((c) => c.cmd)), spec }));
      return 0;
    } catch {
      // The bare spec below.
    }
  }
  console.log(JSON.stringify(spec));
  return 0;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(await main(process.argv.slice(2)));
