// What a page's first scripts weigh as the site sends them, said at the end of a build, with what grew since the numbers
// kept beside the game (games/<id>/first-page.json; `YARD_KEEP_WEIGHT=yes pnpm client:build --game <id>` writes them
// anew). Advice: the build stands. One game's came to 650 KB, nine seconds of its player's line, a few KB at a time and
// nobody saw it (2026-12-23).

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, relative, sep } from "node:path";
import { brotliCompressSync } from "node:zlib";
import type { Plugin, Rolldown } from "vite";

/** KB packed, by the folder the sources lie in. */
export type Weights = Readonly<Record<string, number>>;

/** From how many KB more a folder is worth a word. */
const WORD_KB = 3;

/** The page's first script and whatever it takes with it. */
export function firstScripts(bundle: Rolldown.OutputBundle): readonly Rolldown.OutputChunk[] {
  const chunks = new Map(Object.values(bundle).flatMap((c) => (c.type === "chunk" ? [[c.fileName, c] as const] : [])));
  const all = new Set([...chunks.values()].filter((c) => c.isEntry));
  for (const c of all) for (const f of c.imports) if (chunks.has(f)) all.add(chunks.get(f)!);
  return [...all];
}

/** Where a source belongs: a package and its folder, a folder of the game, a library. */
export function folderOf(id: string, yard: string): string {
  const library = /.*[\\/]node_modules[\\/]((?:@[^\\/]+[\\/])?[^\\/]+)/.exec(id)?.[1];
  if (library !== undefined) return library;
  const [kind, name, ...path] = relative(yard, id).split(sep);
  const folders = path.slice(0, -1).filter((p) => p !== "src");
  if (kind === "packages") return [name, ...folders.slice(0, 1)].join("/");
  return kind === "games" ? folders.slice(0, 2).join("/") || "game" : "other";
}

const sum = (list: Iterable<number>): number => [...list].reduce((a, b) => a + b, 0);

/** What to say of these weights beside the kept ones; `files`: each source's own. */
export function said(scripts: Weights, folders: Weights, kept: Weights | null, files: ReadonlyMap<string, readonly (readonly [string, number])[]>): string {
  const total = sum(Object.values(scripts));
  const all = `The page's first ${Object.keys(scripts).length} scripts are ${Math.round(total)} KB: ${Object.entries(scripts).sort((a, b) => b[1] - a[1]).map(([n, kb]) => `${n} ${Math.round(kb)}`).join(", ")}.`;
  if (kept === null) return all;
  const more = Object.entries(folders).map(([f, kb]) => [f, kb - (kept[f] ?? 0)] as const).filter(([, kb]) => kb >= WORD_KB).sort((a, b) => b[1] - a[1]);
  if (more.length === 0) return all;
  const was = sum(Object.values(kept));
  return [`${all} ${Math.round(was)} when it was last kept. What grew, and what is largest there (a part nobody needs before the first fight can come behind it: src/app/later.ts):`, ...more.map(([f, kb]) => `  ${f} +${Math.round(kb)} KB: ${(files.get(f) ?? []).slice(0, 4).map(([n, k]) => `${n} ${k.toFixed(1)}`).join(", ")}`)].join("\n");
}

export function weighsFirstPage(yard: string, keptAt: string): Plugin {
  return {
    name: "yard-first-page",
    apply: "build",
    writeBundle(_, bundle) {
      const scripts: Record<string, number> = {}, folders: Record<string, number> = {};
      const files = new Map<string, [string, number][]>();
      for (const c of firstScripts(bundle)) {
        const kb = brotliCompressSync(c.code).length / 1024;
        scripts[c.name.split("~")[0]!] = kb;
        const parts = Object.entries(c.modules).map(([id, m]) => [id, m.renderedLength] as const);
        const whole = Math.max(1, sum(parts.map(([, n]) => n)));
        for (const [id, n] of parts) {
          const f = folderOf(id, yard), share = (n / whole) * kb;
          folders[f] = (folders[f] ?? 0) + share;
          files.set(f, [...(files.get(f) ?? []), [basename(id), share]]);
        }
      }
      for (const list of files.values()) list.sort((a, b) => b[1] - a[1]);
      if (process.env["YARD_KEEP_WEIGHT"] === "yes") writeFileSync(keptAt, `${JSON.stringify(Object.fromEntries(Object.entries(folders).filter(([, kb]) => kb >= 0.05).sort(([a], [b]) => (a < b ? -1 : 1)).map(([f, kb]) => [f, Number(kb.toFixed(1))])), null, 1)}\n`);
      const kept = existsSync(keptAt) ? (JSON.parse(readFileSync(keptAt, "utf8")) as Weights) : null;
      const text = said(scripts, folders, kept, files);
      // The last thing a build says, or the list of its files stands after it.
      process.once("exit", () => console.log(text));
    },
  };
}
