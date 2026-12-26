// A scratch clone that asks its origin for whatever it lacks, as the machines that read people's runs have, and an
// origin that will hand over a commit it has on no branch: a stranger's, sent as a pull request.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { run } from "./git.ts";

export type Cloned = {
  readonly clone: string;
  /** The origin's main, as the clone has it; and the stranger's commit, which it has not. */
  readonly ours: string;
  readonly stranger: string;
  /** Commits to the origin's main after the clone was made; returns the commit. */
  later(): string;
  /** Lets `commit` go live after the clone was made: a game's release.json on the origin's main names it. */
  release(commit: string): void;
};

export function cloneBesideStranger(dir: string): Cloned {
  let made = 0;
  const origin = join(dir, "origin");
  const clone = join(dir, "clone");
  mkdirSync(origin, { recursive: true });
  const commit = (file: string, text = file): string => {
    mkdirSync(dirname(join(origin, file)), { recursive: true });
    writeFileSync(join(origin, file), `${text}\n`);
    run(origin, ["add", "-A"]);
    run(origin, ["commit", "-qm", file]);
    return run(origin, ["rev-parse", "HEAD"]).trim();
  };
  run(origin, ["init", "-q"]);
  for (const k of ["uploadpack.allowFilter", "uploadpack.allowAnySHA1InWant"]) run(origin, ["config", k, "true"]);
  const ours = commit("ours");
  run(origin, ["checkout", "-q", "--detach"]);
  const stranger = commit("stranger");
  run(origin, ["update-ref", "refs/pull/1/head", stranger]);
  run(origin, ["checkout", "-q", "main"]);
  run(dir, ["clone", "-q", "--filter=blob:none", `file://${origin}`, clone]);
  return { clone, ours, stranger, later: () => commit("later", `later ${++made}`), release: (c) => void commit("yard/games/stub/release.json", JSON.stringify({ commit: c }, null, 1)) };
}
