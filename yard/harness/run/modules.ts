// A checkout's module graph, read from its files: what a module imports by relative path, followed to every module it
// reaches inside `yard/` and `docs/yard/`, and the folders it imports from outside them. A stop's play copy reads what a
// game's client imports (play-copy.ts), and a gate's records are stamped with the code that made them (loops/made.ts).

import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { LANE_PATHS } from "./disk.ts";

export const MODULE = /\.(?:ts|tsx|mts|js|jsx|mjs)$/;
const EXTENSIONS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", "/index.ts", "/index.tsx", "/index.js"];
// A relative specifier in an import, an export from, a dynamic import, a side-effect import, a vite glob, or a file
// named by `new URL(..., import.meta.url)` (a folder named so is a path read at run time, not a file the build takes).
const SPECIFIERS = [/\bfrom\s*["'](\.{1,2}\/[^"']+)["']/g, /\bimport\s*\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/g, /^\s*import\s*["'](\.{1,2}\/[^"']+)["']/gm, /\bimport\.meta\.glob(?:<[^>]*>)?\(\s*["'](\.{1,2}\/[^"']+)["']/g, /\bnew\s+URL\(\s*["'](\.{1,2}\/[^"']*\.[a-z0-9]+)["']\s*,\s*import\.meta\.url/gi];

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

/** Of `changed` and `all`, the files that change with one of `changed`: itself, and what imports it, straight or through others. A file that is gone counts, for whoever still names it. */
export function reached(root: string, all: readonly string[], changed: readonly string[]): ReadonlySet<string> {
  const by = new Map<string, string[]>();
  for (const file of all)
    for (const re of SPECIFIERS)
      for (const m of readFileSync(join(root, file), "utf8").matchAll(re)) {
        const target = normalize(join(dirname(file), m[1]!.split("?")[0]!));
        const of = by.get(target);
        if (of === undefined) by.set(target, [file]);
        else of.push(file);
      }
  const seen = new Set(changed);
  const queue = [...changed];
  for (let f = queue.pop(); f !== undefined; f = queue.pop())
    for (const x of EXTENSIONS) {
      if (!f.endsWith(x)) continue;
      for (const importer of by.get(f.slice(0, f.length - x.length)) ?? []) if (!seen.has(importer)) seen.add(importer), queue.push(importer);
    }
  return seen;
}

/** What a module graph holds: each file's path and text, hashed; a file changed anywhere in it changes the hash. */
export function graphHash(root: string, entries: readonly string[]): string {
  const h = createHash("sha256");
  for (const f of [...moduleGraph(root, entries).files].sort()) h.update(f).update("\0").update(readFileSync(join(root, f))).update("\0");
  return h.digest("hex").slice(0, 12);
}
