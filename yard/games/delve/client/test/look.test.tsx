// Voxel coverage, geometry, contrast and the shell's contracts.
import { monolith } from "../skin/cards.ts";
import { construction, farHit, guardStone, implement, tiers } from "../skin/equipment.ts";
import { panel } from "../skin/story.ts";
import { figure } from "../skin/cast.ts";
import { flattened, house, land } from "../skin/land.ts";
import { room, section } from "../skin/rooms.ts";
import { chamber, entrance } from "../skin/world.ts";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Drawn, Skin } from "../../../../packages/shell/src/game.ts";
import { callOf } from "../../../../packages/shell/src/art/names.ts";
import { backdropSource } from "../../../../packages/shell/src/stage/place.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { packetFile } from "../../../../tools/art/catalog.ts";
import { readPacket } from "../../../../tools/art/packets.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import { KIT } from "../../content/kit.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { PLATE, art, cutFace, figureAspect, look, ownLook, stage, standInFamily } from "../art.tsx";
import { BAR_INK } from "../bar.tsx";
import { glyphs } from "../glyphs.tsx";
import type { BuiltLook, GlyphName, Material, Place } from "../shape.tsx";
import { COMPOSED, FRAME, GLYPHS, HOUSE_ART, INTRO_PANELS, RUN_ART, keepsakeArt, panelKey } from "../shape.tsx";
import { GROUND, INK, METAL, ROUND, RUN, SANS, cardFrame, ramp, skins, voxel } from "../skin.tsx";
import { PLATE_INKS } from "../fight.tsx";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import { LIMITS, SIZE_GRID } from "../../../../harness/targets.ts";
import { TEXT_FLOORS } from "../table.tsx";
import type { Frame } from "../../../../packages/shell/gfx/frames.ts";
import { PAGES, jobsOf, missingPages } from "../../art/screens.ts";

const MANIFEST = readManifest("delve");
const STYLE = MANIFEST.art?.style ?? "";
/** The art run's folder of the kept style, as the manifest names it. */
const FINAL_DIR = join(MANIFEST.root, MANIFEST.art?.run ?? "", "final", STYLE);

const PLACES: readonly Place[] = ["fell", "salt", "hall"];
const STAND_IN_BOX = { w: 240, h: 480 } as const;
const ENEMIES = Object.keys(game.content.enemies);
/**
 * A4 (2026-12-18): the kinds the acts added, which stand in from their own inks in the client (the art handoff's
 * change list, `pnpm art:handoff --game delve`). A kind painted is taken off the list, which the test below asks.
 */
const ADDED_FOES: ReadonlySet<string> = new Set(
  ["pebble", "ringstone", "dam", "delver", "gnawer", "hod", "climber", "foreman", "hound", "toll", "hornblower", "thief", "bearer", "hallminer"].map((k) => `delve_${k}`),
);
const BUILT: readonly BuiltLook[] = ["wall", "wall-flat", "turf", "turf-flat", "hurdle", "lamp", "light-room", "temper", "lode", "fault", "spike", "stands"];
const MATERIALS: readonly Material[] = [...TIER_NAMES, "lampstone"];
/** Every keepsake the pack offers, and what the King's folk leave Wren for his fight (content/kit.ts), by id. */
const KEEPSAKE_PICTURES: readonly string[] = [...Object.keys(game.content.relics), ...Object.values(KIT)];
/** The glyphs G2 adds (shape.tsx `GLYPHS`): the run bar's depth, the statistics, a hint, the house, the kit, a peek. */
const G2_GLYPHS: readonly GlyphName[] = ["depth", "stats", "hint", "house", "kit", "peek"];

/** Every ink the skin names. */
const INKS = new Set(
  [...Object.values(INK), ...Object.values(METAL), ...Object.values(GROUND).flatMap((g) => [g.sky, g.skyLow, g.far, g.top, g.course, g.lip, g.under, ...g.strata.map(([ink]) => ink)]), ...Object.values(RUN).flatMap((v) => (typeof v === "string" ? [v] : [...v]))].flatMap(ramp).map((c) => c.toUpperCase()),
);
const coloursIn = (svg: string): string[] => [...svg.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase());

// ---- colour, as the art check measures it (tools/art/check/measure.py) -------------------------------------------

import { hue, lab, nearBlack, redOrOrange, rgbOf, shares, type RGB } from "./palette.ts";

// ---- a skin's contrast (packages/shell/test/contrast.test.ts, which a T7 copies for its own skin) -------------------

const lin = (v: number): number => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const lum = (c: RGB): number => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a: string, b: string): number => {
  const [x, y] = [lum(rgbOf(a)), lum(rgbOf(b))].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

function contrastFaults(skin: Skin): string[] {
  const t = skin.tokens;
  const pairs: readonly [string, string, string, number][] = [
    ["paper on ink", t.paper, t.ink, 4.5],
    ["paper on the ground", t.paper, t.ground, 4.5],
    ["text on paper", t.onPaper, t.paper, 4.5],
    ["hot", t.hot.text, t.hot.fill, 3],
    ["button", t.button.text, t.button.fill, 4.5],
    ["tooltip", t.tip.text, t.tip.fill, 4.5],
    ["chip", t.chip.text, t.chip.fill, 4.5],
    ["plate", t.plate.text, t.plate.fill, 4.5],
    ["health numbers", t.plate.text, t.plate.back, 4.5],
    ["card text", t.card.text, t.card.fill, 4.5],
    ["card back's mark", t.card.back.text, t.card.back.fill, 3],
    ["focus ring on the ground", t.focus, t.ground, 3],
    ...Object.entries(t.plate.health).map(([k, v]) => [`${k}'s health on its trough`, v, t.plate.trough, 1.5] as [string, string, string, number]),
  ];
  return pairs.flatMap(([what, a, b, least]) => (ratio(a, b) < least ? [`${skin.id} ${what}: ${ratio(a, b).toFixed(2)} < ${least}`] : []));
}

/** The skin's fills a screen is led by: its grounds and every large fill of the shell's parts (not the palette's accents, `--game-ink-*`). */
const draw = (d: Drawn, w = 120, h = 120): string => d({ w, h });
/** The picture the shell's stage draws for a backdrop key, as `backdropSource` reads it, or null for a drawing. */
describe("the glyphs", () => {
  it("draws every glyph the client names, each its own picture with a name in words", () => {
    expect(Object.keys(glyphs).sort()).toEqual([...GLYPHS].sort());
    for (const name of GLYPHS) {
      const g = glyphs[name];
      expect(g.svg, name).toMatch(/<(path|circle|rect)\b/);
      expect(g.title, name).toMatch(/^[A-Z][a-z]+( [a-z]+)*$/);
    }
    const pictures = GLYPHS.map((n) => glyphs[n].svg);
    expect(new Set(pictures).size).toBe(pictures.length);
    const titles = GLYPHS.map((n) => glyphs[n].title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  // Regression (G2 r1 p1, looker-screen 9): with Names on, a fight of three lit foes read 31 words at rest against its 30,
  // "Comes to nothing" under each foe's move among them: that move names itself in one word, and none in more than three.
  it("names each glyph a foe's move or status wears in three words at most, a move that comes to nothing in one", () => {
    for (const name of ["hit", "guard", "rise", "ravenous", "reach", "batter", "snap", "arrive", "flee", "act", "unread", "waits", "front", "lit", "dark", "night", "stone", "lost", "void"] as const)
      expect(glyphs[name].title.split(" ").length, name).toBeLessThanOrEqual(3);
    expect(glyphs.void.title).toBe("Fizzles");
  });

  it("says Guard for Block, as every screen of this game does (LN32 (3))", () => {
    expect(glyphs.guard.title).toBe("Guard");
    expect(Object.values(glyphs).map((g) => g.title)).not.toContain("Block");
  });

  // Packet section 8: a falling pick-head for a hit, three stones for Guard, a horn for the call, a shut eye for an
  // intent the dark hides.
  it("draws the intents as the packet gives them, each in an ink of its own", () => {
    expect(coloursIn(glyphs.hit.svg)).toContain(INK.hit);
    expect(glyphs.guard.svg.split(`fill="${INK.guard}"`).length - 1).toBe(3);
    expect(coloursIn(glyphs.arrive.svg)).toContain(INK.gold);
    expect(coloursIn(glyphs.unread.svg)).toContain(INK.unread);
    expect(glyphs.unread.svg).not.toMatch(/\?|<text/);
  });

  // T7 r1 fixer, 2026-12-09 (the verifier's finding 6): a mark drawn only in the keyline read as a letter's shape.
  it("keeps the unlit lamp rim and handle legible on a foe plate", () => {
    for (const ink of [INK.ice, INK.rime]) {
      expect(coloursIn(glyphs.dark.svg)).toContain(ink);
      expect(ratio(ink,voxel.tokens.plate.fill)).toBeGreaterThanOrEqual(4.5);
    }
    for (const glyph of [glyphs.front, glyphs.health]) {
      const contrast = coloursIn(glyph.svg).map(ink=>ratio(ink,voxel.tokens.plate.fill));
      expect(Math.max(...contrast)).toBeGreaterThanOrEqual(3);
    }
  });

  it("draws each of a foe's marks with an ink of its own beside the keyline, so none reads as a letter", () => {
    for (const name of ["front", "lit", "dark", "night", "snap"] as const) expect(coloursIn(glyphs[name].svg).filter((c) => INKS.has(c) && c !== INK.key).length, name).toBeGreaterThan(0);
  });

  // LN108 (the maintainer, 2026-12-11): the laid lamp glyph was shared by the light that stays and the light that leaves.
  it("tells Light the Room from the Lampstone by its glyph and its name", () => {
    expect(glyphs["light-room"].svg).not.toBe(glyphs.lamp.svg);
    expect(glyphs["light-room"].title).not.toBe(glyphs.lamp.title);
  });
});

describe("the finals", () => {
  it("serves the manifest's kept style", () => {
    expect(STYLE).toBe("voxel");
    expect(existsSync(FINAL_DIR)).toBe(true);
  });

  it("replaces every panel file in the kept style with a distinct projection", () => {
    const files = readdirSync(FINAL_DIR).filter(f => f.startsWith("panel."));
    expect(files).toHaveLength(6);
    const draws = files.map(file => {
      const call = callOf(file.replace(/\.webp$/, ""), art.hero ?? null);
      if (call?.kind !== "picture") throw new Error(file);
      expect(art.picture(call.key)).toBeNull();
      const svg = art.standIn(call.key)({ w: 800, h: 450 });
      expect(svg).toContain('shape-rendering="crispEdges"');
      expect(svg).not.toMatch(/<image|stroke=/);
      expect(coloursIn(svg).filter(c => !INKS.has(c))).toEqual([]);
      return svg;
    });
    expect(new Set(draws).size).toBe(files.length);
  });

  it("draws all three fight rooms and the run in code at the shell's size", () => {
    const images = [...PLACES.map(p => look.backdrop(p)), RUN_ART].map(key => {
      expect(art.picture(key)).toBeNull();
      const source = backdropSource(stage, art, key, { w: 1440, h: 431 });
      if (source.kind !== "drawn") throw new Error(key);
      expect(source.svg).toContain('width="1440" height="431"');
      expect(source.svg).toContain('shape-rendering="crispEdges"');
      expect(new Set(coloursIn(source.svg)).size).toBeGreaterThan(30);
      return source.svg;
    });
    expect(new Set(images).size).toBe(4);
  });

  it("projects the three valley views in order and gives the act endings their own scenes", () => {
    expect(INTRO_PANELS).toEqual(["intro_meadow","intro_dusk","intro_night"]);
    const keys = [...INTRO_PANELS.map(panelKey), "panel/rubble","panel/the_door","panel/the_last_block"];
    for (const key of keys) {
      const r = panel(key.slice(6));
      expect(r.pixels.every(Boolean),key).toBe(true);
      expect(new Set(r.pixels).size,key).toBeGreaterThan(70);
      expect(r.pixels,key).toContain(INK.coat);
      expect(art.standIn(key)({w:800,h:450})).toContain(r.paths());
    }
    expect(panel("intro_night").pixels).toContain(INK.moon);
    expect(panel("intro_dusk").pixels).not.toContain(INK.moon);
    expect(panel("intro_meadow").pixels).toContain(RUN.sky);
  });
});

describe("the figures", () => {
  // The fight sizes a foe by how wide its idle stands (table.tsx fightLayout): a kept figure with no measured aspect
  // stands as its stand-in would (T7 integrator, 2026-12-09).
  it("derives every actor's aspect from the same posed cubes used for drawing", () => {
    for (const key of ["hero", ...ENEMIES.map(look.figureArt)]) {
      const r = figure(key);
      expect(figureAspect(key)).toBe(r.w / r.h);
      expect(r.w).toBeGreaterThan(12);
      expect(r.h).toBeGreaterThan(12);
    }
  });

  it("draws every foe of Act 1 from its built model, idle, attack and hit", () => {
    const act1 = new Set(Object.values(game.content.cases).filter((c) => c.act === 1).flatMap((c) => c.enemies.map((e) => e.enemy as string)));
    expect(act1.size).toBeGreaterThan(0);
    for (const id of act1) for (const pose of ["idle", "attack", "hit"]) expect(art.figure(look.figureArt(id), pose), `${id} ${pose}`).not.toBeNull();
  });

  // LN22. Every role has all its poses, including a boss's contact frame.
  it("draws every foe of every act from its built model, in each pose its plan asks", () => {
    for (const id of ENEMIES) {
      const key = look.figureArt(id);
      const role = game.content.enemies[id as keyof typeof game.content.enemies]!.role;
      const poses = ["idle", "attack", "hit", "recover", "defeat", ...(role === "boss" ? ["contact"] : [])];
      for (const pose of poses) {
        expect(stage.poses(key), id).toContain(pose);
        expect(art.figure(key, pose), `${id} ${pose}`).not.toBeNull();
      }
    }
  });

  it("stands each kind the acts added in from its own inks, never a look by its key's hash, even without an art file", () => {
    for (const id of ADDED_FOES) {
      expect(ENEMIES, id).toContain(id);
      expect(ownLook(id), id).toBe(true);
      expect(art.figure(look.figureArt(id), "idle"), id).toMatch(/^data:image\/svg/);
    }
  });

  it("renders each pose from the model in the fallback too, including every addition to the pack", () => {
    for (const key of ["hero", ...ENEMIES.map(look.figureArt)]) {
      expect(ownLook(key)).toBe(true);
      const poses = stage.poses(key);
      expect(poses[0]).toBe("idle");
      for (const pose of ["attack", "hit", "recover", "defeat"]) expect(poses, key).toContain(pose);
      const images = poses.map(pose => {
        const url = art.figure(key, pose)!;
        expect(url).toMatch(/^data:image\/svg/);
        const r = figure(key, pose);
        expect(decodeURIComponent(url)).toContain(r.paths());
        expect(new Set(r.pixels).size).toBeGreaterThan(12);
        return r.paths();
      });
      expect(new Set(images).size, key).toBe(poses.length);
    }
  });

  it("plays every pose the style built for a figure, in the shell's order", () => {
    expect(stage.poses("hero")).toEqual(["idle", "attack", "contact", "hit", "recover", "defeat"]);
    expect(stage.poses(look.figureArt("delve_wolf"))).toEqual(["idle", "attack", "hit", "recover", "defeat"]);
    expect(stage.poses(look.figureArt("delve_stowe"))).toContain("contact");
  });

  // LN48 (the owner, 2026-12-10): the figures are voxel-built, and LN9's rule against box creatures is withdrawn; packet
  // section 7: a head is a rounded mass of cubes, never one box with a face drawn on it.
  // G1 (2026-12-11): every foe now has its final, so the stand-in each key would draw is read for every foe, not only
  // for the ones still missing: a figure a later stage adds stands in the same way.
  it("stands in for a figure with no final with cubes in its own inks, the same for its key every time", () => {
    const drawings = ENEMIES.map((id) => [id, art.standIn(look.figureArt(id))(STAND_IN_BOX)] as const);
    for (const [id, svg] of drawings) {
      expect(svg, id).toMatch(/^<svg [^>]*width="240" height="480"[^>]*crispEdges.*<path /s);
      expect(coloursIn(svg).filter((c) => !INKS.has(c)), id).toEqual([]);
    }
    expect(new Set(drawings.map(([, s]) => s)).size).toBe(drawings.length);
    expect(art.standIn("enemy/delve_tor")(STAND_IN_BOX)).toBe(art.standIn("enemy/delve_tor")(STAND_IN_BOX));
  });

  it("gives each foe a stand-in of its own kind: the bear is no wolf, the Tor a crag", () => {
    expect(standInFamily("enemy/delve_bear")).toBe("bear");
    expect(standInFamily("enemy/delve_wolf")).toBe("beast");
    expect(standInFamily("enemy/delve_tor")).toBe("stone");
    expect(standInFamily("enemy/delve_thaw")).toBe("thaw");
    expect(standInFamily("enemy/delve_stowe")).toBe("person");
  });

  // Packet section 7: a struck figure is never tinted red; a stone thing goes back to stone, the rest fall into their
  // defeat pose and fade.
  it("takes each foe down as its kind goes, and flashes a struck figure toward pale rime", () => {
    const defeat = (id: string) => stage.looks(look.figureArt(id)).defeat;
    expect(["delve_stone", "delve_tor"].map(defeat)).toEqual(["stone", "stone"]);
    expect(["delve_noonman", "delve_household", "delve_stowe", "delve_wolf", "delve_bear", "delve_crawler"].map(defeat)).toEqual(Array(6).fill("fade"));
    expect(stage.looks("hero")).toEqual({ hit: "flash", defeat: "fade" });
    expect(redOrOrange(voxel.tokens.stage.flash)).toBe(false);
  });
});

describe("the drawings made in code", () => {
  // LN108: a player tells Light the Room from the Lampstone, Temper and Struck Lode at a glance.
  it("draws every thing built on the course differently, in every place", () => {
    for (const p of PLACES) {
      const drawn = BUILT.map((b) => draw(look.built(b, p)));
      expect(new Set(drawn).size, p).toBe(BUILT.length);
      for (const svg of drawn) {
        expect(svg).toContain('shape-rendering="crispEdges"');
        expect(new Set(coloursIn(svg)).size).toBeGreaterThan(6);
        expect(svg).not.toMatch(/stroke=|<image/);
      }
      for (const kind of ["wall", "turf"] as const) {
        const flat = construction(`${kind}-flat`, p), full = construction(kind, p);
        expect(flat.w, kind).toBe(full.w);
        expect(flat.h, kind).toBeLessThan(full.h / 2);
      }
    }
  });

  it("uses the equipment projections in the marks, at the shell's glyph size", () => {
    expect(glyphs.guard.svg.split(guardStone().paths())).toHaveLength(4);
    expect(glyphs.far.svg).toContain(farHit().paths());
    expect(glyphs.stands.svg).toContain(monolith(INK.slateLight).paths());
    expect(glyphs.tier.svg).toContain(tiers().paths());
    expect(glyphs.sledge.svg).toContain(implement("maul").paths());
    expect(glyphs.mattock.svg).toContain(implement("mattock").paths());
    expect(glyphs.lit.svg).toContain(construction("lamp").paths());
    expect(glyphs.cairn.svg).toContain(construction("stands").paths());
  });

  it("draws the course's blocks in each place's lit stone with no keyline, and the seam as a vein of its metal", () => {
    for (const p of PLACES) {
      const plain = draw(look.block({ place: p, face: null, frozen: false }));
      expect(plain).toContain(GROUND[p].course);
      expect(plain, p).not.toMatch(/stroke=/);
      for (const m of MATERIALS) expect(draw(look.block({ place: p, face: m, frozen: false })), `${p} ${m}`).toContain(m === "lampstone" ? INK.lamp : METAL[m]);
      expect(draw(look.block({ place: p, face: null, frozen: true }))).toContain(INK.rime);
    }
    expect(new Set(PLACES.map((p) => draw(look.block({ place: p, face: null, frozen: false })))).size).toBe(3);
  });

  it("draws the cut face under the stage in the place's strata, a different ink under each hand", () => {
    expect(new Set(PLACES.map((p) => GROUND[p].under)).size).toBe(3);
    for (const p of PLACES) {
      const svg = draw(cutFace(p, 40), 1440, 520);
      for (const ink of [GROUND[p].lip, GROUND[p].under, ...GROUND[p].strata.map(([i]) => i)]) expect(svg, `${p} ${ink}`).toContain(ink);
      expect(svg, p).not.toMatch(/stroke=/);
    }
  });

  it("shows the noise toward its next mark as rings, a part ring as its arc, never a number (ask T5-ring-half)", () => {
    const full = draw(look.rings(2, 5, "fell"));
    expect(full.match(/<circle /g)?.length).toBe(2 * 2 + 3);
    expect(full.match(/data-ring="heard"/g)?.length).toBe(2);
    expect(full).not.toMatch(/data-ring="part"|<text/);
    const half = draw(look.rings(1.5, 3, "salt"));
    expect(half.match(/data-ring="heard"/g)?.length).toBe(1);
    expect(half.match(/data-ring="part"/g)?.length).toBe(1);
  });

  it("draws every block, built thing, ring, cut face, stand-in and glyph in the skin's inks alone", () => {
    const drawn: string[] = [
      ...PLACES.flatMap((p) => [
        ...MATERIALS.map((m) => draw(look.block({ place: p, face: m, frozen: false }))),
        draw(look.block({ place: p, face: null, frozen: true })),
        ...BUILT.map((b) => draw(look.built(b, p))),
        draw(look.rings(1.5, 4, p)),
        draw(cutFace(p, 40), 1024, 400),
        art.standIn(PLATE[p].replaceAll(".", "/"))({ w: 1024, h: 420 }),
      ]),
      ...[...ENEMIES.map((id) => look.figureArt(id)), "hero", RUN_ART, HOUSE_ART, "relic/anything", ...KEEPSAKE_PICTURES.map(keepsakeArt), ...INTRO_PANELS.map(panelKey)].map((k) => art.standIn(k)(STAND_IN_BOX)),
      ...Object.values(glyphs).map((g) => g.svg),
    ];
    const strays = [...new Set(drawn.flatMap(coloursIn))].filter((c) => !INKS.has(c));
    expect(strays).toEqual([]);
  });
});

/** The art check's edge: Sobel on luma over 80, so a step of more than 20 in luma between two inks is an edge (measure.py). */
const luma = (hex: string): number => {
  const [r, g, b] = rgbOf(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};
const EDGE_STEP = 20;

describe("the figures' band (art.screens, L57)", () => {
  // T7 r7 fixer, 2026-12-10 (looker-screen 1): paper plates framed on the night band were 3 to 4 points of the composed
  // fights' figure band, and the band was out on 15 of 20 screens.
  it("draws a plate with no box: its fill, its frame and its trough are within an edge step of the page's ground", () => {
    const t = voxel.tokens;
    expect(Math.abs(luma(t.plate.fill) - luma(t.ground))).toBeLessThan(EDGE_STEP);
    expect(t.plate.frame).toBe(t.plate.fill);
    expect(t.plate.back).toBe(t.plate.fill);
    expect(Math.abs(luma(t.plate.trough) - luma(t.plate.fill))).toBeLessThan(EDGE_STEP);
  });

  // T7 r7 fixer, 2026-12-10 (looker-screen 1): the run bar in a strong blue was the largest share of a screen's blue.
  it("draws the run bar in the furniture's dark slab, which the hue count does not read as a colour", () => {
    expect(BAR_INK).toBe("var(--game-band)");
    expect(lab(voxel.game["band"]!).C).toBeLessThan(20);
    expect(lab(voxel.tokens.ink).C).toBeGreaterThanOrEqual(20);
  });
});

describe("the skin", () => {
  it("is the voxel, and its text reads on every fill the tokens allow", () => {
    expect(skins.skins.map((s) => s.id)).toEqual([STYLE]);
    expect(contrastFaults(voxel)).toEqual([]);
  });

  // L61: the control touched most is drawn in the game's own character: Work in Wren's mustard.
  it("draws the buttons in Wren's mustard with the text's ink on them", () => {
    expect(voxel.tokens.button.fill).toBe(INK.work);
    expect(voxel.tokens.button.text).toBe(INK.text);
  });

  it("gives each metal of the ladder its own ink, and each place its ink under the hand", () => {
    expect(Object.keys(METAL)).toEqual([...TIER_NAMES]);
    expect(new Set(Object.values(METAL)).size).toBe(TIER_NAMES.length);
    for (const t of TIER_NAMES) expect(voxel.game[`metal-${t}`], t).toBe(METAL[t]);
    for (const p of PLACES) expect(voxel.game[`${p}-under`], p).toBe(GROUND[p].under);
  });

  it("keeps coal and orange as accents and the broad fills clear of either (LN9)", () => {
    expect(nearBlack(INK.coal)).toBe(true);
    for (const ink of [INK.key, INK.text, INK.panel, INK.bar, INK.paper, ...PLACES.flatMap(p => [GROUND[p].under,GROUND[p].top])]) {
      expect(nearBlack(ink) || redOrOrange(ink), ink).toBe(false);
    }
    for (const ink of [INK.rootsMetal, INK.amber, INK.scarf]) expect(redOrOrange(ink), ink).toBe(true);
    expect(hue(INK.lamp)).toBeGreaterThan(35);
    expect(hue(INK.lamp)).toBeLessThan(65);
    expect(ratio(INK.lamp, INK.coal)).toBeGreaterThan(12);
    for (const ink of [INK.bluesilver, INK.lakeIron, INK.rootsMetal]) expect(lab(ink).C).toBeGreaterThan(30);
    expect(voxel.tokens.stage.keyline).toBeNull();
  });

  it("rejects both warm and near-black leads, including a warm plurality on neutral paper", () => {
    expect(shares([[INK.ice,100]]).failed).toBe(false);
    expect(shares([[INK.coal,20],[INK.ice,80]]).failed).toBe(true);
    expect(shares([[INK.scarf,9],[INK.amber,8],[INK.ice,83]]).failed).toBe(true);
    expect(shares([[INK.paper,90],[INK.amber,6],[INK.ice,4]]).failed).toBe(true);
  });

  it("measures LN9 on the seven generated scenes before the UI is composited", () => {
    const scenes = [...PLACES.map(p=>room(p,288,86)), section(false), chamber(280,168), entrance(269,168), section(true)];
    scenes.forEach((r,i) => {
      const counts = new Map<string, number>();
      for (const ink of r.pixels) counts.set(ink, (counts.get(ink) ?? 0)+1);
      const {report,failed} = shares(counts);
      const name = [...PLACES, "map","reward","title","home"][i];
      console.log("LN9", name, report);
      expect(failed, name+" "+report).toBe(false);
    });
  });

  // T7 r9 p1 fixer, 2026-12-11 (looker-screen 2; L74): a plate's chips took the plate's own ink, so the Guard shield (the
  // shell's BlockShield, filled with the chip's ink) was the plate's colour, and "10 123/123" read as one number.
  it("draws Guard's shield apart from its plate, its number readable on it", () => {
    const vars = skinVars(voxel);
    const resolve = (v: string): string => {
      const ref = /^var\((--[a-z0-9-]+)\)$/.exec(v);
      return ref === null ? v : resolve(vars[ref[1]!] ?? "");
    };
    const inks = PLATE_INKS as Readonly<Record<string, string>>;
    const shield = resolve(inks["--chip"]!);
    const number = resolve(inks["--on-chip"]!);
    expect(ratio(shield, voxel.tokens.plate.fill), `the shield ${shield} on the plate ${voxel.tokens.plate.fill}`).toBeGreaterThanOrEqual(3);
    expect(ratio(number, shield), `Guard's number ${number} on its shield ${shield}`).toBeGreaterThanOrEqual(4.5);
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-first-timer F3, looker-screen 4 and 14, looker-rules 7): a display face whose
  // capitals rise past its ascent lost their tops in a box one line high. The rounded face's line box holds them, centred.
  it("draws its display in the rounded face, its capitals inside a line box one size high, centred", () => {
    expect(voxel.fonts.faces.display.startsWith(`"${ROUND.family}"`)).toBe(true);
    const baseline = ROUND.ascent + (1 - ROUND.ascent - ROUND.descent) / 2;
    expect(baseline - ROUND.cap).toBeGreaterThanOrEqual(0.05);
    expect(Math.abs(baseline - ROUND.cap / 2 - 0.5)).toBeLessThanOrEqual(0.03);
    expect(voxel.fonts.faces.body.startsWith(`"${SANS.family}"`)).toBe(true);
  });

  // 2026-12-22: a card's rules were printed in one face in the hand and in another at a reward, where a button's letters took them.
  it("prints a card's rules in the rounded face, on a button and off it", () => {
    expect(voxel.fonts.faces.card).toBe(voxel.fonts.faces.display);
  });
});

describe("the packet", () => {
  // LN31 (1): the art catalog finds a style's packet by the manifest's `art.style`, and the packet is in its one format.
  // G1 (2026-12-11): the cast stage copies the style stage's packet into the graphics lane, where the catalog reads it
  // first, and gives it the stage lines and the plate's closing a place needs, so the art plan counts the places.
  it("is read by the art catalog under the manifest's style", () => {
    const file = packetFile(MANIFEST, STYLE);
    expect(file).toBe(join(MANIFEST.root, "yard", "games", "delve", "style", `packet-${STYLE}.md`));
    const recipe = readPacket(file!, STYLE);
    expect(recipe.id).toBe(STYLE);
    expect(recipe.style("figure", 1, { hero: true, accent: "" }).join(" ")).toMatch(/small cubes/);
    expect(readFileSync(file!, "utf8")).toMatch(/^## 8\. The furniture/m);
    for (const act of [1, 2, 3]) expect(recipe.cleared?.stage(act, false), `Act ${act}`).toMatch(/\w/);
    expect(recipe.style("scenery", 1, { hero: false, accent: "" }).join(" ")).toMatch(/floor of blocks/);
  });
});

describe("the screen list's look (G2)", () => {
  // LN121 (the maintainer, 2026-12-12; ask T7-card-metal): with the shell's rarity frame an uncommon or rare card could
  // never wear its metal. The frame is the game's, and a card's drawer sets it to the card's metal.
  it("strokes every card's frame in the game's ink, and names each tier's metal for it (LN121)", () => {
    expect(voxel.card?.frame).toBe("game");
    TIER_NAMES.forEach((name, tier) => {
      expect((cardFrame(tier) as Record<string, string>)["--card-frame"], name).toBe(`var(--game-metal-${name})`);
      expect(voxel.game[`metal-${name}`], name).toBe(METAL[name]);
    });
    expect(cardFrame(TIER_NAMES.length + 3)).toEqual(cardFrame(TIER_NAMES.length - 1));
    expect(cardFrame(-1)).toEqual(cardFrame(0));
  });

  // The architect's placeholders were one stone block apiece: each is now a picture in the packet's voxel (section 8).
  it("draws each glyph the screen list adds as a picture, in inks of its own beside the keyline", () => {
    for (const name of G2_GLYPHS) {
      const svg = glyphs[name].svg;
      expect(new Set(coloursIn(svg).filter((c) => c !== INK.key.toUpperCase())).size, name).toBeGreaterThanOrEqual(2);
      expect(svg.match(/<(path|rect|circle)\b/g)?.length ?? 0, name).toBeGreaterThanOrEqual(4);
    }
    // the depth is the run's layer cut open; the house has its lit windows; a peek shows the card raised to bluesilver
    for (const ink of RUN.open.slice(0, 2)) expect(glyphs.depth.svg).toContain(ink);
    expect(glyphs.house.svg).toContain(INK.lamp);
    expect(glyphs.peek.svg).toContain(INK.bluesilver);
  });

  it("builds the house by day with timber, copper and lit windows", () => {
    expect(art.picture(HOUSE_ART)).toBeNull();
    const house = art.standIn(HOUSE_ART)({ w: 1440, h: 900 });
    expect(coloursIn(house).filter((c) => !INKS.has(c))).toEqual([]);
    for (const ink of [INK.stone, INK.copper, INK.lamp, INK.oak]) expect(house, ink).toContain(ink);
    expect(house).not.toBe(art.standIn(RUN_ART)({ w: 1440, h: 900 }));
    expect(house).not.toBe(art.standIn("bg/none")({ w: 1440, h: 900 }));
  });

  // Regression (2026-12-23): the first page stands in the cottage's ruin, and the same cottage stood whole and lit behind
  // Wren in every fight of Act 1.
  it("has the cottage in ruins behind Act 1's fights, no window lit", () => {
    const drawn = (what: typeof house) => {
      const r = land(80, 60, 20);
      what(r, -10, 0, 0, 1);
      const rows = r.pixels.flatMap((ink, i) => (ink === "" ? [] : [r.h - Math.floor(i / r.w)]));
      return { lit: r.pixels.filter((ink) => ramp(INK.lamp).includes(ink)).length, top: Math.max(...rows) };
    };
    const [stands, lies] = [drawn(house), drawn(flattened)];
    expect(stands.lit).toBeGreaterThan(0);
    expect(lies.lit).toBe(0);
    expect(lies.top).toBeLessThan(stands.top - 6);
    // Where it stood in the meadow, right of the near lamp, nothing burns.
    const r = room("fell", 247, 91);
    expect(r.pixels.filter((ink, i) => ink === INK.lamp && i % r.w > r.w * 0.31 && i % r.w < r.w * 0.45)).toEqual([]);
  });

  it("models the shopkeepers and surveyor with their own faces and tools", () => {
    const portraits = ["smith", "trader", "surveyor"].map(who => {
      const key = "bust/" + who;
      expect(art.picture(key)).toBeNull();
      const svg = art.standIn(key)({ w: 200, h: 200 });
      expect(svg).toContain('shape-rendering="crispEdges"');
      expect(new Set(coloursIn(svg)).size).toBeGreaterThan(18);
      return svg;
    });
    expect(new Set(portraits).size).toBe(3);
  });

  // Regression (2026-12-22, a fresh player on the hosted game): a keepsake whose id held no word of a short list wore one
  // of fourteen things picked by a hash of the id, so the Cold Chisel was a lit lantern and Hard Hat and Stone Annex shared one.
  it("draws each keepsake of the pack, and each piece of the King's kit, as a thing of its own", () => {
    const drawn = KEEPSAKE_PICTURES.map((id) => art.standIn(keepsakeArt(id))({ w: 96, h: 96 }));
    const undrawn = art.standIn(keepsakeArt("nobody_drew_this"))({ w: 96, h: 96 });
    expect(KEEPSAKE_PICTURES.filter((_, i) => drawn[i] === undrawn)).toEqual([]);
    expect(new Set(drawn).size).toBe(KEEPSAKE_PICTURES.length);
    for (const [i, svg] of drawn.entries()) {
      expect(svg, KEEPSAKE_PICTURES[i]).toMatch(/^<svg [^>]*crispEdges[^>]*>.*<path /s);
      expect(coloursIn(svg).filter((c) => !INKS.has(c)), KEEPSAKE_PICTURES[i]).toEqual([]);
    }
  });

  it("draws each event as a scene of its own", () => {
    const plain = art.standIn("event/nobody_drew_this")({ w: 312, h: 156 });
    const scenes = EVENTS.map((e) => art.standIn(`event/${e.id}`)({ w: 312, h: 156 }));
    expect(EVENTS.filter((_, i) => scenes[i] === plain)).toEqual([]);
    expect(new Set(scenes).size).toBe(EVENTS.length);
  });

  it("composes the home and a piece's fight beside the tagged screens, each from a frame the client names", () => {
    const frames = Object.values(FRAME) as readonly string[];
    for (const [name, id] of Object.entries(PAGES)) {
      expect(frames, name).toContain(id);
      expect(COMPOSED as readonly string[], name).not.toContain(name);
    }
    expect(PAGES["home"]).toBe(FRAME.rest);
    const frame = (id: string, tags: readonly string[] = []): Frame => ({ id, tags, save: {} }) as unknown as Frame;
    const jobs = jobsOf([frame("meadow", ["compose:meadow"]), frame(FRAME.rest), frame(FRAME.bench), frame("intro-1", ["intro-screen:0"])], [], [], null);
    expect(jobs.map((j) => [j.kind, j.name])).toEqual([["screen", "meadow"], ["screen", "home"], ["scene", "intro-1"]]);
    expect(missingPages([frame(FRAME.rest)])).toEqual([`page meadow-piece: the build makes no frame ${FRAME.piece}`]);
  });
});

it("the page's own text floors are the harness's, at every size of its grid", () => {
  expect(TEXT_FLOORS.map(([w, h]) => [w, h])).toEqual(SIZE_GRID.map((s) => [...s]));
  expect(TEXT_FLOORS.map(([, , floor]) => floor)).toEqual(LIMITS["screen.text-floor"].value);
  // And no file of the page takes the harness's targets, 12 KB of a player's first script (2026-12-22).
  const client = join(import.meta.dirname, "..");
  const takes = readdirSync(client, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !/^(?:test|node_modules)\b/.test(f) && /from "[^"]*\/harness\/targets\.ts"/.test(readFileSync(join(client, f), "utf8")));
  expect(takes).toEqual([]);
});
