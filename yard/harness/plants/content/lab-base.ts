// Where the planted results of the lab's measures are written for the checks that read them.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { LabTool } from "../../checks/content/lab-result.ts";
import type { Ctx } from "../../checks/types.ts";

/** Writes a result where the checks read it, in a plant's own runs folder, and points the context there. */
export function plantLab(ctx: Ctx, plant: string, tool: LabTool, result: unknown): Ctx {
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "lab", `${tool}.json`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result));
  return { ...ctx, plant, runs };
}
