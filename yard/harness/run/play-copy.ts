// A stop's play copy (DESIGN 2.4): the built client the stage before a stop leaves while its lane still holds everything
// the build needs, so the owner plays the stop from the trunk's checkout, whose cones may hold none of the game's art.
//
// The second game's first stop (2026-12-11, ask T8-play-sparse): the page's command (`pnpm yard stage-play --game delve`)
// failed from the trunk's checkout, whose cones held no art run while the game's client imports its art manifest, and
// the play server failed the same way, for it loaded the client to learn the game's title; the session built and served
// from the graphics lane's folder by hand.
//
// The copy is built in the stage's lane at the commit its end merged, into `<git common dir>/yard/play/<game>/stop-<n>/`:
// outside every checkout and untracked, since a build is 45 to 91 MB (the second game's slice 62 MB) and a tracked one
// would stay in a public history for good. Its record is `runs/<game>/stops/<n>/copy.json`, small and tracked: what was
// built, from which commit, in which kind of lane, and the folders outside `yard/` and `docs/yard/` its client imports.
// The build's folder holds `play.json`, the game as the play page lists it, so serving it imports no client code.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { STAGES, type Lane, type StageId } from "../graph.ts";
import type { StopNo } from "./state.ts";
import { duBytes, bytesText, makeSparseLane } from "./disk.ts";
import { MODULE, moduleGraph } from "./modules.ts";
import * as L from "./lanes.ts";
import { runTracked } from "./reap.ts";
import { gameScratch } from "./scratch.ts";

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

/** The stop whose copy the run records last built (`built`), or null when none is recorded. */
export function newestCopyStop(runDir: string): StopNo | null {
  const copies = ([1, 2, 3] as const).flatMap((n) => {
    const c = readCopy(runDir, n);
    return c === null ? [] : [c];
  });
  return copies.length === 0 ? null : copies.reduce((a, b) => (Date.parse(b.built) > Date.parse(a.built) ? b : a)).stop;
}

/** The latest stop's copy a run records, or null. */
export function latestCopy(runDir: string): PlayCopy | null {
  for (const n of [3, 2, 1] as const) {
    const c = readCopy(runDir, n);
    if (c !== null) return c;
  }
  return null;
}

// ---- the newest playable copy (LN386) -------------------------------------------------------------------------------
//
// A game that has been playable on a screen stays playable while it is reworked (BRIEF 5.47, the owner: "And the beast
// was playable."). The third game was played as v0.5 on 2026-12-12, sent back to its research and mechanic stages, and
// from then the trunk held no client for it and STATUS.md said "the text game": the build he played was never a stop's
// copy, and nothing kept it. Beside the stops' copies a run keeps two more kinds, each built outside every lane:
//
// - registered: a commit or a tag named by `pnpm yard stage-play --game <id> --register <ref>` (the Beast's v0.5);
// - kept: the trunk's client as it stood, made before a send-back that will remove or rebuild it, when the run keeps no
//   copy (`keepPlayable`, which the runner and `yard back` call).
//
// Their records are `runs/<game>/copies/<commit>.json`, small and tracked; their builds `<git common dir>/yard/play/
// <game>/kept-<commit>/`. The newest of every kind, by when it was built, is the game's newest playable copy: `yard stage-play`
// serves it, and STATUS.md's first line names it, whatever the trunk holds now.

/** A copy kept beside the stops' copies: registered from a commit or a tag, or kept before a send-back. */
export type KeptCopy = {
  readonly game: string;
  readonly made: "registered" | "kept";
  /** registered: the ref the command named (a tag, a branch or a commit); kept: what sent the game back. */
  readonly from: string;
  readonly commit: string;
  /** The commit's own date: how old the game in the copy is. */
  readonly committed: string;
  readonly built: string;
  /** Its folder, from the repository's shared git folder's `yard/`. */
  readonly folder: string;
  readonly bytes: number;
  readonly imports: readonly string[];
};

/** A playable copy of any kind: a stop's, made at a stage's end, or a kept one. */
export type Playable = (PlayCopy & { readonly made: "stage-end" }) | KeptCopy;

const short = (commit: string): string => commit.slice(0, 12);
export const keptRecordPath = (runDir: string, commit: string): string => join(runDir, "copies", `${short(commit)}.json`);
export const keptFolderName = (game: string, commit: string): string => `play/${game}/kept-${short(commit)}`;

/** Every kept copy a run records. A record that does not parse is skipped. */
export function keptCopies(runDir: string): readonly KeptCopy[] {
  const dir = join(runDir, "copies");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => {
      try {
        const x = JSON.parse(readFileSync(join(dir, f), "utf8")) as KeptCopy;
        return typeof x.commit === "string" && typeof x.folder === "string" && (x.made === "registered" || x.made === "kept") ? [x] : [];
      } catch {
        return [];
      }
    });
}

/** The game's newest playable copy: the one of every kind built last, or null when the run keeps none. */
export function newestPlayable(runDir: string): Playable | null {
  const stops = ([1, 2, 3] as const).flatMap((n): Playable[] => {
    const c = readCopy(runDir, n);
    return c === null ? [] : [{ ...c, made: "stage-end" }];
  });
  const all: Playable[] = [...stops, ...keptCopies(runDir)];
  return all.length === 0 ? null : all.reduce((a, b) => (Date.parse(b.built) > Date.parse(a.built) ? b : a));
}

/** Which build a copy is, in a few words. */
export function copyName(c: Playable): string {
  switch (c.made) {
    case "stage-end":
      return `the copy ${c.stage}'s end built at ${short(c.commit)}`;
    case "registered":
      return `the copy registered from ${c.from} (${short(c.commit)})`;
    case "kept":
      return `the copy kept before ${c.from} (${short(c.commit)})`;
  }
}

/** How old a copy's game is: its commit's date for a kept copy, its build's for a stop's (built as its stage merged). */
export function copyAge(c: Playable, now: string): string {
  const at = c.made === "stage-end" ? c.built : c.committed;
  const minutes = Math.max(0, Math.round((Date.parse(now) - Date.parse(at)) / 60_000));
  const old = minutes < 120 ? `${minutes} minute${minutes === 1 ? "" : "s"}` : minutes < 48 * 60 ? `${Math.round(minutes / 60)} hours` : `${Math.round(minutes / 1440)} days`;
  return `of ${at.slice(0, 10)}, ${old} old`;
}

/** Whether a copy's build is on this machine; null when `repo` is no git checkout to ask. */
export function copyHere(repo: string, c: Pick<Playable, "folder">): boolean | null {
  try {
    return existsSync(join(L.yardDir(repo), c.folder, "index.html"));
  } catch {
    return null;
  }
}

/**
 * Whether the game can be played now, and how (LN382, LN386): the newest playable copy first, whatever the trunk holds,
 * with which build it is and how old; else the trunk's client built by the play command; else the text game. STATUS.md
 * opens with it.
 */
export function playNowLine(dir: string, repo: string, game: string, now: string): string {
  const c = newestPlayable(dir);
  const client = hasClient(repo, game);
  if (c !== null) {
    const here = copyHere(repo, c) === false ? `; it is recorded and not on this machine, so \`pnpm yard stage-play --game ${game} --register ${short(c.commit)}\` builds it again` : "";
    const trunk = client ? `\`pnpm yard stage-play --game ${game} --build\` builds the trunk's client as it stands` : "the trunk holds no client now";
    return `Play now: \`pnpm yard stage-play --game ${game}\` serves ${copyName(c)}, ${copyAge(c, now)}${here}; ${trunk}.`;
  }
  if (client) return `Play now: \`pnpm yard stage-play --game ${game} --build\` builds the trunk's client as it stands; no stage has left a copy yet.`;
  return `Play now: the text game, \`pnpm yard stage-play --game ${game} --text\`; the screen comes with the slice (T7).`;
}

/** Whether a commit's manifest names a client for the game. */
export function clientAt(repo: string, commit: string, game: string): boolean {
  const r = L.gitTry(repo, ["show", `${commit}:yard/games/${game}/game.json`]);
  if (r.code !== 0) return false;
  try {
    const client = (JSON.parse(r.out) as { readonly client?: unknown }).client;
    return typeof client === "string" && client !== "";
  } catch {
    return false;
  }
}

export type KeepCopy = {
  readonly repo: string;
  readonly game: string;
  /** A commit, a tag or a branch of the repository. */
  readonly ref: string;
  /** The run folder the record goes in (`runs/<game>`). */
  readonly runDir: string;
  readonly made: KeptCopy["made"];
  /** kept: what sends the game back; registered: the ref, by default. */
  readonly from?: string;
  readonly now: string;
  readonly limitMs?: number;
};

/**
 * Builds a commit's client into a kept copy and records it: in a scratch checkout of that commit beside the game's
 * lanes and never a lane (`<lanes' folder>/<game>/scratch/play/<commit>`, run/scratch.ts), sparse as a graphics lane
 * with what its client draws from and imports, its packages installed, its own `yard stage-play --copy` run (or the lanes'
 * config's `play`), and the checkout removed. A copy of that commit already built is the answer, built again only when
 * its folder is gone, and named the newest again. The record names no folder of this machine.
 */
export async function keepCopy(k: KeepCopy): Promise<{ readonly copy: KeptCopy | null; readonly lines: readonly string[] }> {
  const said = L.gitTry(k.repo, ["rev-parse", "--verify", "--quiet", `${k.ref}^{commit}`]);
  if (said.code !== 0) return { copy: null, lines: [`no copy of ${k.game} is made: ${k.ref} is no commit or tag of this repository`] };
  const commit = said.out.trim();
  const from = k.from ?? k.ref;
  const had = keptCopies(k.runDir).find((c) => c.commit === commit) ?? null;
  if (had !== null && copyHere(k.repo, had) === true) {
    // Named again, it is the newest copy again, with no build.
    const again: KeptCopy = { ...had, made: k.made, from, built: k.now };
    L.writeJson(keptRecordPath(k.runDir, commit), again);
    return { copy: again, lines: [`${copyName(again)} is built already (${again.folder}), and is the newest copy again; \`pnpm yard stage-play --game ${k.game}\` serves it`] };
  }
  if (!clientAt(k.repo, commit, k.game)) return { copy: null, lines: [`no copy of ${k.game} is made: at ${short(commit)} (${k.ref}) the game has no client`] };
  const c = L.readConfig(k.repo);
  // game-lanes.ts reads what a client imports from this module: loaded here, not at the top, so neither loads first.
  const { holdCones, conesOf } = await import("./game-lanes.ts");
  const wt = join(gameScratch(k.repo, k.game), "play", short(commit));
  // The scratch checkout holds the commit and the build's own output, no one's work: its folder goes, and git forgets it.
  const drop = (): void => {
    rmSync(wt, { recursive: true, force: true });
    L.gitTry(k.repo, ["worktree", "prune"]);
  };
  drop();
  mkdirSync(dirname(wt), { recursive: true });
  try {
    const fit = makeSparseLane(k.repo, wt, commit, { cones: conesOf(k.game, "graphics") });
    if (!fit.ok) return { copy: null, lines: [`no copy of ${k.game} at ${short(commit)} is made: ${fit.lines.join("; ")}`] };
    const widen = holdCones(wt, k.game, "graphics");
    if (widen !== null) return { copy: null, lines: [`no copy of ${k.game} at ${short(commit)} is made: ${widen.message}`] };
    const installed = L.installIfStale(c, wt, `the scratch checkout of ${short(commit)}`);
    if (installed.fault !== null) return { copy: null, lines: [`no copy of ${k.game} at ${short(commit)} is made: ${installed.fault.message}`] };
    const out = join(L.yardDir(k.repo), keptFolderName(k.game, commit));
    const fresh = `${out}.new`;
    rmSync(fresh, { recursive: true, force: true });
    const [cmd, ...args] = copyCommand(c, wt);
    const limitMs = k.limitMs ?? 30 * 60_000;
    const r = await runTracked(join(dirname(wt), "started"), "play", cmd!, [...args, "--game", k.game, "--out", fresh], join(wt, "yard"), limitMs);
    if (r.code !== 0 || !existsSync(join(fresh, "index.html"))) {
      rmSync(fresh, { recursive: true, force: true });
      const why = r.code !== 0 ? `${r.hung ? `past ${Math.round(limitMs / 60_000)} min` : `exit ${r.code}`}: ${(r.err || r.out).trim().split("\n").slice(-3).join(" ").slice(0, 300)}` : "the build left no index.html";
      return { copy: null, lines: [`no copy of ${k.game} at ${short(commit)} is made: its build failed (${why})`] };
    }
    rmSync(out, { recursive: true, force: true });
    renameSync(fresh, out);
    const committed = new Date(L.git(k.repo, ["show", "-s", "--format=%cI", commit]).trim()).toISOString();
    const copy: KeptCopy = { game: k.game, made: k.made, from, commit, committed, built: k.now, folder: keptFolderName(k.game, commit), bytes: duBytes(out), imports: clientImports(wt, k.game).outside };
    L.writeJson(keptRecordPath(k.runDir, commit), copy);
    return { copy, lines: [`${copyName(copy)} is built (${bytesText(copy.bytes)}, ${copy.folder}), outside every lane; \`pnpm yard stage-play --game ${k.game}\` serves it`] };
  } finally {
    drop();
  }
}

/**
 * Before a send-back that will remove or rebuild the game's client (the owner's `yard back`, or a step back the runner
 * takes): the newest playable copy when the run keeps one on this machine, with no build; else, when the trunk's head
 * holds a client, a copy of it built and kept; else none, and the line says the game has never had a screen there.
 */
export async function keepPlayable(a: { readonly repo: string; readonly game: string; readonly runDir: string; readonly why: string; readonly now: string }): Promise<{ readonly copy: Playable | null; readonly lines: readonly string[] }> {
  const newest = newestPlayable(a.runDir);
  if (newest !== null && copyHere(a.repo, newest) === true) return { copy: newest, lines: [`${a.game}'s newest playable copy stays as it is: ${copyName(newest)}; \`pnpm yard stage-play --game ${a.game}\` serves it`] };
  const trunk = L.sha(a.repo, L.readConfig(a.repo).trunk);
  if (trunk === null || !clientAt(a.repo, trunk, a.game)) return { copy: null, lines: [`no playable copy of ${a.game} is kept: the trunk holds no client for it`] };
  return keepCopy({ repo: a.repo, game: a.game, ref: trunk, runDir: a.runDir, made: "kept", from: a.why, now: a.now });
}

// ---- what a client imports ------------------------------------------------------------------------------------------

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
 * `yard stage-play --copy` unless the lanes' config names another (lanes.json `play`). */
export const copyCommand = (c: Pick<L.LaneConfig, "play">, checkout: string): readonly string[] =>
  c.play && c.play.length > 0 ? c.play : [process.execPath, "harness/bin/yard.ts", existsSync(join(checkout, "yard/harness/cmd/stage-play.ts")) ? "stage-play" : "play", "--copy"];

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
  lines.push(`the play copy for stop ${m.stop} is built at ${m.commit.slice(0, 12)} in the ${m.lane} lane (${bytesText(copy.bytes)}, ${relative(L.yardDir(m.repo), out)}, ${pictures} of its recorded pictures for the page); \`pnpm yard stage-play --game ${m.game}\` serves it`);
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
