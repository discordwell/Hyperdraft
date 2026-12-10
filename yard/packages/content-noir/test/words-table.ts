// The words table (docs/yard/noir/words/words.json, BUILD-WORDS W1): the names and game words Her Mark shows now. A test
// that holds the game against a design document written before the table (the bible's tables, the story's lead list)
// reads that document's names and words through it, so the document stays the record and the test checks the game.

import { readFileSync } from "node:fs";

type Entry = { readonly key: string; readonly old: string | null; readonly new: string | null };
const entries = (JSON.parse(readFileSync(new URL("../../../../docs/yard/noir/words/words.json", import.meta.url), "utf8")) as { entries: Entry[] }).entries;

/** A name as the game shows it now: the table's new text for the entry under `keys` whose old text is `name`. */
export function nameNow(name: string, keys: RegExp): string {
  const e = entries.find((x) => keys.test(x.key) && x.old === name && x.new !== null);
  return e?.new ?? name;
}

/** The game's own words the table rewords (noirWords: "off-duty action" is "day off"), longest first. */
const GAME_WORDS = entries
  .filter((e) => /^noirWords\./.test(e.key) && e.old !== null && e.new !== null && e.old !== e.new && /\s|-/.test(e.old))
  .map((e) => [e.old!, e.new!] as const)
  .sort((a, b) => b[0].length - a[0].length);

/** A sentence of rules text from a design document, in the game's words now: each reworded game word replaced. */
export function inGameWords(text: string): string {
  return GAME_WORDS.reduce((t, [from, to]) => t.split(from).join(to), text);
}
