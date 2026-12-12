// Makes the strength measure's result for a gate that found it missing or stale (`bold.far-stronger`): the measure's
// own command, on the check's slots of the worker lock, writing where the check reads. Its log is kept beside the result.

import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Ctx } from "../types.ts";
import { strengthPath } from "./strength-result.ts";

export async function makeStrength(ctx: Ctx): Promise<void> {
  const out = strengthPath(ctx);
  mkdirSync(dirname(out), { recursive: true });
  const argv = [join(ctx.root, "packages", "discover", "bin", "strength.ts"), "--game", ctx.gameId, "--workers", String(Math.max(1, ctx.workers)), "--out", out];
  const run = spawnSync(process.execPath, argv, { cwd: ctx.root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(out.replace(/\.json$/, ".log"), `${new Date().toISOString()} node ${argv.join(" ")}\nexit ${run.status}\n${run.stdout ?? ""}${run.stderr ?? ""}`);
}

/** Makes the strength measure at the tiers a run reaches (`pnpm discover:tiers`), as the strength measure is made. */
export async function makeTiers(ctx: Ctx): Promise<void> {
  const { tiersPath } = await import("./strength-result.ts");
  const out = tiersPath(ctx);
  mkdirSync(dirname(out), { recursive: true });
  const argv = [join(ctx.root, "packages", "discover", "bin", "tiers.ts"), "--game", ctx.gameId, "--workers", String(Math.max(1, ctx.workers)), "--out", out];
  const run = spawnSync(process.execPath, argv, { cwd: ctx.root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  writeFileSync(out.replace(/\.json$/, ".log"), `${new Date().toISOString()} node ${argv.join(" ")}\nexit ${run.status}\n${run.stdout ?? ""}${run.stderr ?? ""}`);
}
