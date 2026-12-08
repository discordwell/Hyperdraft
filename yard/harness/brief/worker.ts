// Where the operator's rules for every agent live: pstack's `worker.md`, in the poteto-mode skill's folder. Every
// brief opens with its first line, and every agent's prompt starts with it. The path is the machine's, so it is
// looked up, never written into the repository: `YARD_WORKER_MD` (the file or its folder), else the newest pstack in
// the plugin cache.

import { existsSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const newest = (versions: readonly string[]): string | undefined =>
  [...versions].sort((a, b) => {
    const pa = a.split(".").map(Number);
    const pb = b.split(".").map(Number);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
    return 0;
  }).at(-1);

/** The folder that holds worker.md, absolute. Throws when there is none: a brief cannot open without it. */
export function workerFolder(env = process.env, home = homedir()): string {
  const given = env["YARD_WORKER_MD"];
  if (given) {
    const folder = given.endsWith("worker.md") ? join(given, "..") : given;
    if (!existsSync(join(folder, "worker.md"))) throw new Error(`YARD_WORKER_MD=${given}: no worker.md there`);
    return folder;
  }
  const cache = join(home, ".claude", "plugins", "cache");
  if (existsSync(cache)) {
    for (const market of readdirSync(cache)) {
      const pstack = join(cache, market, "pstack");
      if (!existsSync(pstack) || !statSync(pstack).isDirectory()) continue;
      const v = newest(readdirSync(pstack).filter((d) => /^\d+(\.\d+)*$/.test(d) && existsSync(join(pstack, d, "skills", "poteto-mode", "worker.md"))));
      if (v) return join(pstack, v, "skills", "poteto-mode");
    }
  }
  throw new Error("no worker.md: install pstack, or set YARD_WORKER_MD to the folder that holds it");
}

/** The same folder as a brief writes it: under the home folder as `~`, so no account name reaches the repository. */
export const homeRelative = (path: string, home = homedir()): string => (path.startsWith(`${home}/`) ? `~/${path.slice(home.length + 1)}` : path);
