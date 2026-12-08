// Where the harness's kind of player stands, as `yard new`'s first line says it (DESIGN 4.4): "the player stands at weak
// go; this run will end complete, untuned". It never refuses. The go line is read once, on the anchor, by the check
// `players.go` (BUILD.md Q4b); its verdict is recorded in a run's verdict files. Until a verdict exists, nothing stands
// at go, and a run started now ends "complete, untuned" unless the players' units land before its tuning.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PLAYER_CHECKS } from "../graph.ts";

export type Standing = { readonly at: "go" | "weak go" | "no-go" | "not read"; readonly line: string };

type Found = { readonly state: string; readonly evidence: string; readonly at: string; readonly game: string };

/** The latest `players.go` verdict in any run's verdict files under `runs`. */
function lastGoVerdict(runs: string): Found | null {
  let last: Found | null = null;
  if (!existsSync(runs)) return null;
  for (const game of readdirSync(runs)) {
    const dir = join(runs, game, "verdicts");
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
      try {
        const file = JSON.parse(readFileSync(join(dir, f), "utf8")) as { at?: string; verdicts?: { check?: string; state?: string; evidence?: string }[] };
        for (const v of file.verdicts ?? [])
          if (v.check === PLAYER_CHECKS.goLine && typeof file.at === "string" && (last === null || file.at > last.at)) last = { state: v.state ?? "", evidence: v.evidence ?? "", at: file.at, game };
      } catch {
        // a file being written
      }
    }
  }
  return last;
}

/** The first line of `yard new`. `registered`: whether a `players.go` check is in the registry. */
export function standing(runs: string, registered: boolean): Standing {
  const untuned = "this run will end complete, untuned";
  if (!registered)
    return { at: "not read", line: `The player stands nowhere yet: no go line has been read (the check ${PLAYER_CHECKS.goLine}, BUILD.md Q4b, is not built); ${untuned} unless the players' units land first.` };
  const v = lastGoVerdict(runs);
  if (v === null) return { at: "not read", line: `The player stands nowhere yet: ${PLAYER_CHECKS.goLine} is registered but has never been read; ${untuned} unless it reads go first.` };
  if (v.state === "pass") return { at: "go", line: `The player stands at go (${PLAYER_CHECKS.goLine} on ${v.game}, ${v.at}): tuning opens when this run reaches it.` };
  // A verdict short of go says which: weak go passes C3 over the shipped expert, no-go fails it (4.4).
  const at = /no-go/i.test(v.evidence) ? "no-go" : "weak go";
  return { at, line: `The player stands at ${at} (${PLAYER_CHECKS.goLine} on ${v.game}, ${v.at}); ${untuned}.` };
}
