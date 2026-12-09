// The census of the words a player reads in Her Mark (docs/yard/harness/WORDS.md): every string, on one list, in the
// order a player meets it. Run from yard/:
//
//   node tools/words/census.ts            writes docs/yard/noir/words/census.json, census.md and first-run.md
//   node tools/words/census.ts --check    writes nothing; fails when a written file differs from what it would write
//
// The rows come from the game's own tables (content.ts), the client's source (client.ts) and the story's plan
// (plan.ts); the first run's text comes from the rules walked on the owner's recorded run with no fight played
// (route.ts). Nothing is typed in by hand but the plan's lines, which have no other home.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir, noirStory } from "../../packages/content-noir/src/index.ts";
import { walkClient } from "./client.ts";
import { walkContent, walkNames, walkWiki } from "./content.ts";
import { pictures } from "./pictures.ts";
import { walkPlan } from "./plan.ts";
import { firstRun } from "./route.ts";
import { Rows } from "./rows.ts";
import { censusMd, firstRunMd } from "./write.ts";

const yard = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const repo = resolve(yard, "..");
const out = join(repo, "docs/yard/noir/words");
const storyMd = join(repo, "docs/yard/noir/story-v3/STORY.md");
const artListMd = join(repo, "docs/yard/noir/story-v3/art-list.md");

const pics = pictures(storyMd, artListMd);
const ctx = { rows: new Rows(), game: noir, story: noirStory, pics };

// In the order a run meets them: the page and the title, the run's opening and its three acts (content.ts walks the
// intro inside Act 1), the plan's lines beside the built ones, then what any screen may show at any time.
await walkClient(ctx.rows, yard);
walkContent(ctx);
walkPlan(ctx.rows, storyMd, pics);
walkNames(ctx);
walkWiki(ctx);

const rows = ctx.rows.all;
const run = firstRun(noir, noirStory, rows, pics);
const files: Readonly<Record<string, string>> = {
  "census.json": `${JSON.stringify({ about: "Every string a player of Her Mark can read, in the order a player meets it. Made by yard/tools/words/census.ts; do not edit.", rows }, null, 1)}\n`,
  "census.md": censusMd(rows, run),
  "first-run.md": firstRunMd(run),
};

if (process.argv.includes("--check")) {
  const stale = Object.entries(files).filter(([name, text]) => {
    try {
      return readFileSync(join(out, name), "utf8") !== text;
    } catch {
      return true;
    }
  });
  if (stale.length > 0) {
    console.error(`census: ${stale.map(([n]) => n).join(", ")} differ from what the tool writes; run node tools/words/census.ts`);
    process.exit(1);
  }
  console.log(`census: ${rows.length} rows, the files are current`);
} else {
  for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text);
  console.log(`census: ${rows.length} rows written to ${out}`);
}
