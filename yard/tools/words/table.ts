// The table as the census reads it back: once apply.ts has written the table into the game, a built string shows its
// new text, and the census still walks the run and the plan as the table was made from. Read from the sections' words
// files (docs/yard/noir/words/sections/), which keep every entry: words.json keeps only the entries whose key the
// census reads, so a cut string apply.ts removed would leave it, and the census would forget the plan line it held
// (census, join, census again listed «Nothing new on the desk...» as planned once its built line was cut).

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readSection, SECTION_IDS } from "./section-file.ts";

export type TableEntry = { readonly key: string; readonly old: string | null; readonly new: string | null };

const dir = fileURLToPath(new URL("../../../docs/yard/noir/words/sections", import.meta.url));

/** The table's entries; none before the table exists. */
export const tableEntries: readonly TableEntry[] = SECTION_IDS.flatMap((s) => (existsSync(`${dir}/${s}.words.json`) ? readSection(dir, s).entries : []));

/** Each built key's entry. */
export const entryAt: ReadonlyMap<string, TableEntry> = new Map(tableEntries.filter((e) => !/^(plan|new):/.test(e.key)).map((e) => [e.key, e]));

/** Each built key's old text, where the table rewrote or cut it. */
export const oldOf: ReadonlyMap<string, string> = new Map(tableEntries.flatMap((e) => (e.old !== null && e.new !== e.old && !/^(plan|new):/.test(e.key) ? [[e.key, e.old] as const] : [])));

/** A built string as the table was made from it: its entry's old text where the key shows the entry's new text (apply.ts
 *  wrote it), else the text as it stands (a branch may have written another line at the key). */
export const asMade = (key: string, text: string): string => {
  const e = entryAt.get(key);
  return e !== undefined && e.old !== null && e.new === text ? e.old : text;
};
