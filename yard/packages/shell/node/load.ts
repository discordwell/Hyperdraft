// A shell game's client module loaded in Node, for what reads a game's runs through its own engine (node/replay.ts):
// `pnpm sim:runlog` and `pnpm yard owner-runs`. The module is the browser's (`.tsx`, `import.meta.env`, the shell's
// parts), so it is loaded through vite's module runner with the build's own settings: one React, the manifest's words.
// Its views are never drawn here; only `engine` is read.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import type { Manifest } from "../../core/node/manifest.ts";
import { clientOf, gameIds, readManifest } from "../../core/node/manifest.ts";
import type { Engine, GameShape } from "../src/engine.ts";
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
  return (await importShellClient(m)).client;
}

/**
 * As `loadShellClient`, with the part the client makes its drawings with already here (game.ts `ArtTable.part`): vite's
 * runner imports nothing more once it has given its module, so a part fetched later never comes and every drawing is empty.
 */
export async function loadDrawingClient(m: Manifest): Promise<ShellClient> {
  return (await importShellClient(m, true)).client;
}

/**
 * A style sheet the client imports, as text where it asks for that (`?inline`) and as nothing otherwise. Vite's runner cannot
 * read one: its own reader of sheets is set up as a server starts, which none does here. Regression (2026-12-24): a game that
 * named a file through the module that writes its frame's page lost its title before the script by that page's sheet.
 */
const sheets: Plugin = {
  name: "yard-client-sheets",
  enforce: "pre",
  async resolveId(id, importer) {
    const [, file, query = ""] = /^([^?]+\.css)(\?.*)?$/.exec(id) ?? [];
    if (file === undefined || /[?&](?:url|raw|worker)\b/.test(query)) return null;
    const at = await this.resolve(file, importer, { skipSelf: true });
    // Named so that vite takes it for a script and not for a sheet.
    return at === null ? null : `\0yard-sheet:${/[?&]inline\b/.test(query) ? "text" : "none"}:${at.id};`;
  },
  load(id) {
    const [, as, file] = /^\0yard-sheet:(text|none):(.*);$/.exec(id) ?? [];
    return file === undefined ? null : `export default ${JSON.stringify(as === "text" ? readFileSync(file, "utf8") : "")};`;
  },
};

/** Vite's settings as the build has them (vite.config.ts): the pack the manifest names for `module`, one copy of React whoever imports it, and the manifest's words. */
const asBuilt = (m: Manifest, module: string, before: readonly Plugin[] = [], after: readonly Plugin[] = []) => ({
  root: SHELL,
  configFile: false as const,
  logLevel: "error" as const,
  plugins: [...before, sheets, yardPack(module, m), ...after],
  resolve: { dedupe: ["react", "react-dom", "pixi.js", "three"] },
  define: {
    "import.meta.env.VITE_YARD_GAME": JSON.stringify(m.id),
    "import.meta.env.VITE_YARD_TITLE": JSON.stringify(m.title),
    "import.meta.env.VITE_YARD_HOOK": JSON.stringify(m.hook ?? null),
  },
  server: { fs: { allow: [YARD] } },
});

/**
 * One module of a game's client (`module`, an absolute path), loaded as the build would load it and without the client: what
 * draws its cards for the wiki, in a second where the client takes many; and the files it was loaded from (`filesOf`).
 */
export async function loadClientPart<T>(m: Manifest, module: string): Promise<{ readonly part: T; readonly files: readonly string[] }> {
  const { runnerImport } = await import("vite");
  const r = await runnerImport<T>(module, asBuilt(m, module));
  return { part: r.module, files: filesOf(module, r.dependencies) };
}

/** The files a module was loaded from: itself and every module it imports that vite loaded (a package's own, which vite leaves to Node, are not among them). */
const filesOf = (module: string, dependencies: readonly (string | null)[]): readonly string[] => [module, ...dependencies.filter((f): f is string => f !== null && f !== "")];

/** The id a client is loaded under with its drawings' part (`loadDrawingClient`). */
const DRAWS = "virtual:yard-client-draws";

/**
 * The game's client module as `loadShellClient` loads it, and the files it was loaded from (`filesOf`).
 */
async function importShellClient(m: Manifest, draws = false): Promise<{ readonly client: ShellClient; readonly files: readonly string[] }> {
  const c = clientOf(m);
  if (c?.kind !== "shell") throw new Error(`${m.id}'s client is not a module the shell draws`);
  const { runnerImport } = await import("vite");
  const module = join(m.root, c.module);
  const entry = {
    name: "yard-client-draws",
    enforce: "pre" as const,
    resolveId: (id: string) => (id === DRAWS ? `\0${DRAWS}` : null),
    load: (id: string) => (id === `\0${DRAWS}` ? `import client from ${JSON.stringify(module)};\nawait client.art.part?.want();\nexport default client;\n` : null),
  };
  const r = await runnerImport<{ readonly default: ShellClient }>(draws ? DRAWS : module, asBuilt(m, module, draws ? [entry] : []));
  const client = r.module.default;
  if (client.id !== m.id) throw new Error(`${m.id}'s client module says it is ${client.id}`);
  return { client, files: filesOf(module, r.dependencies) };
}

/**
 * The forms a shell game's client is drawn in, by name as it lists them (game.ts `GameClient.forms`, the desk alone
 * when it names none): what decides whether the graphics loop and the integration play it on a phone too
 * (loops/client.ts `phoneRun`) and the smallest window the site's shelf says it fits (harness/cmd/shelf-build.ts).
 * Names, not the shell's `Form`: the layout module reads the DOM's types, and a game's node-only tests load this file.
 */
export async function formsOf(m: Manifest): Promise<readonly string[]> {
  return (await formsRead(m)).forms;
}

/**
 * The forms as `formsOf` reads them, and the files the client was loaded from (`importShellClient`): what a reader
 * keeping the forms between runs holds them to (loops/client.ts `phoneOf`), since loading the client costs seconds.
 */
export async function formsRead(m: Manifest): Promise<{ readonly forms: readonly string[]; readonly files: readonly string[] }> {
  const { client, files } = await importShellClient(m);
  return { forms: (client as ShellClient & { readonly forms?: readonly string[] }).forms ?? ["desk"], files };
}

/** The id a client and a module of the caller's are loaded under together (`loadClientWith`). */
const WITH = "virtual:yard-client-with";

/**
 * The game's client module and another module (`other`, an absolute path), loaded through vite's module runner in one
 * module graph, as the build would load the client: its pack the manifest's, one React for both, the manifest's words,
 * and the pages it draws behind the title here (game.ts `Views.part`; vite's runner imports nothing more afterwards).
 * What reads a game's pages in Node (the harness's page checks, which draw them through the shell's own Page) takes the
 * client and its own module from here, so the two share one React. `C`: the client's type as the caller reads it (the
 * whole `GameClient` needs the DOM's types, which a Node project of the loader's has not). `plugins`: vite's, for a
 * reader that marks the modules as they load. `late`: the pictures the client fetches behind its title (game.ts
 * `art.part`) are here with it: afterwards nothing more can be fetched, and a page that waits for it would be drawn empty (2026-12-23: a
 * game's pages held no mark at all). The title drawn into a built page (node/early.ts) goes without: it would carry every
 * late picture as text. It has `named` in their place: the files its run's first page needs (game.ts `GameClient.firstFiles`).
 */
export async function loadClientWith<T, C extends ShellClient = ShellClient, A = never>(m: Manifest, other: string, also?: string, plugins: readonly Plugin[] = [], late = true): Promise<{ readonly client: C; readonly other: T; readonly also: A | null; readonly named: readonly string[] }> {
  const c = clientOf(m);
  if (c?.kind !== "shell") throw new Error(`${m.id}'s client is not a module the shell draws`);
  const { runnerImport } = await import("vite");
  const module = join(m.root, c.module);
  const entry = {
    name: "yard-client-with",
    enforce: "pre" as const,
    resolveId: (id: string) => (id === WITH ? `\0${WITH}` : null),
    // `also`: a third module in the same graph (the heard check's shell part, which a plant hands in from its own root).
    load: (id: string) => (id === `\0${WITH}` ? `import client from ${JSON.stringify(module)};\nawait client.views?.part?.want();\n${late ? "await client.art?.part?.want();\nexport const named = [];" : "export const named = (await client.firstFiles?.()) ?? [];"}\nexport { client };\nexport * as other from ${JSON.stringify(other)};\n${also === undefined ? "export const also = null;" : `export * as also from ${JSON.stringify(also)};`}\n` : null),
  };
  const r = await runnerImport<{ readonly client: C; readonly other: T; readonly also: A | null; readonly named: readonly string[] }>(WITH, asBuilt(m, module, [entry], plugins));
  if (r.module.client.id !== m.id) throw new Error(`${m.id}'s client module says it is ${r.module.client.id}`);
  return { client: r.module.client, other: r.module.other, also: r.module.also, named: r.module.named };
}
