// The strong player (packages/sim) reads its price tables off the disk, and a page's worker has none. In a worker the build
// makes, what sim asks of Node's file modules is answered by this: a disk with the two tables on it a player can name
// there, the prior and the game's own (sim own-table.ts), read when the build is made.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

const SIM = /[\\/]packages[\\/]sim[\\/]src[\\/]([\w-]+)\.ts$/;
const FILES = "\0yard-worker-files";
/** Where the worker's disk has the repository. */
const AT = "/yard";

/** `yard`: the folder the packages and the games lie in; `game`: the one that is built. */
export function workerFiles(yard: string, game: string): Plugin {
  const kept = ["packages/sim/policy/prior.json", `games/${game}/players/run-policy.json`].filter((f) => existsSync(join(yard, f)));
  return {
    name: "yard-worker-files",
    enforce: "pre",
    resolveId: (id) => (/^node:(?:fs|path|url)$/.test(id) ? FILES : null),
    load: (id) => {
      if (id !== FILES) return null;
      const files = Object.fromEntries(kept.map((f) => [`${AT}/${f}`, JSON.stringify(JSON.parse(readFileSync(join(yard, f), "utf8")))]));
      return `const files = ${JSON.stringify(files)};
export const sep = "/";
export const join = (...parts) => parts.join("/").replace(/\\/+/g, "/");
export const resolve = join;
export const fileURLToPath = (url) => new URL(url).pathname;
export const existsSync = (path) => Object.keys(files).some((f) => f.startsWith(path));
export const readdirSync = (path) => [...new Set(Object.keys(files).filter((f) => f.startsWith(join(path, "/"))).map((f) => f.slice(join(path, "/").length).split("/")[0]))];
export const readFileSync = (path) => {
  if (files[path] === undefined) throw new Error(\`there is no \${path} in a worker\`);
  return files[path];
};`;
    },
    // Where a module of sim's says it lies: on that disk, so what it looks for beside itself is found there.
    transform: (code, id) => {
      const module = SIM.exec(id)?.[1];
      return module === undefined || !code.includes("import.meta.url") ? null : { code: code.replaceAll("import.meta.url", JSON.stringify(`file://${AT}/packages/sim/src/${module}.ts`)), map: null };
    },
  };
}
