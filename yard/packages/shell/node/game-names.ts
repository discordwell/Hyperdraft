// A game's names that the shell never says, and the files held to that (docs/yard/harness/X5-shell.md): the shell
// outside its tests, and the client template a game's client is copied from. The shell's lint
// (test/no-game.test.ts) holds every game's names to these files. `yard new` refuses an id or a title these files
// already say: the lint would then fail in every game's graphics loop, which runs the shell's tests, and no game's lane
// can mend the shell (the HD check, 2026-12-09: a game titled "Fx" failed the lint on the shell's own effects).

import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export type Name = { readonly what: string; readonly re: RegExp };

const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A game's id (quoted, or as its folder) and its title (as words). */
export function namesOf(m: { readonly id: string; readonly title: string }): Name[] {
  return [
    { what: `the id ${m.id}`, re: new RegExp(`["']${esc(m.id)}["']|games/${esc(m.id)}\\b`) },
    // As words: a title inside another word is not the title (test/no-game.test.ts holds an example). The edges are
    // "no letter or digit beside it", not `\b`: a title that ends in a mark (an exclamation mark, 2026-12-20) has no word
    // boundary after it at a line's end or before a space, and `\b` never found it.
    { what: `the title ${m.title}`, re: new RegExp(`(?<![\\p{L}\\p{N}_])${esc(m.title)}(?![\\p{L}\\p{N}_])`, "iu") },
  ];
}

/** Each name a text holds, as `file:line: what`. */
export function namesIn(file: string, text: string, names: readonly Name[]): string[] {
  return text.split("\n").flatMap((line, i) => names.filter((n) => n.re.test(line)).map((n) => `${file}:${i + 1}: ${n.what}`));
}

const SKIP = new Set(["node_modules", "dist", "out", "test-results", "playwright-report", ".runlog"]);

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (SKIP.has(f)) return [];
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx|html|css)$/.test(f) ? [p] : [];
  });
}

/** The files that name no game, under `yard` (the yard/ folder): the shell's outside its tests, and the pages a new game's client starts from. */
export function heldFiles(yard: string): string[] {
  const shell = join(yard, "packages/shell");
  const inTests = (f: string) => relative(shell, f).split("/").includes("test");
  return [...files(shell).filter((f) => !inTests(f)), ...["harness/scaffold/client", "harness/ground/client"].flatMap((d) => files(join(yard, d)))];
}
