// A game's manifest: `yard/games/<id>/game.json` (docs/yard/harness/DESIGN.md 8.1). It says where each part of the
// game is, so every command takes a game by its id (`--game <id>`) and no command names one. The first game stays
// where it was built: its manifest points at packages/content-noir, docs/yard/noir and its art run.
//
// `readManifest` is the one read. An unknown id is an error that lists the known ones. A part the game does not have
// yet (no wiki, no art run) is absent from its file, and `needPart` is the error a command that needs it gives; a
// command that does not need it runs. Every path in a manifest is relative to the repository's root, as the `lanes`
// that `stage end` reads (harness/run/guard.ts) always were.
//
// Node's modules are reached at call time through `process.getBuiltinModule`, so core carries no node types: the
// client bundles core for the page, where no manifest is read.

type NodeParts = {
  readonly fs: { readFileSync(p: string, enc: "utf8"): string; readdirSync(p: string): string[]; existsSync(p: string): boolean };
  readonly path: { join(...p: string[]): string; resolve(...p: string[]): string; dirname(p: string): string };
  readonly url: { fileURLToPath(u: string): string; pathToFileURL(p: string): { readonly href: string } };
};
declare const process: { getBuiltinModule<K extends keyof NodeParts>(id: `node:${K}`): NodeParts[K] };
const node = <K extends keyof NodeParts>(k: K): NodeParts[K] => process.getBuiltinModule(`node:${k}`);

/** The game a command plays when no `--game` is given: the first game. */
export const DEFAULT_GAME = "four-dollars";

/** Where a game's art is (tools/art/check reads it). */
export type ArtPart = {
  /** The art run folder. */
  readonly run: string;
  /** The kept style: its finals are `final/<style>`, its raw pictures `raw/<style>`. */
  readonly style: string;
  /** The references and anchors file in tools/art/check/references/, or null for a game with none recorded yet. */
  readonly references: string | null;
  /** Where the list of pictures comes from: the first game's client catalog, or the content alone. */
  readonly table: "noir-client" | "content";
};

export type Manifest = {
  readonly id: string;
  readonly title: string;
  /** The content: the module that exports the game, and the name of the export that holds its `Game`. */
  readonly pack: { readonly module: string; readonly export: string };
  /** The export of the pack's module that holds the story between cases, which the module's `toldOf` tells. */
  readonly story?: string;
  /** The game's documents. */
  readonly docs?: string;
  readonly art?: ArtPart;
  /** The client that draws the game. */
  readonly client?: string;
  /** The module the wiki reads the game's wiki data from. */
  readonly wiki?: string;
  /** The trace gate's recorded lines (packages/sim/src/trace.ts). */
  readonly trace?: string;
  /** Paths the game adds to each lane (DESIGN 2.3), as globs; `stage end` reads them at the base (harness/run/guard.ts). */
  readonly lanes?: Readonly<Record<string, readonly string[]>>;
  /** The repository's root, absolute. Not in the file: every path above is relative to it. */
  readonly root: string;
};

/** The parts a game may not have yet. */
export type Part = "story" | "docs" | "art" | "client" | "wiki" | "trace";

const PARTS: readonly Part[] = ["story", "docs", "art", "client", "wiki", "trace"];
const KEYS = ["id", "title", "pack", ...PARTS, "lanes"];

export class ManifestError extends Error {
  override name = "ManifestError";
}

/** yard/packages/core/src/manifest.ts -> the repository's root. */
function repoRoot(): string {
  const here = node("url").fileURLToPath((import.meta as unknown as { readonly url: string }).url);
  return node("path").resolve(node("path").dirname(here), "../../../..");
}

/** A game's id: its folder's name, and what `--game` takes. */
const ID = /^[a-z0-9][a-z0-9-]*$/;

const gamesDir = (root: string): string => node("path").join(root, "yard", "games");

/** The ids of every game with a manifest, sorted. */
export function gameIds(): string[] {
  const fs = node("fs");
  const dir = gamesDir(repoRoot());
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((id) => ID.test(id) && fs.existsSync(node("path").join(dir, id, "game.json"))).sort();
}

/** The manifest of game `id`. Throws a ManifestError that names the known ids when there is no such game. */
export function readManifest(id: string): Manifest {
  const fs = node("fs");
  const root = repoRoot();
  const file = node("path").join(gamesDir(root), id, "game.json");
  const shown = `yard/games/${id}/game.json`;
  if (!ID.test(id) || !fs.existsSync(file)) throw new ManifestError(`no game '${id}'; the games are ${gameIds().join(", ")} (each one's manifest is yard/games/<id>/game.json)`);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new ManifestError(`${shown} is not JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  return parseManifest(raw, id, shown, root, (p) => fs.existsSync(node("path").join(root, p)));
}

/** Checks a manifest's shape; `exists` says whether a path from the root is on disk. Exported for its tests. */
export function parseManifest(raw: unknown, id: string, shown: string, root: string, exists: (path: string) => boolean): Manifest {
  const bad = (why: string): never => {
    throw new ManifestError(`${shown}: ${why}`);
  };
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return bad("not an object");
  const m = raw as Record<string, unknown>;
  const unknown = Object.keys(m).filter((k) => !KEYS.includes(k));
  if (unknown.length > 0) bad(`unknown key ${unknown.map((k) => `'${k}'`).join(", ")}; a manifest holds ${KEYS.join(", ")}`);
  if (m["id"] !== id) bad(`its id is ${JSON.stringify(m["id"])}, but its folder is '${id}'`);
  const text = (v: unknown, what: string): string => (typeof v === "string" && v !== "" ? v : bad(`${what} must be a non-empty string`));
  const path = (v: unknown, what: string): string => {
    const p = text(v, what);
    // From the repository's root, inside it: never absolute, never above it.
    if (p.startsWith("/") || /^[A-Za-z]:/.test(p) || p.split("/").includes("..")) bad(`${what} (${p}) must be a path from the repository's root, inside it`);
    return p;
  };
  const title = text(m["title"], "title");
  const pack = m["pack"];
  if (typeof pack !== "object" || pack === null) return bad("pack must be { module, export }");
  const p = pack as Record<string, unknown>;
  const extra = Object.keys(p).filter((k) => k !== "module" && k !== "export");
  if (extra.length > 0) bad(`pack has an unknown key ${extra.map((k) => `'${k}'`).join(", ")}; it holds module and export`);
  const module = path(p["module"], "pack.module");
  if (!exists(module)) bad(`its pack module ${module} does not exist`);
  const out: { -readonly [K in keyof Manifest]: Manifest[K] } = { id, title, pack: { module, export: text(p["export"], "pack.export") }, root };
  for (const k of ["story", "docs", "client", "wiki", "trace"] as const) {
    if (m[k] !== undefined) out[k] = k === "story" ? text(m[k], k) : path(m[k], k);
  }
  if (m["art"] !== undefined) {
    const a = m["art"] as Record<string, unknown>;
    if (typeof a !== "object" || a === null) bad("art must be { run, style, references, table }");
    const table = a["table"];
    if (table !== "noir-client" && table !== "content") bad("art.table must be noir-client or content");
    const references = a["references"] === null ? null : text(a["references"], "art.references");
    out.art = { run: path(a["run"], "art.run"), style: text(a["style"], "art.style"), references, table: table as ArtPart["table"] };
  }
  if (m["lanes"] !== undefined) {
    const l = m["lanes"];
    if (typeof l !== "object" || l === null) bad("lanes must map a lane to a list of globs");
    const lanes: Record<string, readonly string[]> = {};
    for (const [lane, globs] of Object.entries(l as Record<string, unknown>)) {
      if (!Array.isArray(globs)) bad(`lanes.${lane} must be a list of globs`);
      lanes[lane] = (globs as unknown[]).map((g, i) => path(g, `lanes.${lane}[${i}]`));
    }
    out.lanes = lanes;
  }
  return out;
}

/** The part a command needs, or a ManifestError that names it: "probe has no wiki: ...". */
export function needPart<P extends Part>(m: Manifest, part: P, what: string): NonNullable<Manifest[P]> {
  const v = m[part];
  if (v === undefined) throw new ManifestError(`${m.id} has no ${part}: yard/games/${m.id}/game.json names none, and ${what} needs one`);
  return v as NonNullable<Manifest[P]>;
}

/** Whether a part is there; a command that can run without it says what it left out. */
export const hasPart = (m: Manifest, part: Part): boolean => m[part] !== undefined;

/** A path of the manifest, absolute. */
export const pathIn = (m: Manifest, p: string): string => node("path").join(m.root, p);

/** The pack's module as a file URL, which `import()` loads on this thread or a worker's. */
export const packUrl = (m: Manifest): string => node("url").pathToFileURL(pathIn(m, m.pack.module)).href;

/**
 * The game id `--game` names in `argv` (as `--game <id>` or `--game=<id>`), or DEFAULT_GAME when there is none. Read
 * once by each command, which hands the manifest down; given twice, it is an error, never the last one silently.
 */
export function gameArg(argv: readonly string[]): string {
  const named: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--game") {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith("--")) throw new ManifestError("--game needs a game's id");
      named.push(v);
      i++;
    } else if (a.startsWith("--game=")) named.push(a.slice("--game=".length));
  }
  if (new Set(named).size > 1) throw new ManifestError(`--game is given twice: ${named.join(", ")}`);
  return named[0] ?? DEFAULT_GAME;
}

/** `argv` without its `--game`, for a command that hands the rest to a tool that does not take one. */
export function withoutGame(argv: readonly string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--game") i++;
    else if (!argv[i]!.startsWith("--game=")) out.push(argv[i]!);
  }
  return out;
}
