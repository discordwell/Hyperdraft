// A shell game's client module loaded in Node, for what reads a game's runs through its own engine (node/replay.ts):
// `pnpm sim:runlog` and `pnpm yard owner-runs`. The module is the browser's (`.tsx`, `import.meta.env`, the shell's
// parts), so it is loaded through vite's module runner with the build's own settings: one React, the manifest's words.
// Its views are never drawn here; only `engine` is read.

import { join } from "node:path";
import type { Manifest } from "../../core/node/manifest.ts";
import { clientOf, gameIds, readManifest } from "../../core/node/manifest.ts";
import type { Engine, GameShape } from "../src/engine.ts";
import type { GameClient } from "../src/game.ts";
import type { SweepFn } from "./sweep-types.ts";
import { yardPack } from "./pack.ts";

/** What a reader takes of a shell game's client module: its id, the namespace its keys live under, and its engine. */
export type ShellClient = { readonly id: string; readonly ns: string; readonly engine: Engine<GameShape> };

const SHELL = join(import.meta.dirname, "..");
const YARD = join(SHELL, "../..");

/** The ids of the games the shell draws (their manifest's client is a module). */
export function shellGameIds(): string[] {
  return gameIds().filter((id) => clientOf(readManifest(id))?.kind === "shell");
}

/** The game's client module (its default export), loaded through vite as the build would; throws for a game the shell does not draw. */
export async function loadShellClient(m: Manifest): Promise<ShellClient> {
  const c = clientOf(m);
  if (c?.kind !== "shell") throw new Error(`${m.id}'s client is not a module the shell draws`);
  const { runnerImport } = await import("vite");
  const module = join(m.root, c.module);
  const r = await runnerImport<{ readonly default: ShellClient }>(module, {
    root: SHELL,
    configFile: false,
    logLevel: "error",
    // As the build (vite.config.ts): the client plays the pack its manifest names.
    plugins: [yardPack(module, m)],
    // As the build (vite.config.ts): one copy of React whoever imports it, and the manifest's words.
    resolve: { dedupe: ["react", "react-dom", "pixi.js"] },
    define: {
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

/** What the generated sweep needs of a game in Node: its client, and the sweep (node/sweep.tsx) in the same module graph. */
export type LoadedSweep = { readonly client: GameClient<GameShape>; readonly sweep: SweepFn };

/**
 * The game's client and the generated sweep (node/sweep.tsx), loaded through vite's module runner as the build would: the
 * client as `virtual:yard-game`, its pack the manifest's, one React for both. `plant`: what the page is opened as, as
 * the build hands it (`import.meta.env.VITE_YARD_PLANT`), for a fixture that draws a planted page (null: as it is).
 */
export async function loadSweep(m: Manifest): Promise<LoadedSweep> {
  const c = clientOf(m);
  if (c?.kind !== "shell") throw new Error(`${m.id}'s client is not a module the shell draws`);
  const { runnerImport } = await import("vite");
  const module = join(m.root, c.module);
  const r = await runnerImport<{ readonly client: GameClient<GameShape>; readonly sweep: SweepFn }>(join(SHELL, "node", "sweep-entry.tsx"), {
    root: SHELL,
    configFile: false,
    logLevel: "error",
    plugins: [{ name: "yard-game", enforce: "pre", resolveId: (id) => (id === "virtual:yard-game" ? module : null) }, yardPack(module, m)],
    resolve: { dedupe: ["react", "react-dom", "pixi.js"] },
    define: {
      "import.meta.env.VITE_YARD_GAME": JSON.stringify(m.id),
      "import.meta.env.VITE_YARD_TITLE": JSON.stringify(m.title),
      "import.meta.env.VITE_YARD_HOOK": JSON.stringify(m.hook ?? null),
    },
    server: { fs: { allow: [YARD] } },
  });
  if (r.module.client.id !== m.id) throw new Error(`${m.id}'s client module says it is ${r.module.client.id}`);
  return { client: r.module.client, sweep: r.module.sweep };
}
