// What counts have found out about a build, as a page for the player who knows the game (briefs/gold.md): the cards by how
// runs went that were given them by chance, the decks that won, and the pairs that do together what neither does alone.
//
//   node packages/players/bin/known.ts --game ID --out FILE.md [--drawn ROWS] [--runs ROWS] [--pairs PAGE.md]
//
//   --drawn ROWS     whole runs whose cards were drawn by chance: play-build.ts --player "strongest --bot t2" --draft random:0.75
//   --runs ROWS      whole runs of a strong player who chose for itself
//   --pairs PAGE.md  the page of sim's bin/pairs.ts

import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import type { CardId, RelicId } from "@yard/core";
import { gameRefOf, manifestOf } from "../../sim/src/cli.ts";
import { worthsOf } from "../../sim/src/find-cards.ts";
import { readRows } from "../../sim/src/kit-row.ts";
import { loadGame } from "../../sim/src/task.ts";

const BEST = 15, WORST = 10, DECKS = 3;
/** Runs that have to have had a card, or not, before the page says how the two did. */
const ENOUGH = 8;

const { values: o } = parseArgs({ options: { game: { type: "string" }, out: { type: "string" }, drawn: { type: "string" }, runs: { type: "string" }, pairs: { type: "string" } } });
if (o.game === undefined || o.out === undefined) throw new Error("known needs --game ID and --out FILE.md");
const { content } = await loadGame(gameRefOf(manifestOf(o.game)));
const nameOf = (card: string): string => `${content.cards[card.replace(/\++$/, "") as CardId]?.name ?? card}${/\+*$/.exec(card)![0]}`;
const rowsIn = (file: string) => {
  const rows = readRows(readFileSync(file, "utf8"));
  if (rows.length === 0) throw new Error(`${file} holds no runs`);
  return rows;
};
/** "3 First Light, Prism": each name once, in the order they come. */
const counted = (names: readonly string[]): string => [...new Set(names)].map((n) => ({ n, of: names.filter((x) => x === n).length })).map(({ n, of }) => (of > 1 ? `${of} ${n}` : n)).join(", ");
const page = [`# ${manifestOf(o.game).title}: what counts have found`, "", "Found by programs that played whole runs on Hard. It is what was true over many runs, not what is right in yours.", ""];

if (o.drawn !== undefined) {
  const { worth, none, runs } = worthsOf(content.name, rowsIn(o.drawn)), its = Object.entries(worth).filter(([id]) => content.cards[id as CardId] !== undefined), names = (of: readonly (readonly [string, number])[]): string => of.map(([id]) => nameOf(id)).join(", ");
  page.push(`## Cards, by how runs went that were given them`, "", `From ${runs} runs whose cards were drawn by chance, played by a strong player. The surest first.`, "",
    `- **Take:** ${names(its.slice(0, BEST))}.`, `- **Leave:** ${names(its.slice(-WORST).reverse())}.`,
    `- **None of the three** did better than ${its.filter(([, w]) => w < none).length} of the ${its.length} cards.`, "");
}

if (o.runs !== undefined) {
  const rows = rowsIn(o.runs), won = rows.filter((r) => r.result === "won"), far = rows.filter((r) => r.result !== "won" && r.act >= 3), bare = (r: (typeof rows)[number]): Set<string> => new Set((r.deck ?? []).map((c) => c.replace(/\++$/, "")));
  const share = (of: typeof rows, card: string): number => of.filter((r) => bare(r).has(card)).length;
  const offered = new Set(rows.flatMap((r) => r.cards.flatMap((c) => c.offered)));
  const held = [...new Set([...won, ...far].flatMap((r) => [...bare(r)]))].filter((c) => offered.has(c)).map((card) => ({ card, won: share(won, card), lost: share(far, card) })).filter((x) => x.won + x.lost >= ENOUGH);
  held.sort((a, b) => b.won / (b.won + b.lost) - a.won / (a.won + a.lost));
  page.push("## Decks that won", "", `A strong player who chose for itself won ${won.length} of ${rows.length} runs; ${far.length} more were lost in the last act.`, "",
    `- **Cards more often in the winners:** ${held.slice(0, BEST).map((x) => `${nameOf(x.card)} (${x.won} won, ${x.lost} lost)`).join(", ")}.`, `- **More often in the losers:** ${held.slice(-WORST).reverse().map((x) => `${nameOf(x.card)} (${x.won} won, ${x.lost} lost)`).join(", ")}.`,
    ...won.slice(0, DECKS).map((r, i) => `- **Winner ${i + 1}:** ${counted((r.deck ?? []).map(nameOf))}. Relics: ${(r.relics ?? []).map((id) => content.relics[id as RelicId]?.name ?? id).join(", ")}.`), "");
}

if (o.pairs !== undefined) {
  const text = readFileSync(o.pairs, "utf8"), from = text.indexOf("## PLAYS ITSELF"), to = text.indexOf("## How to read it");
  if (from < 0 || to < 0) throw new Error(`${o.pairs} is no page of bin/pairs.ts`);
  page.push("## Pairs that do together what neither does alone", "", text.slice(from, to).replaceAll("\n## ", "\n### ").replace("## PLAYS", "### PLAYS").trim(), "");
}
writeFileSync(o.out, `${page.join("\n").trimEnd()}\n`);
