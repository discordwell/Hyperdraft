// The watch over hosted builds (bin/readings-watch.ts runs it): when a game's release names a build nobody has read, it
// is read, and its page goes onto the trunk. The trunk itself says what has been read: the facts beside each page name
// their build. So the watch keeps no list of its own, and one that is stopped at any moment goes on where the trunk is.
//
// It writes to one branch, the trunk, from a worktree of its own that holds nothing but the readings, and commits
// nothing but them. It never touches the branch the releases stand on.

import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { GitRun } from "../../../harness/run/lanes.ts";
import { git, gitTry, sha } from "../../../harness/run/lanes.ts";
import type { Judged } from "./reading.ts";
import { standsFor, titled, unreadOf } from "./reading-words.ts";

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
  /**
   * Reads a build: writes GAME.md and GAME.json into `to`. `last`: the facts of the game's page as it stands, its words
   * beside them, if it has one. While less than half of the plain runs are played it asks `overtaken` now and then, and
   * where a newer build of other rules has come it stops: "overtaken".
   */
  readonly read: (h: Hosted, to: string, last: string | null, overtaken: () => boolean) => Promise<"read" | "overtaken">;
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

/** The builds hosted before `commit`, the last one first, whatever has been hosted since; for one never hosted, all there were. */
export function hostedEarlier(repo: string, ref: string, game: string, commit: string): string[] {
  const all = [...releases(repo, ref, game)];
  return all.slice(all.indexOf(commit) + 1);
}

/** The build hosted just before `commit`; for one never hosted, the one hosted now. Null: none was. */
export const hostedBefore = (repo: string, ref: string, game: string, commit: string): string | null => hostedEarlier(repo, ref, game, commit)[0] ?? null;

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

/** What may make the test player of the one build judge a move otherwise than that of the other, the player being part of each build: what the game says its board is worth, the player's own code. */
export function judgedOtherwise(repo: string, game: string, a: string, b: string): Judged[] {
  const its = differing(repo, a, b, [`yard/games/${game}`, SIM]) ?? [];
  const value = its.some((f) => !f.startsWith(`${SIM}/`) && f.endsWith("/value.ts"));
  const player = its.some((f) => f.startsWith(`${SIM}/`) && WEIGHS.includes(f.slice(SIM.length + 1).replace(/\.ts$/, "")));
  return [...(value ? ["value" as const] : []), ...(player ? ["player" as const] : [])];
}

/** Of a game's own folder, what is seen, heard, told or tested, and its release: nothing a run comes to. */
const SHOWN = /^(client|art|audio|bible|sound|skin|look|style|wiki|examples|readers|docs|test)\/|^(release|tsconfig)\.json$|^[^/]*\.mjs$/;
/** The same of any folder. */
const TOLD = /\/test\/|\.test\.tsx?$|\.(md|png|webp|svg|css|jsonl)$/;
const CORE = "yard/packages/core/src";
const TOLD_IN: readonly (readonly [string, RegExp])[] = [
  [CORE, /^(text\/|view\.ts$)/],
  // What only the kit, the readings and the pages are made of: no build's own player plays by them.
  [SIM, /^(kit|habits|first-meeting|reading|how-sure|run-facts|run-page|cli|task)[^/]*\.ts$/],
];

/** Whether two builds of a game have the same rules and the same test player: nothing but what is seen, heard, told or tested differs. False where that cannot be told. */
export function sameRules(repo: string, game: string, a: string, b: string): boolean {
  const own = `yard/games/${game}`;
  // A game may keep its cards and foes in a package, and not in its own folder: its manifest says where.
  const manifest = json<{ pack?: { module?: string } }>(gitTry(repo, ["show", `${b}:${own}/game.json`]).out);
  const content = manifest?.pack?.module === undefined ? own : dirname(manifest.pack.module);
  const its = differing(repo, a, b, [own, content, "yard/packages/mechanics/src", CORE, SIM]);
  if (its === null) return false;
  const under = (dir: string, f: string): string | null => (f.startsWith(`${dir}/`) ? f.slice(dir.length + 1) : null);
  const shown = (f: string): boolean => SHOWN.test(under(own, f) ?? "") || TOLD.test(f) || /^wiki\//.test(under(content, f) ?? "") || TOLD_IN.some(([dir, told]) => told.test(under(dir, f) ?? ""));
  return its.every(shown);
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

const shown = (w: Watch, at: string, file: string): string | null => {
  const r = gitTry(w.repo, ["show", `${at}:${READINGS}/${file}`]);
  return r.code === 0 ? r.out : null;
};

const stands = (commit: string): string => `- ${standsFor(commit)}`;

/** The build a page was read on, by its title where that names one, else by the facts beside it. Null: neither names a build. */
export function readOn(repo: string, remote: string, page: { readonly words: string | null; readonly facts: string | null }): string | null {
  const named = titled(page.words ?? "");
  return (named === null ? null : brought(repo, remote, named)) ?? json<{ commit?: string }>(page.facts ?? "")?.commit ?? null;
}

/** The build a game's page on the trunk was read on, and whether it tells of this one: read on it, or said to stand for it, or that the runs of this one were too few. */
function pageFor(w: Watch, h: Hosted): { readonly commit: string | null; readonly tells: boolean } {
  const words = shown(w, trunk(w), `${h.game}.md`);
  const commit = readOn(w.repo, w.remote, { words, facts: shown(w, trunk(w), `${h.game}.json`) });
  return { commit, tells: commit === h.commit || (commit !== null && [stands(h.commit), `- ${unreadOf(h.commit)}`].some((l) => (words ?? "").includes(l))) };
}

/** The facts of the game's last page that is of another build than this, as a file for the reader with the page's words beside it; null where there is none. */
export function lastFacts(w: Watch, h: Hosted): string | null {
  // Of both files: a line may have been put on the page after its facts were written.
  for (const at of git(w.repo, ["log", "-20", "--format=%H", trunk(w), "--", `${READINGS}/${h.game}.json`, `${READINGS}/${h.game}.md`]).split("\n").filter((l) => l !== "")) {
    const text = shown(w, at, `${h.game}.json`);
    const its = shown(w, at, `${h.game}.md`);
    const commit = readOn(w.repo, w.remote, { words: its, facts: text });
    if (text === null || commit === null || commit === h.commit) continue;
    const file = join(w.state, "last", `${h.game}.json`);
    const words = file.replace(/\.json$/, ".md");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    rmSync(words, { force: true });
    if (its !== null) writeFileSync(words, its);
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
  return hosted(w).find((h) => !pageFor(w, h).tells && !waiting(h)) ?? null;
}

/** Whether a newer build of the game is hosted by now, with other rules: then the one being read is one nobody plays. */
export function overtaken(w: Watch, h: Hosted): boolean {
  if (!fetched(w)) return false;
  const now = hosted(w).find((x) => x.game === h.game)?.commit;
  return now !== undefined && now !== h.commit && brought(w.repo, w.remote, now) !== null && !sameRules(w.repo, h.game, h.commit, now);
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
function commit(w: Watch, h: Hosted, message: string): void {
  const files = [`${READINGS}/${h.game}.md`, `${READINGS}/${h.game}.json`];
  git(w.worktree, ["add", "--", ...files]);
  if (gitTry(w.worktree, ["diff", "--cached", "--quiet", "--", ...files]).code === 0) return;
  git(w.worktree, ["commit", "--quiet", "-m", `reading: ${message}`, "--", ...files]);
}

/** Puts a reading's page and facts into the worktree, each whole or not at all, and commits them. False: the reading had too few runs, and left the page of an earlier build as it was but for a line that says so. */
function placed(w: Watch, h: Hosted, from: string): boolean {
  mkdirSync(join(w.worktree, READINGS), { recursive: true });
  for (const f of [`${h.game}.md`, `${h.game}.json`]) {
    const to = join(w.worktree, READINGS, f);
    copyFileSync(join(from, f), `${to}.part`);
    renameSync(`${to}.part`, to);
  }
  const text = readFileSync(join(from, `${h.game}.md`), "utf8");
  const told = !text.includes(`- ${unreadOf(h.commit)}`);
  commit(w, h, told ? text.split("\n")[0]!.replace(/^# /, "") : `${h.game}, too few runs of the build ${h.commit.slice(0, 9)}: the page there is stays`);
  return told;
}

/** Where the game's page was read on a build of the same rules, says on it that it stands for this one too. False: it was not. */
function standing(w: Watch, h: Hosted): boolean {
  const { commit: on } = pageFor(w, h);
  if (on === null || [on, h.commit].some((c) => brought(w.repo, w.remote, c) === null) || !sameRules(w.repo, h.game, on, h.commit)) return false;
  ready(w);
  git(w.worktree, ["merge", "--quiet", "--no-edit", "-X", "ours", trunk(w)]);
  const page = join(w.worktree, READINGS, `${h.game}.md`);
  const text = readFileSync(page, "utf8").trimEnd();
  // It is there already where an earlier look could not push it.
  if (!text.includes(stands(h.commit))) writeFileSync(page, `${text}\n${stands(h.commit)}\n`);
  commit(w, h, `${h.game}'s page stands for the build ${h.commit.slice(0, 9)}`);
  return true;
}

// ---- one look ----------------------------------------------------------------------------------------------------------

/** Puts a page that tells of this build on the trunk; `anew`: read, even where the page there is of the same rules. False: it failed, which is in the log, and it will be tried again. */
export async function readOne(w: Watch, h: Hosted, anew = false): Promise<boolean> {
  const [name, to] = [h.commit.slice(0, 9), join(w.state, "pages", h.commit.slice(0, 12))];
  try {
    const same = !anew && standing(w, h);
    let told = true;
    if (!same) {
      mkdirSync(to, { recursive: true });
      w.say(`${h.game}: reading ${name}`);
      if ((await w.read(h, to, lastFacts(w, h), () => overtaken(w, h))) === "overtaken") {
        w.say(`${h.game}: ${name} is left, a newer build with other rules is hosted`);
        return true;
      }
      ready(w);
      told = placed(w, h, to);
    }
    if (!(await pushed(w))) throw new Error("the page is made, and could not be pushed");
    w.say(`${h.game}: ${name} ${same ? "has the rules of the build its page was read on, which stands" : told ? `is read and on ${w.trunk}` : "had too few runs: the page there is stays, with a line that says so. Given more time (--once, --minutes), it goes on from them"}`);
  } catch (e) {
    note(w, h.commit, true);
    w.say(`${h.game}: FAILED on ${name}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
  note(w, h.commit, false);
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
