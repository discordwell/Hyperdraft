// The census of the words a player reads in Her Mark (docs/yard/harness/WORDS.md): every string, on one list, in the
// order a player meets it. Run from yard/:
//
//   node tools/words/census.ts            writes docs/yard/noir/words/census.json, census.md and first-run.md
//   node tools/words/census.ts --check    writes nothing; fails when a written file differs from what it would write
//   node tools/words/census.ts sections   writes docs/yard/noir/words/sections/ (sections.ts): the rows split among five
//                                         writers; fails when a row is in no section or in two, or the census is stale
//   node tools/words/census.ts sections --check
//
// The rows come from the game's own tables (content.ts), the client's source (client.ts) and the story's plan
// (plan.ts); the first run's text comes from the rules walked on the owner's recorded run with no fight played
// (route.ts). Nothing is typed in by hand but the plan's lines, which have no other home.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir, noirStory } from "../../packages/content-noir/src/index.ts";
import { walkClient } from "./client.ts";
import { walkContent, walkNames, walkWiki } from "./content.ts";
import { pictures } from "./pictures.ts";
import { walkPlan } from "./plan.ts";
import { firstRun } from "./route.ts";
import { Rows } from "./rows.ts";
import { split } from "./sections.ts";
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
// The names, read once apart, so the plan leaves out a line the game shows as a name (plan.ts walkPlan).
const names = { ...ctx, rows: new Rows() };
walkNames(names);
walkPlan(ctx.rows, storyMd, pics, names.rows.all);
walkNames(ctx);
walkWiki(ctx);

const rows = ctx.rows.all;
const run = firstRun(noir, noirStory, rows, pics);
const files: Readonly<Record<string, string>> = {
  "census.json": `${JSON.stringify({ about: "Every string a player of Her Mark can read, in the order a player meets it. Made by yard/tools/words/census.ts; do not edit.", rows }, null, 1)}\n`,
  "census.md": censusMd(rows, run),
  "first-run.md": firstRunMd(run),
};

/** The files in a folder that differ from what the tool writes (or are missing). */
const staleIn = (dir: string, fs: Readonly<Record<string, string>>): string[] =>
  Object.entries(fs)
    .filter(([name, text]) => {
      try {
        return readFileSync(join(dir, name), "utf8") !== text;
      } catch {
        return true;
      }
    })
    .map(([n]) => n);

if (process.argv.includes("sections")) {
  // The sections name the census's keys, so the census on disk must be this one.
  const census = staleIn(out, files);
  if (census.length > 0) {
    console.error(`sections: ${census.join(", ")} differ from what the census tool writes; run node tools/words/census.ts first`);
    process.exit(1);
  }
  const { files: sectionFiles, problems } = split(rows, run, ctx.rows.phases());
  if (problems.length > 0) {
    console.error(`sections: ${problems.length} rows are not in exactly one section:\n${problems.map((p) => `  ${p}`).join("\n")}`);
    process.exit(1);
  }
  const dir = join(out, "sections");
  if (process.argv.includes("--check")) {
    const stale = staleIn(dir, sectionFiles);
    if (stale.length > 0) {
      console.error(`sections: ${stale.join(", ")} differ from what the tool writes; run node tools/words/census.ts sections`);
      process.exit(1);
    }
    console.log(`sections: every row in exactly one section, the files are current`);
  } else {
    mkdirSync(dir, { recursive: true });
    for (const [name, text] of Object.entries(sectionFiles)) writeFileSync(join(dir, name), text);
    console.log(`sections: every row in exactly one section; ${Object.keys(sectionFiles).length} files written to ${dir}`);
  }
} else if (process.argv.includes("--check")) {
  const stale = staleIn(out, files);
  if (stale.length > 0) {
    console.error(`census: ${stale.join(", ")} differ from what the tool writes; run node tools/words/census.ts`);
    process.exit(1);
  }
  console.log(`census: ${rows.length} rows, the files are current`);
} else {
  for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text);
  console.log(`census: ${rows.length} rows written to ${out}`);
}
