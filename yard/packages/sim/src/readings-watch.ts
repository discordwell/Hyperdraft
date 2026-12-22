// The watch over hosted builds (bin/readings-watch.ts runs it): when a game's release names a build nobody has read, it
// is read, and its page goes onto the trunk. The trunk itself says what has been read: the facts beside each page name
// their build. So the watch keeps no list of its own, and one that is stopped at any moment goes on where the trunk is.
//
// It writes to one branch, the trunk, from a worktree of its own that holds nothing but the readings, and commits
// nothing but them. It never touches the branch the releases stand on.

import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { GitRun } from "../../../harness/run/lanes.ts";
import { git, gitTry, sha } from "../../../harness/run/lanes.ts";

export const READINGS = "yard/playtests/readings";

export type Hosted = {
  readonly game: string;
  readonly commit: string;
  /** The build the release named before this one; null for a game's first. */
  readonly before: string | null;
  /** When the release named it, in seconds. */
  readonly moved: number;
};

export type Watch = {
  /** Any checkout of the repository: only its remote's branches are read, and it is fetched into. */
  readonly repo: string;
  /** The watch's own worktree, made if there is none. */
  readonly worktree: string;
  /** The watch's own folder: its log, its failures and the pages as they are made. */
  readonly state: string;
  readonly remote: string;
  /** The branch the releases stand on, and the one the readings go to. */
  readonly main: string;
  readonly trunk: string;
  /** Reads a build: writes GAME.md and GAME.json into `to`. `last` is the facts of the build hosted before it, if that was read. */
  readonly read: (h: Hosted, to: string, last: string | null) => Promise<void>;
  readonly say: (line: string) => void;
  readonly now?: () => number;
};

const json = <T>(text: string): T | null => {
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

const main = (w: Watch): string => `refs/remotes/${w.remote}/${w.main}`;
const trunk = (w: Watch): string => `refs/remotes/${w.remote}/${w.trunk}`;

/** Brings in both branches; false where the remote cannot be reached, which is a thing to try again. */
export function fetched(w: Watch): boolean {
  const refs = [w.main, w.trunk].map((b) => `+refs/heads/${b}:refs/remotes/${w.remote}/${b}`);
  const r = gitTry(w.repo, ["fetch", "--quiet", "--no-tags", w.remote, ...refs]);
  if (r.code !== 0) w.say(`could not fetch: ${lastLine(r)}`);
  return r.code === 0;
}
const lastLine = (r: GitRun): string => (r.err || r.out).trim().split("\n").at(-1) ?? "";

/** The builds a game's release has named on `ref`, the newest first, each once, as they are asked for. */
function* releases(repo: string, ref: string, game: string): Generator<string> {
  const file = `yard/games/${game}/release.json`;
  const out: string[] = [];
  for (const at of gitTry(repo, ["log", "--format=%H", ref, "--", file]).out.split("\n").filter((l) => l !== "")) {
    const commit = json<{ commit?: string }>(gitTry(repo, ["show", `${at}:${file}`]).out)?.commit;
    if (typeof commit !== "string" || out.includes(commit)) continue;
    out.push(commit);
    yield commit;
  }
}

/** The build hosted before `commit`, whatever has been hosted since; for one never hosted, the one hosted now. Null: none was. */
export function hostedBefore(repo: string, ref: string, game: string, commit: string): string | null {
  let now: string | null = null;
  let met = false;
  for (const c of releases(repo, ref, game)) {
    if (met) return c;
    now ??= c;
    met = c === commit;
  }
  return met ? null : now;
}

/** The commit in full, fetched by its name if it is not here: a build may stand on its game's own branch, which nobody fetched. Null: it cannot be had. */
export function brought(repo: string, remote: string, commit: string): string | null {
  const at = (): string | null => {
    const r = gitTry(repo, ["rev-parse", "--quiet", "--verify", `${commit}^{commit}`]);
    return r.code === 0 ? r.out.trim() : null;
  };
  return at() ?? (gitTry(repo, ["fetch", "--quiet", "--no-tags", remote, commit]).code === 0 ? at() : null);
}

/** Of these paths, the files that differ between two commits, from the top of the repository; null where a commit cannot be had. */
function differing(repo: string, a: string, b: string, paths: readonly string[]): string[] | null {
  const there = paths.filter((p) => [a, b].some((c) => gitTry(repo, ["cat-file", "-e", `${c}:${p}`]).code === 0));
  if (there.length === 0) return null;
  const r = gitTry(repo, ["diff", "--no-renames", "--name-only", a, b, "--", ...there.map((p) => `:/${p}`)]);
  return r.code === 0 ? r.out.split("\n").filter((f) => f !== "") : null;
}

const SIM = "yard/packages/sim/src";
/** The parts of a build's own test player that weigh a move, beside what the game says of its own board (`value.ts`). */
const WEIGHS = ["policy", "eval", "bot", "bots", "turn-search", "encounter-search", "lookahead", "fight-pay", "card-price", "run-policy", "deck-policy"];

/** Whether the test player of the one build may judge a move otherwise than that of the other: the player is part of each build. */
export function judgedOtherwise(repo: string, game: string, a: string, b: string): boolean {
  const its = differing(repo, a, b, [`yard/games/${game}`, SIM]) ?? [];
  return its.some((f) => (f.startsWith(`${SIM}/`) ? WEIGHS.includes(f.slice(SIM.length + 1).replace(/\.ts$/, "")) : f.endsWith("/value.ts")));
}

/** Every hosted build, the one that moved last first. */
export function hosted(w: Pick<Watch, "repo" | "remote" | "main">): Hosted[] {
  const at = `refs/remotes/${w.remote}/${w.main}`;
  const files = git(w.repo, ["ls-tree", "-r", "--name-only", "--full-tree", at, "--", "yard/games"]).split("\n");
  return files
    .flatMap((f) => {
      const game = /^yard\/games\/([^/]+)\/release\.json$/.exec(f)?.[1];
      const commit = game === undefined ? undefined : releases(w.repo, at, game).next().value;
      return game === undefined || commit === undefined ? [] : [{ game, commit, before: hostedBefore(w.repo, at, game, commit), moved: Number(git(w.repo, ["log", "-1", "--format=%ct", at, "--", f])) }];
    })
    .sort((a, b) => b.moved - a.moved);
}

/** The commit a game's page on `ref` was read on, or null for a game with none. */
function readAt(w: Watch, ref: string, game: string): string | null {
  const r = gitTry(w.repo, ["show", `${ref}:${READINGS}/${game}.json`]);
  return r.code === 0 ? (json<{ commit?: string }>(r.out)?.commit ?? null) : null;
}

/** The facts of the build hosted before this one, as a file for the reader; null where it was never read. */
export function lastFacts(w: Watch, h: Hosted): string | null {
  const path = `${READINGS}/${h.game}.json`;
  for (const at of git(w.repo, ["log", "-20", "--format=%H", trunk(w), "--", path]).split("\n").filter((l) => l !== "")) {
    const text = gitTry(w.repo, ["show", `${at}:${path}`]).out;
    if (h.before === null || json<{ commit?: string }>(text)?.commit !== h.before) continue;
    const file = join(w.state, "last", `${h.game}.json`);
    mkdirSync(join(w.state, "last"), { recursive: true });
    writeFileSync(file, text);
    return file;
  }
  return null;
}

// ---- a build that could not be read ----------------------------------------------------------------------------------

type Failures = Readonly<Record<string, { readonly times: number; readonly at: number }>>;
const failuresFile = (w: Watch): string => join(w.state, "failures.json");
const failures = (w: Watch): Failures => (existsSync(failuresFile(w)) ? (json<Failures>(readFileSync(failuresFile(w), "utf8")) ?? {}) : {});
const nowOf = (w: Watch): number => (w.now ?? Date.now)();

/** Ten minutes after the first failure, twice as long after each other, six hours at most. */
const waits = (times: number): number => Math.min(6 * 3_600_000, 600_000 * 2 ** (times - 1));

function note(w: Watch, commit: string, failed: boolean): void {
  const { [commit]: was, ...rest } = failures(w);
  mkdirSync(w.state, { recursive: true });
  writeFileSync(failuresFile(w), JSON.stringify(failed ? { ...rest, [commit]: { times: (was?.times ?? 0) + 1, at: nowOf(w) } } : rest));
}

/** The build to read now: the last moved of those whose page is of another build, and which has not just failed. */
export function due(w: Watch): Hosted | null {
  const f = failures(w);
  const waiting = (h: Hosted): boolean => f[h.commit] !== undefined && nowOf(w) < f[h.commit]!.at + waits(f[h.commit]!.times);
  return hosted(w).find((h) => readAt(w, trunk(w), h.game) !== h.commit && !waiting(h)) ?? null;
}

// ---- the worktree ------------------------------------------------------------------------------------------------------

/** The watch's worktree, on the trunk as it was last fetched, holding the readings alone; whatever a stopped watch left there is put right. */
export function ready(w: Watch): void {
  const dir = resolve(w.worktree);
  if (!existsSync(dir)) git(w.repo, ["worktree", "add", "--detach", "--no-checkout", dir, trunk(w)]);
  const top = gitTry(dir, ["rev-parse", "--show-toplevel", "--git-dir"]);
  const [at, gitDir] = top.out.trim().split("\n");
  if (top.code !== 0 || at !== dir) throw new Error(`${dir} is there and is no worktree of this repository: name another with --worktree`);
  if (gitTry(dir, ["symbolic-ref", "-q", "HEAD"]).code === 0) throw new Error(`${dir} has a branch checked out: the watch needs a worktree of its own, name another with --worktree`);
  // Left by a git of ours that was killed: the watch's lock says no other is at work here.
  rmSync(join(resolve(dir, gitDir!), "index.lock"), { force: true });
  if (gitTry(dir, ["rev-parse", "-q", "--verify", "MERGE_HEAD"]).code === 0) git(dir, ["merge", "--abort"]);
  if (existsSync(join(resolve(dir, gitDir!), "index")) && gitTry(dir, ["config", "--bool", "core.sparseCheckout"]).out.trim() === "true") return;
  git(dir, ["sparse-checkout", "set", "--cone", READINGS]);
  git(dir, ["checkout", "--quiet", "--detach", "HEAD"]);
}

/** How often a push that was refused, because the trunk moved again, is tried. */
const TRIES = 5;

/** Puts what the worktree has committed onto the trunk, with what others pushed merged in. False: try again later. */
export async function pushed(w: Watch): Promise<boolean> {
  const dir = w.worktree;
  for (let i = 0; i < TRIES; i++) {
    if (i > 0) await new Promise((ok) => setTimeout(ok, 1000 * i));
    if (!fetched(w)) continue;
    // Only the readings can differ on both sides, and of two pages of one game the one made here is the newer.
    const m = gitTry(dir, ["merge", "--quiet", "--no-edit", "-X", "ours", trunk(w)]);
    if (m.code !== 0) {
      gitTry(dir, ["merge", "--abort"]);
      w.say(`could not merge ${w.trunk}: ${lastLine(m)}`);
      return false;
    }
    if (sha(dir, "HEAD") === sha(dir, trunk(w))) return true;
    const p = gitTry(dir, ["push", "--quiet", w.remote, `HEAD:refs/heads/${w.trunk}`]);
    if (p.code === 0) return true;
    w.say(`push ${i + 1} refused: ${lastLine(p)}`);
  }
  return false;
}

/** Commits a game's page and facts, and nothing else. */
function commit(w: Watch, h: Hosted, from: string): void {
  const files = [`${READINGS}/${h.game}.md`, `${READINGS}/${h.game}.json`];
  mkdirSync(join(w.worktree, READINGS), { recursive: true });
  for (const f of files) {
    const to = join(w.worktree, f);
    copyFileSync(join(from, f.slice(READINGS.length + 1)), `${to}.part`);
    renameSync(`${to}.part`, to);
  }
  const title = readFileSync(join(from, `${h.game}.md`), "utf8").split("\n")[0]!.replace(/^# /, "");
  git(w.worktree, ["add", "--", ...files]);
  if (gitTry(w.worktree, ["diff", "--cached", "--quiet", "--", ...files]).code === 0) return;
  git(w.worktree, ["commit", "--quiet", "-m", `reading: ${title}`, "--", ...files]);
}

// ---- one look ----------------------------------------------------------------------------------------------------------

/** Reads one build and puts its page on the trunk. False: it failed, which is in the log, and it will be tried again. */
export async function readOne(w: Watch, h: Hosted): Promise<boolean> {
  const to = join(w.state, "pages", h.commit.slice(0, 12));
  mkdirSync(to, { recursive: true });
  w.say(`${h.game}: reading ${h.commit.slice(0, 9)}`);
  try {
    await w.read(h, to, lastFacts(w, h));
    ready(w);
    commit(w, h, to);
    if (!(await pushed(w))) throw new Error("the page is made, and could not be pushed");
  } catch (e) {
    note(w, h.commit, true);
    w.say(`${h.game}: FAILED on ${h.commit.slice(0, 9)}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
  note(w, h.commit, false);
  w.say(`${h.game}: ${h.commit.slice(0, 9)} is read and on ${w.trunk}`);
  return true;
}

/** One look at the releases: reads the build that is due, if one is. True: it read one, so look again at once. */
export async function look(w: Watch): Promise<boolean> {
  if (!fetched(w)) return false;
  const h = due(w);
  if (h === null) return false;
  await readOne(w, h);
  return true;
}

/** The watch's own names of branches: it writes to the trunk alone. */
export function checked(w: Watch): Watch {
  if (w.trunk === w.main || w.trunk === "main") throw new Error(`the readings go to the trunk, never to ${w.trunk}`);
  return w;
}
