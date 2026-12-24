// A game's manifest: `yard/games/<id>/game.json` (docs/yard/harness/DESIGN.md 8.1). It says where each part of the
// game is, so every command takes a game by its id (`--game <id>`) and no command names one. The first game stays
// where it was built: its manifest points at packages/content-noir, docs/yard/noir and its art run.
//
// `readManifest` in ../node/manifest.ts is the one read: an unknown id is an error that lists the known ones. This file
// is the manifest's shape and the reading of a command's `--game`, with no platform access (test/determinism.test.ts).
// A part the game does not have yet (no wiki, no art run) is absent from its file, and `needPart` is the error a command
// that needs it gives; a command that does not need it runs. Every path in a manifest is relative to the repository's
// root.

/** The game a command plays when no `--game` is given: the first game. */
export const DEFAULT_GAME = "four-dollars";

/** Where a game's art is (tools/art/check reads it). */
export type ArtPart = {
  /** The art run folder. */
  readonly run: string;
  /** The kept style: its finals are `final/<style>`, its raw pictures `raw/<style>`. */
  readonly style: string;
  /**
   * The game's references and anchors: a path from the repository's root (the style stage's
   * `<docs>/style/references.json`), or a bare file name in tools/art/check/references/ (the first game's); null for a
   * game with no picked style (tools/art/check/game.ts `referencesAt`).
   */
  readonly references: string | null;
  /** Where the list of pictures comes from: the first game's client catalog, or the content alone. */
  readonly table: "noir-client" | "content";
  /**
   * The game's own screens tool, when it has one: a module run from yard/ with node and no arguments, which composes the
   * game's screens from its client's build into `<run>/final/<style>/screens/`.
   */
  readonly screens?: string;
};

/** The picture a browser's tab, a phone's home screen and a sent link show of the game (packages/shell/node/icon-cut.ts). */
export type IconPart = {
  /** A picture the game has: its hero, the thing it is about. A path from the repository's root, in the game's folder or its art run. */
  readonly picture: string;
  /** The square of it that says what the game is, in the picture's own pixels: left, top, side. Absent: all that is painted on it. */
  readonly crop?: readonly [left: number, top: number, side: number];
  /** What lies behind a cut-out, "#rrggbb"; absent: the ground of the game's first skin. */
  readonly ground?: string;
};

export type Manifest = {
  readonly id: string;
  readonly title: string;
  /**
   * The hook in one sentence, beside the title, for a page to read (LN12, the owner, 2026-12-08: "the theme stop's
   * page shows the hook, the title and the villain first"). Prose: no key anywhere carries its words.
   */
  readonly hook?: string;
  /**
   * Ids the game was served under before (the site's shelf answers each with a redirect to this id, its subpath kept:
   * docs/yard/site/DESIGN.md 3.5). Empty when it never moved.
   */
  readonly formerly?: readonly string[];
  /** A picture of the game for the site's shelf, 16:10, a path from the repository's root; absent: its title on a plain plate. */
  readonly cover?: string;
  /** Absent: the hero as he stands where that is a painting, else the title's first letter. */
  readonly icon?: IconPart;
  /** The content: the module that exports the game, and the name of the export that holds its `Game`. */
  readonly pack: { readonly module: string; readonly export: string };
  /** "own": the game is not played by core's rules, so no tool that plays or reads a game on core takes it (`onCore`). */
  readonly rules?: "own";
  /** The export of the pack's module that holds the story between cases, which the module's `toldOf` tells. */
  readonly story?: string;
  /** The game's documents. */
  readonly docs?: string;
  readonly art?: ArtPart;
  /**
   * What draws the game, as a path whose form says which kind (`clientOf`): a folder is a client with its own build; a
   * `.ts` or `.tsx` module is the game's client, drawn by the shell (docs/yard/harness/X5-shell.md).
   */
  readonly client?: string;
  /** The module that exports the game's wiki as the wiki's builder takes it: `wikiGame` (packages/wiki/src/build.ts WikiGame). */
  readonly wiki?: string;
  /** The trace gate's recorded lines (packages/sim/src/trace.ts). */
  readonly trace?: string;
  /**
   * The game is still in tuning, so its new-run page may offer its named tunings. Absent (false): it shows one tuning,
   * with Regular and Hard the only choice (the maintainer's ruling for every game, 2026-12-08, from the owner's "we
   * shouldn't have two selectors", BRIEF 5.19); its variants stay for the harness's own tests, by a blind name or the
   * page's `?variant=` (the check `screen.one-tuning`).
   */
  readonly inTuning?: boolean;
  /** The repository's root, absolute. Not in the file: every path above is relative to it. */
  readonly root: string;
};

/** The parts a game may not have yet. */
export type Part = "story" | "docs" | "art" | "client" | "wiki" | "trace";

const PARTS: readonly Part[] = ["story", "docs", "art", "client", "wiki", "trace"];
/** `lanes` is in the files of games made by the old stage line; nothing reads it. */
const KEYS = ["id", "title", "hook", "formerly", "cover", "icon", "pack", "rules", ...PARTS, "lanes", "inTuning"];

export class ManifestError extends Error {
  override name = "ManifestError";
}

const digitOrLower = (c: string): boolean => (c >= "a" && c <= "z") || (c >= "0" && c <= "9");

/** A game's id, its folder's name: lower-case letters, digits and dashes, not starting with a dash. */
export const isGameId = (s: string): boolean => s.length > 0 && [...s].every((c, i) => digitOrLower(c) || (i > 0 && c === "-"));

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
    if (p.startsWith("/") || p.charAt(1) === ":" || p.split("/").includes("..")) bad(`${what} (${p}) must be a path from the repository's root, inside it`);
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
  if (m["rules"] !== undefined) {
    if (m["rules"] !== "own") bad('rules must be "own", or left out for a game on core');
    out.rules = "own";
  }
  if (m["hook"] !== undefined) out.hook = text(m["hook"], "hook");
  if (m["formerly"] !== undefined) {
    const f = m["formerly"];
    if (!Array.isArray(f) || !f.every((x) => typeof x === "string" && isGameId(x) && x !== id)) bad("formerly must be a list of other game ids");
    out.formerly = f as string[];
  }
  if (m["cover"] !== undefined) {
    out.cover = path(m["cover"], "cover");
    if (!exists(out.cover)) bad(`its cover ${out.cover} does not exist`);
  }
  if (m["icon"] !== undefined) {
    const said = 'icon must be { picture, crop?: [left, top, side] in the picture\'s pixels, ground?: "#rrggbb" }';
    if (typeof m["icon"] !== "object" || m["icon"] === null) bad(said);
    const { picture, crop, ground, ...more } = m["icon"] as Record<string, unknown>;
    if (Object.keys(more).length > 0) bad(said);
    if (crop !== undefined && !(Array.isArray(crop) && crop.length === 3 && crop.every(Number.isInteger) && crop[2] > 0)) bad(said);
    if (ground !== undefined && !(typeof ground === "string" && /^#[0-9a-f]{6}$/i.test(ground))) bad(said);
    // Whether it is on disk is the build's to say: a checkout without the game's art runs everything else.
    out.icon = { picture: path(picture, "icon.picture"), ...(crop === undefined ? {} : { crop: crop as [number, number, number] }), ...(ground === undefined ? {} : { ground: ground as string }) };
  }
  for (const k of ["story", "docs", "client", "wiki", "trace"] as const) {
    if (m[k] !== undefined) out[k] = k === "story" ? text(m[k], k) : path(m[k], k);
  }
  if (out.client !== undefined && !isClientPath(out.client)) bad(`client (${out.client}) must be a client's folder, or the .ts or .tsx module of a client the shell draws`);
  // As for the pack: a client named and not there would be read as a game that has one, so the graphics loop, the build
  // and the screen checks would each try to draw it (the X5 check, 2026-12-08).
  if (out.client !== undefined && !exists(out.client)) bad(`its client ${out.client} does not exist`);
  if (m["art"] !== undefined) {
    const a = m["art"] as Record<string, unknown>;
    if (typeof a !== "object" || a === null) bad("art must be { run, style, references, table, screens? }");
    const table = a["table"];
    if (table !== "noir-client" && table !== "content") bad("art.table must be noir-client or content");
    const references = a["references"] === null ? null : text(a["references"], "art.references");
    const screens = a["screens"] === undefined ? undefined : path(a["screens"], "art.screens");
    if (screens !== undefined && !exists(screens)) bad(`its screens tool ${screens} does not exist`);
    out.art = { run: path(a["run"], "art.run"), style: text(a["style"], "art.style"), references, table: table as ArtPart["table"], ...(screens === undefined ? {} : { screens }) };
  }
  if (m["inTuning"] !== undefined) {
    if (typeof m["inTuning"] !== "boolean") bad("inTuning must be true or false");
    out.inTuning = m["inTuning"] as boolean;
  }
  return out;
}

/** The manifest of a game on core; a ManifestError for one whose rules are its own, whose pack holds no core content. */
export function onCore(m: Manifest, what = "this"): Manifest {
  if (m.rules === "own") throw new ManifestError(`${m.id} is played by its own rules (yard/games/${m.id}/game.json: "rules": "own"), and ${what} reads games on core`);
  return m;
}

/** The part a command needs, or a ManifestError that names it: "probe has no wiki: ...". */
export function needPart<P extends Part>(m: Manifest, part: P, what: string): NonNullable<Manifest[P]> {
  const v = m[part];
  if (v === undefined) throw new ManifestError(`${m.id} has no ${part}: yard/games/${m.id}/game.json names none, and ${what} needs one`);
  return v as NonNullable<Manifest[P]>;
}

/** Where the shell is, from the repository's root: it builds every game whose client is a module. */
export const SHELL = "yard/packages/shell";

/**
 * What draws a game, read from its manifest's `client`, and where its build writes the page (from the repository's
 * root), which the loops serve and the screen checks compare against:
 * - `app`: a folder holding a client with its own build, which writes `<dir>/dist`;
 * - `shell`: a module whose default export is the game's `GameClient` (packages/shell/src/game.ts), drawn by the shell,
 *   whose build writes `yard/packages/shell/dist/<id>`.
 */
export type ClientPart =
  | { readonly kind: "app"; readonly dir: string; readonly dist: string }
  | { readonly kind: "shell"; readonly module: string; readonly dist: string };

/** A TypeScript module: a client the shell draws. */
const isModule = (p: string): boolean => p.endsWith(".ts") || p.endsWith(".tsx");

/** A folder (no extension on its last segment) or a TypeScript module. */
const isClientPath = (p: string): boolean => isModule(p) || !(p.split("/").at(-1) ?? "").includes(".");

/** The game's client, or null for a game with none. */
export function clientOf(m: Manifest): ClientPart | null {
  const c = m.client;
  if (c === undefined) return null;
  return isModule(c) ? { kind: "shell", module: c, dist: `${SHELL}/dist/${m.id}` } : { kind: "app", dir: c, dist: `${c}/dist` };
}

/** Whether a part is there; a command that can run without it says what it left out. */
export const hasPart = (m: Manifest, part: Part): boolean => m[part] !== undefined;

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
