// `pnpm shelf:build --game <id> --out <dir>` (= `pnpm yard shelf-build`): one game's build for the site's shelf
// (docs/yard/site/DESIGN.md 3.3). The site's build (scripts/roguelike/build-yard.sh) runs this in a copy of the commit a
// game's release pin names, so the steps that build a game travel with the game: the site's code names none of them.
//
// It builds the game's wiki and its client, copies the client's build to <dir>, its cover beside it, and writes
// <dir>/entry.json: what the shelf shows and what the site checks, read from the manifest and from this very build.
// A game with no client is refused: there is nothing to play.
//
// Either kind of client (packages/core `clientOf`) is built the same way, by `pnpm client:build --game <id>`
// (packages/shell/bin/build.ts): a client with its own build (the first game's) writes its page, its wiki beside it and
// its save-format.json; a client the shell draws gets its wiki and its save-format.json here, after the shell's build,
// so the site serves, lists and checks both alike.
//
// The client's build reads its site settings from the environment the caller sets (VITE_YARD_HOME, VITE_YARD_COMMIT,
// VITE_YARD_RUNLOG; packages/client/vite.config.ts and main.tsx, packages/shell/vite.config.ts and src/main.tsx).

import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { Difficulty } from "../../packages/core/src/index.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { ManifestError, SHELL, clientOf, pathIn, readManifest } from "../../packages/core/node/manifest.ts";
import { RUNLOG_FORMAT } from "../../packages/protocol/src/index.ts";
import type { ShellClient } from "../../packages/shell/node/load.ts";
import { loadShellClient } from "../../packages/shell/node/load.ts";
import { ENVELOPE_VERSION, KEY, storageKey } from "../../packages/shell/src/game.ts";
import { loadGame } from "./check.ts";

export const about = "one game's build for the site's shelf: its client, wiki and cover, and entry.json";

/** Every difficulty, held to core's type: a new one fails to compile here until the shelf shows it. */
const DIFFICULTIES = Object.keys({ regular: 0, hard: 0 } satisfies Record<Difficulty, 0>) as Difficulty[];

/** What the shelf lists of one built game, and what the site checks of it (scripts/roguelike/games-json.mjs adds the pin). */
export type ShelfEntry = {
  readonly id: string;
  /** The game a run log's header names: the content's name (core Content.name) for a client with its own build, the manifest's id for a client the shell draws. */
  readonly game: string;
  readonly title: string;
  readonly hook: string | null;
  readonly formerly: readonly string[];
  /** The cover's file beside the page, or null: the title on a plain plate. */
  readonly cover: string | null;
  readonly difficulties: readonly Difficulty[];
  /** The style its art is drawn in (the client reads `art/<style>/`); null for a game with no art run. */
  readonly artStyle: string | null;
  /** The smallest window the client draws in without asking for landscape, in CSS pixels; null when the build does not say. */
  readonly screen: { readonly width: number; readonly height: number } | null;
  readonly contentHash: string;
  /** The localStorage key the save lives under: two games on one site must not share one. */
  readonly saveKey: string;
  /** The run log format the client sends (@yard/protocol RUNLOG_FORMAT). */
  readonly runlogFormat: number;
};

/** The save format the client's build publishes (packages/client/scripts/save-format.ts), and the shell's (shellSaveFormat). */
type SaveFormat = { readonly key: string; readonly contentHash: string };

/**
 * The save format of a game the shell draws, in the form the first game's build publishes (packages/client/src/shared/
 * session/save-format.ts): where the shell keeps the save (`yard.<ns>.save`) and the envelope fields it checks before it
 * loads one (packages/shell/src/game.ts `openEnvelope`). The site's shelf reads it to offer "Continue the run" only for
 * a run the game will load. Pure: exported for its tests.
 */
export function shellSaveFormat(client: Pick<ShellClient, "engine"> & { readonly ns: string }): {
  readonly key: string;
  readonly v: number;
  readonly schema: number;
  readonly contentHash: string;
  readonly variants: Readonly<Record<string, string>>;
} {
  const hash = (variant: string | null): string => {
    const h = client.engine.contentHash(variant);
    if (h === null) throw new Error(`the client's engine has no content hash for ${variant === null ? "its default tuning" : `the variant ${variant}`}`);
    return h;
  };
  return {
    key: storageKey(client.ns as never, KEY.save),
    v: ENVELOPE_VERSION,
    schema: client.engine.schema,
    contentHash: hash(null),
    variants: Object.fromEntries(client.engine.variants.map((v) => [v.name, hash(v.name)])),
  };
}

/** The entry for a manifest and what its build wrote. Pure: exported for its tests. */
export function shelfEntry(m: Manifest, built: { readonly game: string; readonly format: SaveFormat; readonly screen: ShelfEntry["screen"]; readonly cover: string | null }): ShelfEntry {
  return {
    id: m.id,
    game: built.game,
    title: m.title,
    hook: m.hook ?? null,
    formerly: m.formerly ?? [],
    cover: built.cover,
    difficulties: DIFFICULTIES,
    artStyle: m.art?.style ?? null,
    screen: built.screen,
    contentHash: built.format.contentHash,
    saveKey: built.format.key,
    runlogFormat: RUNLOG_FORMAT,
  };
}

/**
 * The client's smallest window: its narrow design size times the smallest scale it draws at (`screens`: the first
 * game's packages/client/src/shared/layout/screens.ts, the shell's packages/shell/src/layout/screens.ts), or null for a
 * client that has no such module.
 */
async function screenOf(file: string): Promise<ShelfEntry["screen"]> {
  if (!existsSync(file)) return null;
  const s = (await import(file)) as { readonly NARROW?: { readonly w: number; readonly h: number }; readonly MIN_SCALE?: number };
  if (s.NARROW === undefined || s.MIN_SCALE === undefined) return null;
  return { width: Math.ceil(s.NARROW.w * s.MIN_SCALE), height: Math.ceil(s.NARROW.h * s.MIN_SCALE) };
}

function run(cmd: string, args: readonly string[], cwd: string): void {
  const r = spawnSync(cmd, [...args], { cwd, stdio: "inherit", env: process.env });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status ?? r.signal})`);
}

/** Builds game `id` into `out` (replacing it) and returns its entry. */
export async function shelfBuild(id: string, out: string): Promise<ShelfEntry> {
  const m = readManifest(id);
  const client = clientOf(m);
  if (client === null) throw new ManifestError(`${id} has no client: yard/games/${id}/game.json names none, and the site's shelf needs one`);
  const yard = join(m.root, "yard");
  // The wiki first: a client with its own build copies it beside its page (packages/client/vite.config.ts).
  if (m.wiki !== undefined) run("pnpm", ["-s", "wiki:build", "--game", id], yard);
  run("pnpm", ["-s", "client:build", "--game", id], yard);
  const dist = pathIn(m, client.dist);
  if (!existsSync(join(dist, "index.html"))) throw new Error("the client's build has no index.html");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(dist, out, { recursive: true });
  let game: string;
  if (client.kind === "app") {
    game = (await loadGame(id)).content.name;
  } else {
    // The shell's build is the page alone: the wiki and the save format go beside it here. Its run's header names the
    // game by its manifest id (packages/shell/src/session/record.ts).
    if (m.wiki !== undefined) cpSync(join(yard, "packages", "wiki", "dist"), join(out, "wiki"), { recursive: true });
    // The module's default export is the whole GameClient: its engine and its namespace are read.
    const shell = (await loadShellClient(m)) as ShellClient & { readonly ns: string };
    // The page refuses to start otherwise (packages/shell/src/game.ts clientRefusal): never list such a build.
    if (shell.ns !== m.id) throw new Error(`${id}'s client keeps its keys under ${shell.ns}: a game's namespace is its manifest's id`);
    writeFileSync(join(out, "save-format.json"), `${JSON.stringify(shellSaveFormat(shell))}\n`);
    game = m.id;
  }
  for (const f of ["save-format.json", ...(m.wiki === undefined ? [] : ["wiki/index.html"])])
    if (!existsSync(join(out, f))) throw new Error(`the client's build has no ${f}`);
  const cover = m.cover === undefined ? null : `cover${extname(m.cover)}`;
  if (m.cover !== undefined) copyFileSync(pathIn(m, m.cover), join(out, cover!));
  const format = JSON.parse(readFileSync(join(out, "save-format.json"), "utf8")) as SaveFormat;
  const entry = shelfEntry(m, { game, format, screen: await screenOf(client.kind === "app" ? pathIn(m, join(client.dir, "src/shared/layout/screens.ts")) : pathIn(m, join(SHELL, "src/layout/screens.ts"))), cover });
  writeFileSync(join(out, "entry.json"), `${JSON.stringify(entry, null, 1)}\n`);
  return entry;
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({ args: [...argv], options: { game: { type: "string" }, out: { type: "string" } } });
  if (values.game === undefined || values.out === undefined) {
    console.error("usage: pnpm shelf:build --game <id> --out <dir>");
    return 2;
  }
  try {
    const e = await shelfBuild(values.game, resolve(values.out));
    console.log(`shelf: ${e.id} (${e.title}) built into ${values.out}: content ${e.contentHash}, saves under ${e.saveKey}`);
    return 0;
  } catch (e) {
    console.error(`shelf:build: ${e instanceof ManifestError ? e.message : e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
