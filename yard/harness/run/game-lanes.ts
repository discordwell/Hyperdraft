// Each game's lanes (DESIGN 2.3), made when the game's first stage that needs one starts, never all at once.
//
// A lane a game lacks is taken from the spares when one is there (a shared lane that was free when the shared four were
// adopted), or made beside the game's other lanes at `<folder>/<game>/<lane>`: sparse, holding `yard/` and
// `docs/yard/`, the graphics lane the game's art run too, refused with nothing made when the volume does not hold it and
// the floor (run/disk.ts), and installed from its lockfile (lanes.ts `installIfStale`, T1-lane-deps). The record is
// written under the lanes lock, so two games' advances never take one spare or make one folder at once.

import { existsSync, realpathSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { Lane } from "../graph.ts";
import { artFolder } from "../scaffold/scaffold.ts";
import { LANE_PATHS, type Volume, bytesText, duBytes, makeSparseLane, setLaneCones } from "./disk.ts";
import type { Fault } from "./guard.ts";
import * as L from "./lanes.ts";

/** What a game's lane holds checked out: the yard and its documents, and for the graphics lane the game's art run. */
export const conesOf = (game: string, lane: Lane): readonly string[] => (lane === "graphics" ? [...LANE_PATHS, artFolder(game)] : LANE_PATHS);

/** Where a game's lane is made: `<folder>/<game>/<lane>`. */
export const laneFolder = (c: Pick<L.LaneConfig, "folder">, game: string, lane: Lane): string => join(c.folder, game, lane);

export type Ensured = { readonly record: L.LaneRecord | null; readonly lines: readonly string[]; readonly fault: Fault | null };

const isWorktree = (repo: string, path: string): boolean => existsSync(path) && L.worktrees(repo).some((w) => w.path === realpathSync(path));

/**
 * The game's lane of this kind: the one it has, or a spare taken, or one made. A lane taken or made is installed. A
 * lane the game has whose folder is gone is a fault (`lane.missing`), never made again over its record. `volume`: a
 * test's made-up one.
 */
export function ensureLane(repo: string, game: string, lane: Lane, o: { readonly volume?: Volume } = {}): Ensured {
  const had = L.readRecord(repo, game, lane);
  if (had !== null) return { record: had, lines: [], fault: existsSync(had.worktree) ? null : { code: "lane.missing", path: `${game}:${lane}`, message: `${game}'s ${lane} lane's worktree is gone (${had.worktree}); its record stays until the worktree is back` } };
  const c = L.readConfig(repo);
  const got = L.underLanesLock(repo, (): { readonly how: "had" | "spare" | "found" | "made"; readonly record: L.LaneRecord; readonly was?: L.Spare } | { readonly fault: Fault } => {
    L.adoptHeld(repo);
    const again = L.readRecord(repo, game, lane);
    if (again !== null) return { how: "had", record: again };
    const free = L.spares(repo).filter((s) => existsSync(s.worktree));
    const spare = free.find((s) => s.lane === lane) ?? free[0];
    if (spare !== undefined) {
      // A spare holds another lane's cones: it takes this lane's (the graphics lane adds the game's art run) before it
      // is the game's, so a spare that cannot stays a spare.
      const fit = setLaneCones(spare.worktree, conesOf(game, lane), o.volume ? { volume: o.volume } : {});
      if (!fit.ok) return { fault: { code: "lane.disk", path: `${game}:${lane}`, message: `${game}'s ${lane} lane, taken from the spares, cannot check out what it needs: ${fit.lines.join("; ")}` } };
      const record: L.Free = { state: "free", lane, game, worktree: spare.worktree, last: null };
      L.writeJson(L.recordPath(repo, game, lane), record);
      rmSync(L.sparePath(repo, spare.name), { force: true });
      return { how: "spare", record, was: spare };
    }
    const path = laneFolder(c, game, lane);
    if (existsSync(path) && !isWorktree(repo, path)) return { fault: { code: "lane.folder", path, message: `${game}'s ${lane} lane would be made here, and the folder holds something that is not a worktree of this repository` } };
    // A worktree there with no record is one a killed start made: it is the lane.
    const make = !existsSync(path);
    if (make) {
      const trunk = L.sha(repo, c.trunk);
      if (trunk === null) throw new Error(`no trunk branch '${c.trunk}'`);
      const fit = makeSparseLane(repo, path, trunk, { cones: conesOf(game, lane), ...(o.volume ? { volume: o.volume } : {}) });
      if (!fit.ok) return { fault: { code: "lane.disk", path: `${game}:${lane}`, message: `${game}'s ${lane} lane is not made: ${fit.lines.join("; ")}` } };
    }
    const record: L.Free = { state: "free", lane, game, worktree: realpathSync(path), last: null };
    L.writeJson(L.recordPath(repo, game, lane), record);
    return { how: make ? "made" : "found", record };
  });
  if ("fault" in got) return { record: null, lines: [], fault: got.fault };
  const lines: string[] = [];
  const wt = got.record.worktree;
  if (got.how === "spare") {
    lines.push(`${game}'s ${lane} lane is the spare that was the shared ${got.was!.lane} lane (${wt})`);
  } else if (got.how !== "had") lines.push(`${game}'s ${lane} lane is made: ${bytesText(duBytes(wt))} checked out, sparse (${conesOf(game, lane).join(", ")}) (${wt})`);
  const installed = L.installIfStale(c, wt, `${game} ${lane}`);
  if (installed.fault !== null) return { record: got.record, lines, fault: installed.fault };
  if (installed.line !== null) lines.push(installed.line);
  return { record: got.record, lines, fault: null };
}
