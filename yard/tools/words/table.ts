// The table as the census reads it back (docs/yard/noir/words/words.json): once apply.ts has written the table into the
// game, a built string shows its new text, and the census still walks the run and the plan as the table was made from.

import { readFileSync } from "node:fs";

export type TableEntry = { readonly key: string; readonly old: string | null; readonly new: string | null };

/** The table's entries; none before the table exists. */
export const tableEntries: readonly TableEntry[] = (() => {
  try {
    return (JSON.parse(readFileSync(new URL("../../../docs/yard/noir/words/words.json", import.meta.url), "utf8")) as { entries: TableEntry[] }).entries;
  } catch {
    return [];
  }
})();

/** Each built key's entry. */
export const entryAt: ReadonlyMap<string, TableEntry> = new Map(tableEntries.filter((e) => !/^(plan|new):/.test(e.key)).map((e) => [e.key, e]));

/** Each built key's old text, where the table rewrote or cut it. */
export const oldOf: ReadonlyMap<string, string> = new Map(tableEntries.flatMap((e) => (e.old !== null && e.new !== e.old && !/^(plan|new):/.test(e.key) ? [[e.key, e.old] as const] : [])));
