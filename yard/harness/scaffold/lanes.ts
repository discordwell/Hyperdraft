// The lanes, when this machine has none (DESIGN 2.3; BUILD.md Y1: "the first launch line needs the lanes made first").
// `yard new` names the folder each game's lanes are made in and writes the config. It makes no worktree: a game's lane
// is made when its first stage that needs one starts (run/game-lanes.ts), sparse, holding the yard and its documents
// and, for the graphics lane, the game's art run, under the disk plan's refusal, and installed. So a game that never
// reaches a lane's stages never pays for that lane, and three games side by side never wait on each other for one.
//
// A machine that has lanes keeps them, whatever they hold.

import { resolve } from "node:path";
import { makeLanes, readConfig, sha } from "../run/lanes.ts";
import { laneLines } from "../run/stage.ts";

export type LanesOut = { readonly ok: boolean; readonly made: boolean; readonly lines: readonly string[] };

/** Whether the machine has lanes for this repository. */
export function hasLanes(repo: string): boolean {
  try {
    readConfig(repo);
    return true;
  } catch {
    return false;
  }
}

/**
 * The lanes: kept when the machine has them; otherwise the config, naming `folder` as where each game's lanes are made.
 * Run again, it keeps the config it wrote. A lane's room is read, and its packages installed, when it is made.
 */
export function ensureLanes(repo: string, o: { readonly folder: string; readonly trunk: string; readonly id: string }): LanesOut {
  if (hasLanes(repo)) return { ok: true, made: false, lines: ["lanes: this machine has them; kept", ...laneLines(repo).map((l) => `  ${l}`)] };
  if (sha(repo, o.trunk) === null) return { ok: false, made: false, lines: [`lanes: no trunk branch '${o.trunk}' to make them at`] };
  const folder = resolve(o.folder);
  makeLanes(repo, folder, { trunk: o.trunk });
  return {
    ok: true,
    made: true,
    lines: [`lanes: none on this machine; each game's lanes are made in ${folder}/<game>/ when its first stage that needs one starts (${o.id}'s first is the words lane, at T1)`, ...laneLines(repo).map((l) => `  ${l}`)],
  };
}
