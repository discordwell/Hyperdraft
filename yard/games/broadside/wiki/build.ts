// The game's rules as one page beside it: `node games/broadside/wiki/build.ts --out DIR` writes DIR/index.html
// (packages/shell/bin/build.ts `buildOwnWiki`). All it draws is wiki/pages.ts, and a table of the ships by their numbers.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { run } from "../content/run.ts";
import manifest from "../game.json" with { type: "json" };
import { drawn } from "../play/grid/board/icons.js";
import { named, PLUS } from "../play/grid/board/named.js";
import { CARDS } from "../play/grid/shadow/core.mjs";
import { WORDS } from "../play/grid/shadow/words.mjs";
import { fresh } from "../play/run/road.mjs";
import type { Page, Shelf } from "./pages.ts";
import { PAGES, SIGNS } from "./pages.ts";

const FONTS = resolve(import.meta.dirname, "../play/kit/fonts");
const SHELVES: readonly (readonly [Shelf | "ships", string])[] = [["turn", "How a turn goes"], ["words", "Words"], ["signs", "Signs"], ["cards", "Cards"], ["ships", "Ships"], ["parts", "Parts"], ["captains", "Captains"], ["foes", "Small foes"], ["stops", "Stops"], ["signals", "Signals"]];

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const face = (family: string, weight: number): string => `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(FONTS, `${family.toLowerCase().replace(" ", "-")}-${weight}.woff2`)).toString("base64")}) format("woff2")}`;

/** A refitted card's words with what is new in them marked. */
function marked(id: string): string | null {
  const better = run.REFITTED[id];
  if (better === undefined) return null;
  return fresh(WORDS.cards[id]!.text, WORDS.cards[better]!.text).flatMap(([word, how]) => (how < 0 ? [] : [how > 0 ? `<ins>${esc(word)}</ins>` : esc(word)])).join(" ").replaceAll("</ins> <ins>", " ");
}
const way = (p: Page): boolean => p.id.startsWith("u:way-");
/** A captain's ship and deck, and what a way to win is built on: each part and card by its name leads to its own tile, and so does a captain it names. */
function linked(p: Page, line: string): string {
  const to = new Map(p.links.flatMap((id) => { const q = PAGES.find((x) => x.id === id && (x.shelf === "cards" || x.shelf === "parts" || (way(p) && x.shelf === "captains"))); return q === undefined ? [] : [[q.title, id] as const]; }));
  const names = [...to.keys()].sort((a, b) => b.length - a.length);
  return (p.shelf !== "captains" && !way(p)) || names.length === 0 ? esc(line) : esc(line).replace(new RegExp(`\\b(${names.join("|")})\\b(\\+?)`, "g"), (_, name: string, plus: string) => `<a href="#${esc(to.get(name)!)}">${name}${plus && PLUS}</a>`);
}
const lineOf = (p: Page) => (line: string): string => {
  const id = p.kind === "card" ? run.REFITTED[p.id.slice(2)] : undefined, card = id === undefined ? undefined : WORDS.cards[id], from = `${card?.name}, refitted: `, better = card !== undefined && line.startsWith(from) ? marked(p.id.slice(2)) : null;
  return `<p>${better === null ? linked(p, line) : `<b>${named(card!.name)}</b>, refitted: ${better}${esc(line.slice(`${from}${card!.text}`.length))}`}</p>`;
};
/** The questions a page answers, under its lines. */
const asked = (p: Page): string => (p.questions ?? []).map(({ q, a }) => `<p class="q"><b>${esc(q)}</b> ${esc(a)}</p>`).join("");
const tile = (p: Page): string => `<article id="${esc(p.id)}">${p.shelf === "turn" && !way(p) ? "" : `<h3>${esc(p.title)}</h3>`}${p.lines.map(lineOf(p)).join("")}${asked(p)}</article>`;
function shelf(id: Shelf): string {
  const pages = PAGES.filter((p) => p.shelf === id);
  return [...new Set(pages.map((p) => p.under))].map((under) => `${under === undefined ? "" : `<h4>${esc(under)}</h4>`}<div class="tiles">${pages.filter((p) => p.under === under).map(tile).join("")}</div>`).join("");
}
/** Every card that goes out and stays, by its numbers, and refitted under it where a number is other. */
function ships(): string {
  const cell = (n: number | undefined): string => `<td>${n ?? "–"}</td>`;
  const row = (id: string, name: string): string => { const c = CARDS[id]!; return `<tr><th><a href="#${esc(`c:${run.plain(id)}`)}">${named(name)}</a></th>${[c.cost, c.go, c.hull, c.hits, c.fuel].map(cell).join("")}</tr>`; };
  const same = (a: string, b: string): boolean => (["cost", "go", "hull", "hits", "fuel"] as const).every((k) => CARDS[a]![k] === CARDS[b]![k]);
  const rows = Object.keys(CARDS).filter((id) => CARDS[id]!.ship !== undefined && PAGES.some((p) => p.id === `c:${id}`)).flatMap((id) => { const better = run.REFITTED[id]; return [row(id, WORDS.cards[id]!.name), ...(better === undefined || same(id, better) ? [] : [row(better, WORDS.cards[better]!.name)])]; });
  return `<div class="wide"><table><thead><tr><th>Ship</th><th>Orders</th><th>Goes</th><th>Hull</th><th>Hits</th><th>Fuel</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}
/** Every sign with its drawing, and what is asked about them. */
const signs = (): string => `<div class="tiles">${SIGNS.map((q) => `<article id="${esc(`g:${q.id}`)}"><h3>${drawn(q.id)}${esc(q.name)}</h3><p>${esc(q.says)}</p></article>`).join("")}${PAGES.filter((p) => p.shelf === "signs").map((p) => `<article id="${esc(p.id)}">${asked(p)}</article>`).join("")}</div>`;

const CSS = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#0b111c;color:#e6ecf6;font:500 16px/1.45 Barlow,"Helvetica Neue",Arial,sans-serif}
main,header{max-width:1240px;margin:auto;padding:0 clamp(16px,4vw,48px)}h1,h2,h3,h4{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:700;margin:0;line-height:1.1}h1{font-size:clamp(40px,9vw,76px);padding-top:28px}
nav{position:sticky;top:0;background:#0b111c;border-bottom:1px solid #4a5b78}nav div{max-width:1240px;margin:auto;padding:0 clamp(16px,4vw,48px);display:flex;gap:4px 18px;flex-wrap:wrap}a{color:#dfe9f7;text-decoration:none}a:hover{text-decoration:underline}nav a{padding:10px 0;font-weight:600}@media(max-width:900px){nav div{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;white-space:nowrap}}
section{padding:28px 0 8px;scroll-margin-top:60px}h2{font-size:34px;margin-bottom:14px}h3{font-size:22px;margin-bottom:6px}h4{font-size:20px;color:#b9c6dc;margin:18px 0 10px}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:12px}article{background:#111a29;border:1px solid #4a5b78;border-radius:6px;padding:12px 14px;scroll-margin-top:60px}article p{margin:0 0 6px}article p.q{margin-top:10px}article p.q b{display:block;font-weight:600}article a{text-decoration:underline dotted #7d8ba6;text-underline-offset:3px}#turn .tiles{grid-template-columns:minmax(0,760px)}
#signs h3{display:flex;align-items:center;gap:10px}.ic-pic{width:28px;height:28px;flex:none}.ic-pic .a{fill:#fff8ea}.ic-pic .b{fill:#8b98ad}.ic-pic .c{fill:#111a29}.plus{all:unset;color:#8ff0c8;font-weight:700}ins{text-decoration:none;background:#ffe08a;color:#1b1206;border-radius:3px;padding:0 3px}.wide{overflow-x:auto}table{border-collapse:collapse;min-width:460px}th,td{padding:7px 16px 7px 0;border-bottom:1px solid #26344c;text-align:left;font-variant-numeric:tabular-nums}thead th{color:#b9c6dc;font-weight:600}`;

export function html(): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(manifest.title)}: the rules</title><link rel="icon" href="data:,"><style>${face("Barlow", 500)}${face("Barlow", 600)}${face("Barlow Condensed", 700)}${CSS}</style></head>
<body><header><h1>${esc(manifest.title)}</h1></header><nav><div>${SHELVES.map(([id, name]) => `<a href="#${id}">${name}</a>`).join("")}<a href="../plan.html">Plan a run</a><a href="../">Play</a></div></nav>
<main>${SHELVES.map(([id, name]) => `<section id="${id}"><h2>${name}</h2>${id === "ships" ? ships() : id === "signs" ? signs() : shelf(id)}</section>`).join("\n")}</main></body></html>\n`;
}

if (import.meta.main) {
  const at = process.argv.indexOf("--out");
  if (at < 0) throw new Error("usage: build.ts --out DIR");
  const out = resolve(process.argv[at + 1]!);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "index.html"), html());
}
