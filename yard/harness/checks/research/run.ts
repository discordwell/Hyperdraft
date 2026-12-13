// The research checks (asks T1-tools and T1-entries-check, 2026-12-10). Each runs one of the shared research tools in
// yard/tools/research on the game's own research folder, `<docs>/research` from its manifest: the harness names no
// game, no licence and no site.
//
//   research.tags      T1's gate: every claim tagged read, counted, inferred or judged, no tag bare of what it rests
//                      on, every citation resolved, no source named by an address in any file of the folder
//                      (tags.py), the list of what belongs to one work linted (belongs.py), and the visual references
//                      measured, as many as the limit research.references, none failed, and the file as refs.py
//                      measure wrote it of its list (refs.py verify)
//   research.names-searched  T2's gate: every name the story proposes (the game's title and every name and title of its
//                      bible) searched against existing works and judged (names.py, names/searched.json)
//   research.names     the game's words held to its list of what belongs to one work (belongs.py, belongs/*.json),
//                      and its names to the titles of the works it must not take (titles.py, titles/*.json):
//                      research.names-list lists the hits at the stages that write the game's words, and
//                      research.names gates at the integration
//   research.entries   the game's words held to its entries file (entries.py, entries/entries.json), where the game
//                      takes text or pictures under a share-alike licence: listed, then gated, as the names
//
// Why a list before the integration and a gate there (DESIGN 6.8's reasoning for the cold read, and 1.5): a hit is a
// fact about the text, but the list it is read against is a judgment. Each row of what belongs to one work is a
// reader's call, its match strings chosen by hand, and an entry the game's rule marks unsettled waits on the owner's
// reading. A gate at every stage that writes words would send fixers to rename things the list caught by a common word,
// and to drop entries the owner may yet settle, which is writing to a check. The names and the entries keep changing
// until the end (the pool at A3, the acts at A4 and F1, the wiki at F5). The integration holds the finished game at one
// head: a hit there costs one rename, once, after every stop page has shown the list.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { LIMITS } from "../../targets.ts";
import type { Check, Ctx, Fault, Game, Verdict } from "../types.ts";

/** A planted research folder, planted words or planted names, given by a plant or a test in place of the game's own. */
export type ResearchCtx = Ctx & { readonly research?: { readonly dir?: string; readonly repo?: string; readonly words?: readonly Item[]; readonly names?: readonly Item[] } };

/** One run of a game's words: where it is (a file and line, from the repository's root) and its text. */
export type Item = { readonly where: string; readonly text: string };

const TOOLS = resolve(import.meta.dirname, "../../../tools/research");
const PYTHON = process.env["YARD_PYTHON"] ?? "python3";

/** The repository's root: the folder above the yard/ folder the check runs in. */
const repoOf = (ctx: Ctx): string => resolve(ctx.root, "..");

/** The game's research folder, or why it has none. */
export async function researchDir(ctx: Ctx): Promise<{ readonly dir: string } | { readonly none: string }> {
  const planted = (ctx as ResearchCtx).research?.dir;
  if (planted !== undefined) return { dir: planted };
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const m = readManifest(ctx.gameId);
  if (m.docs === undefined) return { none: `${ctx.gameId}'s manifest names no documents folder (game.json docs)` };
  return { dir: join(repoOf(ctx), m.docs, "research") };
}

/** One of the research tools, run with the game's research folder. -E and -s leave the user's settings out; -B writes no bytecode. */
export function tool(name: string, args: readonly string[]): { readonly code: number; readonly out: string; readonly err: string } {
  const r = spawnSync(PYTHON, ["-B", "-E", "-s", join(TOOLS, name), ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
  return { code: r.status ?? 2, out: r.stdout ?? "", err: `${r.stderr ?? ""}${r.error ? String(r.error) : ""}` };
}

const shown = (ctx: Ctx, p: string): string => {
  const r = relative(repoOf(ctx), p);
  return r.startsWith("..") ? p : r;
};

const failed = (check: Pick<Check, "id">, ctx: Ctx, code: string, path: string, message: string, fix: string | null = null): Verdict => ({
  check: check.id,
  state: "fail",
  examined: 0,
  stamp: ctx.stamp,
  faults: [{ code, path, message, row: null, fix }],
  evidence: message,
});

// ---- T1: every claim tagged, the references measured -----------------------------------------------------------------

type TagsOut = { readonly files: readonly string[]; readonly data?: readonly string[]; readonly blocks: number; readonly citations: number; readonly listed: readonly { readonly file: string; readonly line: number; readonly kind: string; readonly what: string }[] };
type Measured = { readonly refs?: readonly { readonly id?: string; readonly pictures?: readonly unknown[] }[]; readonly failed?: readonly unknown[] };

const TAG_FIX: Readonly<Record<string, string>> = {
  untagged: "tag the claim read (cited), counted (with its population), inferred (from what) or judged",
  "untagged tail": "a tag covers the sentences before it in its block: tag this sentence, or run it on into the tagged one if it makes no claim",
  "bare tag": "say what the tag rests on: [counted: how, over what], [read Rn] or a path, [inferred: from what]; or define the bare tag in the file's head as its convention",
  unresolved: "cite a row the named file's References table holds, or add the row",
  address: "name the source by what it is (a store's app id, a Commons file's title, a page's site and title), never by an address",
  missing: "write the reader's file, or take its row out of research.md's table of short names and files",
  question: "define each question in its reader's file as a bullet opening \"- **Q-<reader>-<n>**\", and list every one in research.md's questions section",
};

/** T1's gate: tags.py over research.md and every reader its table names, and the measured references counted. */
export async function tagsVerdict(check: Pick<Check, "id" | "rows">, ctx: Ctx): Promise<Verdict> {
  const at = await researchDir(ctx);
  if ("none" in at) return failed(check, ctx, "research.no-folder", ctx.gameId, at.none, "name the game's documents folder in its game.json");
  const dir = at.dir;
  if (!existsSync(join(dir, "research.md"))) return failed(check, ctx, "research.no-research", shown(ctx, dir), `${shown(ctx, dir)} holds no research.md`, "join the readers' files into research.md, with its table of short names and files");
  const repo = (ctx as ResearchCtx).research?.repo;
  const t = tool("tags.py", ["--dir", dir, "--json", ...(repo === undefined ? [] : ["--repo", repo])]);
  if (t.code === 2 || t.out.trim() === "") return failed(check, ctx, "research.tags-did-not-run", "yard/tools/research/tags.py", `tags.py did not run: ${(t.err || t.out).trim().split("\n").slice(-2).join(" ")}`);
  const out = JSON.parse(t.out) as TagsOut;
  const row = check.rows[0] ?? null;
  const faults: Fault[] = out.listed.map((x) => ({ code: `research.${x.kind.replace(/ /g, "-")}`, path: x.line > 0 ? `${shown(ctx, x.file)}:${x.line}` : shown(ctx, x.file), message: `${x.kind}: ${x.what}`, row, fix: TAG_FIX[x.kind] ?? null }));
  // A research.md with no table of readers would leave every reader's claims unread, and pass.
  if (out.files.length + out.listed.filter((x) => x.kind === "missing").length <= 1)
    faults.push({ code: "research.no-readers", path: shown(ctx, join(dir, "research.md")), message: "research.md names no reader file: it has no table whose header starts \"| Short name | File |\", so no reader's claims are read", row, fix: "open research.md with the table of the readers' short names and their files" });

  const want = LIMITS["research.references"].value;
  const refsFile = join(dir, "references", "references.json");
  let refs = 0;
  let pictures = 0;
  let failedPictures = 0;
  if (!existsSync(refsFile)) faults.push({ code: "research.no-references", path: shown(ctx, refsFile), message: `no measured references: ${shown(ctx, refsFile)} does not exist`, row, fix: "measure the visual references with the art check's own measure.py into references/references.json" });
  else {
    let m: Measured | null = null;
    try {
      m = JSON.parse(readFileSync(refsFile, "utf8")) as Measured;
    } catch (e) {
      faults.push({ code: "research.references-unread", path: shown(ctx, refsFile), message: `does not read as JSON: ${e instanceof Error ? e.message : String(e)}`, row, fix: null });
    }
    if (m !== null) {
      const measured = (m.refs ?? []).filter((r) => (r.pictures ?? []).length > 0);
      refs = measured.length;
      pictures = measured.reduce((n, r) => n + (r.pictures ?? []).length, 0);
      failedPictures = (m.failed ?? []).length;
      if (refs < want) faults.push({ code: "research.references-short", path: shown(ctx, refsFile), message: `${refs} references measured; the research stage measures ${want} (the limit research.references)`, row, fix: `measure more references, to ${want}` });
      for (const f of m.failed ?? []) faults.push({ code: "research.picture-failed", path: shown(ctx, refsFile), message: `a picture its source list names was not measured: ${JSON.stringify(f).slice(0, 160)}`, row, fix: "replace the source, or measure it again and name the cause" });
      // The file as refs.py measure wrote it of its list (ask T1-refs-seal): a value edited by hand passed the gate.
      faults.push(...refsFaults(dir).map((x) => ({ ...x, path: shown(ctx, refsFile), row })));
    }
  }
  faults.push(...belongsFaults(dir).map((x) => ({ ...x, path: shown(ctx, join(dir, x.path)), row })));
  // Every name the research proposes searched against existing works, judged, and its table in research.md (HW-7).
  const named = tool("names.py", ["lint", "--dir", dir, "--research"]);
  for (const l of named.out.split("\n").filter((x) => x.trim() !== ""))
    faults.push({ code: "research.names-unsearched", path: shown(ctx, join(dir, l.startsWith("research.md") ? "research.md" : "names/searched.json")), message: l, row, fix: "search each proposed name with yard/tools/research/names.py search, judge it with names.py taken, and put names.py table's table in research.md" });
  const listed = out.listed.length;
  return {
    check: check.id,
    state: faults.length === 0 ? "pass" : "fail",
    examined: out.blocks + refs,
    stamp: ctx.stamp,
    ...(faults.length > 0 ? { faults } : {}),
    evidence: `${out.files.length} files (research.md and the readers its table names): ${out.blocks} blocks, ${out.citations} citations, ${listed === 0 ? "nothing listed" : `${listed} listed`}; ${(out.data ?? []).length} data files searched for addresses; ${refs} references measured (${pictures} pictures, ${failedPictures} failed), against ${want}`,
  };
}

/** What `refs.py verify` finds wrong with references.json against its seal and its list, as faults with no row yet. */
function refsFaults(dir: string): Omit<Fault, "row" | "path">[] {
  const r = tool("refs.py", ["verify", "--dir", dir, "--json"]);
  if (r.code === 2 || r.out.trim() === "") return [{ code: "research.references-unverified", message: `refs.py verify did not run: ${(r.err || r.out).trim().split("\n").slice(-2).join(" ")}`, fix: "keep the list in references/sources.json, as refs.py reads it" }];
  const problems = (JSON.parse(r.out) as { problems: readonly string[] }).problems;
  return problems.map((p) => ({
    code: /seal/.test(p) ? "research.references-edited" : "research.references-unlisted",
    message: p,
    fix: "measure the references again with yard/tools/research/refs.py measure; never edit references.json by hand",
  }));
}

/** What `belongs.py lint` lists of the folder's list of what belongs to one work, when it keeps one. */
function belongsFaults(dir: string): Omit<Fault, "row">[] {
  if (!existsSync(join(dir, "belongs"))) return [];
  const r = tool("belongs.py", ["lint", "--dir", dir]);
  if (r.code === 2) return [{ code: "research.belongs-did-not-run", path: "belongs", message: `belongs.py lint did not run: ${(r.err || r.out).trim().split("\n").slice(-2).join(" ")}`, fix: null }];
  return r.out
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l) => ({ code: "research.belongs-lint", path: l.split(": ")[0] ?? "belongs", message: l, fix: "write the row as the research contract's shape B says (yard/harness/stages/T1.architect.md)" }));
}

// ---- the names the story proposes, searched (HW-7) -------------------------------------------------------------------

/**
 * The names the story proposes: the game's title and every `name` and `title` string of its bible, each where it is
 * given. A plant or a test gives its own (`research.names`).
 */
export async function storyNames(ctx: Ctx): Promise<{ readonly items: readonly Item[]; readonly blind: readonly string[] }> {
  const planted = (ctx as ResearchCtx).research?.names;
  if (planted !== undefined) return { items: planted, blind: [] };
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const m = readManifest(ctx.gameId);
  const items: Item[] = [{ where: `yard/games/${m.id}/game.json title`, text: m.title }];
  const bibleFile = `yard/games/${m.id}/bible/story.ts`;
  try {
    const { bibleOf } = await import("../story/run.ts");
    const bible = await bibleOf(ctx.root, ctx.gameId);
    const found: Item[] = [];
    if (bible !== null) namesIn(bible, "", found);
    items.push(...found.map((i) => ({ where: `${bibleFile} ${i.where}`, text: i.text })));
    return { items, blind: [] };
  } catch (e) {
    return { items, blind: [`${bibleFile} did not load: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`] };
  }
}

/** T2's gate: every name the story proposes has a row of names/searched.json, judged. */
export async function searchedVerdict(check: Pick<Check, "id" | "rows">, ctx: Ctx): Promise<Verdict> {
  const at = await researchDir(ctx);
  if ("none" in at) return failed(check, ctx, "research.no-folder", ctx.gameId, at.none, "name the game's documents folder in its game.json");
  const { items, blind } = await storyNames(ctx);
  const row = check.rows[0] ?? null;
  if (blind.length > 0) return failed(check, ctx, "research.names-unread", ctx.gameId, `${blind.join("; ")}, so its names were not read`, "make the bible load: a check that read too little has not passed");
  const tmp = mkdtempSync(join(tmpdir(), "yard-names-"));
  try {
    const file = join(tmp, "items.json");
    writeFileSync(file, JSON.stringify(items));
    const r = tool("names.py", ["check", "--dir", at.dir, "--items", file, "--json"]);
    if (r.code === 2 || r.out.trim() === "") return failed(check, ctx, "research.names-did-not-run", "yard/tools/research/names.py", `names.py did not run: ${(r.err || r.out).trim().split("\n").slice(-2).join(" ")}`);
    const out = JSON.parse(r.out) as { rows: number; hits: readonly { where: string; name: string; why: string }[] };
    const faults: Fault[] = out.hits.map((h) => ({
      code: h.why.startsWith("searched") ? "research.name-unjudged" : "research.name-unsearched",
      path: h.where,
      message: `${h.name}: ${h.why}`,
      row,
      fix: `python3 yard/tools/research/names.py search --dir ${shown(ctx, at.dir)} --proposed "<where>" "${h.name}", then names.py taken --as "<as proposed, or renamed ...>"`,
    }));
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: items.length,
      stamp: ctx.stamp,
      ...(faults.length > 0 ? { faults } : {}),
      evidence: `${items.length} names the story proposes (the title and the bible's), held to ${out.rows} searched names of ${shown(ctx, at.dir)}/names/searched.json: ${faults.length === 0 ? "every one searched and judged" : `${faults.length} not`}`,
    };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

// ---- the game's words, held to its lists -----------------------------------------------------------------------------

const SKIP = new Set(["node_modules", "dist", "test", "tests", ".cache", "out"]);
/** A file no player reads: a test, a build's or a tool's settings. */
const NOT_WORDS = /\.test\.tsx?$|^tsconfig.*\.json$|^package(-lock)?\.json$|\.config\.[cm]?[jt]s$/;

/** Every file under a folder (or the file itself), tests, builds and settings left out. */
function filesUnder(p: string): string[] {
  if (!existsSync(p)) return [];
  if (!statSync(p).isDirectory()) return [p];
  return readdirSync(p).flatMap((f) => (SKIP.has(f) || NOT_WORDS.test(f) ? [] : filesUnder(join(p, f))));
}

/** The strings of a JSON value, each with the path of keys that leads to it. */
function jsonStrings(v: unknown, at: string, out: { at: string; text: string }[]): void {
  if (typeof v === "string") out.push({ at, text: v });
  else if (Array.isArray(v)) v.forEach((x, i) => jsonStrings(x, `${at}[${i}]`, out));
  else if (typeof v === "object" && v !== null) for (const [k, x] of Object.entries(v)) jsonStrings(x, at === "" ? k : `${at}.${k}`, out);
}

/**
 * The words a player of the game reads, from the places its manifest names: its bible (`yard/games/<id>/bible`), its
 * pack's folder, its wiki and its client. A source file gives its string literals and JSX text (comments left out: a
 * comment is the code's, never the player's), a JSON file its string values, a Markdown file its paragraphs.
 */
export async function gameWords(ctx: Ctx): Promise<{ readonly items: readonly Item[]; readonly places: readonly string[] }> {
  const planted = (ctx as ResearchCtx).research?.words;
  if (planted !== undefined) return { items: planted, places: ["the planted words"] };
  const { readManifest, clientOf } = await import("../../../packages/core/node/manifest.ts");
  const { literals } = await import("../story/scan.ts");
  const m = readManifest(ctx.gameId);
  const repo = repoOf(ctx);
  const client = clientOf(m);
  const places = [
    `yard/games/${m.id}/bible`,
    dirname(m.pack.module),
    ...(m.wiki === undefined ? [] : [dirname(m.wiki)]),
    `yard/games/${m.id}/wiki`,
    ...(client === null ? [] : [client.kind === "app" ? `${client.dir}/src` : dirname(client.module)]),
  ].filter((p, i, all) => all.indexOf(p) === i && existsSync(join(repo, p)));
  const items: Item[] = [];
  const letter = (t: string) => /[A-Za-z]/.test(t);
  for (const file of [...new Set(places.flatMap((p) => filesUnder(join(repo, p))))].sort()) {
    const rel = relative(repo, file);
    const src = readFileSync(file, "utf8");
    if (/\.(ts|tsx|js|jsx)$/.test(file)) for (const l of literals(src, letter)) items.push({ where: `${rel}:${l.line}`, text: l.text });
    else if (file.endsWith(".json")) {
      const strings: { at: string; text: string }[] = [];
      try {
        jsonStrings(JSON.parse(src), "", strings);
      } catch {
        continue;
      }
      // A screen list's marks spell a parity table's own line, its table's path and the mark as the table and the check
      // do: no word the game chose (asks T2-names-parity-row, the fourth and sixth games, 2026-12-13). A mark's `why`
      // is the game's, and read.
      const parityName = (at: string) => rel.endsWith("/bible/screens.json") && /^marks\[\d+\]\.(screen|table|mark)$/.test(at);
      for (const s of strings) if (letter(s.text) && !parityName(s.at)) items.push({ where: `${rel} ${s.at}`, text: s.text });
    } else if (file.endsWith(".md")) {
      let line = 1;
      for (const para of src.split(/\n\s*\n/)) {
        if (letter(para)) items.push({ where: `${rel}:${line}`, text: para });
        line += para.split("\n").length + 1;
      }
    }
  }
  return { items, places };
}

/** A name string a source gives, by the key that holds it: `name` or `title`, as the cold read reads names (readers/words.ts `namesOf`). */
const NAME_KEYS = new Set(["name", "title"]);
const hasLetters = (t: string): boolean => /\p{L}{2}/u.test(t);

/** Every `name` and `title` string of a value, with the path of keys that leads to it. */
function namesIn(v: unknown, at: string, out: Item[], depth = 0): void {
  if (depth > 10 || v === null || typeof v !== "object") return;
  if (Array.isArray(v)) return v.forEach((x, i) => namesIn(x, `${at}[${i}]`, out, depth + 1));
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    const here = at === "" ? k : `${at}.${k}`;
    if (NAME_KEYS.has(k) && typeof x === "string") {
      if (hasLetters(x) && x.length <= 80) out.push({ where: here, text: x });
    } else namesIn(x, here, out, depth + 1);
  }
}

/** A `name:` or `title:` property given a string in a source file, by its line (a client's glyphs, words, drawers). */
const NAMED_PROP = /\b(?:name|title)\s*:\s*(["'`])((?:(?!\1)[^\\\n]|\\.)*)\1/g;

/**
 * The names a player of the game is given (ask T2-entry-titles, 2026-12-10), from its manifest's title, its bible (the
 * cast, the scene titles, anything else the story names), its pack's content (enemy kinds, cards, relics, places,
 * people: every `name` and `title`) and its client (each `name:` or `title:` property given a string). Each is where it
 * is given: a file and the path of keys, or a file and line.
 */
export async function gameNames(game: Game | null, ctx: Ctx): Promise<{ readonly items: readonly Item[]; readonly places: readonly string[]; readonly blind: readonly string[] }> {
  const planted = (ctx as ResearchCtx).research?.names;
  if (planted !== undefined) return { items: planted, places: ["the planted names"], blind: [] };
  const { readManifest, clientOf } = await import("../../../packages/core/node/manifest.ts");
  const m = readManifest(ctx.gameId);
  const repo = repoOf(ctx);
  const items: Item[] = [{ where: `yard/games/${m.id}/game.json title`, text: m.title }];
  const places = [`yard/games/${m.id}/game.json`];
  const blind: string[] = [];
  const { bibleOf } = await import("../story/run.ts");
  const bibleFile = `yard/games/${m.id}/bible/story.ts`;
  try {
    const bible = await bibleOf(ctx.root, ctx.gameId);
    if (bible !== null) {
      const found: Item[] = [];
      namesIn(bible, "", found);
      items.push(...found.map((i) => ({ where: `${bibleFile} ${i.where}`, text: i.text })));
      places.push(bibleFile);
    }
  } catch (e) {
    blind.push(`${bibleFile} did not load: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
  }
  try {
    const g = game !== null && typeof game === "object" && "content" in game ? game : await (await import("../../cmd/check.ts")).loadGame(ctx.gameId);
    const found: Item[] = [];
    namesIn(g.content, "content", found);
    items.push(...found.map((i) => ({ where: `${m.pack.module} ${i.where}`, text: i.text })));
    places.push(m.pack.module);
  } catch (e) {
    blind.push(`the pack ${m.pack.module} did not load: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
  }
  const client = clientOf(m);
  const clientDir = client === null ? null : client.kind === "app" ? `${client.dir}/src` : dirname(client.module);
  if (clientDir !== null && existsSync(join(repo, clientDir))) {
    for (const file of filesUnder(join(repo, clientDir)).filter((f) => /\.(ts|tsx)$/.test(f)).sort()) {
      const rel = relative(repo, file);
      readFileSync(file, "utf8").split("\n").forEach((line, n) => {
        if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
        for (const x of line.matchAll(NAMED_PROP)) if (hasLetters(x[2]!) && !x[2]!.includes("${")) items.push({ where: `${rel}:${n + 1}`, text: x[2]! });
      });
    }
    places.push(clientDir);
  }
  return { items, places, blind };
}

type Hit = { readonly where: string; readonly said: string };

/** One list tool run on the game's words: the hits, how many things it read, or why it could not. */
function runList(toolName: string, dir: string, items: readonly Item[], said: (h: Record<string, unknown>) => string): { readonly hits: readonly Hit[]; readonly read: number | null; readonly error: string | null } {
  const tmp = mkdtempSync(join(tmpdir(), "yard-research-"));
  try {
    const file = join(tmp, "items.json");
    writeFileSync(file, JSON.stringify(items));
    const r = tool(toolName, ["check", "--dir", dir, "--items", file, "--json"]);
    if (r.code === 2 || r.out.trim() === "") return { hits: [], read: null, error: (r.err || r.out).trim().split("\n").slice(0, 3).join(" ") };
    const out = JSON.parse(r.out) as { readonly hits: readonly Record<string, unknown>[]; readonly rows?: number; readonly entries?: number | null; readonly titles?: number | null };
    return { hits: out.hits.map((h) => ({ where: String(h["where"]), said: said(h) })), read: out.rows ?? out.entries ?? out.titles ?? null, error: null };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** What each list is, for a verdict's words, and what of the game it reads: its words, or its names. */
const LISTS = {
  names: {
    tool: "belongs.py",
    reads: "words",
    has: (dir: string) => existsSync(join(dir, "belongs")) && readdirSync(join(dir, "belongs")).some((f) => f.endsWith(".json")),
    none: "the game keeps no list of what belongs to one work (belongs/*.json in its research folder): its words are held to none",
    said: (h: Record<string, unknown>) => `${String(h["name"])} (${String(h["owner"])}, ${String(h["id"])}); use instead: ${String(h["instead"])}`,
    code: "research.name-on-the-list",
    fix: "use the row's instead, or, in the theme phase, correct the row's match strings with a tagged reason in the research",
    what: "rows",
  },
  titles: {
    tool: "titles.py",
    reads: "names",
    has: (dir: string) => existsSync(join(dir, "titles")) && readdirSync(join(dir, "titles")).some((f) => f.endsWith(".json")),
    none: "the game keeps no list of the titles of works it must not take (titles/*.json in its research folder): its names are held to none",
    said: (h: Record<string, unknown>) => `${String(h["name"])} is the title "${String(h["title"])}" (${h["of"] === "" ? "" : `${String(h["of"])}; `}${String(h["from"])}, read ${String(h["read"])})`,
    code: "research.name-is-a-title",
    fix: "rename it: a name that is another work's title reads as that work",
    what: "titles",
  },
  entries: {
    tool: "entries.py",
    reads: "words",
    has: (dir: string) => existsSync(join(dir, "entries", "entries.json")),
    none: "the game keeps no entries file (entries/entries.json in its research folder): it takes nothing under a licence that asks for one, so nothing is asked",
    said: (h: Record<string, unknown>) => (h["id"] === null ? `${String(h["name"])}: not in the entries file` : `${String(h["name"])}: ${String(h["use"])}: ${String(h["why"])}`),
    code: "research.entry-not-usable",
    fix: "name only entries the game's entries file marks usable; an entry it lacks is read and added with the game's own entries tool first",
    what: "entries",
  },
} as const;

/** The lists a check holds the game to: the names check, its words to what belongs to one work and its names to the titles. */
const PARTS = { names: ["names", "titles"], entries: ["entries"] } as const;

/** The game's words or names held to its lists. `gate`: hits are faults; otherwise they are the list's entries. */
export async function listVerdict(which: keyof typeof PARTS, check: Pick<Check, "id" | "rows">, ctx: Ctx, gate: boolean, game: Game | null = null): Promise<Verdict> {
  const at = await researchDir(ctx);
  const lists = "none" in at ? [] : PARTS[which].map((k) => LISTS[k]).filter((L) => L.has(at.dir));
  if ("none" in at || lists.length === 0) return { check: check.id, state: "pass", examined: 0, stamp: ctx.stamp, evidence: "none" in at ? `${at.none}: no list to hold its words to` : PARTS[which].map((k) => LISTS[k].none).join("; ") };
  const row = check.rows[0] ?? null;
  const faults: Fault[] = [];
  const entries: { path: string }[] = [];
  const evidence: string[] = [];
  let examined = 0;
  for (const L of lists) {
    const got = L.reads === "words" ? { ...(await gameWords(ctx)), blind: [] as readonly string[] } : await gameNames(game, ctx);
    const r = runList(L.tool, at.dir, got.items, L.said);
    if (r.error !== null) return failed(check, ctx, `research.${L.tool.replace(/\.py$/, "")}-did-not-run`, `yard/tools/research/${L.tool}`, `${L.tool} did not run on ${shown(ctx, at.dir)}: ${r.error}`);
    // A source of names that did not load is said, as a fault at the gate and in the list before it.
    for (const b of got.blind) {
      const message = `${b}, so its names were not held to the titles`;
      if (gate) faults.push({ code: "research.names-unread", path: ctx.gameId, message, row, fix: "make it load: a check that read too little has not passed" });
      else entries.push({ path: `${ctx.gameId}: ${message}` });
    }
    if (gate) faults.push(...r.hits.map((h) => ({ code: L.code, path: h.where, message: h.said, row, fix: L.fix })));
    else entries.push(...r.hits.map((h) => ({ path: `${h.where}: ${h.said}` })));
    examined += got.items.length;
    evidence.push(`${got.items.length} ${L.reads === "words" ? "runs of words" : "names"} from ${got.places.join(", ") || "no place on disk"}, held to ${r.read ?? 0} ${L.what} of ${shown(ctx, at.dir)}: ${r.hits.length === 0 ? "no hit" : `${r.hits.length} hit${r.hits.length > 1 ? "s" : ""}`}`);
  }
  return {
    check: check.id,
    state: faults.length === 0 ? "pass" : "fail",
    examined,
    stamp: ctx.stamp,
    ...(faults.length > 0 ? { faults } : {}),
    ...(entries.length > 0 ? { entries } : {}),
    evidence: evidence.join("; "),
  };
}

// ---- plants ------------------------------------------------------------------------------------------------------------

/** The clean research folder the plants and tests start from when the game has none of its own. */
export const FIXTURE = resolve(import.meta.dirname, "../../plants/research/fixture");

/**
 * A copy of the game's research folder (or the fixture, for a game with none), to plant a fault in, as the research
 * context that reads it: the copy is outside the repository, so its path-form citations are read in the game's.
 */
export async function plantedCopy(ctx: Ctx, name: string): Promise<NonNullable<ResearchCtx["research"]>> {
  const at = await researchDir(ctx);
  const own = "dir" in at && existsSync(join(at.dir, "research.md"));
  const to = join(mkdtempSync(join(tmpdir(), `yard-plant-${name}-`)), "research");
  cpSync(own ? at.dir : FIXTURE, to, { recursive: true, filter: (src) => !src.includes("__pycache__") });
  return own ? { dir: to, repo: repoOf(ctx) } : { dir: to };
}

/**
 * A plant's copy of a research folder made as `refs.py measure` would have written its references of the copy's list
 * (the first `keep` references, all by default): each measured reference's fields set to its list's and the seal
 * written again, so a plant holds only the fault it plants. For a planted copy only, never a game's own folder.
 */
export function asMeasured(dir: string, keep?: number): void {
  const code = [
    "import json, sys",
    `sys.path.insert(0, ${JSON.stringify(TOOLS)})`,
    "import refs",
    "from pathlib import Path",
    "d, keep = Path(sys.argv[1]), sys.argv[2]",
    "s, m = json.loads((d / refs.SOURCES).read_text()), json.loads((d / refs.REFERENCES).read_text())",
    "if keep != '': s['refs'], m['refs'] = s['refs'][: int(keep)], m['refs'][: int(keep)]; m['summary']['n'] = len(m['refs'])",
    "listed = {r['id']: r for r in s['refs']}",
    "[r.update({k: v for k, v in listed[r['id']].items() if k != 'pictures'}) for r in m['refs'] if r['id'] in listed]",
    "m['seal'] = refs.seal(m)",
    "(d / refs.SOURCES).write_text(json.dumps(s, indent=1, ensure_ascii=False) + '\\n'); refs.write_json(d / refs.REFERENCES, m)",
  ].join("\n");
  const r = spawnSync(PYTHON, ["-B", "-c", code, dir, keep === undefined ? "" : String(keep)], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`asMeasured ${dir}: ${r.stderr.trim().split("\n").slice(-2).join(" ")}`);
}

/** The first reader file research.md's table names, in a planted copy. */
export function firstReader(dir: string): string {
  const r = tool("tags.py", ["--dir", dir, "--json"]);
  const files = (JSON.parse(r.out || '{"files":[]}') as TagsOut).files.filter((f) => !f.endsWith("research.md"));
  if (files.length === 0) throw new Error(`${dir}: research.md's table names no reader file`);
  return files[0]!;
}

/** Puts a paragraph of its own after a file's first line, where a reader file is read. */
export function plantAfterTitle(file: string, paragraph: string): void {
  const [title, ...rest] = readFileSync(file, "utf8").split("\n");
  writeFileSync(file, [title, "", paragraph, "", ...rest].join("\n"));
}
