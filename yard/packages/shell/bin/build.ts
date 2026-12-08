// `pnpm client:build [--game <id>]`: builds the client the game's manifest names (packages/core/src/manifest.ts
// `clientOf`). A client with its own build runs that build where it is, as before the shell (the first game's writes
// its own dist/); a client the shell draws is built by the shell for that game alone, into dist/<id>/.
//
//   node packages/shell/bin/build.ts [--game ID] [--dry-run]     --dry-run prints the command and runs nothing

import { spawnSync } from "node:child_process";
import { join } from "node:path";
import type { Manifest } from "../../core/node/manifest.ts";
import { SHELL, clientOf, gameArg, readManifest } from "../../core/node/manifest.ts";

/** How a game's client is built: in which folder, the command, and the environment it adds. */
export type BuildCommand = { readonly cwd: string; readonly cmd: string; readonly args: readonly string[]; readonly env: Readonly<Record<string, string>>; readonly dist: string };

export function buildCommand(m: Manifest): BuildCommand {
  const c = clientOf(m);
  if (c === null) throw new Error(`${m.id} has no client: yard/games/${m.id}/game.json names none, and pnpm client:build needs one`);
  if (c.kind === "app") return { cwd: join(m.root, c.dir), cmd: "pnpm", args: ["run", "build"], env: {}, dist: join(m.root, c.dist) };
  return { cwd: join(m.root, SHELL), cmd: "pnpm", args: ["run", "build"], env: { YARD_GAME: m.id }, dist: join(m.root, c.dist) };
}

/** The module the shell's build imports as `virtual:yard-game`, absolute; an error for a game the shell does not draw. */
export function shellModule(id: string | undefined): { readonly id: string; readonly module: string } {
  if (id === undefined || id === "") throw new Error("the shell builds one game: name it with YARD_GAME=<id> (pnpm client:build --game <id>)");
  const m = readManifest(id);
  const c = clientOf(m);
  if (c === null) throw new Error(`${id} has no client: yard/games/${id}/game.json names none`);
  if (c.kind !== "shell") throw new Error(`${id}'s client (${c.dir}) has a build of its own; the shell draws a game whose client is a module`);
  return { id, module: join(m.root, c.module) };
}

function main(argv: readonly string[]): number {
  let b: BuildCommand;
  try {
    b = buildCommand(readManifest(gameArg(argv)));
  } catch (e) {
    console.error(`client:build: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
  const shown = `${Object.entries(b.env).map(([k, v]) => `${k}=${v} `).join("")}${b.cmd} ${b.args.join(" ")} (in ${b.cwd}; writes ${b.dist})`;
  if (argv.includes("--dry-run")) {
    console.log(shown);
    return 0;
  }
  console.log(`client:build: ${shown}`);
  return spawnSync(b.cmd, b.args, { cwd: b.cwd, stdio: "inherit", env: { ...process.env, ...b.env } }).status ?? 1;
}

if (import.meta.main) process.exit(main(process.argv.slice(2)));
