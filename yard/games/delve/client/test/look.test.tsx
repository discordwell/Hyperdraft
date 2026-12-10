// The look unit's tests (T7, 2026-12-09): every glyph is drawn; every final the art run keeps is named and loads its own
// file; every foe of the pack draws its poses as a final or as a silhouette that is no box-built figure (LN9); each
// place's room and the course's parts draw in the skin's inks alone; and the skin reads (its text on its fills) and is
// led by no orange and no near-black (LN9). Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/look.test.tsx

import { describe, expect, it } from "vitest";
import type { Drawn, Skin } from "../../../../packages/shell/src/game.ts";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { game } from "../../content/index.ts";
import { FINAL_ASPECTS, FINAL_NAMES, art, look, materialOfMetal, stage, standInFamily } from "../art.tsx";
import { glyphs } from "../glyphs.tsx";
import type { BuiltLook, Material, Place } from "../shape.tsx";
import { GLYPHS } from "../shape.tsx";
import { GROUND, GROUND_MORE, INK, SANS, SLAB, print, skins } from "../skin.tsx";
import { BAR_INK } from "../bar.tsx";

/** Node's fs, read without node's types (the client's project has none): only what this test asks of it. */
type Fs = { existsSync(path: string): boolean; readdirSync(path: string): string[] };
const fs = (globalThis as unknown as { process: { getBuiltinModule(id: "node:fs"): Fs } }).process.getBuiltinModule("node:fs");

/** The file a URL of the client's names, as vitest serves it: a file URL, or vite's `/@fs/` path. */
function fileOf(url: string): string {
  if (url.startsWith("/@fs/")) return decodeURIComponent(url.slice("/@fs".length));
  return decodeURIComponent(new URL(url).pathname);
}

/** The art run's folder of the kept style, from the folder a final is served from. */
const FINAL_DIR = fileOf(art.figure("hero", "idle")!).replace(/\/[^/]+$/, "");

const PLACES: readonly Place[] = ["fell", "salt", "hall"];
const STAND_IN_BOX = { w: 240, h: 480 } as const;
const ENEMIES = Object.keys(game.content.enemies);

/** Every ink the skin names. */
const INKS = new Set([...Object.values(INK), ...Object.values(GROUND).flatMap((g) => Object.values(g).flatMap((l) => Object.values(l))), ...Object.values(GROUND_MORE).flatMap((v) => (typeof v === "string" ? [v] : Object.values(v)))].map((c) => c.toUpperCase()));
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
  });

  it("says Guard for Block, as every screen of this game does (LN32 (3))", () => {
    expect(glyphs.guard.title).toBe("Guard");
    expect(Object.values(glyphs).map((g) => g.title)).not.toContain("Block");
  });

  // T7 r1 fixer, 2026-12-09 (the verifier's finding 6): the front mark was a bar and a chevron in the keyline's colour
  // alone, and beside three more marks over every foe on the Fell it read as the letter K. A mark drawn only in the
  // keyline is a letter's shape; each takes an ink of the print beside it.
  it("draws each of a foe's marks with an ink of its own beside the keyline, so none reads as a letter", () => {
    for (const name of ["front", "lit", "dark", "night", "snap"] as const) expect(coloursIn(glyphs[name].svg).filter((c) => INKS.has(c)).length, name).toBeGreaterThan(0);
  });
});

describe("the finals", () => {
  it("names every final the art run keeps, and each name draws its own file (G4.wire.md, screen.wired)", () => {
    const kept = fs.readdirSync(FINAL_DIR).filter((f) => /\.(png|webp|jpe?g)$/i.test(f)).map((f) => f.replace(/\.[^.]+$/, ""));
    expect([...FINAL_NAMES].sort()).toEqual(kept.sort());
    for (const name of FINAL_NAMES) {
      const call = callOf(name, art.hero ?? null);
      expect(call, name).not.toBeNull();
      const url = call!.kind === "figure" ? art.figure(call!.art, call!.pose) : art.picture(call!.key);
      expect(url, name).not.toBeNull();
      expect(loadsFinal(url!, name), `${name} loads ${url}`).toBe(true);
      expect(fs.existsSync(fileOf(url!)), name).toBe(true);
    }
  });

  it("draws the style stage's figures under the content ids they are", () => {
    for (const [content, fin] of [["delve_stone", "risen_stone"], ["delve_eel", "salt_eel"], ["delve_hungry", "heat_hungry"], ["delve_stowe", "villain"]] as const) {
      for (const pose of stage.poses(look.figureArt(content))) expect(loadsFinal(art.figure(look.figureArt(content), pose) ?? "", `char.${fin}.${pose}`), `${content} ${pose}`).toBe(true);
    }
    expect(stage.poses("hero")).toEqual(["idle", "attack", "contact", "hit"]);
    expect(stage.poses(look.figureArt("delve_stowe"))).toEqual(["idle", "attack", "contact", "hit"]);
  });

  it("gives a card the picture the art run has for it, and none for a card it lacks", () => {
    const cards = Object.keys(game.content.cards);
    const pictured = cards.filter((c) => look.cardArt(c) !== null);
    expect(pictured.sort()).toEqual(["delve_chisel", "delve_lamp", "delve_pick", "delve_wall"]);
    for (const c of pictured) expect(fs.existsSync(fileOf(art.picture(look.cardArt(c)!)!)), c).toBe(true);
  });
});

describe("the figures", () => {
  // The fight sizes a foe by how wide its idle stands (table.tsx fightLayout): a kept figure with no measured aspect
  // would stand at a guess (T7 integrator, 2026-12-09).
  it("has a measured aspect for every kept figure's idle", () => {
    const kept = FINAL_NAMES.flatMap((n) => /^char\.(.+)\.idle$/.exec(n)?.slice(1, 2) ?? []);
    expect(kept.length).toBeGreaterThan(0);
    for (const id of kept) expect(FINAL_ASPECTS[id], id).toBeGreaterThan(0);
  });

  it("draws every foe of the pack in idle, attack and hit, each as a final or a stand-in, idle first", () => {
    for (const id of ENEMIES) {
      const key = look.figureArt(id);
      const poses = stage.poses(key);
      expect(poses[0], id).toBe("idle");
      for (const p of ["attack", "hit"]) expect(poses, id).toContain(p);
      for (const pose of poses) {
        const url = art.figure(key, pose);
        if (url !== null) expect(fs.existsSync(fileOf(url)), `${id} ${pose}`).toBe(true);
        else expect(art.standIn(key)(STAND_IN_BOX), `${id} ${pose}`).toMatch(/^<svg [^>]*width="240" height="480"[^>]*>.*<path /s);
      }
    }
  });

  it("stands in for a figure with an organic silhouette, never one built from boxes (LN9)", () => {
    const drawings = [...ENEMIES.map((id) => look.figureArt(id)), "hero"].map((key) => [key, art.standIn(key)(STAND_IN_BOX)] as const);
    for (const [key, svg] of drawings) {
      expect(svg, key).not.toMatch(/<rect\b/);
      expect(svg, key).toMatch(/d="M[^"]*[CQA]/);
    }
    expect(new Set(drawings.map(([, s]) => s)).size).toBe(drawings.length);
    expect(art.standIn("enemy/delve_wolf")(STAND_IN_BOX)).toBe(art.standIn("enemy/delve_wolf")(STAND_IN_BOX));
  });

  it("takes each foe down as its kind goes: stone again, a person's print lifting, a beast's ink (packet section 8)", () => {
    const defeat = (id: string) => stage.looks(look.figureArt(id)).defeat;
    expect(["delve_stone", "delve_tor"].map(defeat)).toEqual(["stone", "stone"]);
    expect(["delve_noonman", "delve_watch", "delve_maren", "delve_household", "delve_tender", "delve_stowe"].map(defeat)).toEqual(Array(6).fill("split"));
    expect(["delve_wolf", "delve_bear", "delve_eel", "delve_serpent", "delve_hungry"].map(defeat)).toEqual(Array(5).fill("ink"));
    expect(stage.looks("hero")).toEqual({ hit: "flash", defeat: "split" });
  });
});

describe("the drawings made in code", () => {
  it("draws each place's room in its own inks, the same for a size every time", () => {
    const rooms = PLACES.map((p) => stage.backdrop(look.backdrop(p)));
    for (const r of rooms) expect("drawn" in r).toBe(true);
    const at = (i: number, w: number, h: number): string => (rooms[i] as { drawn: Drawn }).drawn({ w, h });
    expect(at(0, 1440, 520)).toBe(at(0, 1440, 520));
    expect(new Set(PLACES.map((_, i) => at(i, 1024, 420))).size).toBe(3);
    expect(at(0, 1440, 520)).toContain(INK.night);
    expect(at(1, 1440, 520)).toContain(INK.brineRing);
    expect(at(2, 1440, 520)).toContain(INK.sun);
  });

  it("draws every block, built thing and ring of the course, and every stand-in and glyph, in the skin's inks alone", () => {
    const materials: readonly Material[] = ["slate", "salt", "stone", "lampstone", "bluesilver", "salt-iron", "gem-rock", "roots-metal"];
    const built: readonly BuiltLook[] = ["wall", "wall-flat", "lamp", "spike", "stands"];
    const drawn: string[] = [
      ...PLACES.flatMap((p) => [...materials.map((m) => draw(look.block({ place: p, face: m, frozen: false }))), draw(look.block({ place: p, face: null, frozen: true })), ...built.map((b) => draw(look.built(b, p))), draw(look.rings(2, 4, p))]),
      ...PLACES.map((p) => (stage.backdrop(look.backdrop(p)) as { drawn: Drawn }).drawn({ w: 1024, h: 420 })),
      ...[...ENEMIES.map((id) => look.figureArt(id)), "hero", "card/delve_brace"].map((k) => art.standIn(k)(STAND_IN_BOX)),
      ...Object.values(glyphs).map((g) => g.svg),
    ];
    const strays = [...new Set(drawn.flatMap(coloursIn))].filter((c) => !INKS.has(c));
    expect(strays).toEqual([]);
  });

  it("shows the noise toward its next mark as rings, the rung ones in rose, never a number", () => {
    const svg = draw(look.rings(2, 5, "fell"));
    expect(svg.match(/<path /g)?.length).toBe(5);
    expect(svg.split(INK.rose).length - 1).toBe(2);
    expect(svg).not.toMatch(/<text/);
  });

  it("reads a seam's metal by its block and frost on a frozen block", () => {
    expect([2, 3, 4].map(materialOfMetal)).toEqual(["bluesilver", "salt-iron", "roots-metal"]);
    expect(draw(look.block({ place: "fell", face: "bluesilver", frozen: false }))).toContain(INK.azure);
    expect(draw(look.block({ place: "salt", face: "salt-iron", frozen: false }))).toContain(INK.rose);
    expect(draw(look.block({ place: "fell", face: null, frozen: true }))).toContain(INK.frost);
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
  it("draws a plate on the night band with no box: its fill, its frame and its trough are within an edge step of the band", () => {
    const t = print.tokens;
    expect(Math.abs(luma(t.plate.fill) - luma(t.ground))).toBeLessThan(EDGE_STEP);
    expect(t.plate.frame).toBe(t.plate.fill);
    expect(t.plate.back).toBe(t.plate.fill);
    expect(Math.abs(luma(t.plate.trough) - luma(t.plate.fill))).toBeLessThan(EDGE_STEP);
  });

  // T7 r7 fixer, 2026-12-10 (looker-screen 1): the run bar in the keyline's strong blue was the largest share of the
  // Noon Hall boss screen's blue, which held 3.56 to 3.79 hues against the least of 3.83.
  it("draws the run bar in the hand band's muted night, which the hue count does not read as blue", () => {
    expect(BAR_INK).toBe("var(--game-band)");
    expect(lab(print.game["band"]!).C).toBeLessThan(20);
    expect(lab(print.tokens.ink).C).toBeGreaterThanOrEqual(20);
  });
});

describe("the skin", () => {
  it("is the print, and its text reads on every fill the tokens allow", () => {
    expect(skins.skins.map((s) => s.id)).toEqual(["print"]);
    expect(contrastFaults(print)).toEqual([]);
  });

  it("is led by no orange and no near-black: no ink is near-black, and none is red or orange but the sun's (LN9)", () => {
    for (const s of skins.skins) expect(leads(s).filter((c) => redOrOrange(c) || nearBlack(c)), s.id).toEqual([]);
    expect([...INKS].filter(nearBlack)).toEqual([]);
    expect([...INKS].filter((c) => redOrOrange(c) && c !== INK.sun && c !== INK.sunRing)).toEqual([]);
    expect(redOrOrange(INK.sun)).toBe(true);
  });

  // T7 r1 p1 fixer, 2026-12-09 (looker-first-timer F3, looker-screen 4 and 14, looker-rules 7): Rockwell's capitals rise
  // past its ascent, so a card's title in a box one line high lost their tops, and a button's word sat high. The display
  // face is the slab with a line box that holds its capitals, centred.
  it("draws its display in a face whose capitals stand inside a line box one size high, centred", () => {
    expect(print.fonts.faces.display.startsWith(`"${SLAB.family}"`)).toBe(true);
    // In a box one size high the baseline stands at the ascent plus half of what the face's box leaves over.
    const baseline = SLAB.ascent + (1 - SLAB.ascent - SLAB.descent) / 2;
    expect(baseline - SLAB.cap).toBeGreaterThanOrEqual(0.05);
    expect(Math.abs(baseline - SLAB.cap / 2 - 0.5)).toBeLessThanOrEqual(0.03);
  });

  // T7 r2 fixer, 2026-12-09 (looker-screen 5): Gill Sans kerns a space after a full stop shut before W, T and Y, so the
  // intro read "You'reWren.Where". The words' face takes every glyph from Gill Sans but the space, which comes from the
  // next face of the list as a run of its own, so no kerning pair reaches it.
  it("draws its words in a face whose spaces no kerning pair closes", () => {
    expect(print.fonts.faces.body.startsWith(`"${SANS.family}", "Gill Sans"`)).toBe(true);
    const ranges = SANS.range.split(",").map((r) => r.trim().replace(/^U\+/, "").split("-").map((h) => Number.parseInt(h, 16)));
    const covers = (cp: number) => ranges.some(([a, b]) => cp >= a! && cp <= (b ?? a!));
    for (const space of [0x20, 0xa0]) expect(covers(space), space.toString(16)).toBe(false);
    for (const ch of "Wren.'TY,?0") expect(covers(ch.codePointAt(0)!), ch).toBe(true);
  });

  // T7 r2 fixer, 2026-12-09 (looker-rules 10, looker-first-timer F6; LN9: no creature built from boxes): the Woken Bear's
  // stand-in was the wolf's beast at heft 1, a slab on straight legs with a long tail and a pointed ear, read as a horse.
  it("draws the bear's stand-in as a bear of its own, not the wolf's beast", () => {
    expect(standInFamily("enemy/delve_bear")).toBe("bear");
    expect(standInFamily("enemy/delve_wolf")).toBe("beast");
    expect(art.standIn("enemy/delve_bear")({ w: 160, h: 130 })).not.toBe(art.standIn("enemy/delve_wolf")({ w: 160, h: 130 }));
  });

  it("finds a near-black or an orange planted in the skin's lead", () => {
    // Written as numbers: a colour literal outside a skin file is the colour lint's to refuse, a test's too.
    const hex = (...c: readonly number[]): string => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    const ember = hex(200, 100, 30);
    const soot = hex(22, 24, 29);
    const planted = { ...print, tokens: { ...print.tokens, ground: ember, ink: soot } };
    expect(leads(planted).filter((c) => redOrOrange(c) || nearBlack(c))).toEqual([soot, ember]);
  });
});
