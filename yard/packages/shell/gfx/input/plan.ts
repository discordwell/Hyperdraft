// The play plan of the game served (loops/play-plan.ts), as the loop derived it or derived here in Node, and printed:
// which seeds the run specs play and the actions the engine alone took on each (input/play.spec.ts on the desk,
// input/phone-play.touch.spec.ts on a phone).

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const YARD = fileURLToPath(new URL("../../../../", import.meta.url));

/** The file of the play plan the loop derived before the specs (loops/client.ts `withPlan`): a path from yard/, or absolute. */
export const PLAY_PLAN_ENV = "YARD_PLAY_PLAN";

/** The play plan's shape (loops/play-plan.ts `Plan`), as the specs read it. */
export type Tried = { readonly seed: number; readonly firstFight: string; readonly result: string | null; readonly actions: number };
export type Plan = { readonly game: string; readonly player: string; readonly rule: string; readonly tried: readonly Tried[]; readonly runs: readonly (Tried & { readonly keys: readonly string[] })[] };

/** The plan in the file PLAY_PLAN_ENV names, when it is there, parses and is of `game`; else null, and why when one was named. */
function loopPlan(game: string): Plan | null {
  const file = process.env[PLAY_PLAN_ENV];
  if (file === undefined || file === "") return null;
  let plan: Plan;
  try {
    plan = JSON.parse(readFileSync(resolve(YARD, file), "utf8")) as Plan;
  } catch (e) {
    console.log(`play plan: ${PLAY_PLAN_ENV} names ${file}, which does not read as a plan (${e instanceof Error ? e.message : String(e)}): derived here`);
    return null;
  }
  if (plan.game === game) return plan;
  console.log(`play plan: ${PLAY_PLAN_ENV} names ${file}, the plan of ${String(plan.game)} and not of ${game}: derived here`);
  return null;
}

/** The play plan of `game`, derived in Node (loops/play-plan.ts). */
function spawned(game: string): Plan {
  const r = spawnSync(process.execPath, [`${YARD}loops/play-plan.ts`, "--game", game], { cwd: YARD, encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`the play plan of ${game} failed: ${(r.stderr || r.stdout).trim().split("\n").slice(-4).join(" ")}`);
  return JSON.parse(r.stdout.trim().split("\n").at(-1)!) as Plan;
}

/**
 * The play plan of `game`, printed: the one the loop derived before the specs, in the file PLAY_PLAN_ENV names; or, with
 * none of `game`'s there (a spec run by hand), derived here in Node (loops/play-plan.ts), which takes minutes on a game
 * whose runs are long.
 */
export function derivePlan(game: string): Plan {
  const plan = loopPlan(game) ?? spawned(game);
  console.log(`play: ${plan.rule}`);
  console.log(`play: tried ${plan.tried.map((t) => `${t.seed} (first fight ${t.firstFight}, ${t.result ?? "no end"} in ${t.actions})`).join(", ")}`);
  console.log(`play: listed ${plan.runs.length === 0 ? "none" : plan.runs.map((x) => `seed ${x.seed} (${x.actions} actions)`).join(", ")}`);
  return plan;
}
