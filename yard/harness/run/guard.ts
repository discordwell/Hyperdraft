// The guard on a stage's diff (DESIGN 2.3). It reads what the stage changed since it last met the trunk and sorts what it
// finds by what follows:
//
//   outside   waits for the session, with no round: a path the stage's lanes do not hold (path.outside), a file on the
//             check-files list touched by a stage that is no `harness:` stage (check-file; 3.7), a release pin moved
//             (pin.*; 2.4, pin.ts), T1's references written by hand (references.*; references.ts)
//   private   a key or a token (secret.*): the repository is public. A round takes it out, and the commits that held it
//             never reach the trunk (`secretCommits`; stage.ts `asOneCommit`)
//   advice    lands, and is named with its file: a source file shrunk by more than half with no stated reason
//             (diff.shrink; P11), a document of the game's amended with no finding named (docs.amend-unsaid)
//
// `stage end` adds to the advice the late-note rows a result leaves unlisted (1.4) and the parts of a kept result it
// changes with no finding named.
//
// Every fault is collected; nothing stops at the first. The check-files list and the pin are read at the base commit, so
// a stage cannot loosen the rules its own diff is read by. The game's extra lane paths are read at the base and, inside
// the game's own folder only, at the head too (`lanesAtEnd`), so a stage can end with a part it made.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Lane, stageOf } from "../graph.ts";
import { type GameLanes, amendsGameDocs, gameDir, gameDocsDir, gitTry, isHarnessStage, lanePaths, ownDocsFolder, writesGameDocs } from "./lanes.ts";
import { PIN_STAGE, pinFaults, pinPath } from "./pin.ts";
import { RECORD_STAGE, recordFaults, recordedPath } from "./references.ts";

export type Fault = { readonly code: string; readonly path: string; readonly message: string };

// ---- globs ------------------------------------------------------------------------------------------------------------

/** A glob as a RegExp over a path from the repository root: `**` is any depth, `*` and `?` stay inside one folder. */
export function globRe(glob: string): RegExp {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i]!;
    if (ch === "*" && glob[i + 1] === "*") {
      const slashAfter = glob[i + 2] === "/";
      re += slashAfter ? "(?:.*/)?" : ".*";
      i += slashAfter ? 2 : 1;
    } else if (ch === "*") re += "[^/]*";
    else if (ch === "?") re += "[^/]";
    else re += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re.replace(/\/\.\*$/, "(?:/.*)?")}$`);
}

export const matchesAny = (path: string, globs: readonly string[]): boolean => globs.some((g) => globRe(g).test(path));

// ---- reading at a commit --------------------------------------------------------------------------------------------

const show = (repo: string, rev: string, path: string): string | null => {
  const r = gitTry(repo, ["show", `${rev}:${path}`]);
  return r.code === 0 ? r.out : null;
};

/** The check-files list (3.7) at `rev`, as globs from the repository root. Its lines are written from `yard/`. */
export function readCheckFiles(repo: string, rev: string): readonly string[] {
  const text = show(repo, rev, "yard/harness/check-files.txt");
  if (text === null) return [];
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "" && !l.startsWith("#"))
    .map((l) => `yard/${l.replace(/^\/+/, "")}`);
}

/** The paths a game adds to its lanes, from the text of its `game.json` (its `lanes`); none when it does not parse. */
function lanesOfManifest(text: string | null): GameLanes {
  if (text === null) return {};
  try {
    const lanes = (JSON.parse(text) as { lanes?: unknown }).lanes;
    if (typeof lanes !== "object" || lanes === null) return {};
    const out: Record<string, readonly string[]> = {};
    for (const [k, v] of Object.entries(lanes)) if (Array.isArray(v)) out[k] = v.filter((x): x is string => typeof x === "string");
    return out as GameLanes;
  } catch {
    return {};
  }
}

/** The paths a game adds to its lanes, from `games/<id>/game.json`'s `lanes` at `rev`. */
export function readGameLanes(repo: string, rev: string, game: string): GameLanes {
  return lanesOfManifest(show(repo, rev, `yard/games/${game}/game.json`));
}

/** The same, from the manifest as a worktree holds it now (a checkpoint reads the files it is about to commit). */
export function gameLanesIn(worktree: string, game: string): GameLanes {
  const f = join(worktree, "yard", "games", game, "game.json");
  return lanesOfManifest(existsSync(f) ? readFileSync(f, "utf8") : null);
}

/**
 * A game's lanes read where the stage ends as well as at its base: the base's paths whole, and of the end's only those
 * inside the game's own folder. So a stage can end with a part it made and named in the manifest (the slice stage's
 * client and the paths it needs), and its own diff cannot widen what it may write outside its game. The release pin
 * stays F7's (pin.ts reads it apart).
 */
export function lanesAtEnd(base: GameLanes, end: GameLanes, game: string): GameLanes {
  const inGame = (p: string) => p.startsWith(`${gameDir(game)}/`) && !p.split("/").includes("..");
  const out: Partial<Record<Lane, readonly string[]>> = { ...base };
  for (const [lane, paths] of Object.entries(end) as [Lane, readonly string[]][]) {
    const added = paths.filter((p) => inGame(p) && !(base[lane] ?? []).includes(p));
    if (added.length > 0) out[lane] = [...(base[lane] ?? []), ...added];
  }
  return out;
}

/** Everything a stage may write: its lanes' paths; for a theme stage its game's documents (lanes.ts); for F7 its
 * game's release pin; for T1 its game's references as the art check reads them, which the harness records at its end.
 * `end`: the game's lanes where the stage ends (its head, or its worktree), read by `lanesAtEnd`. */
export function declaredPaths(repo: string, base: string, stage: string, game: string, lanes: readonly Lane[], end: GameLanes = {}): readonly string[] {
  const extra = lanesAtEnd(readGameLanes(repo, base, game), end, game);
  const checks = readCheckFiles(repo, base);
  const client = heldClient(stage, game, lanes, show(repo, base, `${gameDir(game)}/game.json`));
  // Once each: a game's manifest may name the client folder its pool holds (the second game's did before the harness).
  return [...new Set([...lanes.flatMap((l) => lanePaths(l, game, extra, checks)), ...(writesGameDocs(stage) || amendsGameDocs(stage) ? [`${gameDocsDir(game)}/**`] : []), ...(stage === PIN_STAGE ? [pinPath(game)] : []), ...(stage === RECORD_STAGE ? [recordedPath(game)] : []), ...(client === null ? [] : [`${client}/**`])])];
}

/**
 * The folder of the client a manifest names when the shell draws it (a module: `yard/games/<id>/client/index.tsx`), from
 * the repository root; null for none, or for a client that is an app of its own (the first game's). Which stages hold
 * it: `heldClient`.
 */
export function clientFolderOf(manifest: string | null): string | null {
  if (manifest === null) return null;
  try {
    const client = (JSON.parse(manifest) as { client?: unknown }).client;
    return typeof client === "string" && /\.tsx?$/.test(client) && client.includes("/") ? client.slice(0, client.lastIndexOf("/")) : null;
  } catch {
    return null;
  }
}

/**
 * The client's folder a stage holds beside its lanes' paths, from the game's manifest (its text), or null. A stage whose
 * work the client follows (graph.ts `clientFollows`) holds the folder of any client the shell draws. A stage that adds
 * what the client draws one by one (graph.ts `clientDraws`: the pool) holds it only where the client is a module in the
 * game's own folder, which draws its members by hand: a client elsewhere (the scaffold's, a test's) is no game's to
 * write. A stage that holds the graphics lane holds the client already.
 */
export function heldClient(stage: string, game: string, lanes: readonly Lane[], manifest: string | null): string | null {
  if (isHarnessStage(stage) || lanes.includes("graphics")) return null;
  const g = stageOf(stage);
  if (g.clientFollows !== true && g.clientDraws !== true) return null;
  const folder = clientFolderOf(manifest);
  if (folder === null) return null;
  return g.clientFollows === true || folder.startsWith(`${gameDir(game)}/`) ? folder : null;
}

// ---- what changed ---------------------------------------------------------------------------------------------------

export type Change = { readonly status: string; readonly path: string; readonly old: string | null };

export function changesOf(repo: string, base: string, head: string): readonly Change[] {
  const r = gitTry(repo, ["diff", "--name-status", "-z", "-M", "--no-ext-diff", base, head]);
  if (r.code !== 0) throw new Error(`git diff ${base} ${head}: ${r.err.trim()}`);
  const parts = r.out.split("\0").filter((p) => p !== "");
  const out: Change[] = [];
  for (let i = 0; i < parts.length; ) {
    const status = parts[i++]!;
    if (status.startsWith("R") || status.startsWith("C")) {
      const old = parts[i++]!;
      out.push({ status: status[0]!, path: parts[i++]!, old: status.startsWith("R") ? old : null });
    } else out.push({ status: status[0]!, path: parts[i++]!, old: status[0] === "A" ? null : parts[i - 1]! });
  }
  return out;
}

// ---- P11: a source file that shrank by more than half ---------------------------------------------------------------

/** Files that hold source. A shim in place of one of these is what P11 is about. */
export const SOURCE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|py|sh|rs|go|css|scss|html|vue|svelte)$/;

/**
 * The data tables a game's content and rules are written in: a table cut to a stub is the loss P11 is about (the HU
 * check's plant, 2026-12-11: a content table of 60 lines cut to 5 merged unsaid as `table.json`, and was held as
 * `table.ts`; its "Not held" 2). Inside the yard's games and packages, never the records the harness itself writes
 * there (a game's release pin, its research's measured references), which are rewritten whole.
 */
const DATA = /\.(json|ya?ml|tsv|csv)$/;
const isTable = (path: string, game: string): boolean => DATA.test(path) && /^yard\/(games|packages)\//.test(path) && path !== pinPath(game) && path !== recordedPath(game);

const lines = (text: string | null): number => (text === null || text === "" ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0));

/**
 * The reasons a stage gave for a shrink: lines `Shrinks: <path> <reason>` in the messages of its commits
 * (`yard stage checkpoint --shrinks <path>=<reason>` writes them).
 */
export function shrinkReasons(repo: string, base: string, head: string): ReadonlyMap<string, string> {
  const r = gitTry(repo, ["log", "--format=%B%x00", `${base}..${head}`]);
  const out = new Map<string, string>();
  for (const m of r.out.matchAll(/^Shrinks:\s+(\S+)\s+[:\-—]?\s*(\S.*)$/gm)) out.set(m[1]!, m[2]!.trim());
  return out;
}

/** The one command that states a shrink's reason in a stage's lane: a checkpoint that changes no file. */
export const statesShrink = (stage: string, game: string, path: string): string => `pnpm yard stage checkpoint ${stage} --game ${game} --unit reasons --path ${path} --shrinks ${path}="<why it shrank>"`;

/** The unstated shrinks between `base` and `head`, of `only` when given (a checkpoint's own files). */
export function unstatedShrinks(repo: string, base: string, head: string, stage: string, game: string, only?: readonly string[]): readonly Fault[] {
  const changes = changesOf(repo, base, head).filter((c) => only === undefined || only.includes(c.path) || (c.old !== null && only.includes(c.old)));
  return shrinkFaults(repo, base, head, changes, stage, game);
}

function shrinkFaults(repo: string, base: string, head: string, changes: readonly Change[], stage: string, game: string): Fault[] {
  const reasons = shrinkReasons(repo, base, head);
  const out: Fault[] = [];
  for (const c of changes) {
    if (c.old === null || !(SOURCE.test(c.old) || isTable(c.old, game))) continue;
    const before = lines(show(repo, base, c.old));
    const after = c.status === "D" ? 0 : lines(show(repo, head, c.path));
    if (before === 0 || after * 2 >= before) continue;
    if (reasons.has(c.old) || reasons.has(c.path)) continue;
    out.push({
      code: "diff.shrink",
      path: c.old,
      message: `${c.status === "D" ? "deleted" : `shrank from ${before} to ${after} lines`}${c.old !== c.path && c.status !== "D" ? ` (now ${c.path})` : ""} with no stated reason (P11); \`${statesShrink(stage, game, c.old)}\` states one`,
    });
  }
  return out;
}

// ---- LN192: a part the owner said stands ----------------------------------------------------------------------------
//
// The owner sent the third game back to its research and its mechanic (2026-12-12) and said its story, style and look
// stand (LN192). `yard back --keep` records which stages' results his words keep; such a stage only follows, and its
// brief told it to name each change. Now its end reads that as P11 reads a shrink: each file of the kept result it
// changes or removes names the finding that made it false, in a line its checkpoint writes (`--kept`), or is named as
// changed with none.

/** The rows of the owner's latest words that keep `stage`'s result (a send-back's `--keep`, or `yard back --keep` alone:
 * a `kept` row), from the run folder's journal; null when none keeps it, or a later send-back sent the run back to it. */
export function keptBy(runDir: string | null, stage: string): { readonly rows: readonly string[]; readonly at: string } | null {
  if (runDir === null || !existsSync(join(runDir, "journal.jsonl"))) return null;
  let out: { readonly rows: readonly string[]; readonly at: string } | null = null;
  for (const l of readFileSync(join(runDir, "journal.jsonl"), "utf8").split("\n")) {
    if (!l.includes('"step-back"') && !l.includes('"kept"')) continue;
    let r: { event?: unknown; by?: unknown; to?: unknown; keep?: unknown; notes?: unknown; at?: unknown };
    try {
      r = JSON.parse(l) as typeof r;
    } catch {
      continue;
    }
    if ((r.event !== "step-back" && r.event !== "kept") || r.by !== "the owner") continue;
    const list = (x: unknown): readonly string[] => (Array.isArray(x) ? x.filter((y): y is string => typeof y === "string") : []);
    if (list(r.to).includes(stage)) out = null;
    else if (list(r.keep).includes(stage)) out = { rows: list(r.notes), at: typeof r.at === "string" ? r.at : "" };
  }
  return out;
}

/** The findings a stage named for changing a kept part: lines `Kept: <path> <finding>` in its commits' messages. */
export function keptReasons(repo: string, base: string, head: string): ReadonlyMap<string, string> {
  const r = gitTry(repo, ["log", "--format=%B%x00", `${base}..${head}`]);
  const out = new Map<string, string>();
  for (const m of r.out.matchAll(/^Kept:\s+(\S+)\s+[:\-—]?\s*(\S.*)$/gm)) out.set(m[1]!.replace(/\/+$/, ""), m[2]!.trim());
  return out;
}

/** The one command that names, in a stage's lane, the finding that made a kept part false. */
export const statesKept = (stage: string, game: string, path: string): string => `pnpm yard stage checkpoint ${stage} --game ${game} --unit reasons --path ${path} --kept ${path}="<the finding that made it false>"`;

/** Each file of a kept stage's result that its diff changes or removes with no finding named (a file it adds is new). */
export function keptFaults(repo: string, base: string, head: string, stage: string, game: string, runDir: string | null): readonly Fault[] {
  const kept = keptBy(runDir, stage);
  if (kept === null) return [];
  const reasons = keptReasons(repo, base, head);
  const named = (p: string) => [...reasons.keys()].some((k) => p === k || p.startsWith(`${k}/`));
  return changesOf(repo, base, head)
    .filter((c) => c.old !== null && !named(c.old))
    .map((c) => ({
      code: "kept.changed",
      path: c.old!,
      message: `${c.status === "D" ? "is removed" : "is changed"} from ${stage}'s result, which the owner said stands (${kept.rows.join(", ") || "his send-back"}); \`${statesKept(stage, game, c.old!)}\` names the finding that made it false`,
    }));
}

// ---- a later stage's amendment to the game's documents (ask A1-doc-forge-prop) --------------------------------------

/** The findings a stage named for amending the game's documents: lines `Amends: <path> <finding>` in its commits. */
export function amendReasons(repo: string, base: string, head: string): ReadonlyMap<string, string> {
  const r = gitTry(repo, ["log", "--format=%B%x00", `${base}..${head}`]);
  const out = new Map<string, string>();
  for (const m of r.out.matchAll(/^Amends:\s+(\S+)\s+[:\-—]?\s*(\S.*)$/gm)) out.set(m[1]!.replace(/\/+$/, ""), m[2]!.trim());
  return out;
}

/** The one command that names, in a stage's lane, the finding a document's amendment follows. */
export const statesAmend = (stage: string, game: string, path: string): string => `pnpm yard stage checkpoint ${stage} --game ${game} --unit reasons --path ${path} --amends ${path}="<the finding that made it false>"`;

/** Each file of the game's documents a later stage changes with no finding named (lanes.ts `amendsGameDocs`). */
export function amendFaults(repo: string, base: string, head: string, stage: string, game: string): readonly Fault[] {
  if (!amendsGameDocs(stage)) return [];
  const reasons = amendReasons(repo, base, head);
  const named = (p: string) => [...reasons.keys()].some((k) => p === k || p.startsWith(`${k}/`));
  const docs = `${gameDocsDir(game)}/`;
  // A theme stage that runs beside another writes its own folder whole (graph.ts `docs`: the slice's style packet).
  const own = ownDocsFolder(stage, game);
  return changesOf(repo, base, head)
    .flatMap((c) => [...new Set([c.path, ...(c.old === null ? [] : [c.old])])])
    .filter((p) => p.startsWith(docs) && !named(p) && !(own !== null && p.startsWith(`${own}/`)))
    .map((p) => ({ code: "docs.amend-unsaid", path: p, message: `is the game's document, which a stage after the theme amends only for a finding that made it false, so it says what the game does; \`${statesAmend(stage, game, p)}\` names it` }));
}

// ---- secrets: the repository is public --------------------------------------------------------------------------------

const KEYS: readonly { readonly code: string; readonly re: RegExp; readonly what: string }[] = [
  { code: "secret.private-key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, what: "a private key" },
  { code: "secret.token", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/, what: "a cloud access key" },
  { code: "secret.token", re: /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/, what: "a code host token" },
  { code: "secret.token", re: /\bxox[abposr]-[A-Za-z0-9-]{10,}/, what: "a chat token" },
  { code: "secret.token", re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}/, what: "an API key" },
  { code: "secret.token", re: /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/, what: "a signed token" },
];

/**
 * What one added line holds that a public repository must not: a key or a token. Addresses, mail addresses, home
 * folders and this machine's names are not read: the owner judged that scan unneeded (2026-12-08), and it had failed
 * a research stage on a picture's title.
 */
export function secretsIn(line: string): readonly { readonly code: string; readonly what: string }[] {
  return KEYS.filter((k) => k.re.test(line)).map((k) => ({ code: k.code, what: k.what }));
}

function secretFaults(repo: string, base: string, head: string): Fault[] {
  return secretsAdded(gitTry(repo, ["diff", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "-M", base, head]).out);
}

/** The keys and tokens in what is staged in a worktree now, read before a commit: a commit of one cannot be taken back once pushed. */
export const secretsStaged = (worktree: string, paths: readonly string[]): readonly Fault[] => secretsAdded(gitTry(worktree, ["diff", "--cached", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "--", ...paths]).out);

/**
 * The commits between `base` and `head` that hold a key or a token, in a line they add or in their message: a push would
 * carry each, whatever a later one took out. A merge is read as what its author wrote over git's own merge of the two
 * sides (`--remerge-diff`), so nothing it brought in from the trunk counts.
 */
export function secretCommits(repo: string, base: string, head: string): readonly string[] {
  const r = gitTry(repo, ["log", "-p", "--remerge-diff", "--format=%x00%H%n%B", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", `${base}..${head}`]);
  if (r.code !== 0) throw new Error(`git log ${base}..${head}: ${r.err.trim()}`);
  return r.out
    .split("\0")
    .slice(1)
    .filter((commit) => {
      const diff = commit.search(/^diff --git /m);
      const message = diff < 0 ? commit : commit.slice(0, diff);
      return message.split("\n").some((l) => secretsIn(l).length > 0) || (diff >= 0 && secretsAdded(commit.slice(diff)).length > 0);
    })
    .map((commit) => commit.slice(0, commit.indexOf("\n")));
}

function secretsAdded(diff: string): Fault[] {
  const out: Fault[] = [];
  let file = "";
  let lineNo = 0;
  for (const l of diff.split("\n")) {
    if (l.startsWith("+++ ")) {
      file = l.slice(4).replace(/^"?b\//, "").replace(/"$/, "");
      continue;
    }
    const hunk = /^@@ -\S+ \+(\d+)/.exec(l);
    if (hunk) {
      lineNo = Number(hunk[1]);
      continue;
    }
    if (!l.startsWith("+") || file === "/dev/null") continue;
    // The message never repeats what was found: the fault is printed and logged, and the repository is public.
    for (const s of secretsIn(l.slice(1))) out.push({ code: s.code, path: `${file}:${lineNo}`, message: `adds ${s.what}` });
    lineNo += 1;
  }
  return out;
}

// ---- the guard ----------------------------------------------------------------------------------------------------------

export type GuardInput = {
  readonly repo: string;
  /** Where the stage last met the trunk, the local one or the remote's (lanes.ts `metTrunk`). */
  readonly base: string;
  readonly head: string;
  readonly stage: string;
  readonly game: string;
  readonly lanes: readonly Lane[];
};

/** What a stage's diff holds, by what follows it (the head of this file). */
export type GuardOut = {
  readonly outside: readonly Fault[];
  readonly private: readonly Fault[];
  readonly advice: readonly Fault[];
  readonly changed: readonly string[];
  /** Check files the diff changes. A `harness:` stage may; they go to "Decided in your seat" (2.3). */
  readonly checkFiles: readonly string[];
};

export function guard(i: GuardInput): GuardOut {
  const changes = changesOf(i.repo, i.base, i.head);
  const declared = declaredPaths(i.repo, i.base, i.stage, i.game, i.lanes, readGameLanes(i.repo, i.head, i.game));
  const checks = readCheckFiles(i.repo, i.base);
  const touched = [...new Set(changes.flatMap((c) => (c.old !== null && c.old !== c.path ? [c.old, c.path] : [c.path])))];
  const outside: Fault[] = touched.filter((p) => !matchesAny(p, declared)).map((p) => ({ code: "path.outside", path: p, message: `is outside ${i.stage}'s declared paths (the ${i.lanes.join(" and ")} lane${i.lanes.length > 1 ? "s" : ""})` }));
  const checkFiles = touched.filter((p) => matchesAny(p, checks));
  // T1's one check file is the harness's record of its research's measures, held to that by recordFaults.
  const recorded = i.stage === RECORD_STAGE ? recordedPath(i.game) : null;
  if (!isHarnessStage(i.stage)) for (const p of checkFiles) if (p !== recorded) outside.push({ code: "check-file", path: p, message: "is on the check-files list (3.7); only a harness: stage may change it" });
  if (recorded !== null) outside.push(...recordFaults(i.repo, i.head, i.game, touched));
  outside.push(...pinFaults(i.repo, i.head, i.stage, i.game, touched));
  return { outside, private: secretFaults(i.repo, i.base, i.head), advice: [...shrinkFaults(i.repo, i.base, i.head, changes, i.stage, i.game), ...amendFaults(i.repo, i.base, i.head, i.stage, i.game)], changed: touched, checkFiles };
}
