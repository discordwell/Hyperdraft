// `pnpm art:catalog <A|B|C|D>`: writes the list of images the game needs as
// jobs for `codex_image.py batch`, with prompts built from the named style
// packet and the story's descriptions, and prints what stands where on disk.
// It generates nothing.
//
//   pnpm art:catalog A                 writes art-runs/yard-noir/catalog/A/{sheets,jobs}.json
//   pnpm art:catalog A --only char,bust   only those kinds (char, bust, bgDistrict, bgCase, card, relic, panel)
//   pnpm art:catalog A --out DIR       writes the jobs files to DIR instead
//
// Card and relic pictures take their subject from the briefs in
// tools/art/subjects/cards.json and relics.json ({ "<content id>": "<brief>" })
// where one exists; the rest keep the catalog's own wording, and the run
// prints how many are missing.
//
// Then, from the repository root:
//   python3 yard/tools/art/codex_image.py batch art-runs/yard-noir/catalog/A/sheets.json
//   python3 yard/tools/art/codex_image.py batch art-runs/yard-noir/catalog/A/jobs.json
// Raw images land in art-runs/yard-noir/raw/<skin>/. Finished art (matted,
// palette-locked) goes to art-runs/yard-noir/final/<skin>/ (or YARD_ART_OUT),
// where `pnpm client:art` picks it up by file name.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { noir } from "../../packages/content-noir/src/index.ts";
import { buildCatalog } from "../../packages/client/src/shared/assets/catalog.ts";
import type { ArtPaths, BriefCount, Job, Status, Subjects } from "./jobs.ts";
import { buildArtCatalog } from "./jobs.ts";
import type { SkinId } from "./packets.ts";
import { SKINS, readPacket } from "./packets.ts";
import { readStory } from "./story.ts";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** The folders a skin's art moves through, under the repository's art-runs/ (git ignores it). */
export function artPaths(skin: SkinId, jobsDir?: string): ArtPaths {
  const runs = join(repo, "art-runs/yard-noir");
  return {
    jobsDir: jobsDir ?? join(runs, "catalog", skin),
    rawDir: join(runs, "raw", skin),
    finalDir: process.env["YARD_ART_OUT"] ?? join(runs, "final", skin),
    lockedDir: join(runs, "style", skin, "locked"),
  };
}

export const STORY_PATH = join(repo, "docs/yard/noir/bible/02-story.md");
export const SUBJECTS_DIR = join(repo, "yard/tools/art/subjects");

/** One briefs file: a JSON object of content id to brief, or nothing while the file does not exist yet. */
function readBriefs(path: string): Readonly<Record<string, string>> {
  if (!existsSync(path)) return {};
  const data: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw new Error(`${path} is not a JSON object of id to brief`);
  const out: Record<string, string> = {};
  for (const [id, brief] of Object.entries(data)) {
    if (typeof brief !== "string" || brief.trim() === "") throw new Error(`${path}: the brief for "${id}" is not a non-empty string`);
    out[id] = brief.trim();
  }
  return out;
}

/** The picture briefs in a subjects folder (cards.json, relics.json). */
export function readSubjects(dir: string): Subjects {
  return { card: readBriefs(join(dir, "cards.json")), relic: readBriefs(join(dir, "relics.json")) };
}
export const packetPath = (skin: SkinId): string => join(repo, `docs/yard/noir/style/packet-${skin}.md`);

function main(argv: readonly string[]): number {
  const skin = argv[0] as SkinId | undefined;
  if (skin === undefined || !SKINS.includes(skin)) {
    console.error(`usage: pnpm art:catalog <${SKINS.join("|")}> [--only kind,kind] [--out DIR]`);
    return 2;
  }
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  const only = flag("--only")?.split(",");
  const paths = artPaths(skin, flag("--out") === undefined ? undefined : resolve(flag("--out")!));
  const cat = buildArtCatalog({ content: noir.content, rows: buildCatalog(noir.content), story: readStory(STORY_PATH), recipe: readPacket(skin, packetPath(skin)), paths, subjects: readSubjects(SUBJECTS_DIR) });
  const jobs = only === undefined ? cat.jobs : cat.jobs.filter((j) => only.includes(j.kind));
  mkdirSync(paths.jobsDir, { recursive: true });
  writeFileSync(join(paths.jobsDir, "sheets.json"), `${JSON.stringify(cat.sheets, null, 1)}\n`);
  writeFileSync(join(paths.jobsDir, "jobs.json"), `${JSON.stringify(jobs, null, 1)}\n`);

  const count = (list: readonly Job[]): string => {
    const by = new Map<string, Map<Status, number>>();
    for (const j of list) {
      const m = by.get(j.kind) ?? new Map<Status, number>();
      m.set(j.status, (m.get(j.status) ?? 0) + 1);
      by.set(j.kind, m);
    }
    return [...by].map(([kind, m]) => `  ${kind.padEnd(11)} ${[...m].map(([s, n]) => `${n} ${s}`).join(", ")}`).join("\n");
  };
  console.log(`style ${skin}: ${jobs.length} images to make, ${cat.sheets.length} model sheets first`);
  console.log(count([...cat.sheets, ...jobs]));
  console.log(`  not made: ${cat.skipped.length} (derived from another image, or nothing to draw)`);
  const briefs = (what: string, b: BriefCount): string =>
    `  ${what} briefs: ${b.total - b.missing.length} of ${b.total} written, ${b.missing.length} missing (old wording)${b.unknown.length === 0 ? "" : `; ${b.unknown.length} name no ${what} in content: ${b.unknown.join(", ")}`}`;
  console.log(briefs("card", cat.briefs.card));
  console.log(briefs("relic", cat.briefs.relic));
  for (const n of cat.notes) console.log(`  note: ${n}`);
  console.log(`wrote ${join(paths.jobsDir, "sheets.json")} and jobs.json`);
  return 0;
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
