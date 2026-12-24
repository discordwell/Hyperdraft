// Who puts an address together from the page's own. A build's files need not lie at the page's address (docs/yard/shell/
// pages.md, scripts/roguelike/from-elsewhere.mjs): each is asked for where the build says it is, by an import or by
// `new URL(name, import.meta.url)`. What belongs to the page itself (its saves, its run log, the newest build at its
// address) a game names here with its reason.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const WAYS: readonly (readonly [RegExp, string])[] = [
  [/\blocation\.(?:href|pathname|origin)\b|\bdocument\.(?:baseURI|URL)\b|\bimport\.meta\.env\.BASE_URL\b/, "reads the page's own address"],
  [/["'`](?:\.{0,2}\/)?assets\/(?![^"'`]*\.tsx?["'`])/, "names the build's folder itself"],
  [/\b(?:fetch|new (?:Worker|SharedWorker|Audio|EventSource))\(\s*["'`](?!data:|blob:)/, "asks for a file by a name of its own"],
  [/\.src\s*=\s*["'`](?!data:|blob:|["'`])/, "shows a file by a name of its own"],
  [/\burl\(\\?["']?(?:\.{0,2}\/|[\w-]+\/)[\w./-]*\.\w{2,5}\\?["']?\)/, "names a file in a sheet the build does not see"],
];

/** Every place under `dir` (tests aside) that does it, as "file:line what: the line"; and each file of `own`, by the reason it may, that does no such thing any more. */
export function ownAddresses(dir: string, own: Readonly<Record<string, string>> = {}): readonly string[] {
  const left = new Set(Object.keys(own)), found: string[] = [];
  const files = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !/(?:^|\/)(?:test|node_modules|dist)\//.test(f)).sort();
  for (const f of files)
    for (const [i, line] of readFileSync(join(dir, f), "utf8").split("\n").entries()) {
      if (/^\s*(?:\/\/|\/?\*)/.test(line)) continue;
      const what = WAYS.find(([way]) => way.test(line))?.[1];
      if (what === undefined) continue;
      if (own[f] === undefined) found.push(`${f}:${i + 1} ${what}: ${line.trim().slice(0, 160)}`);
      left.delete(f);
    }
  return [...found, ...[...left].map((f) => `${f}: ${own[f]!} (it does so no more: take it off the list)`)];
}
