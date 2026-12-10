// A built batch with one defect in it, for the art check's built plants (harness/plants/art/built-*.plant.ts) and its
// tests: the example style's miner and prowler (built/example), copied, changed by `edit`, and built with the finals of a
// folder of models alone. Kept under the OS's temporary folder by name, so a plant run again renders only what changed.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { MODELS_ONLY, buildStyle } from "./build.ts";
import { REPO } from "../check/game.ts";

export const EXAMPLE = join(import.meta.dirname, "example");

/** Builds the planted batch and returns its finals folder; `after` changes the models once it is built. */
export async function plantedBatch(name: string, edit: (models: string) => void, after?: (models: string) => void): Promise<string> {
  const at = join(tmpdir(), "yard-built-plants", name);
  const models = join(at, "models");
  rmSync(models, { recursive: true, force: true });
  mkdirSync(join(models, "figures"), { recursive: true });
  for (const f of ["look.json", "palette.vox", "figures/miner.vox", "figures/prowler.vox"]) cpSync(join(EXAMPLE, f), join(models, f));
  edit(models);
  const m = { id: "plant", root: REPO } as unknown as Manifest;
  const out = join(at, "final", "plant");
  await buildStyle({ m, style: "plant", dir: models, raw: join(at, "raw", "plant"), out, table: MODELS_ONLY });
  if (!existsSync(join(out, "manifest.json"))) throw new Error(`the planted batch ${name} wrote no manifest`);
  after?.(models);
  return out;
}

/** Writes a file of the planted folder. */
export const write = (models: string, file: string, text: string): void => writeFileSync(join(models, file), text);
