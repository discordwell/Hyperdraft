// Which measuring jobs run where now (harness unit HY, gap 1c). Three jobs sent to the second machine at once ran slower
// there than one here (2026-12-14), for nothing counted the jobs already on a machine. Each `yard job` keeps one file
// for its life beside the machines file (`jobs-at/<place>/<pid>.json`, outside the repository: it names this machine's
// folders), so a job counts what runs on each machine before it picks one. A file whose process is gone counts nothing.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { machinesFile } from "./machines.ts";

/** One running job: its process, its game and stage, and its result file (which its command names). */
export type JobAt = { readonly pid: number; readonly game: string; readonly stage: string; readonly out: string; readonly started: string };

const placeDir = (repo: string, place: string): string => join(dirname(machinesFile(repo)), "jobs-at", place);

/** Whether `j`'s process still runs this job: its id is alive and its command names its result file. */
function alive(j: JobAt): boolean {
  if (j.pid <= 1) return false;
  try {
    process.kill(j.pid, 0);
  } catch {
    return false;
  }
  const r = spawnSync("ps", ["-ww", "-o", "command=", "-p", String(j.pid)], { cwd: "/", encoding: "utf8" });
  return (r.stdout ?? "").includes(j.out);
}

/** The jobs running at `place` ("here" or a machine's name) now; a file left by a gone process is removed. */
export function runningAt(repo: string, place: string): readonly JobAt[] {
  const dir = placeDir(repo, place);
  if (!existsSync(dir)) return [];
  const out: JobAt[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    let j: JobAt;
    try {
      j = JSON.parse(readFileSync(join(dir, f), "utf8")) as JobAt;
    } catch {
      continue;
    }
    if (alive(j)) out.push(j);
    else rmSync(join(dir, f), { force: true });
  }
  return out;
}

/** Records this process's job at `place` for its life; returns what removes it. */
export function holdPlace(repo: string, place: string, j: Omit<JobAt, "pid" | "started">): () => void {
  const dir = placeDir(repo, place);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${process.pid}.json`);
  writeFileSync(file, `${JSON.stringify({ pid: process.pid, ...j, started: new Date().toISOString() } satisfies JobAt)}\n`);
  return () => rmSync(file, { force: true });
}
