// T6's measuring job (DESIGN 2.2's T6 row: "an agent a treatment, a job, a blind panel"): the kept style's pictures
// measured against the game's references, the parts the gate's bands read (hue, vibrancy, busyness), one chunk. The
// game's manifest names the art run, the kept style and the references (tools/art/check/game.ts), so nothing here
// names a game. It measures a fixed set of pictures, which is no sample: it claims no seeds and no interval.
//
//   pnpm yard job T6 --game <id> --round <n> --out <file>     (advance prints the line; it runs in the lane's yard/)

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { JobCtx } from "../cmd/job.ts";
import type { ArtReport } from "../../tools/art/check/check.ts";
import { type Manifest, readManifest } from "../../packages/core/node/manifest.ts";

const IMAGE = /\.(png|webp|jpe?g)$/i;

/** The parts the gate's art bands read at T6 (harness/checks/art: hue-spread, vibrancy-and-busyness). */
export const PARTS = ["hue", "vibrancy", "busyness"] as const;

/** What the result keeps of the art check's report: its readings, never the folder's absolute path. */
export function fold(results: readonly unknown[]): unknown {
  const reports = (results[0] ?? []) as readonly ArtReport[];
  return reports.map((r) => ({
    batch: r.batch,
    verdict: r.verdict,
    pictures: r.pictures,
    refs: r.refs,
    unnamed: r.unnamed,
    parts: Object.fromEntries(Object.entries(r.parts).map(([p, x]) => [p, { state: x!.state, examined: x!.examined, ...(x!.value === undefined ? {} : { value: x!.value }), line: x!.line }])),
  }));
}

/** The job for a game's manifest, run from `yard` (its yard/ folder). Throws when the game has no kept style on disk. */
export function styleJob(m: Pick<Manifest, "id" | "root" | "art">, yard: string): Record<string, unknown> {
  if (m.art === undefined) throw new Error(`${m.id} names no art run and kept style in game.json: the style stage names them (art: run, style, references, table) before its job runs`);
  const batch = join(m.art.run, "final", m.art.style);
  const dir = join(m.root, batch);
  if (!existsSync(dir)) throw new Error(`${m.id}'s kept style is not on disk at ${batch}: the style stage keeps its finals there`);
  const n = new Set(readdirSync(dir).filter((f) => IMAGE.test(f)).map((f) => f.replace(IMAGE, ""))).size;
  if (n === 0) throw new Error(`${m.id}'s kept style at ${batch} holds no picture`);
  return {
    what: `${m.id}'s kept style (${batch}) measured against its references: ${PARTS.join(", ")}`,
    arms: 1,
    fixed: n,
    of: "pictures of the kept style",
    chunks: [{ id: "style" }],
    // node runs the harness's own command, from yard/: the batch is named from the repository's root. `--measure`: a
    // failing batch is still a measurement (exit 0), and the gate's bands decide.
    cmd: [process.execPath, "harness/bin/yard.ts", "art", "check", join("..", batch), "--game", m.id, "--parts", PARTS.join(","), "--workers", "{workers}", "--json", "{out}", "--measure"],
    cwd: yard,
    // measure.py reads a picture in well under a second; two thread-seconds a picture is the bill. One worker: a
    // fixed set this small does not wait for a second slot on a machine three runs share.
    chunkThreadSeconds: Math.max(30, 2 * n),
    workers: 1,
    wallBudget: 600,
    combine: fold,
  };
}

export function job(ctx: JobCtx): Record<string, unknown> {
  return styleJob(readManifest(ctx.game), ctx.yard);
}
