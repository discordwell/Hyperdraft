// The example style's miner and prowler (built/example) built for the art check's test, with the finals of a folder of models
// alone. Kept under the OS's temporary folder, so another run renders only what changed.

import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { MODELS_ONLY, buildStyle } from "./build.ts";
import { REPO } from "../check/game.ts";

export const EXAMPLE = join(import.meta.dirname, "example");

/** Builds the two and returns their finals folder. */
export async function exampleBatch(): Promise<string> {
  const at = join(tmpdir(), "yard-built-plants", "clean"), models = join(at, "models"), out = join(at, "final", "plant");
  rmSync(models, { recursive: true, force: true });
  mkdirSync(join(models, "figures"), { recursive: true });
  for (const f of ["look.json", "palette.vox", "figures/miner.vox", "figures/prowler.vox"]) cpSync(join(EXAMPLE, f), join(models, f));
  await buildStyle({ m: { id: "plant", root: REPO } as unknown as Manifest, style: "plant", dir: models, raw: join(at, "raw", "plant"), out, table: MODELS_ONLY });
  if (!existsSync(join(out, "manifest.json"))) throw new Error("the example batch wrote no manifest");
  return out;
}
