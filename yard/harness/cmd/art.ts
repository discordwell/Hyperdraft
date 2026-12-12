// `pnpm yard art check [<batch folder> ...] [--game <id>]`: one verdict for each batch of pictures (DESIGN 7.3; BUILD
// M1). It measures what is on disk and calls no image model.
//
//   pnpm yard art check --game four-dollars              the game's kept finals, every part
//   pnpm yard art check <runs>/raw/B <runs>/raw/C        style batches: colour, busyness, consistency, likeness
//   pnpm yard art check <dir> --game four-dollars        a batch read against the game's list of pictures too
//
// --game <id>         read coverage against this game's content, and its references: the file its manifest's art
//                     names, in this checkout (default: four-dollars's); a game with no picked style reads the
//                     harness's fallback, tools/art/check/references/<id>.json
// --refs <file>       another references file (tools/art/check/record.ts writes one)
// --parts a,b         only these parts: hue, vibrancy, busyness, coverage, consistency, weather, likeness
// --workers N         measure.py's processes (default 2)
// --json <file>       write the reports as JSON too
// --measure           a job's measurement (harness/jobs/T6.job.ts): exit 0 whatever the verdicts; the gate decides
//
// The art run comes from YARD_ART_RUNS, else `art-runs/<game>` at the repository's root. The batch verdict fails when
// a part that decides fails (hue, vibrancy, busyness, coverage, consistency); weather and likeness are lists. Last it
// prints each style's red-plus-orange share beside the two discarded palettes and, with two or more batches, whether
// the styles differ in dominant hue (L58). Exit 0 when every batch passes, 1 when one fails, 2 on misuse. A batch that
// is not the game's kept finals is read with them for the floor of strong colour, as the gate reads it (ask
// T7-batch-floor; harness/checks/art/run.ts).

import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { ArtReport } from "../../tools/art/check/check.ts";
import { PARTS, acceptedFor, artCheck, compareStyles, formatReport, readReferences, referencesFor } from "../../tools/art/check/check.ts";
import { readBatch } from "../../tools/art/check/batch.ts";
import { GAME_ART, artRuns, referencesAt, refsLine, wantedFor } from "../../tools/art/check/game.ts";
import type { Part } from "../../tools/art/check/rules.ts";
import { TARGETS } from "../targets.ts";
import { gameIds } from "../../packages/core/node/manifest.ts";
import { loadGame } from "./check.ts";

/** The kept finals a batch is read with for the floor of strong colour: the game's, unless the batch is them. */
export function keptDir(finals: string | null, batch: string): string | null {
  return finals !== null && existsSync(finals) && resolve(finals) !== resolve(batch) ? finals : null;
}

export const about = "check [<batch> ...] [--game <id>]: one verdict for a batch of pictures (hue, vibrancy, busyness, coverage, ...)";

const USAGE = "usage: pnpm yard art check [<batch folder> ...] [--game <id>] [--refs <file>] [--parts a,b] [--workers N] [--json <file>] [--measure]";

export async function main(argv: readonly string[]): Promise<number> {
  const [sub, ...rest] = argv;
  if (sub !== "check") {
    console.error(USAGE);
    return 2;
  }
  const { values, positionals } = parseArgs({
    args: [...rest],
    allowPositionals: true,
    options: { game: { type: "string" }, refs: { type: "string" }, parts: { type: "string" }, workers: { type: "string", default: "2" }, json: { type: "string" }, measure: { type: "boolean" } },
  });
  const parts = values.parts?.split(",") as Part[] | undefined;
  const workers = Number(values.workers);
  if ((parts ?? []).some((p) => !PARTS.includes(p)) || !Number.isInteger(workers) || workers < 1) {
    console.error(USAGE);
    return 2;
  }
  const gameId = values.game;
  if (gameId !== undefined && !gameIds().includes(gameId)) {
    console.error(`yard art: no game '${gameId}'; the games are ${gameIds().join(", ")}`);
    return 2;
  }
  const dirs = [...positionals];
  const runs = gameId === undefined ? null : artRuns(gameId);
  const style = gameId === undefined ? undefined : GAME_ART[gameId]?.style;
  const finals = runs === null || style === undefined ? null : join(runs, "final", style);
  if (dirs.length === 0) {
    if (runs === null || style === undefined) {
      if (gameId === undefined) console.error(USAGE);
      else if (style === undefined) console.error(`yard art: ${gameId} names no art run; give a batch folder`);
      else console.error(`yard art: ${gameId}'s art run is not on disk (set YARD_ART_RUNS to its folder)`);
      return 2;
    }
    dirs.push(join(runs, "final", style));
  }
  const at = referencesAt(gameId ?? "four-dollars");
  const refs = values.refs !== undefined ? readReferences(resolve(values.refs)) : referencesFor(gameId ?? "four-dollars", at);
  const refsFrom = values.refs !== undefined ? `references: ${values.refs} (given with --refs)` : refsLine(at);
  const wanted = gameId === undefined ? null : await wantedFor(gameId, await loadGame(gameId));
  const margin = TARGETS["art.hue-margin"].value / 100;
  const reports: ArtReport[] = [];
  for (const d of dirs) {
    const kept = keptDir(finals, d);
    const r = artCheck({ batch: readBatch(d), kept: kept === null ? null : readBatch(kept), refs, refsFrom, margin, wanted, accepted: acceptedFor(gameId ?? "four-dollars", at), ...(parts === undefined ? {} : { parts }), workers });
    reports.push(r);
    for (const l of formatReport(r)) console.log(l);
    console.log("");
  }
  for (const l of compareStyles(reports, refs)) console.log(l);
  if (values.json !== undefined) writeFileSync(resolve(values.json), `${JSON.stringify(reports, null, 1)}\n`);
  const failed = reports.filter((r) => r.verdict === "fail").map((r) => r.batch);
  const undecided = reports.filter((r) => r.verdict === "undecided").map((r) => r.batch);
  // An undecided batch has not passed: its lines say which line the game's references do not hold yet.
  console.log(failed.length + undecided.length === 0 ? "ok" : [failed.length ? `FAIL: ${failed.join(", ")}` : "", undecided.length ? `UNDECIDED: ${undecided.join(", ")}` : ""].filter(Boolean).join("; "));
  return failed.length + undecided.length === 0 || values.measure === true ? 0 : 1;
}
