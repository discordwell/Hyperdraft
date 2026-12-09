// X4c check: the wiki's pages and manual built for the second game. Delve has no wiki module yet (its manifest names
// none: its wiki stage comes later), so this builds the wiki's model from delve's Game with empty wiki data, an empty
// rule book and blank art, then every page and the manual, and reads what X4c changed: each card's page lists the
// course's words at every tier, each named by the tier's word; no Cost row, no cost filter or sort, no cost column.
//
//   node notes/x4c-check-tools/delve-wiki.ts [--out DIR]        (from yard/; writes only DIR)

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { WikiData } from "../../packages/core/src/index.ts";
import { cardLabel, tierMark } from "../../packages/core/src/index.ts";
import { game } from "../../games/delve/content/index.ts";
import type { GameArt } from "../../packages/wiki/src/art.ts";
import { buildManual, manualMarkdown } from "../../packages/wiki/src/manual.ts";
import { buildModel } from "../../packages/wiki/src/model.ts";
import { buildPages } from "../../packages/wiki/src/site/pages.ts";

const wiki: WikiData = { title: "The Buried Sun", tagline: "", terms: [], rules: {}, sectionTitles: {}, people: [], differ: { lede: "", standard: [], different: [] } };
const blank = () => "";
const art = { glyphs: {}, partGlyph: blank, glyphWords: () => null, card: blank, relic: blank, enemy: () => ({ art: "", figures: [], sharesWith: null, shade: null }), place: blank, person: () => null, paintedIn: {}, castBust: () => null } as unknown as GameArt;
const model = buildModel({ game, wiki, art }, { source: "", sections: [], rules: [] }, []);
const manual = buildManual(model);
const pages = buildPages(model, manual) as unknown as { readonly files?: ReadonlyMap<string, string> } & Record<string, unknown>;
const files: Map<string, string> = pages.files instanceof Map ? new Map(pages.files) : new Map(Object.entries(pages).filter(([, v]) => typeof v === "string") as [string, string][]);
const md = manualMarkdown(manual);

const top = game.content.tuning.topTier ?? 1;
const problems: string[] = [];
let cards = 0;
for (const c of model.cards) {
  const def = c.def;
  if (def.type === "junk") continue;
  cards++;
  const tiers = c.tiers ?? [];
  if (tiers.length !== top + 1) problems.push(`${def.id}: ${tiers.length} tiers listed, not ${top + 1}`);
  for (const t of tiers) {
    const want = cardLabel({ name: def.name, tierMark: tierMark(game, def, t.tier) });
    if (t.name !== want) problems.push(`${def.id} tier ${t.tier}: named "${t.name}", not "${want}"`);
    if (t.text.trim() === "") problems.push(`${def.id} tier ${t.tier}: no words`);
  }
  if (c.cost !== null || c.upgradedCost !== null) problems.push(`${def.id}: a cost ${c.cost}/${c.upgradedCost}`);
}
const html = [...files.values()].join("\n");
for (const [what, re] of [
  ["a Cost row", /<dt>Cost<\/dt>/],
  ["a cost filter or sort", /cf-cost|data-sort="cost"|sort-cost/],
  ["a + mark after a card's name", /[A-Za-z]\+(<| |\))/],
  ["a rule number", /\(rules? \d/],
] as const) {
  const n = (html.match(new RegExp(re.source, "g")) ?? []).length;
  if (n > 0) problems.push(`the site has ${what}: ${n} times`);
}
const costCol = md.split("\n").filter((l) => /^\|.*\bCost\b/i.test(l));
if (costCol.length > 0) problems.push(`the manual has a cost column: ${costCol[0]}`);

const out = process.argv[process.argv.indexOf("--out") + 1];
if (process.argv.includes("--out") && out !== undefined) {
  for (const [p, body] of files) {
    mkdirSync(dirname(join(out, p)), { recursive: true });
    writeFileSync(join(out, p), body);
  }
  writeFileSync(join(out, "manual.md"), md);
}
const pick = model.cards.find((c) => c.def.id.endsWith("pick"));
console.log(`${files.size} files, ${cards} cards each with ${top + 1} tiers; the Pick's: ${JSON.stringify(pick?.tiers?.map((t) => t.name))}`);
console.log(`problems: ${problems.length}`);
for (const p of problems.slice(0, 30)) console.log(`  ${p}`);
process.exitCode = problems.length === 0 ? 0 : 1;
