// The files of script a run's first page cannot do without that the page's own script does not bring (game.ts
// `GameClient.firstFiles`), as the build has them. They are asked for behind that script while the title stands
// (src/app/early.ts `startScript`), and the button he presses there counts them. Wish (the makers of a game whose table is a
// script of its own, 2026-12-24): their button was full after 6 seconds and the page came after 14.

import { basename, extname } from "node:path";
import type { Rolldown } from "vite";
import { firstScripts } from "./weigh.ts";

/** One of them, by its address in the page: a script by itself, as a worker or a frame reads it, or a `part` of the page's own. */
export type FirstFile = { readonly url: string; readonly part: boolean };

/** The source an address stands for: `/@fs/<path>?worker_file&type=module` as the client is read in Node. */
export const sourceOf = (address: string): string => address.replace(/^\/@fs/, "").replace(/\?.*$/, "");

/**
 * What the build made of `named`, the addresses the client gave in Node, each before the next; with one comes the part of the
 * script that names it, where the page's first scripts have not. `lost`: those the build has no file of.
 */
export function firstFilesOf(bundle: Rolldown.OutputBundle, named: readonly string[]): { readonly files: readonly FirstFile[]; readonly lost: readonly string[] } {
  const all = Object.values(bundle), chunks = new Map(all.flatMap((f) => (f.type === "chunk" ? [[f.fileName, f] as const] : [])));
  const had = new Set(firstScripts(bundle).map((c) => c.fileName));
  const files = new Map<string, FirstFile>(), lost: string[] = [];
  const add = (fileName: string, part: boolean): void => void files.set(fileName, { url: `./${fileName}`, part });
  const withParts = (fileName: string): void => {
    if (had.has(fileName) || files.has(fileName) || !chunks.has(fileName)) return;
    add(fileName, true);
    for (const f of chunks.get(fileName)!.imports) withParts(f);
  };
  for (const address of named) {
    // The bundler tells of no worker where it came from: it is called after its source. Of two of one name it is the one that
    // the part names which has the source's address in it.
    const source = sourceOf(address), name = new RegExp(`^${basename(source, extname(source)).replace(/[^\\w-]/g, "\\$&")}-[\\w-]+\\.js$`);
    const alike = all.filter((f) => f.type === "asset" && name.test(basename(f.fileName))).map((f) => f.fileName);
    const names = (c: Rolldown.OutputChunk, fileName: string): boolean => c.code.includes(basename(fileName));
    const holding = [...chunks.values()].filter((c) => c.moduleIds.some((id) => id.startsWith(`${source}?`)));
    const its = alike.length < 2 ? alike : alike.filter((f) => holding.some((c) => names(c, f)));
    if (its.length === 0) lost.push(source);
    for (const f of its) {
      for (const c of chunks.values()) if (names(c, f)) withParts(c.fileName);
      add(f, false);
    }
  }
  return { files: [...files.values()], lost };
}
