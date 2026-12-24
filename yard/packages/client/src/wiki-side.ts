// This client as the wiki's builder reads it in Node (packages/wiki/bin/entries.ts), as it reads a client the shell draws:
// what the page has over a foe, what its table of symbols calls each, and which pictures there are.
//
// It imports no .tsx: Node runs it as it stands.

import { noir } from "@yard/content-noir";
import type { GameState } from "@yard/core";
import { observe } from "@yard/core";
import { meantOver } from "./encounter/meant.ts";
import { CATALOG } from "./shared/assets/catalog.gen.ts";
import { SYMBOLS } from "./shared/theme/symbols.ts";

const pictures: ReadonlySet<string> = new Set(CATALOG.map((row) => row.key));

const side = {
  engine: { observe: (s: GameState) => observe(noir, s) },
  wiki: {
    meant: meantOver,
  },
  art: { picture: (key: string): string | null => (pictures.has(key) ? key : null) },
  glyphs: Object.fromEntries(Object.entries(SYMBOLS).map(([id, s]) => [id, { title: s.name }])),
};
export default side;
