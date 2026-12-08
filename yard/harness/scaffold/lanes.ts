// The lanes, when this machine has none (DESIGN 2.3; BUILD.md Y1: "the first launch line needs the lanes made first").
// `pnpm yard stage lanes --make` makes four full checkouts. A full checkout of this repository carries every tracked
// picture of every project, smudged out of Git LFS, so `yard new` makes the four lanes sparse instead, each holding the
// yard and its documents, and the graphics lane the new game's art run too (run/disk.ts's cones; the disk plan counts
// the art run in one lane), under the disk plan's refusal, and then writes the same config `stage lanes --make` writes.
// Each lane gets its modules: `stage end` runs the lane's loop in it.
//
// A machine that has lanes keeps them, whatever they hold.

import { spawnSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { LANE_PATHS, type Volume, bytesText, duBytes, makeSparseLane } from "../run/disk.ts";
import type { Lane } from "../graph.ts";
import { LANES, makeLanes, readConfig, sha, worktrees } from "../run/lanes.ts";
import { laneLines } from "../run/stage.ts";
import { artFolder } from "./scaffold.ts";

export type LanesOut = { readonly ok: boolean; readonly made: boolean; readonly lines: readonly string[] };

/** Installs a lane's modules from the store, as the trunk's lock has them. Replaceable in tests. */
export type Install = (yardDir: string) => { readonly ok: boolean; readonly out: string };

export const pnpmInstall: Install = (yardDir) => {
  const r = spawnSync("pnpm", ["install", "--offline", "--frozen-lockfile"], { cwd: yardDir, encoding: "utf8", timeout: 10 * 60_000 });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}${r.error ? String(r.error) : ""}` };
};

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
 * The lanes: kept when the machine has them; otherwise made sparse under `folder`, at the trunk, refused (nothing made
 * further) when the volume does not hold a lane and the floor. Run again after a refusal, it keeps the lanes made.
 */
export function ensureLanes(repo: string, o: { readonly folder: string; readonly trunk: string; readonly id: string; readonly volume?: Volume; readonly modules?: number; readonly install?: Install }): LanesOut {
  if (hasLanes(repo)) return { ok: true, made: false, lines: ["lanes: this machine has them; kept", ...laneLines(repo).map((l) => `  ${l}`)] };
  const rev = sha(repo, o.trunk);
  if (rev === null) return { ok: false, made: false, lines: [`lanes: no trunk branch '${o.trunk}' to make them at`] };
  const folder = resolve(o.folder);
  const cones = (lane: Lane): readonly string[] => (lane === "graphics" ? [...LANE_PATHS, artFolder(o.id)] : LANE_PATHS);
  const lines: string[] = [`lanes: none on this machine; making four sparse lanes in ${folder}, each holding ${LANE_PATHS.join(", ")}, and the graphics lane ${artFolder(o.id)} too`];
  for (const lane of LANES) {
    const path = join(folder, lane);
    if (existsSync(path) && worktrees(repo).some((w) => w.path === realpathSync(path))) continue;
    const fit = makeSparseLane(repo, path, rev, { cones: cones(lane), ...(o.volume ? { volume: o.volume } : {}), ...(o.modules !== undefined ? { modules: o.modules } : {}) });
    if (!fit.ok) return { ok: false, made: false, lines: [...lines, ...fit.lines.map((l) => `  ${lane}: ${l}`)] };
  }
  makeLanes(repo, folder, { trunk: o.trunk });
  const install = o.install ?? pnpmInstall;
  for (const lane of LANES) {
    const yard = join(folder, lane, "yard");
    if (!existsSync(yard)) continue;
    const r = install(yard);
    if (!r.ok) return { ok: false, made: true, lines: [...lines, `  ${lane}: its modules did not install: ${r.out.trim().split("\n").slice(-3).join(" ")}`] };
    lines.push(`  ${lane}: ${bytesText(duBytes(join(folder, lane)))} on disk, modules included (counted whole: pnpm clones from its store)`);
  }
  lines.push(...laneLines(repo).map((l) => `  ${l}`));
  return { ok: true, made: true, lines };
}
