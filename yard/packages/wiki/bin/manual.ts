// `pnpm wiki:manual`: writes the manual, one Markdown file, to
// packages/wiki/dist/manual.md (or --out FILE), from the same model as the
// site. It runs no checks; `pnpm wiki:build` checks what the manual quotes. `--game ID` names the game (default
// four-dollars), whose wiki module its manifest names; one whose manifest names none is built from its pack alone
// (which-game.ts).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManual, manualMarkdown, rulesLeftOut, wordCount } from "../src/manual.ts";
import { buildModel } from "../src/model.ts";
import { loadNoExample, loadRules } from "../src/rules.ts";
import { wikiOf } from "./which-game.ts";

const args = process.argv.slice(2);
const { game } = await wikiOf(args, "pnpm wiki:manual");
const outAt = args.indexOf("--out");
const out = outAt >= 0 && args[outAt + 1] !== undefined ? resolve(args[outAt + 1]!) : fileURLToPath(new URL("../dist/manual.md", import.meta.url));

const source = game.source();
const model = buildModel(source, typeof game.rules === "string" ? loadRules(game.rules) : game.rules, source.examples, game.noExample === null ? new Map() : loadNoExample(game.noExample));
const manual = buildManual(model);
const md = manualMarkdown(manual);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, md);
const left = rulesLeftOut(manual, model);
console.log(`wrote ${out}: ${wordCount(md)} words in ${manual.sections.length} sections`);
for (const s of manual.sections) console.log(`  ${s.title}: ${wordCount(manualMarkdown({ ...manual, sections: [s] })) - wordCount(manualMarkdown({ ...manual, sections: [] }))} words`);
if (left.length > 0) {
  console.error(`rules missing from the manual: ${left.join(", ")}`);
  process.exit(1);
}
