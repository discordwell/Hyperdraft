// The wiki beside the game: `node games/put-it-down/wiki/build.ts --out DIR` writes DIR/entries.json (book.ts), which the wiki in the game is
// drawn from too, its pictures as DIR/pics/*.webp (stills.ts), and DIR/index.html, the wiki on a page of its own (../client/wiki-page.tsx).
// The game's build runs it with its own wiki/ (packages/shell/bin/build.ts `buildOwnWiki`).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { wikiPage } from "../../../packages/shell/node/wiki-page.ts";
import { INK } from "../client/skin-ink.ts";
import { entries } from "./book.ts";
import { shownIn, stills } from "./stills.ts";
import { TITLE } from "./terms.ts";

const asked = process.argv.indexOf("--out"), out = asked < 0 ? undefined : process.argv[asked + 1];
if (out === undefined) throw new Error("say where: --out DIR");
const dir = resolve(out), put = (name: string, what: string | Uint8Array): void => (mkdirSync(dirname(join(dir, name)), { recursive: true }), writeFileSync(join(dir, name), what));

const book = entries(), [page, pictures] = await Promise.all([wikiPage({ entry: join(import.meta.dirname, "../client/wiki-page.tsx"), title: `${TITLE}: the wiki`, ground: INK.lacquer, ink: INK.ivory }), stills(shownIn(book))]);
put("entries.json", `${JSON.stringify(book)}\n`);
for (const [name, what] of pictures) put(`pics/${name}.webp`, what);
for (const [name, what] of page) put(name, what);
