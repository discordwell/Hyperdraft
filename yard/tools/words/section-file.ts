// A section's words file (docs/yard/noir/words/sections/<section>.words.json), read and written the one way the words
// tools share: rewrite-section.ts (a reviser's answers) and rekey.ts (keys that moved). A file is a list of entries, or
// a wrapper `{ about, section, ..., entries }` around one (act2, act3). Written back, it keeps its own indent, so a diff
// holds only the entries that changed, and a wrapper's counts (rows, and words after, each string's words as tally.ts
// counts them) follow its entries.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { wordCount } from "./tally.ts";

/** A section's entry: a census row's new text (null cuts it), or a string a screen needs (`new:` keys, old null). */
export type SectionEntry = { key: string; old: string | null; new: string | null; why: string };

export const SECTION_IDS = ["seams", "act1", "act2", "act3", "chrome"] as const;
export type SectionName = (typeof SECTION_IDS)[number];

type Wrapped = { readonly rows?: number; readonly words?: { readonly before: number; readonly after: number }; entries: SectionEntry[] };

export type SectionFile = {
  /** The file's entries, in its order; change them in place, then `text()` is the file to write. */
  readonly entries: SectionEntry[];
  readonly text: () => string;
};

export function readSectionText(text: string): SectionFile {
  const parsed = JSON.parse(text) as SectionEntry[] | Wrapped;
  const indent = /^[[{]\n( +)/.exec(text)?.[1]?.length ?? 1;
  if (Array.isArray(parsed)) return { entries: parsed, text: () => `${JSON.stringify(parsed, null, indent)}\n` };
  const counts = () => ({
    ...(parsed.rows === undefined ? {} : { rows: parsed.entries.length }),
    ...(parsed.words === undefined ? {} : { words: { ...parsed.words, after: parsed.entries.reduce((n, r) => n + (r.new === null ? 0 : wordCount(r.new)), 0) } }),
  });
  return { entries: parsed.entries, text: () => `${JSON.stringify({ ...parsed, ...counts(), entries: parsed.entries }, null, indent)}\n` };
}

export const sectionPath = (dir: string, section: string): string => join(dir, `${section}.words.json`);
export const readSection = (dir: string, section: string): SectionFile => readSectionText(readFileSync(sectionPath(dir, section), "utf8"));
export const writeSection = (dir: string, section: string, file: SectionFile): void => writeFileSync(sectionPath(dir, section), file.text());
