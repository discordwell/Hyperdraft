// No account's path in a game's art (ask T6-sidecar-paths): the repository is public, and an absolute path names the
// account it was made on. Every JSON and JSONL file under the game's art (its art run, as its manifest names it or, before
// the style stage names it, `art-runs/yard-<game>` where the style stage's texts put it; and `yard/games/<game>/art`) is
// read: a picture's provenance (`<picture>.json`, the image tool's), a measure's output a seat saved, a batch's record. A
// string that is an absolute path, or that names the home folder inside it, fails the file. The image tool writes its
// paths from the repository's root and the home folder as ~ (tools/art/paths.py); `paths.py fix <folder>` mends a file
// written before.

import type { Check, Ctx, Fault, Verdict } from "../types.ts";

/** What the check is given beside the context: the folders to read in place of the game's (a plant's). */
export type PathsCtx = Ctx & { readonly folders?: readonly string[] };

/** An absolute path, POSIX or a drive's, with no space in it: what a tool writes for a file. */
const ABSOLUTE = /^(?:\/[^\s/]+\/\S*|[A-Za-z]:\\\S+)$/;
/** An account's folder named inside a longer string: `/Users/<name>` or `/home/<name>`. */
const ACCOUNT = /\/(?:Users|home)\/[^\s/"']+/;

/** A string as a fault may print it: the account's folder never named. */
export function hidden(s: string, home: string): string {
  return s.split(home).join("~").replace(new RegExp(ACCOUNT.source, "g"), (m) => m.replace(/[^/]+$/, "…"));
}

/** Every string of a JSON value that is an absolute path or names an account's folder, with where it is. */
export function absoluteIn(value: unknown, home: string, at = ""): { readonly at: string; readonly value: string }[] {
  if (typeof value === "string") return ABSOLUTE.test(value) || ACCOUNT.test(value) || value.includes(home) ? [{ at: at === "" ? "(the value)" : at, value }] : [];
  if (Array.isArray(value)) return value.flatMap((v, i) => absoluteIn(v, home, `${at}[${i}]`));
  if (value !== null && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => absoluteIn(v, home, at === "" ? k : `${at}.${k}`));
  return [];
}

/** The JSON and JSONL files under `dir`, skipping folders of installed packages and git's own. */
async function jsonFiles(dir: string): Promise<string[]> {
  const { readdirSync } = await import("node:fs");
  const { join } = await import("node:path");
  const out: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (e.name !== "node_modules" && e.name !== ".git") walk(join(d, e.name));
      } else if (/\.jsonl?$/.test(e.name)) out.push(join(d, e.name));
    }
  };
  walk(dir);
  return out.sort();
}

/** The folders of a game's art: its art run (named, else the style stage's), and its art folder, those on disk. */
async function gameFolders(gameId: string): Promise<string[]> {
  const { existsSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { REPO, artRuns } = await import("../../../tools/art/check/game.ts");
  const run = artRuns(gameId) ?? join(REPO, "art-runs", `yard-${gameId}`);
  return [run, join(REPO, "yard", "games", gameId, "art")].filter((d) => existsSync(d));
}

const check: Check = {
  id: "art.public-paths",
  rows: [],
  level: "data",
  cls: "gate",
  holds: { stage: true, for: "secret", why: "a machine path in a public record" },
  stages: ["T6", "G1", "G3", "F1"],
  plants: ["art.provenance-home-path"],
  needs: "the JSON files under the game's art run and `yard/games/<game>/art`: each path in them from the repository's root, the home folder as ~ (`python3 yard/tools/art/paths.py fix <folder>` mends those written before).",
  async run(_game, ctx): Promise<Verdict> {
    const { readFileSync } = await import("node:fs");
    const { homedir } = await import("node:os");
    const { relative } = await import("node:path");
    const { REPO } = await import("../../../tools/art/check/game.ts");
    const home = homedir();
    const folders = (ctx as PathsCtx).folders ?? (await gameFolders(ctx.gameId));
    const faults: Fault[] = [];
    let examined = 0;
    for (const dir of folders) {
      for (const file of await jsonFiles(dir)) {
        examined++;
        const text = readFileSync(file, "utf8");
        let values: unknown[];
        try {
          values = file.endsWith(".jsonl") ? text.split("\n").filter((l) => l.trim() !== "").map((l) => JSON.parse(l) as unknown) : [JSON.parse(text) as unknown];
        } catch {
          // Not JSON: its text is read as one string, so an account's folder in it is still found.
          values = [text];
        }
        const found = values.flatMap((v) => absoluteIn(v, home));
        if (found.length === 0) continue;
        const shown = hidden(relative(REPO, file).startsWith("..") ? file : relative(REPO, file), home);
        faults.push({
          code: "art.absolute-path",
          path: shown,
          message: `${found.length} absolute ${found.length === 1 ? "path" : "paths"}, the first at ${found[0]!.at}: ${hidden(found[0]!.value, home)}`,
          row: null,
          fix: `python3 yard/tools/art/paths.py fix ${hidden(relative(REPO, dir).startsWith("..") ? dir : relative(REPO, dir), home)} (paths from the repository's root, the home folder as ~)`,
        });
      }
    }
    const what = folders.map((d) => hidden(relative(REPO, d).startsWith("..") ? d : relative(REPO, d), home)).join(", ") || "no art folder on disk";
    return { check: check.id, state: faults.length === 0 ? "pass" : "fail", examined, stamp: ctx.stamp, faults, evidence: `${examined} JSON files under ${what}; ${faults.length === 0 ? "no absolute path" : `${faults.length} holding an absolute path`}` };
  },
};

export default check;
