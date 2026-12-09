// Where a file's lines went since the table was last current, by git's diff (check A2's open item 1). Text alone cannot
// tell a string from a copy a branch set beside it (the intro's painted words set again for Act 3's opening, the
// office's labels set again on a shut door); git's diff can, since it sees which line is the old one and which is new.
// rekey.ts reads it; the rules that use it are rekey-plan.ts's.

import { spawnSync } from "node:child_process";

type Hunk = { readonly a: number; readonly b: number; readonly c: number; readonly minus: readonly string[]; readonly plus: readonly string[] };

/**
 * A file's old line numbers to its new ones, from `git diff -U0` of that one file. A line outside every hunk keeps its
 * text and moves by the lines added and removed above it. A line inside a hunk was changed, unless its text, its indent
 * aside, stands once among the hunk's old lines and once among its new ones (a line git counts as edited because the
 * block around it was rewritten, or indented): then it maps there. Otherwise null.
 */
export function lineMap(diff: string): (old: number) => number | null {
  const hunks: Hunk[] = [];
  let cur: { a: number; b: number; c: number; minus: string[]; plus: string[] } | null = null;
  for (const line of diff.split("\n")) {
    const h = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (h !== null) {
      cur = { a: Number(h[1]), b: h[2] === undefined ? 1 : Number(h[2]), c: Number(h[3]), minus: [], plus: [] };
      hunks.push(cur);
    } else if (cur !== null && line.startsWith("-")) cur.minus.push(line.slice(1).trim());
    else if (cur !== null && line.startsWith("+")) cur.plus.push(line.slice(1).trim());
  }
  const once = (xs: readonly string[], x: string): boolean => xs.indexOf(x) !== -1 && xs.indexOf(x) === xs.lastIndexOf(x);
  return (old) => {
    let offset = 0;
    for (const h of hunks) {
      // A hunk that removes nothing (b 0) adds its lines after old line a.
      if (old < (h.b === 0 ? h.a + 1 : h.a)) return old + offset;
      if (h.b > 0 && old < h.a + h.b) {
        const text = h.minus[old - h.a]!;
        return once(h.minus, text) && once(h.plus, text) ? h.c + h.plus.indexOf(text) : null;
      }
      offset += h.plus.length - h.b;
    }
    return old + offset;
  };
}

/**
 * Each client key's place now (`file:line[:n]`), by git's diff of its file from `base` to the working tree; keys whose
 * line git counts as changed, and files absent at `base`, are left out. `root` is the repository's top.
 */
export function followByGit(root: string, base: string, keys: readonly string[]): Map<string, string> {
  const byFile = new Map<string, string[]>();
  for (const k of keys) {
    const m = /^(yard\/.+?):(\d+)((?::\d+)?)$/.exec(k);
    if (m !== null) byFile.set(m[1]!, [...(byFile.get(m[1]!) ?? []), k]);
  }
  const out = new Map<string, string>();
  for (const [file, ks] of byFile) {
    if (spawnSync("git", ["cat-file", "-e", `${base}:${file}`], { cwd: root }).status !== 0) continue;
    const diff = spawnSync("git", ["diff", "-U0", "--histogram", "--no-color", "--no-ext-diff", base, "--", file], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
    if (diff.status !== 0) throw new Error(`git diff ${base} -- ${file}: ${diff.stderr}`);
    const map = lineMap(diff.stdout);
    for (const k of ks) {
      const [, line, n] = /:(\d+)((?::\d+)?)$/.exec(k)!;
      const to = map(Number(line));
      if (to !== null) out.set(k, `${file}:${to}${n}`);
    }
  }
  return out;
}
