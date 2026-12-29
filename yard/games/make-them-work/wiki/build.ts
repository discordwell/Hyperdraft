// The wiki as one plain page beside the game: `node games/<id>/wiki/build.ts --out DIR` writes DIR/index.html. The
// game's build runs it.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { AskKind } from "../../../packages/wiki/src/registry.ts";
import { ask } from "./pages.ts";

const SHELVES: readonly (readonly [AskKind, string])[] = [["rule", "How it goes"], ["term", "Words"], ["card", "Cards"], ["trophy", "Things to wear"], ["foe", "People"]];
const safe = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const name = (id: string): string => ask.pages.find((p) => p.id === id)?.title ?? id;
const link = (id: string): string => `<a href="#${id}">${safe(name(id))}</a>`;

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${safe(ask.title)}: the wiki</title><link rel="icon" href="data:,">
<style>body{font:17px/1.5 Georgia,serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#221d18;background:#f3ecdd}h1,h2,h3{font-family:sans-serif;line-height:1.2}h3{margin:1.4rem 0 .2rem}p{margin:.2rem 0}nav a{margin-right:.8rem}.watch{display:inline-block;margin:.6rem 0;padding:.6rem 1.2rem;background:#3f3a63;color:#fff;font:700 1.1rem sans-serif;text-decoration:none}</style></head>
<body><h1>${safe(ask.title)}</h1>
<p><a class="watch" href="../?start=great">WATCH A GREAT TURN</a></p>
<nav>${SHELVES.map(([kind, word]) => `<a href="#${kind}">${word}</a>`).join("")}</nav>
${SHELVES.map(([kind, word]) => `<h2 id="${kind}">${word}</h2>\n${ask.pages.filter((p) => p.kind === kind).map((p) => `<section id="${p.id}"><h3>${safe(p.title)}</h3>${p.text.split("\n").map((l) => `<p>${safe(l)}</p>`).join("")}${p.links.length === 0 ? "" : `<p>See ${p.links.map(link).join(", ")}</p>`}</section>`).join("\n")}`).join("\n")}
</body></html>
`;
const out = process.argv[process.argv.indexOf("--out") + 1];
if (out === undefined || !process.argv.includes("--out")) throw new Error("say where: --out DIR");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), html);
