// What the art check's built part reads of a built batch (rules.ts `built`): a figure's footing from its model, and its
// poses and its likeness to the other figures from its pictures (built.py). A batch is built when its folder holds the
// record the built route writes, `built.json` (tools/art/built/record.ts).

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { figureScene } from "../built/build.ts";
import { readLook } from "../built/look.ts";
import type { Model } from "../built/model.ts";
import { PALETTE, loadModel } from "../built/model.ts";
import type { BuiltRecord } from "../built/record.ts";
import { RECORD, recordStale } from "../built/record.ts";
import { bounds, footing } from "../built/render.ts";
import { REPO } from "./game.ts";
import type { BuiltFacts } from "./rules.ts";

const PY = join(import.meta.dirname, "built.py");
const PYTHON = process.env["YARD_PYTHON"] ?? "python3";

/** The record beside a batch, or null for a painted batch. */
export function readRecord(dir: string): BuiltRecord | null {
  const f = join(dir, RECORD);
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as BuiltRecord) : null;
}

type FinalsManifest = { readonly stage?: { readonly spritePxPerUnit?: number }; readonly characters?: Readonly<Record<string, { readonly height?: number; readonly poses?: readonly string[] }>> };

/**
 * The facts of a built batch. A figure's footing is read from its model in the style's folder (the record names it,
 * from the repository's root), at the size its idle has in the finals: how far below its feet its lowest cube reaches,
 * which the finals stand on the baseline. The poses and the pairs of figures are measured on the finals (built.py).
 */
export function builtFacts(dir: string, record: BuiltRecord, root: string = REPO): BuiltFacts | { readonly error: string } {
  const models = join(root, record.models);
  if (!existsSync(models)) return { error: `the built style's folder ${record.models} is not in this checkout` };
  // A record older than its models (a build under way, a model renamed or changed since) is a fault, never a throw.
  const stale = recordStale(record, root);
  if (stale !== null) return { error: stale };
  const manFile = join(dir, "manifest.json");
  if (!existsSync(manFile)) return { error: "the batch has no manifest.json (the finals tool writes it)" };
  const man = JSON.parse(readFileSync(manFile, "utf8")) as FinalsManifest;
  const look = readLook(models);
  const palette = existsSync(join(models, PALETTE)) ? readFileSync(join(models, PALETTE), "utf8") : "";
  const cache = new Map<string, Model>();
  const model = (from: string): Model => {
    let m = cache.get(from);
    if (m === undefined) {
      m = loadModel(join(models, from), () => palette);
      cache.set(from, m);
    }
    return m;
  };
  const baseline: { file: string; below: number }[] = [];
  for (const [file, p] of Object.entries(record.pictures)) {
    if (p.pose === null || !p.from.endsWith(".vox")) continue;
    const id = file.split(".")[1]!;
    const entry = man.characters?.[id];
    const perUnit = man.stage?.spritePxPerUnit;
    if (entry?.height === undefined || perUnit === undefined) continue;
    const m = model(p.from);
    if (!m.poses.has(p.pose)) {
      baseline.push({ file, below: Number.NaN });
      continue;
    }
    const idle = bounds(figureScene(m, m.poses.has("idle") ? "idle" : "rest", look, 1, "right"));
    // Final pixels a voxel for this figure: its idle, keyline and all, is its manifest height on the stage.
    const px = (entry.height * perUnit) / (idle.y1 - idle.y0 + 2 * look.keyline.outer);
    baseline.push({ file, below: Math.round(footing(figureScene(m, p.pose, look, px, "right")).below * 100) / 100 });
  }
  const r = spawnSync(PYTHON, ["-I", PY, "read", dir], { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) return { error: `built.py failed: ${(r.stderr ?? "").trim().split("\n").at(-1) ?? r.status}` };
  const px = JSON.parse(r.stdout) as Pick<BuiltFacts, "poses" | "twins">;
  return { figures: Object.keys(man.characters ?? {}).length, baseline, poses: px.poses, twins: px.twins };
}
