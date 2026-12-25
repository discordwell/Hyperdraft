// One person, one look (story v2 C12's check, as the words table left it: BUILD-WORDS section 3; the split's ruling 6
// drops v2's clause on job words, which the names the table kept would fail by its choice). Every name content casts over
// an enemy is drawn on one figure whatever kind shows it; no person stands on another person's painting; a person keeps
// one figure of their own and the poses of it (cast.ts ALT_FIGURES), and no `person/<id>` row the game never draws; every
// bystander's painting is in the kept finals (`art-runs/yard-noir/final/B`) or a listed stand-in. Before Her Mark 4d,
// Alderman Ashworth kept `person.ashworth` only to cut his face from, Matt Gorski kept `person.chairman`, drawn nowhere,
// and the old miner's own row showed the old sandhog's painting while every picture stood him on the old miner's.

import { readdirSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { buildCatalog } from "../../src/shared/assets/catalog.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { ASLEEP_IN, PAINTED_IN, POSE_OF, WEARS } from "../../src/assets/cast.ts";
import { BODIES, PEOPLE, POSES } from "../../src/assets/arrived.gen.ts";
import { figureIn } from "../../src/shared/assets/figure-in.ts";

const content = noir.content;
const rows = buildCatalog(content);
// The wiki's rows of the new fights' own paintings (`own/`) stand on no stage.
const personRows = rows.filter((r) => r.kind === "person" && !r.key.startsWith("own/"));
const FINALS = new URL("../../../../../art-runs/yard-noir/final/B/", import.meta.url);

/** Whoever a case stands in a painting of its own: Tuesday with no fire to stand at (figure-in.ts), and the sleepers of a fight. */
const AS: Readonly<Record<string, string>> = { tuesday_afoot: "tuesday", ...Object.fromEntries(Object.values(ASLEEP_IN).flatMap((l) => Object.entries(l).map(([who, painting]) => [painting, who]))) };

/** Whose figure a person row is: a pose's person (POSE_OF), whoever another dress of hers is (Mrs. Sabo's for supper, by `wears`), else the row's own id. */
const ownerOf = (contentId: string): string => AS[contentId] ?? (POSE_OF as Readonly<Record<string, string>>)[contentId] ?? (contentId in content.people ? contentId : (WEARS[contentId] ?? contentId));

/** Every staged person in every case and beat, with the figure the stage draws them as. */
function staged(): { readonly caseId: string; readonly who: string; readonly figure: string }[] {
  return Object.values(content.cases).flatMap((c) => [...c.people, ...c.beats.flatMap((b) => b.people ?? [])].filter((p) => !PAINTED_IN.includes(p.who)).map((p) => ({ caseId: c.id, who: p.who as string, figure: `person/${figureIn(c.id, p)}` })));
}

/** The kept finals' manifest, or null where the art is not on disk (a sparse worktree, LFS pointers). */
function finalsManifest(): unknown {
  try {
    return JSON.parse(readFileSync(`${FINALS.pathname}manifest.json`, "utf8"));
  } catch {
    return null;
  }
}
const MANIFEST = finalsManifest();

beforeAll(async () => {
  // The kept finals as the page loads them: which files are real, and the manifest's figures and casts.
  const dir = FINALS.pathname;
  const real = MANIFEST !== null ? Object.fromEntries(readdirSync(dir).flatMap((f) => (/\.(webp|png)$/.test(f) ? [[f.replace(/\.(webp|png)$/, ""), f]] : []))) : {};
  await initAssets(content, async () => ({ style: "B", source: "test", real, standins: {} }), async () => MANIFEST);
});

describe("one person, one look (story v2 C12)", () => {

  it("stands no person on another person's painting", () => {
    // Each painting a person row shows is one person's: their own figure or a pose of it. One whose body is not made yet
    // stands in another's by the cast's own list (cast.ts WEARS), and by nothing else.
    const ownerOfFile = new Map<string, string>();
    for (const r of personRows) {
      if (r.file === `person.${WEARS[r.contentId]}`) continue;
      const had = ownerOfFile.get(r.file);
      expect(had === undefined || had === ownerOf(r.contentId), `${r.file} is ${had}'s and ${ownerOf(r.contentId)}'s`).toBe(true);
      ownerOfFile.set(r.file, ownerOf(r.contentId));
    }
    for (const s of staged()) {
      const row = personRows.find((r) => r.key === s.figure);
      expect(row, `${s.caseId} stands ${s.who} on ${s.figure}, which the catalog lacks`).toBeDefined();
      expect(ownerOf(row!.contentId), `${s.caseId} stands ${s.who} on ${s.figure}`).toBe(s.who);
    }
  });
});

// Colonel Bixby, 2026-12-22: his painting came before his body, and he sat in his fight as a flat picture beside 3D people.
it("nobody painted for the new fights stands as a flat painting: until he has a body he borrows another's", () => {
  const painted = new Set([...Object.keys(POSES).map((name) => `char.${name}.idle`), ...PEOPLE.map((name) => `person.${name}`)]);
  const flat = rows.filter((r) => (r.kind === "char" || r.kind === "person") && !r.key.startsWith("own/") && painted.has(r.file) && !BODIES.includes(r.file));
  expect(flat.map((r) => r.key)).toEqual([]);
});
