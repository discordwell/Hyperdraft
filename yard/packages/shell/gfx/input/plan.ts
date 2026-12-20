// The play plan of the game served (loops/play-plan.ts), derived in Node and printed: which seeds the run specs play
// and the actions the engine alone took on each (input/play.spec.ts on the desk, input/phone-play.touch.spec.ts on a
// phone).

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const YARD = fileURLToPath(new URL("../../../../", import.meta.url));

/** The play plan's shape (loops/play-plan.ts `Plan`), as the specs read it. */
export type Tried = { readonly seed: number; readonly firstFight: string; readonly result: string | null; readonly actions: number };
export type Plan = { readonly game: string; readonly player: string; readonly rule: string; readonly tried: readonly Tried[]; readonly runs: readonly (Tried & { readonly keys: readonly string[] })[] };

/** The play plan of `game`, derived in Node (loops/play-plan.ts) and printed. */
export function derivePlan(game: string): Plan {
  const r = spawnSync(process.execPath, [`${YARD}loops/play-plan.ts`, "--game", game], { cwd: YARD, encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`the play plan of ${game} failed: ${(r.stderr || r.stdout).trim().split("\n").slice(-4).join(" ")}`);
  const plan = JSON.parse(r.stdout.trim().split("\n").at(-1)!) as Plan;
  console.log(`play: ${plan.rule}`);
  console.log(`play: tried ${plan.tried.map((t) => `${t.seed} (first fight ${t.firstFight}, ${t.result ?? "no end"} in ${t.actions})`).join(", ")}`);
  console.log(`play: listed ${plan.runs.length === 0 ? "none" : plan.runs.map((x) => `seed ${x.seed} (${x.actions} actions)`).join(", ")}`);
  return plan;
}
