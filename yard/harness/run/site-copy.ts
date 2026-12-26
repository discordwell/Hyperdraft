// `node harness/run/site-copy.ts --game <id> --out <dir> --report <file>`: a game's page and wiki built the way the site
// builds them (scripts/roguelike/build-yard.sh): from a copy of what a commit of this tree would hold, in a folder that
// is in no git, by the copy's own `pnpm shelf:build`. So `pnpm yard playable` plays what people will get. Thirty of
// Harrow's pictures were found through git in every checkout and were missing on the site, and a wiki was read for hours
// in builds made by hand that the site never makes (2026-12-22).
//
// Where the copy does not build and the tree itself does, the tree's build is left in its usual place and the report says
// why, with what the game's folder holds that git does not. Exit: 0 one of the two was built, 1 neither.
//
// `--here`: this tree is such a copy itself (land-check.ts), so it is built as it stands, and nothing in its place.

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";
import { reasonOf } from "./reason.ts";

/** `site`: the folder of the site's build, or null where only the tree itself builds, and then `why`. */
export type SiteBuilt = { readonly site: string | null; readonly why: string | null; /** The game's own files that no commit would hold. */ readonly lacking: readonly string[] };

type Ran = { readonly ok: boolean; readonly out: string; readonly err: string };
const run = (cmd: string, args: readonly string[], cwd: string, env: NodeJS.ProcessEnv = process.env): Ran => {
  const r = spawnSync(cmd, args, { cwd, env, encoding: "utf8", maxBuffer: 1 << 28 });
  return { ok: r.status === 0, out: r.stdout ?? "", err: r.stderr ?? "" };
};
const must = (r: Ran, what: string): string => {
  if (!r.ok) throw new Error(`${what}: ${reasonOf(`${r.err}\n${r.out}`, 3)}`);
  return r.out.trim();
};

/**
 * The tree a commit made now would have, by an index of its own, so nobody's staged work is touched: each of `paths` whole
 * as it stands on disk, but for what git ignores and what is in `hold`; one that git ignores itself was named on purpose,
 * and goes too. The rest is as `on`, a commit, has it; with none named, what git tracks of the yard as it stands.
 */
export function snapshot(root: string, paths: readonly string[], o: { readonly on?: string; readonly hold?: readonly string[] } = {}): string {
  const dir = tempDir("yard-snapshot-");
  try {
    const index = join(dir, "index");
    // A copy of the checkout's own, not one read from HEAD: only it knows which folders a sparse checkout leaves out.
    copyFileSync(resolve(root, must(run("git", ["rev-parse", "--git-path", "index"], root), "git")), index);
    const env = { ...process.env, GIT_INDEX_FILE: index };
    if (o.on === undefined) must(run("git", ["add", "-u", "--", "yard", "docs/yard"], root, env), "git add");
    else must(run("git", ["read-tree", "--reset", o.on], root, env), "git read-tree");
    // Each with what is held of it alone: git add refuses an ignored path even where it is one to leave out.
    const but = (of: readonly string[]) => [...of, ...(o.hold ?? []).filter((h) => of.some((p) => h === p || h.startsWith(`${p}/`))).map((h) => `:(exclude)${h}`)];
    const ignored = paths.filter((p) => run("git", ["check-ignore", "-q", "--no-index", "--", p], root, env).ok);
    const open = paths.filter((p) => !ignored.includes(p));
    if (open.length > 0) must(run("git", ["add", "--", ...but(open)], root, env), "git add");
    for (const p of ignored) {
      if (run("git", ["ls-files", "--", p], root, env).out !== "") must(run("git", ["add", "-u", "--", ...but([p])], root, env), "git add");
      // Not `add -f` on the folder: that would take what git's other rules keep out of it as well, a key or a copy of a build.
      const rules = p.split("/").map((_, i, all) => `--exclude=!/${all.slice(0, i + 1).join("/")}`);
      const files = must(run("git", ["ls-files", "-z", "--others", "--exclude-standard", ...rules, "--", ...but([p])], root, env), "git ls-files").split("\0").filter(Boolean);
      for (let i = 0; i < files.length; i += 500) must(run("git", ["--literal-pathspecs", "add", "-f", "--", ...files.slice(i, i + 500)], root, env), "git add");
    }
    return must(run("git", ["write-tree"], root, env), "git write-tree");
  } finally {
    removeDir(dir);
  }
}

/** Copies `paths` of a tree or commit out of git into `dir`. */
export function copyOut(root: string, tree: string, paths: readonly string[], dir: string): void {
  mkdirSync(dir, { recursive: true });
  const r = spawnSync("bash", ["-c", 'set -o pipefail; git archive "$0" -- "${@:2}" | tar -x -C "$1"', tree, dir, ...paths], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git archive: ${(r.stderr ?? "").trim().split("\n").at(-1)}`);
}

/** The files of the game's folder that git ignores, but for what is made anew. */
export function lackingIn(root: string, game: string): readonly string[] {
  const r = run("git", ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory", "--", `yard/games/${game}`], root);
  return r.out.split("\n").filter((f) => f !== "" && !/(?:^|\/)(?:node_modules|dist|out|\.cache|test-results)(?:\/|$)|\.tsbuildinfo$|\.DS_Store$/.test(f));
}

/**
 * What a site's build of the game lacks of its wiki: the file the wiki in the game is drawn from, and the wiki's own page.
 * A wiki that cannot be made holds no build back (cmd/shelf-build.ts), so whoever builds or tries one says this.
 */
export const wikiLacking = (m: Manifest, site: string): readonly string[] =>
  [...(existsSync(join(m.root, `yard/games/${m.id}/wiki/entries.ts`)) ? ["wiki/entries.json"] : []), ...(m.wiki === undefined ? [] : ["wiki/index.html"])].filter((f) => !existsSync(join(site, f)));

/** A few pictures a wiki may still lack before it is said: more, and its pages look unfinished. */
const FEW = 5;
/** What the pages of a site's build of the wiki show as empty frames, in words, where those are more than a few pictures; null, or no wiki, and nothing is to be said. */
export function wikiBare(site: string): string | null {
  const dir = join(site, "wiki"), pages = existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".html")) : [];
  const all = new Set<string>(), bare = new Set<string>();
  // A page names each picture by its key, and only a build that has it writes where it is (packages/wiki/src/pictures.ts `fillPictures`).
  for (const page of pages) for (const [img, key] of readFileSync(join(dir, page), "utf8").matchAll(/<img [^>]*data-art="([^"]+)"[^>]*>/g)) (all.add(key!), / src="/.test(img) || bare.add(key!));
  return bare.size <= FEW ? null : `${bare.size} of the ${all.size} pictures its pages name (${[...bare].slice(0, 3).join(", ")} and so on)`;
}

/** What a copy of the yard holds for one game: the art folder beside yard/ too, as the text of the game's release pin names it. */
export function partsOf(pin: string | null): readonly string[] {
  const art = pin === null ? null : (JSON.parse(pin) as { readonly art?: string | null }).art;
  return ["yard", "docs/yard", ...(typeof art === "string" && art !== "" ? [art] : [])];
}

/** The packages of a copy's yard/, from this machine's own store where it has them. */
export function installIn(yard: string): void {
  if (!run("pnpm", ["install", "--frozen-lockfile", "--offline", "--silent"], yard).ok) must(run("pnpm", ["install", "--frozen-lockfile", "--silent"], yard), "pnpm install");
}

/** The site's build of a game by a copy's own yard/, into `out`. */
function buildIn(yard: string, m: Manifest, out: string, commit: string): void {
  // The settings of build-yard.sh. No NODE_ENV: there the wiki is drawn in development mode, and faults with it.
  const { NODE_ENV: _, ...env } = process.env;
  const cache = join(m.root, "yard/packages/client/node_modules/.cache/yard-audio");
  must(run("pnpm", ["-s", "shelf:build", "--game", m.id, "--out", out], yard, { ...env, VITE_YARD_HOME: "/roguelike/", VITE_YARD_HOME_LABEL: "HYPERDRAFT / ROGUELIKE", VITE_YARD_RUNLOG: "runlog", VITE_YARD_COMMIT: commit, YARD_AUDIO_CACHE: process.env["YARD_AUDIO_CACHE"] ?? cache }), "shelf:build");
}

/** Builds game `m` into `out` as the site does; throws with the copy's own last words. */
export function buildAsSite(m: Manifest, out: string): void {
  const dir = tempDir("yard-as-site-");
  try {
    const pin = join(m.root, "yard/games", m.id, "release.json");
    copyOut(m.root, snapshot(m.root, [`yard/games/${m.id}`]), partsOf(existsSync(pin) ? readFileSync(pin, "utf8") : null), dir);
    const yard = join(dir, "yard");
    installIn(yard);
    buildIn(yard, m, out, run("git", ["rev-parse", "--short=8", "HEAD"], m.root).out.trim());
  } catch (e) {
    throw new Error((e instanceof Error ? e.message : String(e)).split(`${dir}/`).join(""));
  } finally {
    removeDir(dir);
  }
}

async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({ args: [...argv], options: { game: { type: "string" }, out: { type: "string" }, report: { type: "string" }, here: { type: "boolean", default: false } } });
  if (v.game === undefined || v.out === undefined || v.report === undefined) {
    console.error(`usage: node harness/run/${basename(import.meta.filename)} --game <id> --out <dir> --report <file> [--here]`);
    return 2;
  }
  const m = readManifest(v.game);
  const out = resolve(v.out);
  const told = (r: SiteBuilt): number => (writeFileSync(v.report!, JSON.stringify(r)), 0);
  if (v.here) {
    try {
      buildIn(join(m.root, "yard"), m, out, process.env["VITE_YARD_COMMIT"] ?? "");
    } catch (e) {
      console.error(e instanceof Error ? e.message : String(e));
      return 1;
    }
    return told({ site: out, why: null, lacking: [] });
  }
  const lacking = lackingIn(m.root, m.id);
  try {
    buildAsSite(m, out);
    return told({ site: out, why: null, lacking });
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    try {
      await (await import("../../packages/shell/bin/build.ts")).buildClient(m, { quiet: true });
    } catch (x) {
      console.error(x instanceof Error ? x.message : String(x));
      return 1;
    }
    return told({ site: null, why, lacking });
  }
}

if (import.meta.main) process.exit(await main(process.argv.slice(2)));
