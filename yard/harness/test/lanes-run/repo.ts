// A scratch repository whose lanes `yard advance` runs stages in: N2's (a bare remote, a trunk checkout with a small
// `yard/` tree, the four standing lanes), with the real `yard` command linked into the trunk, so a lane's gate runs
// `node harness/bin/yard.ts check` from the lane's own tree as it does on a real machine. Nothing here touches the
// repository the tests run from.

import { mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { StageId } from "../../graph.ts";
import { stageOf } from "../../graph.ts";
import { type LaneConfig, configPath, writeJson } from "../../run/lanes.ts";
import { whereStage } from "../../run/stage.ts";
import { run, scratch, type Scratch } from "../stage/scratch.ts";
import { YARD } from "../toy.ts";

export type LaneRepo = Scratch;

/** A lane repository as plain data, to hand from one thread to another. */
export type LaneData = Pick<Scratch, "root" | "repo" | "remote" | "lanes" | "loopFile" | "game" | "first">;

export const laneData = (s: LaneRepo): LaneData => ({ root: s.root, repo: s.repo, remote: s.remote, lanes: s.lanes, loopFile: s.loopFile, game: s.game, first: s.first });

/** A lane repository another thread made, read back from its data. */
export function adoptLaneRepo(d: LaneData): LaneRepo {
  const s: LaneRepo = {
    ...d,
    procs: [],
    config(patch) {
      const c = JSON.parse(readFileSync(configPath(d.repo), "utf8")) as LaneConfig;
      writeJson(configPath(d.repo), { ...c, ...patch });
    },
    loop(mode) {
      writeFileSync(d.loopFile, mode);
    },
    remove() {
      rmSync(d.root, { recursive: true, force: true });
    },
  };
  return s;
}

export function laneRepo(): LaneRepo {
  const s = scratch();
  symlinkSync(join(YARD, "harness", "bin"), join(s.repo, "yard", "harness", "bin"));
  run(s.repo, ["add", "-A"]);
  run(s.repo, ["commit", "-qm", "the yard command"]);
  run(s.repo, ["push", "-q", "origin", "main"]);
  return s;
}

/** Where a stage's stub work goes in its lane: one file a part, in a path of its first lane. */
export function workPath(game: string, stage: StageId, round: number, part: number): string {
  const sub = { gameplay: "content", graphics: "art", words: "wiki", harness: "content" }[stageOf(stage).lanes[0] ?? "gameplay"];
  return `yard/games/${game}/${sub}/${stage}-r${round}-p${part}.md`;
}

/**
 * What a stub agent does in its lane: it asks where the lane is (`yard stage where`, as its brief says) and writes
 * one file there. A stage with no lane does nothing. Returns the file's path in the lane, or null.
 */
export function workInLane(repo: string, game: string, stage: StageId, round: number, part: number, text = `${stage} round ${round} part ${part}\n`): string | null {
  if (stageOf(stage).lanes.length === 0) return null;
  const folder = whereStage({ repo, game, stage });
  const path = workPath(game, stage, round, part);
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
  return join(folder, path);
}
