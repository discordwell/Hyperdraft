// The look unit's tests (T7, 2026-12-09; round 9, 2026-12-11, the voxel): every glyph is drawn; every final the art
// run keeps for the manifest's style is named and loads its own file; every foe of the pack draws its poses as finals or
// as a cube-built stand-in; each place's plate is its fight's backdrop; everything built on the course draws differently
// (LN108); the course, the cut face and the stand-ins draw in the skin's inks alone; the skin reads (its text on its
// fills) and is led by no orange and no near-black (LN9); and the art catalog reads the voxel packet by the manifest's
// style (LN31 (1)). G2 (2026-12-12): each card is framed in its metal (LN121); the six glyphs the screen list adds are
// pictures; the rest's house and every keepsake are served, as finals or stand-ins of their own; and the screens tool
// composes the home and a piece's fight. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/look.test.tsx

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Drawn, Skin } from "../../../../packages/shell/src/game.ts";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { backdropSource } from "../../../../packages/shell/src/stage/backdrop.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { packetFile } from "../../../../tools/art/catalog.ts";
import { readPacket } from "../../../../tools/art/packets.ts";
import { game } from "../../content/index.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { FINAL_ASPECTS, FINAL_NAMES, PLATE, art, cutFace, figureAspect, keepsakeLook, look, ownLook, stage, standInFamily } from "../art.tsx";
import { BAR_INK } from "../bar.tsx";
import { KEEPSAKES } from "../fixtures.ts";
import { glyphs } from "../glyphs.tsx";
import type { BuiltLook, GlyphName, Material, Place } from "../shape.tsx";
import { COMPOSED, FRAME, GLYPHS, HOUSE_ART, INTRO_PANELS, RUN_ART, keepsakeArt, panelKey } from "../shape.tsx";
import { GROUND, INK, METAL, ROUND, RUN, SANS, cardFrame, skins, voxel } from "../skin.tsx";
import { PLATE_INKS } from "../fight.tsx";
import { skinVars } from "../../../../packages/shell/src/theme/css.ts";
import type { Frame } from "../../../../packages/shell/gfx/frames.ts";
import { PAGES, jobsOf, missingPages } from "../../art/screens.ts";

/** The file a URL of the client's names, as vitest serves it: a file URL, or vite's `/@fs/` path. */
function fileOf(url: string): string {
  if (url.startsWith("/@fs/")) return decodeURIComponent(url.slice("/@fs".length).split("?")[0]!);
  return decodeURIComponent(new URL(url).pathname);
}

const MANIFEST = readManifest("delve");
const STYLE = MANIFEST.art?.style ?? "";
/** The art run's folder of the kept style, as the manifest names it. */
const FINAL_DIR = join(MANIFEST.root, MANIFEST.art?.run ?? "", "final", STYLE);

const PLACES: readonly Place[] = ["fell", "salt", "hall"];
const STAND_IN_BOX = { w: 240, h: 480 } as const;
const ENEMIES = Object.keys(game.content.enemies);
/**
 * A4 (2026-12-18): the kinds the acts added, which stand in from their own inks until G3 paints them (the art handoff's
 * change list, `pnpm art:handoff --game delve`). A kind painted is taken off the list, which the test below asks.
 */
const AWAITING_PAINT: ReadonlySet<string> = new Set(
  ["pebble", "ringstone", "dam", "delver", "gnawer", "hod", "climber", "foreman", "hound", "hornblower", "thief", "bearer", "hallminer"].map((k) => `delve_${k}`),
);
const BUILT: readonly BuiltLook[] = ["wall", "wall-flat", "lamp", "light-room", "temper", "lode", "spike", "stands"];
const MATERIALS: readonly Material[] = [...TIER_NAMES, "lampstone"];
/**
 * Keepsakes by ids a later stage may give them: the kit's four things as kit.ts words them, the built relics, and the
 * road and the noise each of synthesis 7.1's drafts lifts.
 */
const KEEPSAKE_SAMPLES: readonly string[] = ["delve_bucket", "delve_horn", "delve_sack", "delve_shield", "keystone", "delve_first_cairn", "delve_first_wall", "delve_worked_edge", "delve_quiet_spike", "delve_far_rim"];
/** The glyphs G2 adds (shape.tsx `GLYPHS`): the run bar's depth, the statistics, a hint, the house, the kit, a peek. */
const G2_GLYPHS: readonly GlyphName[] = ["depth", "stats", "hint", "house", "kit", "peek"];

/** Every ink the skin names. */
const INKS = new Set(
  [...Object.values(INK), ...Object.values(METAL), ...Object.values(GROUND).flatMap((g) => [g.sky, g.skyLow, g.far, g.top, g.course, g.lip, g.under, ...g.strata.map(([ink]) => ink)]), ...Object.values(RUN).flatMap((v) => (typeof v === "string" ? [v] : [...v]))].map((c) => c.toUpperCase()),
);
const coloursIn = (svg: string): string[] => [...svg.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase());

// ---- colour, as the art check measures it (tools/art/check/measure.py) -------------------------------------------

type RGB = readonly [number, number, number];
const rgbOf = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as RGB;

function lab(hex: string): { readonly L: number; readonly C: number } {
  const [r, g, b] = rgbOf(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as unknown as RGB;
  const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
  const f = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116));
  const a = 500 * (f[0]! - f[1]!);
  const bb = 200 * (f[1]! - f[2]!);
  return { L: 116 * f[1]! - 16, C: Math.hypot(a, bb) };
}

/** HSV hue in degrees: the measure puts a saturated colour into its band by it. */
function hue(hex: string): number {
  const [r, g, b] = rgbOf(hex);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Saturated (C* 20 or more, L* 20 or more) and in the red or orange band (hue 345 to 45). */
const redOrOrange = (hex: string): boolean => {
  const { L, C } = lab(hex);
  const h = hue(hex);
  return C >= 20 && L >= 20 && (h >= 345 || h < 45);
};
const nearBlack = (hex: string): boolean => lab(hex).L < 20;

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
function leads(s: Skin): readonly string[] {
  const t = s.tokens;
  return [t.ink, t.paper, t.ground, t.button.fill, t.tip.fill, t.chip.fill, t.plate.fill, t.card.fill, t.card.back.fill, t.hot.fill, ...Object.entries(s.game).flatMap(([k, v]) => (k.startsWith("ink-") ? [] : [v]))];
}

const draw = (d: Drawn, w = 120, h = 120): string => d({ w, h });
/** The picture the shell's stage draws for a backdrop key, as `backdropSource` reads it, or null for a drawing. */
const drawnOf = (key: string): string | null => {
  const s = backdropSource(stage, art, key, { w: 1440, h: 520 });
  return s.kind === "picture" ? s.url : null;
};

// ---- the tests ----------------------------------------------------------------------------------------------------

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
    for (const name of ["hit", "guard", "rise", "ravenous", "reach", "batter", "rime", "snap", "arrive", "flee", "act", "unread", "waits", "front", "lit", "dark", "night", "stone", "lost", "void"] as const)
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

  it("names every final the art run keeps, and each name draws its own file (G4.wire.md, screen.wired)", () => {
    const kept = readdirSync(FINAL_DIR).filter((f) => /\.(png|webp|jpe?g)$/i.test(f)).map((f) => f.replace(/\.[^.]+$/, ""));
    expect([...FINAL_NAMES].sort()).toEqual(kept.sort());
    for (const name of FINAL_NAMES) {
      const call = callOf(name, art.hero ?? null);
      expect(call, name).not.toBeNull();
      const url = call!.kind === "figure" ? art.figure(call!.art, call!.pose) : art.picture(call!.key);
      expect(url, name).not.toBeNull();
      expect(loadsFinal(url!, name), `${name} loads ${url}`).toBe(true);
      expect(fileOf(url!), name).toBe(join(FINAL_DIR, `${name}.webp`));
    }
  });

  it("stands each fight on its place's plate, and the run page on the run's layer", () => {
    for (const p of PLACES) {
      // Through the shell's own reading (T7 r9 integrator, 2026-12-11: the stage table handed the shell a URL where it
      // reads a key, so every fight drew the missing picture's box while this read the URL and passed).
      const url = drawnOf(look.backdrop(p));
      expect(url, p).not.toBeNull();
      expect(loadsFinal(url!, PLATE[p]), p).toBe(true);
    }
    expect(new Set(PLACES.map((p) => look.backdrop(p))).size).toBe(3);
    expect(loadsFinal(art.picture(RUN_ART)!, "bg.run.section")).toBe(true);
  });

  it("serves each intro picture, as a final or as its stand-in in the packet's palette", () => {
    for (const id of INTRO_PANELS) {
      const key = panelKey(id);
      const url = art.picture(key);
      if (url !== null) expect(loadsFinal(url, `panel.${id}`), id).toBe(true);
      else {
        const svg = art.standIn(key)({ w: 800, h: 450 });
        expect(svg, id).toMatch(/^<svg /);
        expect(coloursIn(svg).filter((c) => !INKS.has(c)), id).toEqual([]);
      }
    }
    // the night's stand-in holds the crag climbing out; the morning's does not
    expect(art.standIn("panel/intro_night")({ w: 800, h: 450 })).not.toBe(art.standIn("panel/intro_dusk")({ w: 800, h: 450 }));
  });

  it("gives a card the picture the art run has for it, and none for a card it lacks", () => {
    const cards = Object.keys(game.content.cards);
    const pictured = cards.filter((c) => look.cardArt(c) !== null);
    expect(pictured.sort()).toEqual(FINAL_NAMES.filter((n) => n.startsWith("card.")).map((n) => n.slice("card.".length)).filter((c) => cards.includes(c)).sort());
    expect(pictured.length).toBeGreaterThan(0);
    for (const c of pictured) expect(loadsFinal(art.picture(look.cardArt(c)!)!, `card.${c}`), c).toBe(true);
  });
});

describe("the figures", () => {
  // The fight sizes a foe by how wide its idle stands (table.tsx fightLayout): a kept figure with no measured aspect
  // stands as its stand-in would (T7 integrator, 2026-12-09).
  it("has a measured aspect for every kept figure's idle", () => {
    const kept = FINAL_NAMES.flatMap((n) => /^char\.(.+)\.idle$/.exec(n)?.slice(1, 2) ?? []);
    expect(kept.length).toBeGreaterThan(0);
    for (const id of kept) expect(FINAL_ASPECTS[id], id).toBeGreaterThan(0);
    expect(figureAspect("hero")).toBe(FINAL_ASPECTS["player"]);
  });

  // T7 r11 fixer, 2026-12-11 (looker-first-timer F1; LN48: the figures are voxel-built): Act 1's Digger, Risen Stone
  // and Woken Bear stood as flat stand-ins beside the voxel cast in the act the owner plays first. Every foe Act 1 deals
  // is built, its idle, attack and hit each a final; the later acts' stand-ins are the art run's (G1, G3).
  it("draws every foe of Act 1 from its built model, idle, attack and hit", () => {
    const act1 = new Set(Object.values(game.content.cases).filter((c) => c.act === 1).flatMap((c) => c.enemies.map((e) => e.enemy as string)));
    expect(act1.size).toBeGreaterThan(0);
    for (const id of act1) if (!AWAITING_PAINT.has(id)) for (const pose of ["idle", "attack", "hit"]) expect(art.figure(look.figureArt(id), pose), `${id} ${pose}`).not.toBeNull();
  });

  // G1 (2026-12-11; LN22: the whole cast and every boss painted ahead): no foe of any act stands in. Each is built in
  // every pose the game's pose plan asks of it, a boss with its contact frame, and each is drawn from its final. A4: but
  // the kinds the acts added, until G3 paints them.
  it("draws every foe of every act from its built model, in each pose its plan asks", () => {
    for (const id of ENEMIES) {
      if (AWAITING_PAINT.has(id)) continue;
      const key = look.figureArt(id);
      const role = game.content.enemies[id as keyof typeof game.content.enemies]!.role;
      const poses = ["idle", "attack", "hit", "recover", "defeat", ...(role === "boss" ? ["contact"] : [])];
      for (const pose of poses) expect(art.figure(key, pose), `${id} ${pose}`).not.toBeNull();
    }
  });

  it("stands each kind the acts added in from its own inks, never a look by its key's hash, until G3 paints it", () => {
    for (const id of AWAITING_PAINT) {
      expect(ENEMIES, id).toContain(id);
      expect(ownLook(id), id).toBe(true);
      expect(art.figure(look.figureArt(id), "idle"), `${id} is painted: take it off AWAITING_PAINT`).toBeNull();
    }
  });

  it("draws every foe of the pack idle first, with its attack and its hit, each as a final or a stand-in", () => {
    for (const id of ENEMIES) {
      const key = look.figureArt(id);
      const poses = stage.poses(key);
      expect(poses[0], id).toBe("idle");
      for (const p of ["attack", "hit"]) expect(poses, id).toContain(p);
      for (const pose of poses) {
        const url = art.figure(key, pose);
        if (url !== null) expect(loadsFinal(url, `char.${id}.${pose}`), `${id} ${pose}`).toBe(true);
        else expect(art.standIn(key)(STAND_IN_BOX), `${id} ${pose}`).toMatch(/^<svg [^>]*width="240" height="480"[^>]*>.*<rect /s);
      }
    }
  });

  // Packet section 9: every pose the style built is played, a contact frame only where one was built.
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
      expect(svg, id).toMatch(/<rect /);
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
    }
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
      ...[...ENEMIES.map((id) => look.figureArt(id)), "hero", "card/delve_brace", RUN_ART, HOUSE_ART, "relic/anything", ...KEEPSAKE_SAMPLES.map(keepsakeArt), ...INTRO_PANELS.map(panelKey)].map((k) => art.standIn(k)(STAND_IN_BOX)),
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

  it("is led by no orange and no near-black, and no ink is near-black or red or orange at strong colour (LN9)", () => {
    for (const s of skins.skins) expect(leads(s).filter((c) => redOrOrange(c) || nearBlack(c)), s.id).toEqual([]);
    expect([...INKS].filter(nearBlack)).toEqual([]);
    expect([...INKS].filter(redOrOrange)).toEqual([]);
  });

  it("finds a near-black or an orange planted in the skin's lead", () => {
    // Written as numbers: a colour literal outside a skin file is the colour lint's to refuse, a test's too.
    const hex = (...c: readonly number[]): string => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    const ember = hex(200, 100, 30);
    const soot = hex(22, 24, 29);
    const planted = { ...voxel, tokens: { ...voxel.tokens, ground: ember, ink: soot } };
    expect(leads(planted).filter((c) => redOrOrange(c) || nearBlack(c))).toEqual([soot, ember]);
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

  it("serves the rest's picture, the house by day, from its final, and stands in for it with the house", () => {
    const url = art.picture(HOUSE_ART);
    expect(url).not.toBeNull();
    expect(loadsFinal(url!, "bg.home.day")).toBe(true);
    expect(fileOf(url!)).toBe(join(FINAL_DIR, "bg.home.day.webp"));
    const house = art.standIn(HOUSE_ART)({ w: 1440, h: 900 });
    expect(coloursIn(house).filter((c) => !INKS.has(c))).toEqual([]);
    for (const ink of [INK.stone, INK.dress, INK.lamp, INK.turf]) expect(house, ink).toContain(ink);
    expect(house).not.toBe(art.standIn(RUN_ART)({ w: 1440, h: 900 }));
    expect(house).not.toBe(art.standIn("bg/none")({ w: 1440, h: 900 }));
  });

  it("serves each built relic under its keepsake's key", () => {
    const relics = FINAL_NAMES.filter((n) => n.startsWith("relic."));
    expect(relics.length).toBeGreaterThan(0);
    for (const name of relics) expect(loadsFinal(art.picture(keepsakeArt(name.slice("relic.".length)))!, name), name).toBe(true);
  });

  // The fixture's keepsakes (fixtures.ts) and every keepsake a stage writes before its picture is built: five on the
  // run bar were five copies of one keystone.
  it("stands in for each keepsake with no final as an object of its own, in the skin's inks", () => {
    for (const ids of [KEEPSAKES as readonly string[], KEEPSAKE_SAMPLES]) {
      const missing = ids.filter((id) => art.picture(keepsakeArt(id)) === null);
      const looks = missing.map((id) => keepsakeLook(keepsakeArt(id)));
      expect(new Set(looks).size, `${missing.join(", ")}: ${looks.join(", ")}`).toBe(missing.length);
      for (const id of missing) {
        const svg = art.standIn(keepsakeArt(id))({ w: 96, h: 96 });
        expect(svg, id).toMatch(/^<svg [^>]*>.*<rect /s);
        expect(coloursIn(svg).filter((c) => !INKS.has(c)), id).toEqual([]);
      }
    }
    expect(["delve_bucket", "delve_horn", "delve_sack", "delve_shield"].map((id) => keepsakeLook(keepsakeArt(id)))).toEqual(["bucket", "horn", "sack", "shield"]);
    expect(art.standIn(keepsakeArt("anything"))({ w: 96, h: 96 })).toBe(art.standIn(keepsakeArt("anything"))({ w: 96, h: 96 }));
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
