// The whole-game test's record, for the plants of `screen.recording-replays`. `whole-base.json.gz` is a real record of
// `pnpm full --game bench` (loops/whole.ts: each difficulty at both window sizes in step and replayed, and its three
// live plants caught), copied by `node harness/plants/screen/whole-base.ts`. It passes the check as it is; a plant changes
// one thing in it and writes it as the planted game's record.
//
//   node harness/plants/screen/whole-base.ts [--game ID]     (default bench) copies loops/.cache/<id>/full/record.json

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";
import type { Ctx } from "../../checks/types.ts";
import type { WholeRecord } from "../../checks/screen/whole.ts";
import { missingRuns, plantCaught, runFaults, wholeSubpath } from "../../checks/screen/whole.ts";

export const WHOLE_BASE_FILE = new URL("whole-base.json.gz", import.meta.url);

/** A copy of the base record, named the planted game's, to plant on. */
export function wholeBase(gameId: string): WholeRecord {
  return { ...(JSON.parse(gunzipSync(readFileSync(WHOLE_BASE_FILE)).toString("utf8")) as WholeRecord), game: gameId };
}

/** Writes a record as `ctx.gameId`'s under a planted root and returns the context with that root. */
export function plantWhole(ctx: Ctx, plant: string, record: WholeRecord): Ctx {
  const root = join(ctx.root, "loops", ".cache", "plants", plant);
  const file = join(root, wholeSubpath(ctx.gameId));
  rmSync(root, { recursive: true, force: true });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(record));
  return { ...ctx, root, plant };
}

if (import.meta.main) {
  const argv = process.argv.slice(2);
  const id = argv[argv.indexOf("--game") + 1] ?? "bench";
  const yard = fileURLToPath(new URL("../../../", import.meta.url));
  const record = JSON.parse(readFileSync(join(yard, wholeSubpath(argv.includes("--game") ? id : "bench")), "utf8")) as WholeRecord;
  const faults = [...record.runs.flatMap(runFaults).map((f) => f.text), ...missingRuns(record), ...record.plants.filter((p) => !plantCaught(p)).map((p) => p.plant)];
  if (faults.length > 0) throw new Error(`whole-base: the record is not clean: ${faults.join("; ")}`);
  writeFileSync(WHOLE_BASE_FILE, gzipSync(JSON.stringify(record)));
  console.log(`whole-base: ${record.runs.length} runs and ${record.plants.length} plants of ${record.game} copied into ${fileURLToPath(WHOLE_BASE_FILE)}`);
}
