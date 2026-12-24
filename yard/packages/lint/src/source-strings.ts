// The words a player can read in source files: string literals and JSX text, with comments left out (a comment that
// says "does nothing" is the code's, not the player's). Rule 10's words read them for the client, the wiki and the text
// game, where the first game keeps words that are not in its content (X5 moves them to the game's skin).

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

/** Words a player reads: two words or more. The story's rules read sentences, not ids or single labels. */
const SENTENCE = (text: string): boolean => /[A-Za-z]{2,}\s+[A-Za-z]/.test(text);

/**
 * The literals and JSX text of one source file, each with its line. Template literals keep their `${...}` as written.
 * `keep` says which are kept: by default those of two words or more; the research checks keep any with a letter, since
 * a name on a card is one word (checks/research/words.ts).
 */
export function literals(src: string, keep: (text: string) => boolean = SENTENCE): readonly { readonly line: number; readonly text: string }[] {
  const out: { line: number; text: string }[] = [];
  let i = 0;
  let line = 1;
  const lines = (s: string) => (s.match(/\n/g) ?? []).length;
  while (i < src.length) {
    const c = src[i]!;
    const n = src[i + 1];
    if (c === "\n") { line++; i++; continue; }
    if (c === "/" && n === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === "/" && n === "*") {
      const end = src.indexOf("*/", i + 2);
      const seg = src.slice(i, end < 0 ? src.length : end + 2);
      line += lines(seg);
      i += seg.length;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      const start = line;
      let j = i + 1;
      let depth = 0;
      while (j < src.length) {
        const d = src[j]!;
        if (d === "\\") { j += 2; continue; }
        if (c === "`" && d === "$" && src[j + 1] === "{") { depth++; j += 2; continue; }
        if (c === "`" && depth > 0 && d === "}") { depth--; j++; continue; }
        if (d === c && depth === 0) break;
        if (d === "\n" && c !== "`") break;
        j++;
      }
      const text = src.slice(i + 1, j);
      line += lines(text);
      if (keep(text)) out.push({ line: start, text });
      i = j + 1;
      continue;
    }
    // JSX text: after a tag's ">" (not an arrow or a comparison), up to the next tag or expression.
    if (c === ">" && src[i - 1] !== "=" && src[i - 1] !== "-" && src[i - 1] !== " ") {
      const m = /^>([^<>{}();=]*)[<{]/.exec(src.slice(i, i + 400));
      if (m !== null && keep(m[1]!.trim())) out.push({ line, text: m[1]!.trim() });
    }
    i++;
  }
  return out;
}

/** Every `.ts` and `.tsx` file under the folders, tests left out, read for its player-facing words. */
export function sourceStrings(root: string, dirs: readonly string[]): { readonly path: string; readonly text: string; readonly story: boolean }[] {
  const out: { path: string; text: string; story: boolean }[] = [];
  for (const dir of dirs) {
    let files: string[];
    try {
      files = readdirSync(join(root, dir), { recursive: true, encoding: "utf8" });
    } catch {
      continue;
    }
    for (const f of files.sort()) {
      if (!/\.tsx?$/.test(f) || /\.test\.tsx?$|(^|\/)test\//.test(f)) continue;
      const file = join(root, dir, f);
      for (const l of literals(readFileSync(file, "utf8"))) out.push({ path: `${relative(root, file)}:${l.line}`, text: l.text, story: false });
    }
  }
  return out;
}
