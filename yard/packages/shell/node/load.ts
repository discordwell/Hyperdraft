// A shell game's client module loaded in Node, for what reads a game's runs through its own engine (node/replay.ts):
// `pnpm sim:runlog` and `pnpm yard owner-runs`. The module is the browser's (`.tsx`, `import.meta.env`, the shell's
// parts), so it is loaded through vite's module runner with the build's own settings: one React, the manifest's words.
// Its views are never drawn here; only `engine` is read.

import { join } from "node:path";
import type { Manifest } from "../../core/node/manifest.ts";
import { clientOf, gameIds, readManifest } from "../../core/node/manifest.ts";
import type { Engine, GameShape } from "../src/engine.ts";

/** What a reader takes of a shell game's client module: its id and its engine. */
export type ShellClient = { readonly id: string; readonly engine: Engine<GameShape> };

const SHELL = join(import.meta.dirname, "..");
const YARD = join(SHELL, "../..");

/** The ids of the games the shell draws (their manifest's client is a module). */
export function shellGameIds(): string[] {
  return gameIds().filter((id) => clientOf(readManifest(id))?.kind === "shell");
}

/** Whether a run log's header names a game the shell draws: such a run is read through that game's engine. */
export const isShellGame = (name: string): boolean => shellGameIds().includes(name);

/** The game's client module (its default export), loaded through vite as the build would; throws for a game the shell does not draw. */
export async function loadShellClient(m: Manifest): Promise<ShellClient> {
  const c = clientOf(m);
  if (c?.kind !== "shell") throw new Error(`${m.id}'s client is not a module the shell draws`);
  const { runnerImport } = await import("vite");
  const r = await runnerImport<{ readonly default: ShellClient }>(join(m.root, c.module), {
    root: SHELL,
    configFile: false,
    logLevel: "error",
    // As the build (vite.config.ts): one copy of React whoever imports it, and the manifest's words.
    resolve: { dedupe: ["react", "react-dom", "pixi.js"] },
    define: {
      "import.meta.env.VITE_YARD_COMMIT": "null",
      "import.meta.env.VITE_YARD_GAME": JSON.stringify(m.id),
      "import.meta.env.VITE_YARD_TITLE": JSON.stringify(m.title),
      "import.meta.env.VITE_YARD_HOOK": JSON.stringify(m.hook ?? null),
    },
    server: { fs: { allow: [YARD] } },
  });
  const client = r.module.default;
  if (client.id !== m.id) throw new Error(`${m.id}'s client module says it is ${client.id}`);
  return client;
}
