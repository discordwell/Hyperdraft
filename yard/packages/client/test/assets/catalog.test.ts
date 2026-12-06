// The art catalog against content and the story (SPEC §10, story §13): every
// character, case and cast name content uses has its images and its drawn
// stand-in; every style packet yields a prompt for every image; the status
// column comes from the files on disk; and the resolver shows a parent's art.

import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { buildCatalog } from "../../src/shared/assets/catalog.ts";
import { initAssets, resolveAsset } from "../../src/shared/assets/resolve.ts";
import { hashId } from "../../src/shared/assets/draw/seed.ts";
import { personBustSvg, personFigureSvg } from "../../src/assets/busts.ts";
import { CAST, CAST_FIGURES, DRAWN_AS_ENEMY, FIGURES, PAINTED_IN, PEOPLE, SPEAKERS, VOICES } from "../../src/assets/cast.ts";
import { ART_OF } from "../../src/shared/assets/catalog.ts";
import { ACT_FIGURES } from "../../../../tools/art/acts.ts";
import { AUGIE_POSES } from "../../src/shared/theme/poses.ts";
import { DRAWN_CHARACTERS, figureSvg } from "../../src/assets/figures.ts";
import { casePlateSvg, districtPlateSvg } from "../../src/assets/plates.ts";
import { CASE_SETTINGS, DISTRICTS } from "../../src/assets/settings.ts";
import { skin as theSkin } from "../../src/shared/theme/skin.ts";
import type { ArtPaths } from "../../../../tools/art/jobs.ts";
import { buildArtCatalog } from "../../../../tools/art/jobs.ts";
import { SKINS, readPacket } from "../../../../tools/art/packets.ts";
import { readStory } from "../../../../tools/art/story.ts";
import { STORY_PATH, packetPath } from "../../../../tools/art/catalog.ts";

const content = noir.content;
const rows = buildCatalog(content);
const keys = new Set(rows.map((r) => r.key));
const story = readStory(STORY_PATH);

/** Every name content casts over an enemy (rule 146), wherever it sits: case slots, summons, defeat goals. */
function castNames(): Set<string> {
  const names = new Set<string>();
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v === null || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if (o["cast"] === "fixed" && typeof o["name"] === "string") names.add(o["name"]);
    if (o["cast"] === "fromClosed") {
      for (const c of o["choices"] as readonly { readonly name: string }[]) names.add(c.name);
      names.add(o["fallback"] as string);
    }
    if (typeof o["cast"] === "string" && o["cast"] !== "fixed" && o["cast"] !== "fromClosed" && Object.keys(o).length === 1) names.add(o["cast"]);
    Object.values(o).forEach(walk);
  };
  walk(content);
  return names;
}

function tempPaths(): ArtPaths {
  const root = mkdtempSync(join(tmpdir(), "yard-art-"));
  const p = { jobsDir: join(root, "catalog"), rawDir: join(root, "raw"), finalDir: join(root, "final"), lockedDir: join(root, "locked") };
  for (const d of Object.values(p)) mkdirSync(d, { recursive: true });
  return p;
}

describe("content names no character the catalog lacks", () => {
  it("has every pose and a drawn figure for every enemy", () => {
    for (const def of Object.values(content.enemies)) {
      const poses = def.role === "boss" ? ["idle", "attack1", "attack2", "hit", "defeat"] : ["idle", "attack", "hit"];
      for (const pose of poses) expect(keys.has(`char/${def.id}/${pose}`), `${def.id} ${pose}`).toBe(true);
      expect(DRAWN_CHARACTERS, def.id).toContain(def.id);
    }
  });

  it("has a bust for every name content casts, and every person the story gives a portrait", () => {
    const names = castNames();
    expect(names.size).toBeGreaterThan(0);
    for (const name of names) {
      expect(Object.keys(CAST), `content casts "${name}"`).toContain(name);
      const person = CAST[name];
      if (person !== null && person !== undefined) expect(keys.has(`bust/${person}`), name).toBe(true);
    }
    for (const p of PEOPLE) expect(keys.has(`bust/${p}`), p).toBe(true);
  });

  it("has a figure for every person content stands in a picture, and knows every voice that has none", () => {
    // Acts 2 and 3 also stand people as an enemy's idle (Benny at the Bell's door) and paint one into his plate (Section Four).
    for (const p of Object.keys(content.people)) expect([...FIGURES, ...VOICES, ...Object.keys(DRAWN_AS_ENEMY), ...PAINTED_IN] as string[], `content names the person "${p}"`).toContain(p);
    for (const [p, enemy] of Object.entries(DRAWN_AS_ENEMY)) expect(rows.find((r) => r.key === `person/${p}`)?.parent, p).toBe(`char/${enemy}/idle`);
    for (const p of FIGURES) {
      expect(content.people[p as keyof typeof content.people], p).toBeDefined();
      expect(keys.has(`person/${p}`), p).toBe(true);
    }
    // Every figure is painted now (art top-up 2): none stands as another figure's art.
    for (const p of FIGURES) expect(rows.find((r) => r.key === `person/${p}`)?.parent, p).toBeNull();
  });

  it("has a bust for everyone who speaks a line, so a line shows its speaker's face (art top-up 2)", () => {
    const speakers = new Set<string>();
    const walk = (v: unknown): void => {
      if (Array.isArray(v)) return v.forEach(walk);
      if (v === null || typeof v !== "object") return;
      const o = v as Record<string, unknown>;
      if (o["by"] === "person" && typeof o["person"] === "string") speakers.add(o["person"]);
      Object.values(o).forEach(walk);
    };
    walk(content.cases);
    expect(speakers.size).toBeGreaterThan(5);
    for (const p of speakers) expect(keys.has(`bust/${p}`), p).toBe(true);
    for (const p of SPEAKERS) expect(PEOPLE as readonly string[], p).not.toContain(p);
  });

  it("has the Debtor's own figures (art top-up 3), each with every enemy pose, after the Debtor's rows", () => {
    const at = rows.map((r) => r.key);
    const last = at.lastIndexOf("char/debtor/hit");
    expect(at.slice(last + 1, last + 1 + CAST_FIGURES.length * 3)).toEqual(CAST_FIGURES.flatMap((f) => ["idle", "attack", "hit"].map((p) => `char/${f}/${p}`)));
    expect(keys.has("duty/study")).toBe(true);
  });

  it("has every pose core gives the detective, the ninth (force) and the tenth (look) included", () => {
    for (const pose of AUGIE_POSES) expect(keys.has(`char/augie/${pose}`), pose).toBe(true);
    expect(AUGIE_POSES).toContain("force");
    expect(AUGIE_POSES).toContain("look");
  });

  it("stages every case, with a plate for it and for its district", () => {
    for (const c of Object.values(content.cases)) {
      expect(CASE_SETTINGS[c.id], `${c.id} has no setting in src/assets/settings.ts`).toBeDefined();
      expect(keys.has(`bg/case/${c.id}`), c.id).toBe(true);
      expect(keys.has(`bg/district/${CASE_SETTINGS[c.id]!.district}`), c.id).toBe(true);
    }
  });
});

describe("the drawn stand-ins", () => {
  it("draws every kind of character differently, and every pose differently from its idle", () => {
    const seen = new Map<number, string>();
    for (const id of DRAWN_CHARACTERS) {
      const idle = figureSvg(id, "minion", "idle", 1);
      const h = hashId(idle);
      expect(seen.get(h), `${id} draws like ${seen.get(h)}`).toBeUndefined();
      seen.set(h, id);
      const poses = id === "augie" ? AUGIE_POSES.filter((p) => p !== "idle") : id === "ragman" ? ["attack1", "attack2", "hit", "defeat"] : ["attack", "hit"];
      for (const pose of poses) expect(figureSvg(id, "minion", pose, 1), `${id} ${pose}`).not.toBe(idle);
    }
  });

  it("draws a different bust for every person", () => {
    const seen = new Map<number, string>();
    for (const p of [...PEOPLE, ...SPEAKERS]) {
      const h = hashId(personBustSvg(p, 1));
      expect(seen.get(h), `${p} draws like ${seen.get(h)}`).toBeUndefined();
      seen.set(h, p);
    }
  });

  it("draws a different figure for every bystander, none of them a fighter's", () => {
    const seen = new Map<number, string>();
    const fighters = new Set(DRAWN_CHARACTERS.map((id) => hashId(figureSvg(id, "minion", "idle", 1))));
    for (const p of FIGURES) {
      const h = hashId(personFigureSvg(p, "right", 1));
      expect(seen.get(h), `${p} draws like ${seen.get(h)}`).toBeUndefined();
      expect(fighters.has(h), p).toBe(false);
      seen.set(h, p);
    }
  });

  it("draws a plate for every district and every case, none alike, in the act's spot only", () => {
    const seen = new Set<number>();
    const svgs = [...DISTRICTS.map((d) => districtPlateSvg(d, 1)), ...Object.keys(CASE_SETTINGS).map((c) => casePlateSvg(c, 1))];
    for (const s of svgs) {
      seen.add(hashId(s));
      // The skin's ink, paper and the act's spot, nothing else.
      const colours = new Set(s.match(/#[0-9A-Fa-f]{6}\b/g));
      expect([...colours].sort()).toEqual([theSkin.color.ink, theSkin.color.paper, theSkin.color.acts[1].spot].sort());
    }
    expect(seen.size).toBe(svgs.length);
  });
});

describe("the image jobs", () => {
  it("builds a prompt for every image from each style packet and the story", () => {
    const marks = { A: "Style: stark graphic-novel ink illustration.", B: "pulp-magazine cover illustration", C: "1940s theatrical cel animation", D: "Style: shadow theatre." } as const;
    for (const skin of SKINS) {
      const recipe = readPacket(skin, packetPath(skin));
      const cat = buildArtCatalog({ content, rows, story, recipe, paths: tempPaths() });
      const all = [...cat.sheets, ...cat.jobs];
      expect(new Set(all.map((j) => j.out)).size, skin).toBe(all.length);
      for (const j of all) expect(j.prompt, `${skin} ${j.key}`).toContain(marks[skin]);
      for (const def of Object.values(content.enemies)) {
        // A derived enemy wears another's art (the Debtor the Mugger's, the runner the Pickpocket's).
        // An Act 2 or 3 enemy painted under another id (catalog.ts ART_OF: Benny Lusk, Hale's Shadow) wears that one's art.
        if (def.id === "debtor" || def.id === "runner" || ART_OF[def.id] !== undefined) continue;
        const idle = cat.jobs.find((j) => j.key === `char/${def.id}/idle`);
        expect(idle, `${skin} ${def.id}`).toBeDefined();
        // Acts 2 and 3's figures were painted from tools/art/acts.ts's looks, ahead of content; Act 1's from the story's.
        const look = ACT_FIGURES[def.id]?.look ?? story.enemyLook(def.name);
        expect(idle!.prompt.toLowerCase()).toContain(look.toLowerCase());
        expect(idle!.transparent).toBe(true);
        // An act figure is painted from its portrait bust where it has one, not a character sheet (tools/art/jobs.ts actFigureJob).
        if (ACT_FIGURES[def.id] === undefined)
          expect(idle!.refs).toEqual([cat.sheets.find((s) => s.key === `sheet/${def.id}`)!.out]);
      }
      // A packet may give its own words for one of the detective's poses (B stands him upright for idle); the story's hold otherwise.
      for (const pose of Object.keys(story.augiePoses)) expect(cat.jobs.find((j) => j.key === `char/augie/${pose}`)!.prompt).toContain(recipe.pose(`detective ${pose}`) ?? story.augiePoses[pose]!);
      for (const j of cat.jobs.filter((x) => x.kind === "bgCase" || x.kind === "bgDistrict")) expect([j.size, j.transparent]).toEqual([[1672, 941], false]);
      // Made rows and skipped rows together hold the whole client catalog, once each. The art may paint ahead of the client
      // (tools/art/rows.ts: bystanders, the detective's force pose), so the art catalog can be longer, never shorter.
      const artKeys = [...cat.jobs, ...cat.skipped].map((j) => j.key);
      expect(new Set(artKeys).size, skin).toBe(artKeys.length);
      for (const r of rows) expect(artKeys.includes(r.key), `${skin} ${r.key}`).toBe(true);
    }
  });

  it("reads each image's status from the files on disk", () => {
    const paths = tempPaths();
    writeFileSync(join(paths.finalDir, "char.mugger.idle.webp"), "x");
    writeFileSync(join(paths.rawDir, "char.goon.idle.png"), "x");
    writeFileSync(join(paths.lockedDir, "hoodlum_attack.png"), "x");
    const cat = buildArtCatalog({ content, rows, story, recipe: readPacket("A", packetPath("A")), paths });
    const status = (key: string): string | undefined => [...cat.jobs, ...cat.skipped].find((j) => j.key === key)?.status;
    expect(status("char/mugger/idle")).toBe("real");
    expect(status("char/goon/idle")).toBe("generated");
    expect(status("char/mugger/attack")).toBe("standin");
    expect(status("char/goon/hit")).toBe("drawn");
    // The Debtor shows the Mugger's art (story §10), so it is never made and stands where the Mugger stands.
    expect(cat.jobs.some((j) => j.key.startsWith("char/debtor/"))).toBe(false);
    expect(status("char/debtor/idle")).toBe("real");
  });
});

describe("the resolver", () => {
  it("shows a key's own real art, else its parent's, else its stand-in, else a drawing", async () => {
    const real = { "bg.case.chalk_on_the_water_tower": "bg.case.chalk_on_the_water_tower.webp", "char.mugger.idle": "char.mugger.idle.webp" };
    await initAssets(content, () => Promise.resolve({ style: "B", source: null, real, standins: { bg_alley: "bg_alley.png" } }), async () => null);
    // Since the art top-up (2026-12-04) the Water Tower has its own picture, no longer the Flats plate.
    expect(resolveAsset("bg/case/chalk_on_the_water_tower", 1)).toMatchObject({ status: "real", url: "art/B/bg.case.chalk_on_the_water_tower.webp" });
    expect(resolveAsset("bg/case/chalk_on_the_water_tower", 1)?.row.parent).toBeNull();
    // The Debtor wears the Mugger's art (story §10).
    expect(resolveAsset("char/debtor/idle", 1)).toMatchObject({ status: "real", url: "art/B/char.mugger.idle.webp" });
    expect(resolveAsset("bg/case/wine_cellar", 1)?.status).toBe("drawn");
    expect(resolveAsset("bg/case/fulton_street_at_dawn", 1)).toMatchObject({ status: "standin", url: "art/B/standin/bg_alley.png" });
    expect(resolveAsset("char/goon/idle", 1)?.status).toBe("drawn");
    expect(resolveAsset("person/landlady", 1)?.status).toBe("drawn");
  });
});
