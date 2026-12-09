// `pnpm yard blind`: the blind paired test's builds (DESIGN 5.6; harness/run/blind.ts). `advance` plants them when it
// launches a round of players with breakers among them; the triage unblinds them once the players are done.
//
//   pnpm yard blind unblind --game <id> --stage <S> [--round N]     the key, checked against its hash, into the run folder
//   pnpm yard blind plant --game <id> --stage <S> --round N         plant by hand (a run whose players launched before it)
//
// --runs <dir>  the runs folder (default yard/runs)   --now <iso>  the clock

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Game } from "../../packages/core/src/index.ts";
import { packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import { castOf, seatsOf } from "../brief/cast.ts";
import { STAGES } from "../graph.ts";
import { lastPlanted, plant, unblind } from "../run/blind.ts";

export const about = "unblind | plant --game <id> --stage <S>: the blind paired test's builds, under blind names";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");
const USAGE = "usage: pnpm yard blind unblind|plant --game <id> --stage <stage> [--round N] [--runs <dir>] [--now <iso>]";

export async function main(argv: readonly string[]): Promise<number> {
  let verb: string | undefined;
  let values: { game?: string; stage?: string; round?: string; runs?: string; now?: string };
  try {
    const p = parseArgs({ args: [...argv], allowPositionals: true, options: { game: { type: "string" }, stage: { type: "string" }, round: { type: "string" }, runs: { type: "string" }, now: { type: "string" } } });
    [verb] = p.positionals;
    values = p.values;
  } catch (e) {
    console.error(`yard blind: ${e instanceof Error ? e.message : String(e)}\n${USAGE}`);
    return 2;
  }
  const { game, stage } = values;
  if ((verb !== "plant" && verb !== "unblind") || game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(game) || stage === undefined || !STAGES.some((s) => s.id === stage)) {
    console.error(USAGE);
    return 2;
  }
  const run = join(resolve(values.runs ?? join(YARD, "runs")), game);
  if (!existsSync(join(run, "run.json"))) {
    console.error(`yard blind: no run at ${run}`);
    return 2;
  }
  const round = values.round === undefined ? (verb === "unblind" ? lastPlanted(run, stage) : null) : Number(values.round);
  if (round === null || !Number.isInteger(round) || round < 1) {
    console.error(verb === "unblind" ? `yard blind: ${stage} has no blind builds planted` : USAGE);
    return 2;
  }
  try {
    if (verb === "unblind") {
      const key = unblind({ game, stage, round, run });
      console.log(`${stage} round ${round}: unblinded into ${join("blind", stage, `r${round}`, "key.json")}`);
      for (const p of key.pairs) console.log(`  ${p.seat}: ${p.builds.map((b, i) => `${i + 1}. ${b.name} was ${b.kind === "base" ? "the base" : `the ${b.kind} build (${key.planted[b.kind] ?? ""})`}`).join("; ")}`);
      return 0;
    }
    const m = readManifest(game);
    const pack = (await import(packUrl(m))) as Record<string, unknown>;
    const gameDef = pack[m.pack.export] as Game;
    const seats = seatsOf("play", castOf(stage, "play", "first")).filter((x) => /breaker/.test(x.name)).map((x) => x.name);
    for (const l of plant({ game, gameDef, stage, round, run, seats, now: new Date(values.now ?? Date.now()).toISOString() })) console.log(l);
    return 0;
  } catch (e) {
    console.error(`yard blind: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
