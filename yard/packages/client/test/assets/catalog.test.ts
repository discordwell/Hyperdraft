// The art catalog against content and the story (SPEC §10, story §13): every
// character, case and cast name content uses has its images and its drawn
// stand-in, and the resolver shows a parent's art. The image jobs (a prompt for
// every image from each style packet, the status column from the files on disk)
// are the first game's art tables' tests: games/four-dollars/art/art.test.ts (M2).

import { describe, expect, it } from "vitest";
import { noir, noirCity, noirStory } from "@yard/content-noir";
import { buildCatalog, ownPainting } from "../../src/shared/assets/catalog.ts";
import { BODIES } from "../../src/assets/arrived.gen.ts";
import { initAssets, resolveAsset } from "../../src/shared/assets/resolve.ts";
import { hashId } from "../../src/shared/assets/draw/seed.ts";
import { personBustSvg, personFigureSvg } from "../../src/assets/busts.ts";
import { ALT_FIGURES, CAST, CAST_FIGURES, DRAWN_AS_ENEMY, FIGURES, PAINTED_IN, PEOPLE, POSE_OF, SPEAKERS, VOICES, WEARS } from "../../src/assets/cast.ts";
import { ART_OF } from "../../src/shared/assets/catalog.ts";
import { AUGIE_POSES } from "../../src/shared/theme/poses.ts";
import { DRAWN_CHARACTERS, figureSvg } from "../../src/assets/figures.ts";
import { casePlateSvg, districtPlateSvg } from "../../src/assets/plates.ts";
import { CASE_SETTINGS, DISTRICTS } from "../../src/assets/settings.ts";

const content = noir.content;
const rows = buildCatalog(content);
const keys = new Set(rows.map((r) => r.key));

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

describe("content names no character the catalog lacks", () => {
  it("has every pose for every enemy, and a drawn figure or a body", () => {
    for (const def of Object.values(content.enemies)) {
      const poses = def.role === "boss" ? ["idle", "attack1", "attack2", "hit", "defeat"] : ["idle", "attack", "hit"];
      for (const pose of poses) expect(keys.has(`char/${def.id}/${pose}`), `${def.id} ${pose}`).toBe(true);
      // Drawn, or in a body made from a painting (the drawn cast stands in for nobody who has one).
      const file = rows.find((r) => r.key === `char/${def.id}/idle`)?.file ?? "";
      expect(DRAWN_CHARACTERS.includes(def.id as never) || BODIES.includes(file), `${def.id} is neither drawn nor in a body`).toBe(true);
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
    // A person content stands only on poses of them (Her Mark 4d: Alderman Ashworth at the lectern, Matt Gorski in the
    // rally's chair) has those poses' figures (ALT_FIGURES) and none of their own that nothing draws (one-face.test.ts).
    const posed = new Set<string>();
    const plain = new Set<string>();
    for (const c of Object.values(content.cases))
      for (const p of [...c.people, ...c.beats.flatMap((b) => b.people ?? [])]) {
        const pose = p.figure?.replace(/^person\./, "");
        if (pose !== undefined && (POSE_OF as Readonly<Record<string, string>>)[pose] === p.who) posed.add(p.who);
        else plain.add(p.who);
      }
    const onlyPosed = [...posed].filter((p) => !plain.has(p));
    expect(onlyPosed).toEqual(expect.arrayContaining(["ashworth", "chairman"]));
    // Whoever has a body made from a painting of his own stands in that, and no list names him.
    for (const p of Object.keys(content.people).filter((q) => !BODIES.includes(ownPainting(q) ?? ""))) expect([...FIGURES, ...VOICES, ...Object.keys(DRAWN_AS_ENEMY), ...Object.keys(WEARS), ...PAINTED_IN, ...onlyPosed] as string[], `content names the person "${p}"`).toContain(p);
    for (const f of ALT_FIGURES) expect(keys.has(`person/${f}`), f).toBe(true);
    // In the enemy's until he has a body made from his own painting.
    for (const [p, enemy] of Object.entries(DRAWN_AS_ENEMY)) expect(rows.find((r) => r.key === `person/${p}`)?.parent, p).toBe(BODIES.includes(ownPainting(p) ?? "") ? null : `char/${enemy}/idle`);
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

  // Regression (the words build's graphics loop, 2026-12-09): a lead's pin and station show its case's speaker's face, and
  // Big Sal's and the pour man's asked for busts the catalog did not know, an error on the map and the district pages.
  it("knows the bust of every case's speaker, the face its lead's pin shows", () => {
    const faces = noirStory.cases.map((c) => c.speaker).filter((s): s is string => s !== undefined && s !== "augie");
    expect(faces.length).toBeGreaterThan(10);
    for (const f of faces) expect(keys.has(f), f).toBe(true);
    for (const f of Object.values(noirCity.contact)) if (f !== undefined) expect(keys.has(f), f).toBe(true);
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

  // Her Mark 4c: the Ashworth House's glass opened on `panel.mirror_open`, a key the catalog lacked, so the beat's panel
  // was a blank screen for its hold.
  it("knows every wordless panel a beat opens on", () => {
    const named = Object.values(content.cases).flatMap((c) => c.beats.flatMap((b) => (b.panel === undefined ? [] : [b.panel.replace(".", "/")])));
    expect(named).toContain("panel/mirror_open");
    for (const k of named) expect(keys.has(k), k).toBe(true);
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
    // A kind drawn as another's art (Her Mark 4b: Act 2's Mayor Hale and Pale Crawler) is drawn as that kind is.
    for (const [id, art] of Object.entries(ART_OF)) expect(figureSvg(id, "minion", "idle", 1), id).toBe(figureSvg(art, "minion", "idle", 1));
    for (const id of DRAWN_CHARACTERS.filter((x) => !(x in ART_OF))) {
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

  it("draws a plate for every district and every case, none alike", () => {
    const seen = new Set<number>();
    const svgs = [...DISTRICTS.map((d) => districtPlateSvg(d, 1)), ...Object.keys(CASE_SETTINGS).map((c) => casePlateSvg(c, 1))];
    for (const s of svgs) seen.add(hashId(s));
    expect(seen.size).toBe(svgs.length);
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
