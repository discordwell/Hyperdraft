// A stop's play copy (DESIGN 2.4): the built client the stage before a stop leaves while its lane still holds everything
// the build needs, so the owner plays the stop from the trunk's checkout, whose cones may hold none of the game's art.
//
// The second game's first stop (2026-12-11, ask T8-play-sparse): the page's command (`pnpm yard play --game delve`)
// failed from the trunk's checkout, whose cones held no art run while the game's client imports its art manifest, and
// the play server failed the same way, for it loaded the client to learn the game's title; the session built and served
// from the graphics lane's folder by hand.
//
// The copy is built in the stage's lane at the commit its end merged, into `<git common dir>/yard/play/<game>/stop-<n>/`:
// outside every checkout and untracked, since a build is 45 to 91 MB (the second game's slice 62 MB) and a tracked one
// would stay in a public history for good. Its record is `runs/<game>/stops/<n>/copy.json`, small and tracked: what was
// built, from which commit, in which kind of lane, and the folders outside `yard/` and `docs/yard/` its client imports.
// The build's folder holds `play.json`, the game as the play page lists it, so serving it imports no client code.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";
import { STAGES, type Lane, type StageId } from "../graph.ts";
import type { StopNo } from "./state.ts";
import { LANE_PATHS, duBytes, bytesText } from "./disk.ts";
import * as L from "./lanes.ts";
import { runTracked } from "./reap.ts";

/** A stop's play copy, as its record says it. */
export type PlayCopy = {
  readonly game: string;
  readonly stop: StopNo;
  /** The stage whose end built it (the slice, T7, for the first stop). */
  readonly stage: StageId;
  /** The commit it was built from: the trunk's head where its stage ended. */
  readonly commit: string;
  /** The kind of lane it was built in. Never a folder: the record is tracked, and a folder names the machine. */
  readonly lane: Lane;
  readonly built: string;
  /** Its folder, from the repository's shared git folder's `yard/` (lanes.ts `yardDir`). */
  readonly folder: string;
  readonly bytes: number;
  /** The repository folders outside yard/ and docs/yard/ that its client imports: a checkout that builds it needs each. */
  readonly imports: readonly string[];
};

export const COPY_RECORD = "copy.json";

/** The port the play server takes unless told another (tools/play-server/serve.ts), which a stop page names. */
export const PLAY_PORT = 4840;

/** The address the play server serves on its own port. */
export const playAddress = (port = PLAY_PORT): string => `http://127.0.0.1:${port}/`;

/** The stop whose page stage needs `stage`: the stop a play copy made at its end is for. Null for any other stage. */
export function stopAfter(stage: StageId): StopNo | null {
  const page = STAGES.find((g) => g.stop !== undefined && g.needs.includes(stage) && g.work.includes("page"));
  return page === undefined ? null : (page.stop as StopNo);
}

/** Where a game's copy for a stop is kept, from the shared git folder's `yard/`, and as a folder of this machine. */
export const copyFolderName = (game: string, stop: StopNo): string => `play/${game}/stop-${stop}`;
export const copyFolder = (repo: string, game: string, stop: StopNo): string => join(L.yardDir(repo), copyFolderName(game, stop));
export const copyRecordPath = (runDir: string, stop: StopNo): string => join(runDir, "stops", `${stop}`, COPY_RECORD);

export function readCopy(runDir: string, stop: StopNo): PlayCopy | null {
  const file = copyRecordPath(runDir, stop);
  if (!existsSync(file)) return null;
  try {
    const x = JSON.parse(readFileSync(file, "utf8")) as PlayCopy;
    return typeof x.commit === "string" && typeof x.folder === "string" ? x : null;
  } catch {
    return null;
  }
}

/** The latest stop's copy a run records, or null. */
export function latestCopy(runDir: string): PlayCopy | null {
  for (const n of [3, 2, 1] as const) {
    const c = readCopy(runDir, n);
    if (c !== null) return c;
  }
  return null;
}

// ---- what a client imports ------------------------------------------------------------------------------------------

const MODULE = /\.(?:ts|tsx|mts|js|jsx|mjs)$/;
const EXTENSIONS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", "/index.ts", "/index.tsx", "/index.js"];
// A relative specifier in an import, an export from, a dynamic import, a side-effect import, a vite glob, or a file
// named by `new URL(..., import.meta.url)` (a folder named so is a path read at run time, not a file the build takes).
const SPECIFIERS = [/\bfrom\s*["'](\.{1,2}\/[^"']+)["']/g, /\bimport\s*\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/g, /^\s*import\s*["'](\.{1,2}\/[^"']+)["']/gm, /\bimport\.meta\.glob(?:<[^>]*>)?\(\s*["'](\.{1,2}\/[^"']+)["']/g, /\bnew\s+URL\(\s*["'](\.{1,2}\/[^"']*\.[a-z0-9]+)["']\s*,\s*import\.meta\.url/gi];

/** Whether the manifest a checkout holds names a client. */
export function hasClient(root: string, game: string): boolean {
  const file = join(root, "yard", "games", game, "game.json");
  if (!existsSync(file)) return false;
  const client = (JSON.parse(readFileSync(file, "utf8")) as { readonly client?: unknown }).client;
  return typeof client === "string" && client !== "";
}

/** The client's entry files, from the manifest a checkout holds: a module the shell draws, or every module of an app's own folder. */
function clientEntries(root: string, game: string): readonly string[] {
  const file = join(root, "yard", "games", game, "game.json");
  if (!existsSync(file)) return [];
  const client = (JSON.parse(readFileSync(file, "utf8")) as { readonly client?: unknown }).client;
  if (typeof client !== "string" || client === "") return [];
  if (MODULE.test(client)) return [client];
  const out: string[] = [];
  const walk = (dir: string): void => {
    const abs = join(root, dir);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name === "dist" || e.name.startsWith(".")) continue;
      if (e.isDirectory()) walk(`${dir}/${e.name}`);
      else if (MODULE.test(e.name)) out.push(`${dir}/${e.name}`);
    }
  };
  walk(`${client}/src`);
  return out;
}

const inside = (path: string, folders: readonly string[]): boolean => folders.some((f) => path === f || path.startsWith(`${f}/`));

/**
 * The module graph a set of entry files starts, read from a checkout's files (relative specifiers only: a package's own
 * imports are its install's): every module it reaches inside `yard/` and `docs/yard/`, and the folders it imports from
 * outside them (an import of a file is its folder; a glob's, the folder it reads).
 */
export function moduleGraph(root: string, entries: readonly string[]): { readonly files: ReadonlySet<string>; readonly outside: readonly string[] } {
  const seen = new Set<string>();
  const outside = new Set<string>();
  const queue = [...entries];
  while (queue.length > 0) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    let text: string;
    try {
      text = readFileSync(join(root, file), "utf8");
    } catch {
      continue;
    }
    seen.add(file);
    for (const re of SPECIFIERS)
      for (const m of text.matchAll(re)) {
        const spec = m[1]!.split("?")[0]!;
        const glob = /[*{]/.test(spec);
        const target = normalize(join(dirname(file), glob ? spec.slice(0, spec.search(/[*{]/)) : spec)).replace(/\/+$/, "");
        if (target.startsWith("..")) continue;
        if (!inside(target, LANE_PATHS)) {
          outside.add(glob || !/\.[a-z0-9]+$/i.test(target) ? target : dirname(target));
          continue;
        }
        if (glob) continue;
        const found = EXTENSIONS.map((x) => `${target}${x}`).find((p) => MODULE.test(p) && existsSync(join(root, p)) && statSync(join(root, p)).isFile());
        if (found !== undefined) queue.push(found);
      }
  }
  // A folder inside another one listed is said once, by the outer.
  const all = [...outside].sort();
  return { files: seen, outside: all.filter((f) => !all.some((o) => o !== f && f.startsWith(`${o}/`))) };
}

/**
 * The repository folders outside `yard/` and `docs/yard/` that a game's client imports (`moduleGraph` from the client
 * its manifest names, as this checkout holds both), and those of them this checkout does not hold (`missing`).
 */
export function clientImports(root: string, game: string): { readonly outside: readonly string[]; readonly missing: readonly string[] } {
  const { outside } = moduleGraph(root, clientEntries(root, game));
  return { outside, missing: outside.filter((f) => !existsSync(join(root, f))) };
}

/** The folders of `need` a checkout's cones do not hold: none for a checkout that is not sparse. */
export function conesLacking(worktree: string, need: readonly string[]): readonly string[] {
  const r = L.gitTry(worktree, ["sparse-checkout", "list"]);
  const cones = r.code === 0 ? r.out.split("\n").filter(Boolean) : [];
  if (cones.length === 0) return [];
  return need.filter((n) => !cones.some((c) => n === c || n.startsWith(`${c}/`)));
}

/** The line that adds what a checkout lacks to build a game's client. */
export const addConesLine = (lacks: readonly string[]): string => `git sparse-checkout add ${lacks.join(" ")}`;

// ---- the pictures a copy carries ----------------------------------------------------------------------------------

/**
 * Which recorded frames show the game as it now plays, in the order a run meets them: the stage's own frames, each at
 * one size, never the style stage's compositions. A frame is taken by its tags (the frames record of `pnpm gfx`); the
 * first clean frame of each kind is taken.
 */
export const PICTURES: readonly { readonly caption: string; readonly is: (tags: readonly string[]) => boolean }[] = [
  { caption: "The opening", is: (t) => t.includes("intro") },
  { caption: "A fight", is: (t) => t.includes("page:fight") && !t.some((x) => /^(intro|drawer:|example:|names:|aim:|staging|press:|act:[2-9])/.test(x)) },
  { caption: "A reward", is: (t) => t.includes("page:reward") && !t.some((x) => /^(example:|press:)/.test(x)) },
  { caption: "The way on", is: (t) => t.includes("page:run") },
  { caption: "Later in the run", is: (t) => t.includes("page:fight") && t.some((x) => /^act:[2-9]/.test(x)) && !t.some((x) => /^(drawer:|example:|names:|staging)/.test(x)) },
  { caption: "The end", is: (t) => t.includes("page:ending") },
];

/** The size every picture of the first screen is taken at: the frames pass shoots every frame at it. */
export const PICTURE_SIZE = "1440x900";

export type Shot = { readonly frame: string; readonly size: string; readonly file: string | null; readonly problems?: readonly unknown[]; readonly failed?: unknown };

/** Up to six frames' shots, one of each kind of PICTURES that has a clean shot at PICTURE_SIZE. */
export function pickFrames(shots: readonly Shot[], frames: readonly { readonly id: string; readonly tags: readonly string[] }[]): readonly { readonly frame: string; readonly file: string; readonly caption: string }[] {
  const clean = new Map(shots.filter((x) => x.size === PICTURE_SIZE && x.file !== null && (x.problems ?? []).length === 0 && (x.failed ?? null) === null).map((x) => [x.frame, x.file!]));
  const out: { frame: string; file: string; caption: string }[] = [];
  for (const kind of PICTURES) {
    const f = frames.find((x) => clean.has(x.id) && kind.is(x.tags) && !out.some((o) => o.frame === x.id));
    if (f !== undefined) out.push({ frame: f.id, file: clean.get(f.id)!, caption: kind.caption });
  }
  return out;
}

/** Where a copy keeps its pictures, and their list (`[{ file, caption }]`), inside its folder. */
export const COPY_FRAMES = "frames";
export const COPY_FRAMES_LIST = "frames.json";

/**
 * Carries the lane's recorded pictures into a copy: the frames record of its last `pnpm gfx` (loops/.cache/<id>/) and
 * the shots of the shell's frames pass (packages/shell/gfx/out/<id>/), as a lane holds both. Returns how many.
 */
export function copyFrames(worktree: string, game: string, out: string): number {
  const yard = join(worktree, "yard");
  const report = join(yard, "packages", "shell", "gfx", "out", game, "report.json");
  const list = join(yard, "loops", ".cache", game, "frames.jsonl");
  if (!existsSync(report) || !existsSync(list)) return 0;
  let shots: readonly Shot[];
  let frames: { id: string; tags: string[] }[];
  try {
    shots = (JSON.parse(readFileSync(report, "utf8")) as { shots?: Shot[] }).shots ?? [];
    frames = readFileSync(list, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => JSON.parse(l) as { id: string; tags: string[] });
  } catch {
    return 0;
  }
  const picked = pickFrames(shots, frames).filter((p) => existsSync(join(dirname(report), p.file)));
  if (picked.length === 0) return 0;
  mkdirSync(join(out, COPY_FRAMES), { recursive: true });
  const kept = picked.map((p, i) => {
    const file = `${COPY_FRAMES}/${i + 1}.png`;
    copyFileSync(join(dirname(report), p.file), join(out, file));
    return { file, caption: p.caption };
  });
  writeFileSync(join(out, COPY_FRAMES, COPY_FRAMES_LIST), `${JSON.stringify(kept, null, 2)}\n`);
  return kept.length;
}

// ---- making one -----------------------------------------------------------------------------------------------------

/** The command that builds a copy, run from a lane's `yard/` with `--game <id> --out <folder>` after it: the lane's own
 * `yard play --copy` unless the lanes' config names another (lanes.json `play`). */
export const copyCommand = (c: Pick<L.LaneConfig, "play">): readonly string[] => (c.play && c.play.length > 0 ? c.play : [process.execPath, "harness/bin/yard.ts", "play", "--copy"]);

export type MakeCopy = {
  readonly repo: string;
  readonly game: string;
  readonly stage: StageId;
  readonly stop: StopNo;
  /** The lane it is built in, at `commit`. */
  readonly lane: Lane;
  readonly worktree: string;
  readonly commit: string;
  /** The run folder the record goes in; null writes none (a stage end with no run folder). */
  readonly runDir: string | null;
  readonly cmd: readonly string[];
  /** Where the build's process is recorded while it runs (reap.ts), so a killed end's next run stops it. */
  readonly started: string;
  readonly now: string;
  readonly limitMs: number;
};

/**
 * Builds the copy and records it. The old copy stays until the new one is whole. Lines say what was built and where
 * from, or why not; the trunk's checkout is read for what the client imports (`trunk`), so a checkout that could not
 * build it is said at the stage's end, before the stop.
 */
export async function makeCopy(m: MakeCopy, trunk: string | null): Promise<{ readonly copy: PlayCopy | null; readonly lines: readonly string[] }> {
  const lines: string[] = [];
  const imports = clientImports(m.worktree, m.game);
  if (imports.missing.length > 0) return { copy: null, lines: [`the play copy for stop ${m.stop} is not built: the ${m.lane} lane lacks ${imports.missing.join(", ")}, which ${m.game}'s client imports`] };
  const out = copyFolder(m.repo, m.game, m.stop);
  const fresh = `${out}.new`;
  rmSync(fresh, { recursive: true, force: true });
  const [cmd, ...args] = m.cmd;
  const r = await runTracked(m.started, "play", cmd!, [...args, "--game", m.game, "--out", fresh], join(m.worktree, "yard"), m.limitMs);
  if (r.code !== 0 || !existsSync(join(fresh, "index.html"))) {
    rmSync(fresh, { recursive: true, force: true });
    const why = r.code !== 0 ? `${r.hung ? `past ${Math.round(m.limitMs / 60_000)} min` : `exit ${r.code}`}: ${(r.err || r.out).trim().split("\n").slice(-3).join(" ").slice(0, 300)}` : "the build left no index.html";
    return { copy: null, lines: [`the play copy for stop ${m.stop} did not build (${why})`] };
  }
  const pictures = copyFrames(m.worktree, m.game, fresh);
  rmSync(out, { recursive: true, force: true });
  renameSync(fresh, out);
  const copy: PlayCopy = { game: m.game, stop: m.stop, stage: m.stage, commit: m.commit, lane: m.lane, built: m.now, folder: copyFolderName(m.game, m.stop), bytes: duBytes(out), imports: imports.outside };
  if (m.runDir !== null) L.writeJson(copyRecordPath(m.runDir, m.stop), copy);
  lines.push(`the play copy for stop ${m.stop} is built at ${m.commit.slice(0, 12)} in the ${m.lane} lane (${bytesText(copy.bytes)}, ${relative(L.yardDir(m.repo), out)}, ${pictures} of its recorded pictures for the page); \`pnpm yard play --game ${m.game}\` serves it`);
  if (trunk !== null && imports.outside.length > 0) {
    const lacks = conesLacking(trunk, imports.outside);
    lines.push(
      lacks.length === 0
        ? `${m.game}'s client imports ${imports.outside.join(", ")}, which the trunk's checkout holds`
        : `${m.game}'s client imports ${imports.outside.join(", ")}; the trunk's checkout lacks ${lacks.join(", ")}, so it serves the copy and cannot build the client until \`${addConesLine(lacks)}\``,
    );
  }
  return { copy, lines };
}
