// What the wiki knows of this game, for the frame every game has (wiki/frame/): `wiki/entries.json` beside the page, as the
// build wrote it (packages/wiki/src/entries.ts). Fetched once, behind the title with the frame's own script.

import type { Entries } from "../../../wiki/src/entries.ts";
import { readEntries } from "../../../wiki/src/entries.ts";
import { later } from "../app/later.ts";

export const ENTRIES = later(async (): Promise<Entries> => {
  const got = await fetch(new URL("wiki/entries.json", document.baseURI));
  if (!got.ok) throw new Error(`wiki/entries.json: ${got.status}`);
  const read = readEntries(await got.json());
  if (read === null) throw new Error("wiki/entries.json is not one this page can read");
  return read;
});
