// Each game's lanes (DESIGN 2.3), made when the game's first stage that needs one starts, never all at once.
//
// A lane a game lacks is taken from the spares when one is there (a shared lane that was free when the shared four were
// adopted), or made beside the game's other lanes at `<folder>/<game>/<lane>`: sparse, holding `yard/` and
// `docs/yard/`, the graphics lane the game's art run too, refused with nothing made when the volume does not hold it and
// the floor (run/disk.ts), and installed from its lockfile (lanes.ts `installIfStale`, T1-lane-deps). The record is
// written under the lanes lock, so two games' advances never take one spare or make one folder at once.

import { existsSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { Lane } from "../graph.ts";
import { artFolder } from "../scaffold/scaffold.ts";
import { LANE_PATHS, type Volume, bytesText, duBytes, makeSparseLane, setLaneCones } from "./disk.ts";
import type { Fault } from "./guard.ts";
import { clientImports } from "./play-copy.ts";
import * as L from "./lanes.ts";

/** What a game's lane holds checked out: the yard and its documents, and for the graphics lane the game's art run. */
export const conesOf = (game: string, lane: Lane): readonly string[] => (lane === "graphics" ? [...LANE_PATHS, artFolder(game)] : LANE_PATHS);

/**
 * What a game's own client draws from, where every lane must hold it: the kept style's finals
 * (`<art run>/final/<style>`), for a game whose manifest names a style and that has a client of its own
 * (`yard/games/<game>/client`). The page checks import that client at every stage's gate, and the client imports its
 * finals' manifest: in the gameplay lane, which holds no art run, both checks threw "Failed to load url
 * .../final/voxel/manifest.json" and the second game's rules stage failed its gate on nothing else (A1 round 1,
 * 2026-12-12; ask A1-page-art). The finals are small beside the art run's jobs and drafts, which stay the graphics
 * lane's. Read from the checkout itself; none for a game with no style kept or no client of its own.
 */
export function drawnFrom(worktree: string, game: string): readonly string[] {
  const file = join(worktree, "yard", "games", game, "game.json");
  if (!existsSync(file) || !existsSync(join(worktree, "yard", "games", game, "client"))) return [];
  try {
    const art = (JSON.parse(readFileSync(file, "utf8")) as { art?: { run?: unknown; style?: unknown } }).art;
    return typeof art?.run === "string" && typeof art.style === "string" ? [`${art.run}/final/${art.style}`] : [];
  } catch {
    return [];
  }
}

/**
 * The folders outside the yard and its documents that a game's client imports (play-copy.ts `clientImports`), read from
 * the checkout's own files: a lane holds them too, so the stage before a stop builds its play copy and every gate's page
 * checks load the client. The HU check's planted client imported a palette and a font folder of its own; the graphics
 * lane held neither, and the slice's end merged with no copy, named only then (2026-12-11, its "Not held" 1).
 */
export const importedBy = (worktree: string, game: string): readonly string[] => clientImports(worktree, game).outside;

/** Where a game's lane is made: `<folder>/<game>/<lane>`. */
export const laneFolder = (c: Pick<L.LaneConfig, "folder">, game: string, lane: Lane): string => join(c.folder, game, lane);

/**
 * Adds to a lane's checkout the cones its game's lane holds and it lacks; it never takes one away. A lane adopted where
 * it stood keeps the cones it was made with: the shared graphics lane held the second game's art run, and the third
 * game's style stage, holding it, wrote its own art run there, which git does not add outside the cones (the HM check,
 * 2026-12-10). Every lane holds what the game's own client draws from (`drawnFrom`) and imports (`importedBy`). Null, or the fault when the volume
 * does not hold what it adds. A lane that is not sparse holds all.
 */
export function holdCones(worktree: string, game: string, lane: Lane, o: { readonly volume?: Volume } = {}): Fault | null {
  const now = L.gitTry(worktree, ["sparse-checkout", "list"]).out.split("\n").filter(Boolean);
  const held = (c: string): boolean => now.some((n) => c === n || c.startsWith(`${n}/`));
  const lacks = now.length === 0 ? [] : [...new Set([...conesOf(game, lane), ...drawnFrom(worktree, game), ...importedBy(worktree, game)])].filter((c) => !held(c));
  if (lacks.length === 0) return null;
  const fit = setLaneCones(worktree, [...now, ...lacks], o.volume ? { volume: o.volume } : {});
  return fit.ok ? null : { code: "lane.disk", path: `${game}:${lane}`, message: `${game}'s ${lane} lane cannot check out ${lacks.join(", ")}: ${fit.lines.join("; ")}` };
}

export type Ensured = { readonly record: L.LaneRecord | null; readonly lines: readonly string[]; readonly fault: Fault | null };

const isWorktree = (repo: string, path: string): boolean => existsSync(path) && L.worktrees(repo).some((w) => w.path === realpathSync(path));

/**
 * The game's lane of this kind: the one it has, or a spare taken, or one made. A lane taken or made is installed. A
 * held lane whose folder is gone is a fault (`lane.missing`): its stage's work was there. A free lane whose folder is
 * gone holds nothing of any stage, so its record goes and the lane is taken or made again (the HM check, 2026-12-10:
 * with a free lane's folder removed by hand, every later stage of its game was refused and no command made it again).
 * `volume`: a test's made-up one.
 */
export function ensureLane(repo: string, game: string, lane: Lane, o: { readonly volume?: Volume } = {}): Ensured {
  const had = L.readRecord(repo, game, lane);
  if (had?.state === "held" && !existsSync(had.worktree)) return { record: had, lines: [], fault: { code: "lane.missing", path: `${game}:${lane}`, message: `${game}'s ${lane} lane's worktree is gone (${had.worktree}) while its stage ${had.stage} holds it; its record stays until the worktree is back` } };
  if (had !== null && existsSync(had.worktree)) return { record: had, lines: [], fault: null };
  const c = L.readConfig(repo);
  const gone: string[] = [];
  const got = L.underLanesLock(repo, (): { readonly how: "had" | "spare" | "found" | "made"; readonly record: L.LaneRecord; readonly was?: L.Spare } | { readonly fault: Fault } => {
    L.adoptHeld(repo);
    const again = L.readRecord(repo, game, lane);
    if (again !== null && again.state === "free" && !existsSync(again.worktree)) {
      L.gitTry(repo, ["worktree", "remove", again.worktree]);
      rmSync(L.recordPath(repo, game, lane), { force: true });
      gone.push(`${game}'s ${lane} lane's worktree was gone (${again.worktree}), and the lane held no stage: its record is dropped, and the lane is taken again`);
    } else if (again !== null) return { how: "had", record: again };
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
  if ("fault" in got) return { record: null, lines: gone, fault: got.fault };
  const lines: string[] = [...gone];
  const wt = got.record.worktree;
  if (got.how === "spare") {
    lines.push(`${game}'s ${lane} lane is the spare that was the shared ${got.was!.lane} lane (${wt})`);
  } else if (got.how !== "had") lines.push(`${game}'s ${lane} lane is made: ${bytesText(duBytes(wt))} checked out, sparse (${conesOf(game, lane).join(", ")}) (${wt})`);
  const installed = L.installIfStale(c, wt, `${game} ${lane}`);
  if (installed.fault !== null) return { record: got.record, lines, fault: installed.fault };
  if (installed.line !== null) lines.push(installed.line);
  return { record: got.record, lines, fault: null };
}
