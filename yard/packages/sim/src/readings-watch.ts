// The watch over hosted builds (bin/readings-watch.ts runs it): when a game's release names a build nobody has read, it
// is read, and its page goes onto the trunk. The trunk itself says what has been read: the facts beside each page name
// their build. So the watch keeps no list of its own, and one that is stopped at any moment goes on where the trunk is.
//
// It writes to one branch, the trunk, and nothing but the readings: a commit of a page and its facts on the trunk as it
// is by then, made without a checkout. A page that somebody else put there of the same build, or of a later one, while this
// one was read stays. It never touches the branch the releases stand on.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { GitRun } from "../../../harness/run/lanes.ts";
import { git, gitTry } from "../../../harness/run/lanes.ts";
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
  /** The watch's own folder, one watch's alone: its log, its failures and the pages as they are made. */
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

/** The same of a game's page, its title's short name looked for among the builds hosted first: one of those may stand on a branch nobody fetched, and a short name cannot be fetched. */
function readOnHosted(w: Watch, all: readonly string[], page: { readonly words: string | null; readonly facts: string | null }): string | null {
  const named = titled(page.words ?? "");
  return (named === null ? undefined : all.find((c) => c.startsWith(named))) ?? readOn(w.repo, w.remote, page);
}

/** The build a game's page on the trunk was read on, and whether it tells of this one: read on it, or said to stand for it, or that the runs of this one were too few. */
function pageFor(w: Watch, h: Hosted): { readonly commit: string | null; readonly tells: boolean } {
  const words = shown(w, trunk(w), `${h.game}.md`);
  const commit = readOnHosted(w, [...releases(w.repo, main(w), h.game)], { words, facts: shown(w, trunk(w), `${h.game}.json`) });
  return { commit, tells: commit === h.commit || (commit !== null && [stands(h.commit), `- ${unreadOf(h.commit)}`].some((l) => (words ?? "").includes(l))) };
}

/** The facts of the game's last page that is of another build than this, as a file for the reader with the page's words beside it; null where there is none. */
export function lastFacts(w: Watch, h: Hosted): string | null {
  const all = [...releases(w.repo, main(w), h.game)];
  // Of both files: a line may have been put on the page after its facts were written.
  for (const at of git(w.repo, ["log", "-20", "--format=%H", trunk(w), "--", `${READINGS}/${h.game}.json`, `${READINGS}/${h.game}.md`]).split("\n").filter((l) => l !== "")) {
    const text = shown(w, at, `${h.game}.json`);
    const its = shown(w, at, `${h.game}.md`);
    const commit = readOnHosted(w, all, { words: its, facts: text });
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

// ---- onto the trunk ----------------------------------------------------------------------------------------------------

/** How often a push that was refused, because the trunk moved again, is tried; and a page written again, because the one there changed. */
const TRIES = 5;

/** A game's page and facts as they are on the trunk, to see whether somebody changed them. */
const there = (w: Watch, h: Hosted): string => JSON.stringify([shown(w, trunk(w), `${h.game}.md`), shown(w, trunk(w), `${h.game}.json`)]);

/** Whether the page on the trunk is to be left for: it tells of this build, or of one hosted after it. */
function theirs(w: Watch, h: Hosted): boolean {
  const { commit, tells } = pageFor(w, h);
  if (tells || commit === null) return tells;
  const all = [...releases(w.repo, main(w), h.game)];
  return all.includes(commit) && all.indexOf(commit) < all.indexOf(h.commit);
}

/** A commit on the trunk as it was last fetched, with these of the readings as they are in `from` and all else as it was; null where they are so already. */
function committed(w: Watch, from: string, names: readonly string[], message: string): string | null {
  const [on, index] = [git(w.repo, ["rev-parse", trunk(w)]).trim(), join(w.state, "index")];
  // An index of its own, and a new one each time: a watch that was stopped may have left one, or its lock.
  for (const f of [index, `${index}.lock`]) rmSync(f, { force: true });
  const its = (...args: string[]): string => git(w.repo, args, { GIT_INDEX_FILE: index }).trim();
  its("read-tree", on);
  for (const f of names) its("update-index", "--add", "--cacheinfo", `100644,${its("hash-object", "-w", "--no-filters", join(from, f))},${READINGS}/${f}`);
  // The rest is the trunk's own; a clone that fetches files as it needs them does not hold it all.
  const tree = its("write-tree", "--missing-ok");
  return tree === git(w.repo, ["rev-parse", `${on}^{tree}`]).trim() ? null : its("commit-tree", tree, "-p", on, "-m", `reading: ${message}`);
}

/** Puts these files of a game's page on the trunk, again where it moved meanwhile. False: the page there is no longer the one this was made beside (`seen`), and is untouched. */
async function put(w: Watch, h: Hosted, seen: string, from: string, names: readonly string[], message: string): Promise<boolean> {
  for (let i = 0; i < TRIES; i++) {
    if (i > 0) await new Promise((ok) => setTimeout(ok, 1000 * i));
    if (!fetched(w)) continue;
    if (there(w, h) !== seen) return false;
    const commit = committed(w, from, names, message);
    if (commit === null) return true;
    const p = gitTry(w.repo, ["push", "--quiet", w.remote, `${commit}:refs/heads/${w.trunk}`]);
    if (p.code === 0) return true;
    w.say(`push ${i + 1} refused: ${lastLine(p)}`);
  }
  throw new Error("the page is made, and could not be pushed");
}

/** Whether the game's page was read on a build of the same rules. */
function sameAsRead(w: Watch, h: Hosted): boolean {
  const { commit: on } = pageFor(w, h);
  return on !== null && [on, h.commit].every((c) => brought(w.repo, w.remote, c) !== null) && sameRules(w.repo, h.game, on, h.commit);
}

// ---- one look ----------------------------------------------------------------------------------------------------------

/** What an error says of itself, out of all a command wrote as it failed: its stack and the version of node say nothing. */
export const whyOf = (said: string): string => /^\w*Error(?: \[\w+\])?: .*/m.exec(said)?.[0] ?? said.trim().split("\n").slice(-6).join(" | ").slice(-800);

/** Makes a page that tells of this build and puts it on the trunk; what came of it, for the log. */
async function toldOf(w: Watch, h: Hosted, anew: boolean): Promise<string> {
  const [name, to] = [h.commit.slice(0, 9), join(w.state, "pages", h.commit.slice(0, 12))];
  for (let i = 0; i < TRIES; i++) {
    if (i > 0) {
      if (theirs(w, h)) return `a page of ${name}, or of a build after it, came onto ${w.trunk} meanwhile and stays: the one made here is in ${to}`;
      w.say(`${h.game}: its page on ${w.trunk} was changed while ${name} was read, which is written again beside it`);
    }
    const seen = there(w, h);
    const [page, facts] = [`${h.game}.md`, `${h.game}.json`];
    mkdirSync(to, { recursive: true });
    if (!anew && sameAsRead(w, h)) {
      writeFileSync(join(to, page), `${shown(w, trunk(w), page)!.trimEnd()}\n${stands(h.commit)}\n`);
      if (await put(w, h, seen, to, [page], `${h.game}'s page stands for the build ${name}`)) return `${name} has the rules of the build its page was read on, which stands`;
      continue;
    }
    if (i === 0) w.say(`${h.game}: reading ${name}`);
    if ((await w.read(h, to, lastFacts(w, h), () => overtaken(w, h))) === "overtaken") return `${name} is left, a newer build with other rules is hosted`;
    const text = readFileSync(join(to, page), "utf8");
    // A reading of too few runs leaves the page of an earlier build as it was but for a line that says so.
    const told = !text.includes(`- ${unreadOf(h.commit)}`);
    if (!(await put(w, h, seen, to, [page, facts], told ? text.split("\n")[0]!.replace(/^# /, "") : `${h.game}, too few runs of the build ${name}: the page there is stays`))) continue;
    return told ? `${name} is read and on ${w.trunk}` : `${name} had too few runs: the page there is stays, with a line that says so. Given more time (--once, --minutes), it goes on from them`;
  }
  throw new Error("the page is made, and the one there is was changed each time it was to be put there");
}

/** Puts a page that tells of this build on the trunk; `anew`: read, even where the page there is of the same rules. False: it failed, which is in the log, and it will be tried again. */
export async function readOne(w: Watch, h: Hosted, anew = false): Promise<boolean> {
  try {
    w.say(`${h.game}: ${await toldOf(w, h, anew)}`);
  } catch (e) {
    note(w, h.commit, true);
    w.say(`${h.game}: FAILED on ${h.commit.slice(0, 9)}: ${e instanceof Error ? e.message : String(e)}`);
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
