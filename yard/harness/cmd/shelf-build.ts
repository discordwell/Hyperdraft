// `pnpm shelf:build --game <id> --out <dir>` (= `pnpm yard shelf-build`): one game's build for the site's shelf
// (docs/yard/site/DESIGN.md 3.3). A publish (scripts/roguelike/publish.sh, build-yard.sh) runs this in a copy of the commit a
// game's release pin names, so the steps that build a game travel with the game: the site's code names none of them.
//
// It builds the game's wiki, its music and its client, copies the client's build to <dir>, its cover beside it, and
// writes <dir>/entry.json: what the shelf shows and what the site checks, read from the manifest and from this very build.
// The music is every bed the game's audio table names (tools/audio/site-beds.ts), made before the client that takes the
// files, and looked for in <dir> after. A bed that cannot be made is said on its own lines and holds nothing back. Its
// download is kept in the folder YARD_AUDIO_CACHE names, which build-yard.sh sets for a copy out of git, else in this
// checkout's own.
// A game's static wiki is hosted beside its page, in wiki/: the first game's client copies it into its own build
// (packages/client/vite.config.ts), and a game the shell draws has it built here for it alone and put there after the
// shell's build (`wikiBeside`).
// The wiki's words in one file, <dir>/wiki/ask.json (packages/wiki/src/ask.ts), come with it: the shell's build writes a
// game's that names its terms, and a game whose wiki is its own static site (the first game's) gets its here, from its
// glossary and rules. A game with neither has none, as before.
// A game with no client is refused: there is nothing to play. A client with its own build (the first game's) runs it;
// a client the shell draws is built by the shell (packages/shell/bin/build.ts), which writes its save-format.json.
//
// The client's build reads its site settings from the environment the caller sets (VITE_YARD_HOME, VITE_YARD_COMMIT,
// VITE_YARD_RUNLOG; packages/client/vite.config.ts and main.tsx, packages/shell/vite.config.ts and main.tsx).

import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { Difficulty } from "../../packages/core/src/index.ts";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { ManifestError, clientOf, needPart, pathIn, readManifest } from "../../packages/core/node/manifest.ts";
import { buildClient } from "../../packages/shell/bin/build.ts";
import { formsOf } from "../../packages/shell/node/load.ts";
import { type Form, FORMS, smallestFor } from "../../packages/shell/src/layout/screens.ts";
import { RUNLOG_FORMAT } from "../../packages/protocol/src/index.ts";
import { loadAudio } from "../../tools/audio/report.ts";
import { bedsLacking, makeBeds } from "../../tools/audio/site-beds.ts";
import { loadGame } from "../run/load-game.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";

export const about = "one game's build for the site's shelf: its client, wiki and cover, and entry.json";

/** Every difficulty, held to core's type: a new one fails to compile here until the shelf shows it. */
const DIFFICULTIES = Object.keys({ regular: 0, hard: 0 } satisfies Record<Difficulty, 0>) as Difficulty[];

/** What the shelf lists of one built game, and what the site checks of it (scripts/roguelike/published.py adds the pin). */
export type ShelfEntry = {
  readonly id: string;
  /** The game a run log's header names: the content's name (core Content.name) for the first game's client, the id for a game the shell draws. */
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
  /** The localStorage key the save lives under. */
  readonly saveKey: string;
  /**
   * What every key the game keeps in the browser starts with (its save, settings, player id, runs and outbox):
   * localStorage is the whole site's, so a publish refuses two games with one (scripts/roguelike/published.py).
   */
  readonly storage: string;
  /** The run log format the client sends (@yard/protocol RUNLOG_FORMAT). */
  readonly runlogFormat: number;
};

/** The save format the client's build publishes (packages/client/scripts/save-format.ts, packages/shell/bin/build.ts). */
type SaveFormat = { readonly key: string; readonly storage: string; readonly contentHash: string };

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
    storage: built.format.storage,
    runlogFormat: RUNLOG_FORMAT,
  };
}

/** What the first game's own client's layout module says of its windows (packages/client/src/shared/layout/screens.ts). */
export type ClientScreens = { readonly NARROW?: { readonly w: number; readonly h: number }; readonly MIN_SCALE?: number; readonly CLIENT_FORMS?: readonly string[] };

/**
 * The smallest window the first game's own client draws in: the smallest its forms draw in where it names its forms
 * (`CLIENT_FORMS`, the shell's forms: `smallestFor`), else its narrow design size times the smallest scale it draws at;
 * null where it says neither. Regression (shell-mend, 2026-12-20; Her Mark's third touch player): the entry said
 * 615x461, the desk's smallest window, for a client that plays on a phone.
 */
export function clientScreen(s: ClientScreens): ShelfEntry["screen"] {
  const forms = (s.CLIENT_FORMS ?? []).filter((f): f is Form => Object.hasOwn(FORMS, f));
  if (forms.length > 0) return ((z) => ({ width: z.w, height: z.h }))(smallestFor(forms));
  if (s.NARROW === undefined || s.MIN_SCALE === undefined) return null;
  return { width: Math.ceil(s.NARROW.w * s.MIN_SCALE), height: Math.ceil(s.NARROW.h * s.MIN_SCALE) };
}

/** The first game's own client's smallest window (`clientScreen`) from its layout module `file`; null with none. */
async function screenOf(file: string): Promise<ShelfEntry["screen"]> {
  if (!existsSync(file)) return null;
  return clientScreen((await import(file)) as ClientScreens);
}

function run(cmd: string, args: readonly string[], cwd: string): void {
  const r = spawnSync(cmd, [...args], { cwd, stdio: "inherit", env: process.env });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed (${r.status ?? r.signal})`);
}

/**
 * Starts building game `id`'s static wiki into a folder of this build's own, beside the shell's build, and gives what
 * waits for it and copies it into a shell game's build's wiki/: its pages, assets/ and the pictures it carries (art/),
 * with the words the shell's build wrote there (wiki/ask.json) kept. Never another game's wiki left in packages/wiki/dist,
 * and never its report of its checks, which the wiki build writes beside the folder.
 */
function wikiBeside(id: string, yard: string): { into(dir: string): Promise<void>; drop(): void } {
  const own = tempDir("yard-shelf-wiki-");
  const child = spawn("pnpm", ["-s", "wiki:build", "--game", id, "--out", join(own, "wiki"), "--advise"], { cwd: yard, stdio: "inherit", env: process.env });
  const ended = new Promise<number | string | null>((done) => {
    child.once("exit", (code, signal) => done(code ?? signal));
    child.once("error", (e) => done(e.message));
  });
  return {
    async into(dir) {
      const how = await ended;
      if (how !== 0) throw new Error(`pnpm wiki:build --game ${id} failed (${how})`);
      cpSync(join(own, "wiki"), dir, { recursive: true });
    },
    drop() {
      child.kill();
      removeDir(own);
    },
  };
}

/** The downloaded tracks of every game, kept between builds (scripts/roguelike/build-yard.sh, which has the same default). */
const audioCache = (yard: string): string => resolve(process.env["YARD_AUDIO_CACHE"] ?? join(yard, "packages", "client", "node_modules", ".cache", "yard-audio"));

/** Builds game `id` into `out` (replacing it) and returns its entry. */
export async function shelfBuild(id: string, out: string): Promise<ShelfEntry> {
  const m = readManifest(id);
  needPart(m, "client", "the site's shelf");
  const c = clientOf(m)!;
  const yard = join(m.root, "yard");
  if (m.wiki !== undefined && c.kind === "app") run("pnpm", ["-s", "wiki:build", "--game", id, "--advise"], yard);
  // The first game's client makes its beds in its own build; a game the shell draws has them made here.
  const audio = await loadAudio(m);
  const unmade = audio === null || c.kind === "app" ? new Map<string, string>() : await makeBeds(audio, yard, audioCache(yard));
  // A game the shell draws is built where it is wanted: dist/<id>/ is the client's build's alone (packages/shell/bin/build.ts `makingBeside`).
  if (c.kind === "shell") rmSync(out, { recursive: true, force: true });
  const wiki = m.wiki !== undefined && c.kind === "shell" ? wikiBeside(id, yard) : null;
  let dist: string;
  try {
    ({ dist } = await buildClient(m, c.kind === "shell" ? { into: resolve(out) } : {}));
    await wiki?.into(join(dist, "wiki"));
  } finally {
    wiki?.drop();
  }
  if (c.kind === "app") await (await import("../../packages/wiki/bin/entries.ts")).writeEntries(m, dist);
  const asks = c.kind === "app" ? (await (await import("../../packages/wiki/bin/ask.ts")).writeAsk(m, dist)) !== null : (await (await import("../../packages/wiki/src/load-terms.ts")).loadTerms(m)) !== null;
  for (const f of ["index.html", "save-format.json", ...(m.wiki === undefined ? [] : ["wiki/index.html"]), ...(asks ? ["wiki/ask.json"] : [])])
    if (!existsSync(join(dist, f))) throw new Error(`the client's build has no ${f}`);
  if (c.kind === "app") {
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    cpSync(dist, out, { recursive: true });
  }
  const cover = m.cover === undefined ? null : `cover${extname(m.cover)}`;
  if (m.cover !== undefined) copyFileSync(pathIn(m, m.cover), join(out, cover!));
  const format = JSON.parse(readFileSync(join(dist, "save-format.json"), "utf8")) as SaveFormat;
  const game = c.kind === "shell" ? m.id : (await loadGame(id)).content.name;
  // A game the shell draws fits the smallest window its forms draw in (the YARD kit, DESIGN 1.1): a phone-form game's
  // is the phone's, a desk game's the desk's, as before.
  const forms = c.kind === "shell" ? (await formsOf(m)).filter((f): f is Form => Object.hasOwn(FORMS, f)) : [];
  const screen = c.kind === "app" ? await screenOf(join(pathIn(m, c.dir), "src", "shared", "layout", "screens.ts")) : ((s) => ({ width: s.w, height: s.h }))(smallestFor(forms));
  const entry = shelfEntry(m, { game, format, screen, cover });
  writeFileSync(join(out, "entry.json"), `${JSON.stringify(entry, null, 1)}\n`);
  if (audio !== null) {
    const lacking = bedsLacking(audio, out);
    console.log(`shelf: ${id}: ${audio.beds.length - lacking.length} of ${audio.beds.length} tracks are in the build`);
    if (lacking.length > 0) console.error(["", `!! ${m.title} IS SILENT WHERE ${lacking.length === 1 ? "THIS TRACK PLAYS" : "THESE TRACKS PLAY"}: the build has no file of`, ...lacking.map((b) => `!!   ${b.id} ("${b.title}" by ${b.author}): ${unmade.get(b.id) ?? "the client's build made none, or left it out"}`), ""].join("\n"));
  }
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
    console.log(`shelf: ${e.id} (${e.title}) built into ${values.out}: content ${e.contentHash}, saves under ${e.saveKey}, keeps every key under ${e.storage}`);
    return 0;
  } catch (e) {
    console.error(`shelf:build: ${e instanceof ManifestError ? e.message : e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
