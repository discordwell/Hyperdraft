// `pnpm client:build [--game <id>]`: builds the client the game's manifest names (packages/core/src/manifest.ts
// `clientOf`). A client with its own build runs that build where it is, as before the shell (the first game's writes
// its own dist/); a client the shell draws is built by the shell for that game alone, into dist/<id>/, with its
// save-format.json beside the page (`writeSaveFormat`), for a game that names its terms (its wiki/terms.ts) the wiki's
// words as wiki/ask.json (`writeShellAsk`; packages/wiki/src/ask.ts), for a game with a wiki/build.ts its own page of its
// rules as wiki/index.html (`buildOwnWiki`), and for a game with a plan the page a run is planned from as plan.html
// (`writePlan`; packages/wiki/src/plan/).
//
//   node packages/shell/bin/build.ts [--game ID] [--dry-run]     --dry-run prints the command and runs nothing

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../../core/node/manifest.ts";
import { SHELL, clientOf, gameArg, readManifest } from "../../core/node/manifest.ts";
import { planFileOf, writePlanPage } from "../../wiki/src/plan/load.ts";
import type { SkinOf } from "../../wiki/src/plan/look.ts";
import type { TermsModule } from "../node/terms.ts";
import { ENVELOPE_VERSION, KEY, clientRefusal, namespaceOf, storageKey, storagePrefix } from "../src/game.ts";

/**
 * What a shell game's build publishes beside its page as `save-format.json`, as the first game's build does
 * (packages/client/src/shared/session/save-format.ts): where its save lives, what every key it keeps in the browser
 * starts with, and the envelope fields a save must match to load (game.ts `openEnvelope`). The site reads it to offer
 * "Continue the run", and its build compares `storage` between games so that no two share a key.
 */
export type ShellSaveFormat = {
  readonly key: string;
  readonly storage: string;
  readonly v: typeof ENVELOPE_VERSION;
  /** The namespace a save names (Envelope.game): the game's manifest id. */
  readonly game: string;
  readonly schema: number;
  /** The default variant's content hash. */
  readonly contentHash: string;
  /** Each named variant's content hash, and each deal's by the name a save holds. */
  readonly variants: Readonly<Record<string, string>>;
};

/**
 * Writes `<dist>/save-format.json` for a game the shell draws, from its client module as the page runs it. Refuses a
 * client that is another game's or keeps its keys under another namespace than its id (game.ts `clientRefusal`): the
 * page would refuse to start, and its keys could be another game's.
 */
export async function writeSaveFormat(m: Manifest, dist: string): Promise<ShellSaveFormat> {
  const { loadShellClient } = await import("../node/load.ts");
  const client = await loadShellClient(m);
  const refused = clientRefusal(client, m.id);
  if (refused !== null) throw new Error(refused);
  const ns = namespaceOf(m.id);
  const e = client.engine;
  const variants = Object.fromEntries([...e.variants.map((v) => v.name), ...(e.deals?.list ?? []).map((d) => d.tuning)].flatMap((name) => {
    const h = e.contentHash(name);
    return h === null ? [] : [[name, h] as const];
  }));
  const format: ShellSaveFormat = { key: storageKey(ns, KEY.save), storage: storagePrefix(ns), v: ENVELOPE_VERSION, game: ns, schema: e.schema, contentHash: e.contentHash(null) ?? "", variants };
  writeFileSync(join(dist, "save-format.json"), `${JSON.stringify(format)}\n`);
  return format;
}

/**
 * Writes `<dist>/wiki/ask.json` for a game the shell draws that names its terms (packages/wiki/bin/ask.ts): the whole of
 * what its wiki says, which the pages in the game and the site's ask endpoint read beside the page. Beside it goes
 * `wiki/entries.json` (packages/wiki/bin/entries.ts), which its wiki in the game is drawn from. A game without terms gets
 * neither. The path of the first, or null.
 */
export async function writeShellAsk(m: Manifest, dist: string): Promise<string | null> {
  const { loadTerms } = await import("../../wiki/src/load-terms.ts");
  if ((await loadTerms(m)) === null) return null;
  const { writeAsk } = await import("../../wiki/bin/ask.ts");
  const { writeEntries } = await import("../../wiki/bin/entries.ts");
  await writeEntries(m, dist);
  return writeAsk(m, dist);
}

/** The file of a game's terms, for the build of its client (node/terms.ts); null for a game without any. */
export async function termsFile(m: Manifest): Promise<string | null> {
  const { termsPath } = await import("../../wiki/src/load-terms.ts");
  const path = termsPath(m);
  return path === null ? null : join(m.root, path);
}

/** A game's terms as its module gives them, held to their shape (packages/wiki/src/load-terms.ts). */
export async function termsModule(m: Manifest): Promise<TermsModule> {
  const { loadTerms } = await import("../../wiki/src/load-terms.ts");
  const [file, terms] = [await termsFile(m), await loadTerms(m)];
  if (file === null || terms === null) throw new Error(`${m.id} has no terms`);
  return { file, exports: Object.keys((await import(pathToFileURL(file).href)) as object), terms };
}

/**
 * Builds a game's own page of its rules beside its client, for a game whose rules are its own and not core's (its lead
 * asked, 2026-12-22): the game's `wiki/build.ts`, run with `--out <dist>/wiki`, writes `index.html` there, next to
 * the words `writeShellAsk` put beside the page. Packages/wiki makes the pages of a game whose manifest names a `wiki`,
 * so that game's are never made here. It runs for production: the dev server this process loaded the client with has left
 * NODE_ENV at development, and a page built so calls what React's production half does not have. The page's path, or
 * null for a game with none.
 */
export function buildOwnWiki(m: Manifest, dist: string): string | null {
  const builder = join(m.root, "yard", "games", m.id, "wiki", "build.ts");
  if (m.wiki !== undefined || !existsSync(builder)) return null;
  const status = spawnSync(process.execPath, [builder, "--out", join(dist, "wiki")], { cwd: join(m.root, "yard"), stdio: "inherit", env: { ...process.env, NODE_ENV: "production" } }).status;
  if (status !== 0) throw new Error(`games/${m.id}/wiki/build.ts failed (${status ?? "no status"})`);
  const page = join(dist, "wiki", "index.html");
  if (!existsSync(page)) throw new Error(`games/${m.id}/wiki/build.ts wrote no wiki/index.html`);
  return page;
}

/** Whether a game has the page a run is planned from: the page's title and its wiki lead to it (vite.config.ts). */
export const hasPlan = (m: Manifest): boolean => existsSync(join(m.root, planFileOf(m.id)));

/**
 * Writes `<dist>/plan.html` for a game the shell draws whose runs can be planned (packages/wiki/src/plan/load.ts): what a
 * run gives, in the colours of the game's first skin. Its path, or null for a game with no plan.
 */
export async function writePlan(m: Manifest, dist: string): Promise<string | null> {
  // Loading the client takes seconds, so a game with no plan does not.
  if (!hasPlan(m)) return null;
  const { loadShellClient } = await import("../node/load.ts");
  const client = (await loadShellClient(m)) as { readonly skin?: { readonly skins: readonly SkinOf[] } };
  return writePlanPage(m, dist, client.skin?.skins[0] ?? null);
}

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

/** Builds the game's client (`buildCommand`) and, for a game the shell draws, its save format, its ask file, and its own wiki page and its plan's if it has them; throws on a failure. `quiet`: what fails is said, and not the list of files written. `into`: a shell game's build goes to that folder and dist/<id>/ is left alone. */
export async function buildClient(m: Manifest, o: { readonly quiet?: boolean; readonly into?: string } = {}): Promise<BuildCommand> {
  const b = buildCommand(m);
  const run = (env: Readonly<Record<string, string>>, more: readonly string[] = []): void => {
    const status = spawnSync(b.cmd, [...b.args, ...more], { cwd: b.cwd, stdio: ["inherit", o.quiet === true ? "ignore" : "inherit", "inherit"], env: { ...process.env, ...b.env, ...env } }).status;
    if (status !== 0) throw new Error(`${b.cmd} ${b.args.join(" ")} in ${b.cwd} failed (${status ?? "no status"})`);
  };
  if (clientOf(m)?.kind !== "shell") {
    if (o.into !== undefined) throw new Error(`${m.id}'s client has a build of its own, which writes ${b.dist} and nowhere else`);
    run({});
    return b;
  }
  const making = o.into ?? makingBeside(b.dist);
  try {
    // Vite takes a second build of one folder for a mistake, another game's too; these write each its own.
    run({ YARD_BUILD_INTO: making }, ["--bypass-lock"]);
    await writeSaveFormat(m, making);
    await writeShellAsk(m, making);
    buildOwnWiki(m, making);
    await writePlan(m, making);
    if (o.into === undefined) putInPlace(making, b.dist);
  } finally {
    if (o.into === undefined) rmSync(making, { recursive: true, force: true });
  }
  return { ...b, dist: o.into ?? b.dist };
}

/**
 * A folder for one build of what will be `dist`, beside it, named for this process; what a build that died left is
 * removed. Regression (2026-12-22): `client:build` and `shelf:build` of one game wrote dist/<id>/ at the same time, and
 * a picture was taken of the page the other had just emptied or of the older of the two.
 */
export function makingBeside(dist: string): string {
  const [home, start] = [dirname(dist), `.making-${basename(dist)}-`];
  mkdirSync(home, { recursive: true });
  for (const f of readdirSync(home)) if (f.startsWith(start) && !alive(Number(f.slice(start.length).split("-")[0]))) rmSync(join(home, f), { recursive: true, force: true });
  return join(home, `${start}${process.pid}`);
}

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
};

/** Puts a whole build where the one before it stands: a reader finds the old one or the new one, never half of either. */
export function putInPlace(making: string, dist: string): void {
  const old = `${making}-old`;
  for (let i = 0; ; i++) {
    try {
      if (existsSync(dist)) renameSync(dist, old);
      renameSync(making, dist);
      break;
    } catch (e) {
      // Another build put its own there between the two steps.
      if (i === 5) throw e;
    } finally {
      rmSync(old, { recursive: true, force: true });
    }
  }
}

async function main(argv: readonly string[]): Promise<number> {
  let m: Manifest;
  let b: BuildCommand;
  try {
    m = readManifest(gameArg(argv));
    b = buildCommand(m);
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
  try {
    await buildClient(m);
    return 0;
  } catch (e) {
    console.error(`client:build: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
