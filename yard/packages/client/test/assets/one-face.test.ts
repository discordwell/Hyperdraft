// One person, one look (story v2 C12's check, as the words table left it: BUILD-WORDS section 3; the split's ruling 6
// drops v2's clause on job words, which the names the table kept would fail by its choice). Every name content casts over
// an enemy is drawn on one figure whatever kind shows it; no person stands on another person's painting; a person keeps
// one figure of their own and the poses of it (cast.ts ALT_FIGURES), and no `person/<id>` row the game never draws; every
// bystander's painting is in the kept finals (`art-runs/yard-noir/final/B`) or a listed stand-in. Before Her Mark 4d,
// Alderman Ashworth kept `person.ashworth` only to cut his face from, Matt Gorski kept `person.chairman`, drawn nowhere,
// and the old miner's own row showed the old sandhog's painting while every picture stood him on the old miner's.

import { readdirSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { noir, noirCity, noirStory } from "@yard/content-noir";
import { artIdOf, buildCatalog } from "../../src/shared/assets/catalog.ts";
import { castFigure, initAssets } from "../../src/shared/assets/resolve.ts";
import { ALT_FIGURES, ASLEEP_IN, CAST, CAST_AS, PAINTED_IN, POSE_OF, WAITING_FIGURES, WEARS } from "../../src/assets/cast.ts";
import { PERSON_FACE_FIGURE, PERSON_HEADS } from "../../src/shared/assets/heads.ts";
import { BODIES, PEOPLE, POSES } from "../../src/assets/arrived.gen.ts";
import { figureIn } from "../../src/shared/assets/figure-in.ts";
import { contactOf } from "../../src/run/hub/places.ts";
import { KEEPER } from "../../src/run/hub/District.tsx";

const content = noir.content;
const rows = buildCatalog(content);
// The wiki's rows of the new fights' own paintings (`own/`) stand on no stage.
const personRows = rows.filter((r) => r.kind === "person" && !r.key.startsWith("own/"));
const FINALS = new URL("../../../../../art-runs/yard-noir/final/B/", import.meta.url);

/**
 * Rows the game draws nowhere as a figure, each with why it stays: listed for the maintainer (her-mark-4d.screen notes),
 * not removed here.
 */
const UNDRAWN: Readonly<Record<string, string>> = {
  // The split's ruling 12: content's person Mayor Hale stands in no case, and removing him moves every record's digest.
  "person/hale": "the person Mayor Hale, defined for no case (ruling 12)",
};

/**
 * Whose own row the game draws elsewhere while their own cases stand them on a pose of it: the landlady is caught mid-word in her one
 * case (stage/scene.ts CASE_FIGURES), and others wear her plain figure.
 */
const POSED_AT_HOME: readonly string[] = ["landlady"];

/** Whoever a case stands in a painting of its own: Tuesday with no fire to stand at (figure-in.ts), and the sleepers of a fight. */
const AS: Readonly<Record<string, string>> = { tuesday_afoot: "tuesday", ...Object.fromEntries(Object.values(ASLEEP_IN).flatMap((l) => Object.entries(l).map(([who, painting]) => [painting, who]))) };

/** Whose figure a person row is: a pose's person (POSE_OF), whoever another dress of hers is (Mrs. Sabo's for supper, by `wears`), else the row's own id. */
const ownerOf = (contentId: string): string => AS[contentId] ?? (POSE_OF as Readonly<Record<string, string>>)[contentId] ?? (contentId in content.people ? contentId : (WEARS[contentId] ?? contentId));

/** Every staged person in every case and beat, with the figure the stage draws them as. */
function staged(): { readonly caseId: string; readonly who: string; readonly figure: string }[] {
  return Object.values(content.cases).flatMap((c) => [...c.people, ...c.beats.flatMap((b) => b.people ?? [])].filter((p) => !PAINTED_IN.includes(p.who)).map((p) => ({ caseId: c.id, who: p.who as string, figure: `person/${figureIn(c.id, p)}` })));
}

/**
 * Every place a `person/<id>` row is drawn as a figure: the stage (a case's people, as stage/scene.ts `figureIn` draws
 * them), a wave's waiting figure, the office's door glass where its own painting is missing (Office.tsx `glassFigure`), a
 * pin's contact and a district's keeper beside their doorways (hub/parts.tsx `figureOf`), and the wiki, which shows a
 * person with no bust by their figure (wiki/src/game.ts). A face cut from a figure draws a face, not the figure.
 */
function drawnRows(): Set<string> {
  const out = new Set<string>(staged().map((s) => s.figure));
  for (const w of Object.values(WAITING_FIGURES)) out.add(`person/${w.figure}`);
  for (const p of Object.values(ASLEEP_IN).flatMap((l) => Object.values(l))) out.add(`person/${p}`);
  JSON.stringify(noirStory, (_k, v: unknown) => {
    if (typeof v === "string" && v.startsWith("office/glass/")) out.add(`person/${v.slice("office/glass/".length)}`);
    return v;
  });
  const bust = (b: string | null | undefined) => (b != null && b.startsWith("bust/") ? out.add(`person/${b.slice("bust/".length)}`) : undefined);
  for (const l of Object.values(content.leads)) for (const c of l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case)) bust(contactOf(noirCity, l.id, c));
  for (const k of Object.values(KEEPER)) bust(k);
  const busts = new Set(rows.filter((r) => r.kind === "bust").map((r) => r.contentId));
  for (const p of Object.keys(content.people)) if (!busts.has(p)) out.add(`person/${p}`);
  return out;
}

/**
 * Every (enemy kind, name) content casts: a case's or wave's slot, or a summon (the Nightbird's whistle brings Leon
 * Hatch), under a fixed name, or each name it may take.
 */
function castPairs(): { readonly enemy: string; readonly name: string }[] {
  const out: { enemy: string; name: string }[] = [];
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v === null || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    const cast = o["cast"] as Record<string, unknown> | null | undefined;
    if (typeof o["enemy"] === "string" && cast !== null && typeof cast === "object") {
      if (cast["cast"] === "fixed") out.push({ enemy: o["enemy"], name: cast["name"] as string });
      if (cast["cast"] === "fromClosed") for (const n of [...(cast["choices"] as { readonly name: string }[]).map((c) => c.name), cast["fallback"] as string]) out.push({ enemy: o["enemy"], name: n });
    }
    Object.values(o).forEach(walk);
  };
  walk(content);
  return out;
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
  it("draws every name content casts on one figure, whatever kind shows it", () => {
    const pairs = castPairs();
    expect(pairs.length).toBeGreaterThan(20);
    const figures = new Map<string, Set<string>>();
    for (const { enemy, name } of pairs) figures.set(name, new Set([...(figures.get(name) ?? []), castFigure(enemy, name, new Set()) ?? `char.${artIdOf(enemy)}`]));
    // Two of a kind who are two people (cast.ts CAST_AS) are each the kind until he has a body of his own.
    for (const name of Object.keys(CAST_AS)) figures.delete(name);
    // A name for a person (cast.ts CAST) is one man; a name for a job is the table's to keep on two kinds (ruling 6).
    const people = [...figures].filter(([name]) => CAST[name] != null);
    expect(people.map(([name]) => name).sort()).toEqual(["Fritz Haller", "Leon Hatch", "Stanley Kowalczyk"]);
    // Which figure a name takes is the manifest's (resolve.ts castFigure): read only where the art is on disk.
    if (MANIFEST === null) return;
    for (const [name, figs] of people) expect([...figs], name).toHaveLength(1);
    // Each stands on his own painting (screen look 5, resolve.ts castFigure; the split's ruling 7).
    for (const [name, figs] of people) expect([...figs][0], name).toBe(`debtor_${CAST[name]}`);
  });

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

  it("gives a person one figure of their own and the poses of it, and keeps no row the game never draws", () => {
    const drawn = drawnRows();
    const faults: string[] = [];
    for (const p of Object.keys(content.people)) {
      const own = personRows.filter((r) => r.contentId === p);
      if (own.length > 1) faults.push(`${p} keeps ${own.length} figures of their own`);
      // Where the stage stands a person, their own figure is one of the paintings it stands them on.
      const shown = new Set(staged().filter((s) => s.who === p).map((s) => personRows.find((r) => r.key === s.figure)!.file));
      if (own.length === 1 && shown.size > 0 && UNDRAWN[own[0]!.key] === undefined && !POSED_AT_HOME.includes(p) && !shown.has(own[0]!.file)) faults.push(`${p}'s own figure ${own[0]!.file} is not the ${[...shown].join(", ")} the stage stands them on`);
    }
    // Every pose is a pose of someone content stands.
    for (const f of ALT_FIGURES) if (content.people[POSE_OF[f] as keyof typeof content.people] === undefined) faults.push(`${f} is a pose of ${POSE_OF[f]}, whom content does not know`);
    // A face cut from a figure cuts it from one the game draws.
    for (const p of Object.keys(PERSON_HEADS)) if (!drawn.has(`person/${PERSON_FACE_FIGURE[p] ?? p}`)) faults.push(`${p}'s face is cut from person/${PERSON_FACE_FIGURE[p] ?? p}, a figure the game never draws`);
    for (const r of personRows) if (!drawn.has(r.key) && UNDRAWN[r.key] === undefined) faults.push(`${r.key} is drawn nowhere`);
    for (const k of Object.keys(UNDRAWN)) if (drawn.has(k) || !personRows.some((r) => r.key === k)) faults.push(`${k} is listed as drawn nowhere, and is drawn or gone`);
    expect(faults).toEqual([]);
  });

  it("paints every bystander, or lists its stand-in", () => {
    const dir = FINALS.pathname;
    if (MANIFEST === null) return;
    const files = new Set(readdirSync(dir).map((f) => f.replace(/\.(webp|png)$/, "")));
    // None stands in today: each person row's painting is in the kept finals, or (Benny, cast.ts DRAWN_AS_ENEMY) the
    // painting of the fighter he is, which his row shows.
    const STAND_INS: readonly string[] = [];
    const fileOf = (key: string | null) => rows.find((r) => r.key === key)?.file;
    for (const r of personRows) expect(files.has(r.file) || (r.parent !== null && files.has(fileOf(r.parent) ?? "")) || STAND_INS.includes(r.key), r.key).toBe(true);
  });
});

// Colonel Bixby, 2026-12-22: his painting came before his body, and he sat in his fight as a flat picture beside 3D people.
it("nobody painted for the new fights stands as a flat painting: until he has a body he borrows another's", () => {
  const painted = new Set([...Object.keys(POSES).map((name) => `char.${name}.idle`), ...PEOPLE.map((name) => `person.${name}`)]);
  const flat = rows.filter((r) => (r.kind === "char" || r.kind === "person") && !r.key.startsWith("own/") && painted.has(r.file) && !BODIES.includes(r.file));
  expect(flat.map((r) => r.key)).toEqual([]);
});
