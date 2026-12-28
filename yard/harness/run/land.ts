// The landing of a game from a checkout many hands write in (`pnpm yard land`, cmd/land.ts). A snapshot of what is asked
// for, joined with the newest of the branch it goes to, is checked in a folder of its own (land-check.ts), and only what
// was checked moves.
//
//   ours     a commit on the checkout's HEAD: HEAD's tree, with the paths asked for as they stand on disk
//   joined   `ours` merged with the branch as the remote has it now; `ours` itself where the remote has nothing newer
//
// `joined` goes to the remote by a plain push, and the checkout's own branch moves to `ours`. So no file of the checkout is
// ever written, and what others have open in it stands as before. In the index only the files that landed change, and not
// one that somebody staged meanwhile. What the remote had that the checkout has not is in `joined`, and comes here by
// whoever merges it next.
//
// The folder is kept between landings, one a checkout, in ~/.cache/yard/land: only the files that changed are written in
// it, and its node_modules stay.

import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { alive } from "../../packages/lock/src/folder.ts";
import { atEnd } from "../../packages/tmp/src/index.ts";
import { type Ask, type Checked, type Much, type Red, type Stop, compileAgain, redIn, under } from "./land-asks.ts";
import { GIT_ENV, git, gitTry, indexBusy, isAncestor, refuseNever, sha } from "./lanes.ts";
import { type PushOut, defaultRenew, fetchTrunk, pushTrunk, renewToken, runTimed, sendPictures } from "./push.ts";
import { installIn, lackingIn, partsOf, snapshot } from "./site-copy.ts";

const REMOTE = "origin";
/** Seconds a fetch or a push may take; and how often a landing somebody else was faster than is joined again. */
const GIT_S = 300;
/** A game's whole paintings on the owner's line. */
const PICTURES_S = 1800;
const TRIES = 5;
/** A lock this old is of a landing that is gone, whatever process has its number now. */
const LOCK_MS = 60 * 60_000;
const NAMED = 6;
/** What lands is named whole up to so many files of a kind, and then by its folders. */
const LISTED = 40;
/** The longest a compile of one project on the branch as it is may take. */
const COMPILE_MS = 5 * 60_000;

export type Landing = {
  readonly root: string;
  readonly game: string;
  readonly message: string;
  /** Beside the game's folder; and what of all of it stays as the branch has it. As they were typed. */
  readonly paths: readonly string[];
  readonly hold: readonly string[];
  /** The branch it goes to; null: the one the checkout is on. */
  readonly to: string | null;
  readonly quick: boolean;
  readonly words: readonly string[] | null;
  readonly say: (line: string) => void;
  /** Where the folders of the checks are; and what checks one. A test gives its own. */
  readonly under?: string;
  readonly check?: (dir: string, ask: Ask) => Promise<Checked>;
  readonly compile?: (dir: string, project: string) => Promise<readonly Red[]>;
};
export type Landed = { readonly landed: string | null; /** Why not, in a line; null where it landed or there was nothing to land. */ readonly why: string | null };

const names = (out: string): readonly string[] => out.split("\0").filter(Boolean);
const some = (all: readonly string[]): string => `${all.slice(0, NAMED).join(", ")}${all.length > NAMED ? ` and ${all.length - NAMED} more` : ""}`;
const short = (commit: string): string => commit.slice(0, 10);

/** The files `from` and `to` differ in, a line for each kind of change, each named from `own` where it is in there. */
export function listOf(root: string, own: string, from: string, to: string, only?: ReadonlySet<string>): readonly string[] {
  const of = new Map<string, string[]>([["new", []], ["changed", []], ["renamed", []], ["gone", []]]);
  const here = (f: string): string => (f.startsWith(`${own}/`) ? f.slice(own.length + 1) : f);
  const raw = names(git(root, ["diff-tree", "-r", "-z", "-M", "--name-status", from, to]));
  for (let i = 0; i < raw.length; ) {
    const kind = raw[i++]!;
    const file = raw[i++]!;
    const now = kind.startsWith("R") ? raw[i++]! : file;
    if (only !== undefined && !only.has(now)) continue;
    of.get(kind === "A" ? "new" : kind === "D" ? "gone" : now !== file ? "renamed" : "changed")!.push(now === file ? here(file) : `${here(file)} -> ${here(now)}`);
  }
  const folders = (all: readonly string[]): string => {
    const n = new Map<string, number>();
    for (const f of all) n.set(dirname(f), (n.get(dirname(f)) ?? 0) + 1);
    return [...n].map(([d, k]) => `${d}/ (${k})`).join(", ");
  };
  return [...of].flatMap(([kind, all]) => (all.length === 0 ? [] : [`${kind}: ${all.length > LISTED ? `${all.length} files in ${folders(all)}` : all.join(", ")}`]));
}

/** A path as it was typed, from the repository's root: from there, from yard/, or from one of `beside`. Throws where there is none, on disk or in HEAD. */
export function pathOf(root: string, typed: string, beside: readonly string[] = []): string {
  const real = realpathSync(root);
  const from = isAbsolute(typed) ? [relative(real, existsSync(typed) ? realpathSync(typed) : typed)] : ["", "yard", ...beside].map((d) => relative(real, resolve(real, d, typed)));
  const found = from.find((p) => p !== "" && !p.startsWith("..") && (existsSync(join(root, p)) || gitTry(root, ["cat-file", "-e", `HEAD:${p}`]).code === 0));
  if (found === undefined) throw new Error(`there is no ${typed}, neither on disk nor in HEAD`);
  return found;
}

/** `ours` merged with `theirs`, or the files both changed. */
export function joinOf(root: string, ours: string, theirs: string | null, message: string): { readonly commit: string } | { readonly conflict: readonly string[] } {
  if (theirs === null || isAncestor(root, theirs, ours)) return { commit: ours };
  if (isAncestor(root, ours, theirs)) return { commit: theirs };
  const r = gitTry(root, ["merge-tree", "--write-tree", "--name-only", "--no-messages", "-z", ours, theirs]);
  const [tree, ...files] = names(r.out);
  if (r.code === 1) return { conflict: files };
  if (r.code !== 0 || tree === undefined) throw new Error(`git merge-tree: ${r.err.trim()}`);
  return { commit: git(root, ["commit-tree", tree, "-p", theirs, "-p", ours, "-m", message]).trim() };
}

/** Where a word of the list stands in a line by itself: not inside a longer word, but a hump of one (`theirName`) counts. */
function saysWord(line: string, word: string): boolean {
  const joined = (a: string | undefined, b: string | undefined): boolean => a !== undefined && b !== undefined && ((/\p{L}/u.test(a) && /\p{L}/u.test(b) && !(/\p{Ll}/u.test(a) && /\p{Lu}/u.test(b))) || (/\d/.test(a) && /\d/.test(b)));
  const low = line.toLowerCase();
  const want = word.toLowerCase();
  for (let i = low.indexOf(want); i >= 0; i = low.indexOf(want, i + 1)) if (!joined(line[i - 1], line[i]) && !joined(line[i + want.length - 1], line[i + want.length])) return true;
  return false;
}

/** The words of a list: a line each, but for empty ones and those that begin with `#`. */
export const wordsIn = (text: string): readonly string[] => text.split("\n").map((l) => l.trim()).filter((l) => l !== "" && !l.startsWith("#"));

/**
 * Where what a push of `commit` would make public says one of `words`: every line, file name and message of the commits the
 * remote does not hold yet, so also what a later one of them took out again. The word itself is not repeated.
 */
export function privateIn(root: string, commit: string, words: readonly string[]): readonly string[] {
  const log = git(root, ["log", "-p", "--cc", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "--format=%x00%h%x00%B%x00", commit, "--not", `--remotes=${REMOTE}`], { GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "core.quotePath", GIT_CONFIG_VALUE_0: "false" });
  const hits = new Set<string>();
  const look = (text: string, where: string): void => void (words.some((w) => saysWord(text, w)) && hits.add(where));
  const parts = log.split("\0").slice(1);
  for (let i = 0; i + 2 < parts.length; i += 3) {
    look(parts[i + 1]!, `the message of ${parts[i]}`);
    let file = "";
    let line = 0;
    let head = true;
    for (const l of parts[i + 2]!.split("\n")) {
      const hunk = /^(@@+) .*\+(\d+)(?:,\d+)? \1/.exec(l);
      if (l.startsWith("diff --")) head = true;
      else if (hunk !== null) (head = false), (line = Number(hunk[2]));
      else if (head && l.startsWith("+++ ")) look((file = l.slice(4).replace(/^b\//, "").trimEnd()), `the name of ${file}`);
      else if (head && l.startsWith("Binary files ")) look(l, `the name of a file: ${l}`);
      else if (!head && l.startsWith("+")) look(l.slice(1), `${file} line ${line}`), line++;
      else if (!head && l.startsWith(" ")) look(l.slice(1), `${file} line ${line}`), line++;
    }
  }
  return [...hits];
}

/** The data the yard's modules import from the art folders beside it, as `commit` has it: Delve's page does not compile without its figures' sizes. */
function artData(root: string, commit: string): readonly string[] {
  const r = gitTry(root, ["grep", "-hoE", "from [\"'](\\.\\./)+art-runs/[^\"']+\\.json", commit, "--", "yard/*.ts", "yard/*.tsx"]);
  return [...new Set(r.out.split("\n").flatMap((l) => /art-runs\/.*$/.exec(l)?.[0] ?? []))];
}

/** Puts `commit`'s parts, folders and files, into `<dir>/tree`, writing only what changed; what is there and is not the commit's goes, but for node_modules. */
export function placeAt(root: string, commit: string, dir: string, parts: readonly string[]): string {
  const tree = join(dir, "tree");
  mkdirSync(tree, { recursive: true });
  const only = { GIT_INDEX_FILE: join(dir, "parts") };
  rmSync(only.GIT_INDEX_FILE, { force: true });
  // `.gitattributes` says which files are pointers to a store and are to be fetched.
  for (const p of [...parts, ".gitattributes"]) {
    const is = gitTry(root, ["cat-file", "-t", `${commit}:${p}`]).out.trim();
    if (is === "tree") git(root, ["read-tree", `--prefix=${p}/`, `${commit}:${p}`], only);
    else if (is === "blob") git(root, ["update-index", "--add", "--cacheinfo", `100644,${git(root, ["rev-parse", `${commit}:${p}`]).trim()},${p}`], only);
  }
  const want = git(root, ["write-tree"], only).trim();
  rmSync(only.GIT_INDEX_FILE, { force: true });
  const here = { GIT_INDEX_FILE: join(dir, "index"), GIT_WORK_TREE: tree };
  git(root, ["read-tree", "--reset", "-u", "--no-sparse-checkout", want], here);
  git(root, ["checkout-index", "-f", "-a", "-u", "-q"], here);
  for (const f of names(git(root, ["ls-files", "--others", "--directory", "--exclude=node_modules", "-z"], here))) rmSync(join(tree, f), { recursive: true, force: true });
  return tree;
}

/** The packages of the copy, installed only where a file that names them has changed since they were. */
function install(root: string, dir: string): void {
  const named = names(git(root, ["ls-files", "-s", "-z"], { GIT_INDEX_FILE: join(dir, "index") })).filter((l) => /\/(?:package\.json|pnpm-[\w-]+\.yaml|\.npmrc)$/.test(l));
  const want = createHash("sha256").update(named.join("\n")).digest("hex");
  const mark = join(dir, "installed");
  if (existsSync(mark) && readFileSync(mark, "utf8") === want) return;
  rmSync(mark, { force: true });
  installIn(join(dir, "tree/yard"));
  writeFileSync(mark, want);
}

/** The folder of this checkout's checks, held by this landing alone until `drop`. Folders of checkouts that are gone go. */
async function holdFolder(root: string, home: string, say: (line: string) => void): Promise<{ readonly dir: string; readonly drop: () => void }> {
  const real = realpathSync(root);
  const dir = join(home, `${basename(real)}-${createHash("sha256").update(real).digest("hex").slice(0, 8)}`);
  for (const d of existsSync(home) ? readdirSync(home) : []) {
    const of = join(home, d, "of");
    if (existsSync(of) && !existsSync(readFileSync(of, "utf8"))) rmSync(join(home, d), { recursive: true, force: true });
  }
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "of"), real);
  const lock = join(dir, "lock");
  for (let told = false; ; await new Promise((r) => setTimeout(r, 500))) {
    try {
      writeFileSync(lock, String(process.pid), { flag: "wx" });
      break;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
    let pid = 0;
    try {
      pid = Number(readFileSync(lock, "utf8"));
      // Another landing may have made it this instant and not yet written its number.
      if (Date.now() - statSync(lock).mtimeMs > (pid === 0 ? 5000 : LOCK_MS) || (pid !== 0 && !alive(pid))) rmSync(lock, { force: true });
    } catch {
      continue;
    }
    if (!told && pid !== 0) say(`another landing from this checkout is being checked (process ${pid}): this one waits for it`);
    told ||= pid !== 0;
  }
  const drop = (): void => rmSync(lock, { force: true });
  atEnd(drop);
  return { dir, drop };
}

/** Runs the copy's own land-check.ts, its lines passed on as they come. */
async function checkIn(root: string, dir: string, ask: Ask, say: (line: string) => void): Promise<Checked> {
  install(root, dir);
  const yard = join(dir, "tree/yard");
  const [asked, answer] = [join(dir, "ask.json"), join(dir, "answer.json")];
  rmSync(answer, { force: true });
  writeFileSync(asked, JSON.stringify(ask));
  const env: NodeJS.ProcessEnv = { ...process.env, VITE_YARD_COMMIT: short(ask.commit), YARD_AUDIO_CACHE: process.env["YARD_AUDIO_CACHE"] ?? join(root, "yard/packages/client/node_modules/.cache/yard-audio") };
  for (const k of Object.keys(env)) if (k.startsWith("GIT_")) delete env[k];
  let last = "";
  await new Promise<void>((done, fail) => {
    const child = spawn(process.execPath, ["harness/run/land-check.ts", asked, answer], { cwd: yard, env, stdio: ["ignore", "pipe", "pipe"] });
    atEnd(() => void child.kill());
    let open = "";
    child.stdout.on("data", (b: Buffer) => {
      const all = (open + b.toString()).split("\n");
      open = all.pop()!;
      for (const l of all) say(l);
    });
    child.stderr.on("data", (b: Buffer) => void (last = `${last}${b.toString()}`.slice(-2000)));
    child.once("error", fail);
    child.once("close", () => done());
  });
  if (!existsSync(answer)) throw new Error(`the check itself broke: ${last.trim().split("\n").slice(-6).join(" / ") || "no word why"}`);
  return JSON.parse(readFileSync(answer, "utf8")) as Checked;
}

/** Whose a file is: the folder it is in, and which commit it is from where it is not from the disk here. */
function whose(root: string, l: Landing, commit: string, hold: readonly string[], taken: readonly string[], changed: readonly string[], file: string): string {
  const folder = file.split("/").slice(0, -1).join("/").replace(`yard/games/${l.game}`, l.game);
  if (taken.includes(file)) return `in ${folder}, as it stands here`;
  const by = gitTry(root, ["log", "-1", "--format=%h \"%s\"", commit, "--", file]).out.trim();
  // A commit made here before goes with the push, so what it breaks is broken for everybody.
  const how = changed.includes(file) ? ", which goes with it: " : under(file, hold) ? ", which is held: last changed by " : ": last changed by ";
  return `in ${folder}${by === "" ? "" : `${how}${by}`}`;
}

type Index = ReadonlyMap<string, string>;
/** The checkout's index: each file's mode and blob. */
const indexOf = (root: string): Index =>
  new Map(names(git(root, ["ls-files", "-s", "-z"])).map((l) => {
    const [, mode, blob, file] = /^(\d+) (\S+) \d\t([\s\S]*)$/.exec(l)!;
    return [file!, `${mode} ${blob}`];
  }));

/**
 * Sets the checkout's index for the files `from` and `to` differ in to what `to` has, and moves HEAD to it. False: HEAD was
 * not at `from`. `was`: the index as the snapshot was taken. What somebody staged since then is newer than what lands and
 * stays staged. What was staged before is older than the file the landing took, and a plain commit of it would take back
 * what landed: it gives way, and `say` tells where its text is.
 */
function moveHere(root: string, from: string, to: string, message: string, was: Index, say: (line: string) => void): boolean {
  const raw = names(git(root, ["diff-tree", "-r", "-z", "--no-renames", "--no-abbrev", from, to]));
  const now = indexOf(root);
  const entries: string[] = [];
  const told: string[] = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const [had, mode, before, blob] = raw[i]!.slice(1).split(" ");
    const file = raw[i + 1]!;
    const staged = now.get(file);
    if (staged !== undefined && staged !== `${had} ${before}` && staged !== `${mode} ${blob}`) {
      if (staged !== was.get(file)) {
        told.push(`${file} was staged anew during the check: that stays staged, and did not land`);
        continue;
      }
      told.push(`${file} had another version staged, older than the file that landed: it is no longer staged, and \`git show ${staged.split(" ")[1]!.slice(0, 12)}\` has it`);
    }
    entries.push(`${mode === "000000" ? "0" : mode} ${blob}\t${file}\0`);
  }
  if (sha(root, "HEAD") !== from) return false;
  const args = ["update-index", "-z", "--index-info"];
  refuseNever(args);
  for (const until = Date.now() + 60_000; ; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250)) {
    const r = spawnSync("git", args, { cwd: root, input: entries.join(""), encoding: "utf8", env: GIT_ENV() });
    if (r.status === 0) break;
    if (!indexBusy(r.stderr) || Date.now() > until) throw new Error(`git update-index: ${r.stderr.trim()}`);
  }
  if (gitTry(root, ["update-ref", "-m", `land: ${message.split("\n")[0]}`, "HEAD", to, from]).code !== 0) return false;
  for (const t of told) say(t);
  return true;
}

/** Moves the checkout's own branch, which was at `head`, to `ours`. Why it could not, or null. */
function follow(l: Landing, head: string, ours: string, was: Index): string | null {
  try {
    for (let at = head; ; at = sha(l.root, "HEAD")!) {
      const next = at === head ? { commit: ours } : joinOf(l.root, at, ours, `Merge the landing of ${l.game}: ${l.message}`);
      if ("conflict" in next) return `a commit made during the check changes the same lines (${some(next.conflict)})`;
      if (moveHere(l.root, at, next.commit, l.message, was, l.say)) return null;
    }
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

/** Whether a push of these files needs the art store's write token. */
const inStore = (root: string, files: readonly string[]): boolean => files.length > 0 && / filter: lfs$/m.test(gitTry(root, ["check-attr", "filter", "--", ...files.slice(0, 5000)]).out);

export async function land(l: Landing): Promise<Landed> {
  // Before the snapshot: what waits for another landing takes the files as they stand once that one is done.
  const { dir, drop } = await holdFolder(l.root, l.under ?? join(homedir(), ".cache/yard/land"), l.say);
  try {
    return await landing(l, dir);
  } finally {
    drop();
  }
}

async function landing(l: Landing, dir: string): Promise<Landed> {
  const { root, say } = l;
  const no = (why: string): Landed => (say(`NOT LANDED, nothing moved: ${why}`), { landed: null, why });
  const began = Date.now();
  const on = gitTry(root, ["symbolic-ref", "--quiet", "--short", "HEAD"]).out.trim();
  const to = l.to ?? on;
  if (to === "") return no("this checkout is on no branch: name one with --to");
  if (gitTry(root, ["check-ref-format", "--branch", to]).code !== 0) return no(`${to} is no name of a branch`);
  const own = `yard/games/${l.game}`;
  const paths = [own, ...l.paths.map((p) => pathOf(root, p))];
  const hold = l.hold.map((p) => pathOf(root, p, [own]));
  for (const h of hold) if (!under(h, paths)) return no(`--hold ${h} is in nothing that lands`);
  const outside = (files: readonly string[]): readonly string[] => files.filter((f) => !under(f, paths));
  /** What is open in the checkout now. */
  const open = (): readonly string[] => names(gitTry(root, ["status", "--porcelain", "-z", "--no-renames", "--untracked-files=all", "--", "yard", ...paths]).out).map((f) => f.slice(3));

  // The newest of the branch, as the remote has it: null where it has none of that name.
  const newest = async (): Promise<string | null> => {
    const f = await fetchTrunk(root, REMOTE, to, GIT_S);
    if (f.ok) return sha(root, `refs/remotes/${REMOTE}/${to}`);
    if (/couldn't find remote ref/.test(f.message)) return null;
    throw new Error(`the newest ${to} could not be fetched: ${f.message}`);
  };
  let theirs = await newest();

  const head = sha(root, "HEAD")!;
  const index = indexOf(root);
  const tree = snapshot(root, paths, { on: head, hold });
  const ours = tree === git(root, ["rev-parse", `${head}^{tree}`]).trim() ? head : git(root, ["commit-tree", tree, "-p", head, "-m", l.message]).trim();
  const taken = names(git(root, ["diff-tree", "-r", "-z", "--name-only", "--no-renames", head, ours]));
  if (theirs !== null && isAncestor(root, ours, theirs)) return say(`nothing to land: what you named stands on ${to} as it does here`), { landed: null, why: null };

  // The commits made here before go along with a push of their branch. To another branch goes only what was asked for.
  const before = names(git(root, ["log", "-z", "--format=%h %s", head, "--not", ...(theirs === null ? [`--remotes=${REMOTE}`] : [theirs])]));
  if (to !== on && theirs !== null) {
    const more = outside(names(git(root, ["diff", "-z", "--name-only", "--no-renames", `${theirs}...${head}`])));
    if (more.length > 0) return no(`${on === "" ? "this checkout" : on} holds commits ${to} has not, with files you did not name: ${some(more)}. Name them with --path, or land on ${on === "" ? "a branch of theirs" : on} first`);
  }

  if (l.words !== null) {
    const hits = [...(l.words.some((w) => saysWord(l.message, w)) ? ["the message"] : []), ...privateIn(root, ours, l.words)];
    if (hits.length > 0) return no(`a word of your private list would be published, in ${hits.length === 1 ? "this place" : `these ${hits.length} places`}:\n  ${hits.slice(0, 20).join("\n  ")}`);
  }

  const joinedOf = (): ReturnType<typeof joinOf> => joinOf(root, ours, theirs, `Land ${l.game} on ${to}: ${l.message}`);
  const clash = (files: readonly string[]): Landed => no(`${to} has changed the same lines of ${some(files)} since this checkout last had it: merge ${REMOTE}/${to} here, settle them, and land again`);
  let joined = joinedOf();
  if ("conflict" in joined) return clash(joined.conflict);

  /** The branch without this landing. One that is new begins where the remote's others end. */
  const base = (): string | null => theirs ?? (names(git(root, ["rev-list", "--boundary", ours, "--not", `--remotes=${REMOTE}`]).replaceAll("\n", "\0")).find((c) => c.startsWith("-"))?.slice(1) ?? null);
  const changedBy = (commit: string): readonly string[] => ((b) => (b === null ? taken : names(git(root, ["diff-tree", "-r", "-z", "--name-only", "--no-renames", b, commit]))))(base());
  const place = (commit: string): void => {
    const pin = gitTry(root, ["show", `${commit}:${own}/release.json`]);
    const parts = partsOf(pin.code === 0 ? pin.out : null);
    placeAt(root, commit, dir, parts);
    // Asked once its files are here: a clone that fetches files as they are read would fetch them one by one.
    const data = artData(root, commit).filter((f) => !under(f, parts));
    if (data.length > 0) placeAt(root, commit, dir, [...parts, ...data]);
  };
  const check = async (commit: string, much: Much, known: readonly Red[]): Promise<Checked> => {
    const site = join(dir, "site");
    const pictures = join(dir, "pictures");
    // A check sees no page but its own. Pictures are each of one commit, and the last few stay for whoever looks later.
    if (much !== "types") rmSync(site, { recursive: true, force: true });
    for (const old of existsSync(pictures) ? readdirSync(pictures).map((f) => join(pictures, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs).slice(5) : []) rmSync(old);
    place(commit);
    const ask: Ask = { game: l.game, much, commit, paths, hold, changed: changedBy(commit), known, site, picture: join(pictures, `${l.game}-${short(commit)}.png`) };
    return l.check === undefined ? checkIn(root, dir, ask, say) : l.check(join(dir, "tree"), ask);
  };
  /** The check. What it finds red in files that do not land is held against the branch without this landing, in the same folder: only what was green there stops it. */
  const look = async (commit: string, much: Much): Promise<Checked> => {
    const c = await check(commit, much, []);
    const without = base();
    if (c.stops.length > 0 || c.elsewhere.length === 0 || without === null) return c;
    const projects = [...new Set(c.elsewhere.map((x) => x.project))];
    say(`${some(c.elsewhere.map((x) => x.file))} ${c.elsewhere.length === 1 ? "does" : "do"} not compile and ${c.elsewhere.length === 1 ? "does" : "do"} not land: is ${to} red there without this?`);
    place(without);
    if (l.check === undefined) install(root, dir);
    const yard = join(dir, "tree/yard");
    const compile = l.compile ?? (async (_, p) => ((r) => redIn(p, r.code === 0, r.out))(await runTimed(join(yard, "node_modules/.bin/tsc"), ["-p", p, "--pretty", "false"], yard, COMPILE_MS)));
    const known: Red[] = [];
    for (const p of projects) known.push(...(await compile(join(dir, "tree"), p)));
    const mine = c.elsewhere.filter((x) => !known.some((k) => k.file === x.file && k.what === x.what));
    if (mine.length > 0) return { ...c, stops: mine.map((x) => ({ file: x.file, what: `${x.what}\n    it compiles without this landing`, again: compileAgain(x.project) })) };
    say("  it is: the check goes on");
    return check(commit, much, known);
  };
  const tell = (s: Stop, commit: string): string => `${s.file === null ? "" : `${s.file} `}${s.what}${s.file === null ? "" : `\n    ${whose(root, l, commit, hold, taken, changedBy(commit), s.file)}`}${s.again === null ? "" : `\n    see it: ${s.again}`}`;
  const tellAll = (all: readonly Stop[], commit: string): string => `${all.slice(0, NAMED).map((s) => tell(s, commit)).join("\n  ")}${all.length > NAMED ? `\n  and ${all.length - NAMED} more: ${[...new Set(all.slice(NAMED).map((s) => s.file ?? s.what))].slice(0, LISTED).join(", ")}` : ""}`;

  say(`${l.game} to ${to}: ${taken.length === 0 ? "what is committed here" : `${taken.length} file${taken.length === 1 ? "" : "s"} as ${taken.length === 1 ? "it stands" : "they stand"} now (${short(ours)})`}${joined.commit === ours ? "" : `, joined with the newest ${REMOTE}/${to} (${short(theirs!)})`}`);
  for (const x of listOf(root, own, head, ours)) say(`  ${x}`);
  if (before.length > 0) {
    say(`  with it ${before.length === 1 ? "goes a commit" : `go ${before.length} commits`} made here before: ${some(before)}`);
    const since = base();
    if (since !== null) for (const x of listOf(root, own, since, joined.commit, new Set(changedBy(joined.commit).filter((f) => !taken.includes(f))))) say(`    ${x}`);
  }
  if (l.words === null) say("  no list of private words: nothing was looked for");
  const checked = await look(joined.commit, l.quick ? "quick" : "all");

  for (const x of checked.loud) say(`!! THE PAGE SAID: ${x}`);
  if (checked.unanswered !== null) say(`!! NOT TRIED, the machine did not let it: ${checked.unanswered}`);
  if (checked.picture !== null) say(`look at ${checked.picture.file}: ${checked.picture.of}`);
  if (checked.stops.length === 0) for (const x of checked.notRun) say(`tests not run: ${x}`);
  for (const x of checked.advice) say(`advice: ${x}`);
  const lacking = lackingIn(root, l.game);
  if (lacking.length > 0) say(`advice: git ignores files of the game, so nobody else gets them: ${some(lacking)}`);
  if (checked.stops.length > 0) {
    const beside = [...outside(open()), ...hold];
    if (beside.length > 0) say(`changed or held here and not landed, in case it needs one (--path): ${some(beside)}`);
    // A check that plays can be wrong, and the lead who has played it decides: types and build cannot be argued with.
    const played = !l.quick && checked.stops.every((x) => x.file === null);
    return no(`${checked.stops.length === 1 ? "one thing stops it" : `${checked.stops.length} things stop it`}\n  ${tellAll(checked.stops, joined.commit)}${played ? "\n  if you have played it and this is wrong: --quick lands it by its types and its build alone" : ""}`);
  }

  if (inStore(root, changedBy(joined.commit))) {
    const r = await renewToken(defaultRenew(root, REMOTE), root, GIT_S);
    if (!r.ok) return no(r.message);
    const sent = await sendPictures(root, REMOTE, joined.commit, PICTURES_S);
    if (!sent.ok) return no(`it was checked, and ${sent.message}`);
  }
  for (let n = 1; ; n++) {
    const p: PushOut = await pushTrunk(root, REMOTE, to, GIT_S, joined.commit);
    if (p.ok) break;
    if (p.code !== "push.rejected" || n === TRIES) return no(`it was checked, and the push failed: ${p.message}`);
    const was = joined.commit;
    theirs = await newest();
    joined = joinedOf();
    if ("conflict" in joined) return clash(joined.conflict);
    if (joined.commit === was) return no(`it was checked, and ${REMOTE} takes no push to ${to}: ${p.message}`);
    say(`${to} moved during the check: joined with ${short(theirs!)}, and the types once more`);
    const again = await look(joined.commit, "types");
    if (again.stops.length > 0) return no(`joined with what came to ${to} during the check it does not compile\n  ${tellAll(again.stops, joined.commit)}`);
  }

  // Here only the branch and the index entries of the files that landed change. Somebody may have committed meanwhile.
  const left = follow(l, head, ours, index);
  if (left !== null) say(`!! ${to} has it, and ${on === "" ? "HEAD" : on} here does not: ${left}. \`git merge ${REMOTE}/${to}\` brings it`);
  const still = open();
  const inside = still.filter((f) => under(f, paths));
  const [held, wroteOn] = [inside.filter((f) => under(f, hold)), inside.filter((f) => !under(f, hold))];
  if (held.length > 0) say(`held, and as ${to} has it there: ${some(held)}`);
  if (wroteOn.length > 0) say(`changed since the snapshot, and not landed yet: ${some(wroteOn)}`);
  if (still.length > inside.length) say(`left open here: ${some(outside(still))}`);
  const lag = Number(git(root, ["rev-list", "--count", "--no-merges", joined.commit, "--not", "HEAD"]).trim());
  const s = Math.round((Date.now() - began) / 1000);
  say(`LANDED ${short(joined.commit)} on ${to} at ${new Date().toISOString().slice(11, 16)} UTC, in ${s >= 60 ? `${Math.floor(s / 60)} min ` : ""}${s % 60} s${l.quick ? " (--quick: nobody has played it)" : ""}`);
  if (lag > 0 && left === null) say(`${REMOTE}/${to} has ${lag} commit${lag === 1 ? "" : "s"} of others that this checkout has not: \`git merge --ff-only ${REMOTE}/${to}\` when it suits you`);
  return { landed: joined.commit, why: null };
}
