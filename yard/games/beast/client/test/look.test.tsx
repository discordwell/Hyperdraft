// The look unit's tests (T7, 2026-12-11; round 10 on the cage, 2026-12-15): every glyph is drawn, in the skin's inks;
// every final the art run keeps is named and loads its own file, and every final the art tables name is on disk; every
// thing of the pack draws idle, attack, hit and defeat as a final or as a stand-in that is no figure of boxes, and a
// painted thing never swaps to a drawing for a pose it lacks; the fallen lie on the floor, in code on the 2D stage and
// laid flat in the 3D cast, and the tables list them and every fight's damaged room for the 3D redo; the drawings made
// in code (a place, the plan, the host's face, the open cage, the shut cell, his tally) draw in the skin's inks; the plan
// numbers the rows the map draws; and the skin reads (its text on its fills), with no lead ink red, orange or
// near-black, and the guards' red pencil on the Hard room's mark alone. G2 (2026-12-17): what the later acts name with no
// picture of their own stands in on the nearest picture the game has (LN200), and Cell Nine shows who moved in. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/look.test.tsx

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import * as core from "../../../../packages/core/src/index.ts";
import type { Drawn, Skin } from "../../../../packages/shell/src/game.ts";
import { callOf, fileOfUrl, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { mapLayout } from "../../../../packages/shell/src/ui/RunMap.tsx";
import { SHADOW_ALPHA } from "../../../../packages/shell/src/stage/light.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { REDO_ONLY, art as tables } from "../../art/tables.ts";
import { game } from "../../content/index.ts";
import { PIECES } from "../../content/fights.ts";
import { PREFIX, THING_KEYS } from "../../content/keys.ts";
import { ACT_PLATE, CROWD, FINAL_NAMES, NINE_CROWD, PLATE, PLAN_ROWS, ROLE_ART, ROOMS, art, figureReach, figureScale, groundOf, look, planRowY, sceneOf, smudgeIn, stage, standIns, standInFamily } from "../art.tsx";
import { story } from "../../bible/story.ts";
import { glyphs } from "../glyphs.tsx";
import type { FallenRole } from "../shape.tsx";
import { ART, GLYPHS, HERO_ART, THING_ART } from "../shape.tsx";
import { CHALK, PALETTE, TAG_HOLES, gloss, skins, speakerSvg } from "../skin.tsx";
import { DRESS, INKS as INKS_DRESS } from "../dress.tsx";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { makeCast } from "../skin/cast.ts";
import { DIRECTOR, SMUDGE } from "../skin/names.ts";
import { CAST_REACH } from "../skin/reach.ts";
import { BOSSES_LATER, gameAt } from "../acts.ts";
import { cast } from "../skin/theatre.tsx";
import { DOORMAN_DRAWN } from "../skin/after_you.ts";

/** The file a URL of the client's names, as vitest serves it: vite's `/@fs/` path, a file URL, or a path under the root. */
function fileOf(url: string): string {
  if (url.startsWith("/@fs/")) return decodeURIComponent(url.slice("/@fs".length).split("?")[0]!);
  if (url.startsWith("file:")) return decodeURIComponent(new URL(url).pathname);
  return join(import.meta.dirname, "..", decodeURIComponent(url.split("?")[0]!));
}

/** The art run's folder of the kept style. */
const FINAL_DIR = join(import.meta.dirname, "../../../../../art-runs/yard-beast/final/gloss");
const KEPT = readdirSync(FINAL_DIR).filter((f) => /\.(png|webp)$/i.test(f)).map((f) => f.replace(/\.[^.]+$/, ""));

const STAND_IN_BOX = { w: 240, h: 480 } as const;
const THINGS = THING_KEYS.map((k) => `beast_${k}`);
const ROLES: readonly FallenRole[] = ["dclass", "scientist", "soldier"];
const INKS = new Set(Object.values(PALETTE).map((c) => c.toUpperCase()));
const coloursIn = (svg: string): string[] => [...svg.matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase());
const draw = (d: Drawn, w = 120, h = 120): string => d({ w, h });

// ---- colour, as the art check measures it (tools/art/check/measure.py) -------------------------------------------------

type RGB = readonly [number, number, number];
const rgbOf = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as RGB;

function lab(hex: string): { readonly L: number; readonly C: number } {
  const [r, g, b] = rgbOf(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as unknown as RGB;
  const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * b, (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883];
  const f = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116));
  return { L: 116 * f[1]! - 16, C: Math.hypot(500 * (f[0]! - f[1]!), 200 * (f[1]! - f[2]!)) };
}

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

// ---- a skin's contrast (packages/shell/test/contrast.test.ts, which a T7 copies for its own skin) -----------------------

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
    ["focus ring on paper", t.focus, t.paper, 3],
    ["caption", t.frame!.caption.text, t.frame!.caption.fill, 4.5],
    ...Object.entries(t.plate.health).map(([k, v]) => [`${k}'s health on its trough`, v, t.plate.trough, 1.5] as [string, string, string, number]),
  ];
  return pairs.flatMap(([what, a, b, least]) => (ratio(a, b) < least ? [`${skin.id} ${what}: ${ratio(a, b).toFixed(2)} < ${least}`] : []));
}

/** The skin's fills a screen is led by: its grounds and every large fill of the shell's parts (not the palette's accents). */
function leads(s: Skin): readonly string[] {
  const t = s.tokens;
  return [t.ink, t.paper, t.ground, t.line, t.button.fill, t.tip.fill, t.chip.fill, t.plate.fill, t.card.fill, t.card.back.fill, t.hot.fill, t.focus, t.stage.flash, t.stage.pool, ...(t.frame === undefined ? [] : [t.frame.page, t.frame.mark, t.frame.trough, t.frame.caption.fill]), ...Object.entries(s.game).flatMap(([k, v]) => (k.startsWith("ink-") ? [] : [v]))];
}

// ---- a 3D rig's extent ---------------------------------------------------------------------------------------------------

/** A rig's box as the stage scales it, one unit a standing figure's height. */
// A skinned mesh is read through the world matrix of its last whole update (three 0.180), so the figure is given one first.
const extentOf = (root: THREE.Object3D): THREE.Box3 => {
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root, true);
};

// ---- the tests ----------------------------------------------------------------------------------------------------------

describe("the glyphs", () => {
  // The cage's calm is in the shape's closed list (LN153: the answer to a thing too scared is shown on the screen).
  const DRAWN = GLYPHS;

  it("draws every glyph the client names, and the calm, each its own picture with a name in words", () => {
    expect(Object.keys(glyphs).sort()).toEqual([...DRAWN].sort());
    for (const name of DRAWN) {
      const g = glyphs[name];
      expect(g.svg, name).toMatch(/<(path|circle)\b/);
      expect(g.title, name).toMatch(/^[A-Z][a-z]+( [A-Za-z]+)*$/);
    }
    const pictures = DRAWN.map((nm) => glyphs[nm].svg);
    expect(new Set(pictures).size).toBe(pictures.length);
    const titles = DRAWN.map((nm) => glyphs[nm].title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("draws every glyph in the current colour and the skin's inks alone", () => {
    const strays = [...new Set(DRAWN.flatMap((nm) => coloursIn(glyphs[nm].svg)))].filter((c) => !INKS.has(c));
    expect(strays).toEqual([]);
  });

  // Packet section 4 rings a Hard room's cross in the guards' red; the packet's "no red on a fight's frame" keeps the red
  // there and nowhere else, so no other glyph, no lead token and no dress ink carries it. The bars short are the Site's
  // hazard yellow, never red (the cage's plate when short).
  it("keeps the guards' red pencil to the Hard room's mark, and draws the bars short in the hazard yellow", () => {
    const red = PALETTE.greaseRed.toUpperCase();
    expect(DRAWN.filter((nm) => coloursIn(glyphs[nm].svg).includes(red))).toEqual(["hard"]);
    expect(Object.values(PALETTE).filter((c) => redOrOrange(c)).map((c) => c.toUpperCase())).toEqual([red]);
    expect(coloursIn(glyphs.short.svg)).toContain(PALETTE.hazard.toUpperCase());
  });

  // His pink is his alone (packet section 1): his chalk, his tallies, his route, the play triangle, the tag on a cage,
  // his thumb, the trophy's ribbon, his pin on the plan, his pick, the prize he hands out, and the heart he hangs on two
  // in one cell, whole or broken (A Cell for Two).
  it("puts his pink on his own things alone", () => {
    const pink = PALETTE.pink.toUpperCase();
    const his = ["days", "runs", "left", "play", "cage", "shut", "liked", "trophy", "map", "scare", "mend", "chalk", "pick", "gift", "paired", "leftOver"];
    expect(DRAWN.filter((nm) => coloursIn(glyphs[nm].svg).includes(pink)).sort()).toEqual([...his].sort());
    expect(CHALK).toBe(PALETTE.pink);
  });

  it("draws the Loud speaker with as many waves as the card is loud, and a quiet card's struck through", () => {
    const waves = (loud: number): number => (speakerSvg(loud).match(/stroke="currentColor"/g) ?? []).length;
    expect([0, 1, 2, 3, 4, 5, 9].map(waves)).toEqual([0, 1, 1, 2, 2, 3, 3]);
    expect(glyphs.quiet.svg.startsWith(speakerSvg(0))).toBe(true);
    expect(glyphs.quiet.svg).not.toBe(speakerSvg(0));
  });
});

describe("the finals", () => {
  // Regression (2026-12-22): a first visit fetched the Counting Man's four figures and the Porter's, which no page shows
  // since The Grey Man and the Doorman took their places. The game draws its cards' pictures itself.
  it("names every final the art run keeps but the ones no page shows, and each name draws its own file (G4.wire.md, screen.wired)", () => {
    const unshown = /^(card|char\.beast_counting|char\.villain)\./;
    expect([...FINAL_NAMES].sort()).toEqual([...new Set(KEPT)].filter((name) => !unshown.test(name)).sort());
    for (const name of FINAL_NAMES) {
      const call = callOf(name, art.hero ?? null);
      expect(call, name).not.toBeNull();
      // A painting with its people drawn again on it is the file its drawing stands on.
      const url = call!.kind === "figure" ? art.figure(call!.art, call!.pose) : filesOf(art, call!.key)[0];
      expect(url ?? null, name).not.toBeNull();
      expect(loadsFinal(url!, name), `${name} loads ${url}`).toBe(true);
      expect(existsSync(fileOf(url!)), `${name} at ${fileOf(url!)}`).toBe(true);
    }
  });

  // The restore of round 10 (decision 4 of the architect): the trunk had lost the finals round 1's look held (the rooms,
  // the drain hands, the thousand eyes, the guard caged, the intro's second), while the tables still named them. Every
  // picture the art tables name is on disk, but for what they list for the 3D redo alone (the fallen, LN193; and since
  // G1, 2026-12-17, the three stand-in things and the Counting Man's contact frame: art/tables.ts `REDO_ONLY`).
  it("keeps on disk every final the art tables name: each figure's poses and each panel", () => {
    const named = [
      ...Object.entries(tables.cast ?? {}).flatMap(([id, f]) => Object.keys(f.poses ?? {}).map((pose) => `char.${id}.${pose}`)).filter((n) => !REDO_ONLY.includes(n)),
      ...Object.keys(tables.panels ?? {}).map((id) => `panel.${id}`),
    ];
    expect(named.length).toBeGreaterThan(40);
    expect(named.filter((n) => !KEPT.includes(n))).toEqual([]);
    for (const n of ["bg.cells.laundry", "bg.cells.nine", "char.beast_hands.idle", "char.beast_eyes.attack", "char.beast_guard.defeat", "panel.intro_2"]) expect(KEPT, n).toContain(n);
  });

  it("draws the Beast as the art run's player and every thing of the pack by its art id or its content id", () => {
    expect(art.hero).toBe(HERO_ART);
    expect(art.figure("hero", "idle")).not.toBeNull();
    for (const k of THING_KEYS) {
      expect(look.figureArt(`beast_${k}`), k).toBe(`enemy/${THING_ART[k]}`);
      for (const pose of ["idle", "attack", "hit", "defeat"]) expect(art.figure(`enemy/beast_${k}`, pose), `${k} ${pose}`).toBe(art.figure(look.figureArt(`beast_${k}`), pose));
    }
    expect(art.figure(look.figureArt("beast_moth"), "defeat")).not.toBeNull();
  });

  // Regression (the three lookers, T7 r5 to r7; LN165): every fight stood in the one corridor, the laundry, the boiler
  // room, the lockers and Cell Nine too. A fight in a room the story names stands in that room's own plate.
  it("stands each fight of Act 1 in the Deep Cells' hall, or in the room the story names, and a later act's on its act's plate, each the style's own", () => {
    for (const [c, def] of Object.entries(game.content.cases)) {
      const b = look.backdrop(c);
      expect(b, c).toBe(def.act > 1 ? ACT_PLATE[def.act] : ROOMS[c] === undefined ? ART.hall : `bg/cells/${ROOMS[c]}`);
      expect(stage.backdrop(b), c).toEqual({ picture: b });
      expect(art.picture(b), c).not.toBeNull();
    }
    for (const c of Object.keys(ROOMS)) expect(Object.keys(game.content.cases), c).toContain(c);
    expect(look.backdrop("beast_laundry")).toBe("bg/cells/laundry");
    expect(look.backdrop("beast_cell_nine")).toBe("bg/cells/nine");
    expect(look.backdrop("beast_moths")).toBe(ART.hall);
  });
});

describe("the figures", () => {
  it("draws every thing of the pack idle first, attacking, hit and caught, each pose a final or its stand-in", () => {
    for (const id of THINGS) {
      const key = look.figureArt(id);
      const poses = stage.poses(key);
      expect(poses[0], id).toBe("idle");
      for (const p of ["attack", "hit", "defeat"]) expect(poses, id).toContain(p);
      for (const pose of poses) {
        const url = art.figure(key, pose);
        if (url !== null) expect(existsSync(fileOf(url)), `${id} ${pose}`).toBe(true);
        else expect(art.standIn(key)(STAND_IN_BOX), `${id} ${pose}`).toMatch(/^<svg [^>]*width="240" height="480"[^>]*>.*<path /s);
      }
    }
  });

  // A painted thing whose caught pose is not painted yet listed `defeat` would draw its stand-in when caught: a painted
  // figure swapped for a drawing in code. A painted figure lists only what is painted, so a pose it lacks is its idle
  // leaning, or (caught) its hit, by the shell's rule.
  it("lists a painted figure's painted poses alone, and a stand-in's four", () => {
    for (const key of [...THINGS.map((id) => look.figureArt(id)), "hero"]) {
      const poses = stage.poses(key);
      const painted = poses.filter((p) => art.figure(key, p) !== null);
      if (painted.length > 0) expect(painted, key).toEqual(poses);
      else expect(poses, key).toEqual(["idle", "attack", "hit", "defeat"]);
    }
    expect(stage.poses("hero")).toEqual(["idle", "attack", "hit", "defeat"]);
  });

  it("cages a thing and sits the Beast down for the rest of the fight: nothing goes down in a death", () => {
    for (const key of [...THINGS.map((id) => look.figureArt(id)), "hero"]) expect(stage.looks(key), key).toEqual({ hit: key === "hero" ? "flash" : "own", defeat: "stays" });
  });

  it("stands in for a figure with an organic silhouette of its own, never one built from boxes", () => {
    const keys = [...THINGS.map((id) => look.figureArt(id)), "hero", "enemy/nobody_known", SMUDGE];
    const drawings = keys.map((key) => [key, art.standIn(key)(STAND_IN_BOX)] as const);
    for (const [key, s] of drawings) {
      expect(s, key).not.toMatch(/<rect\b/);
      expect(s, key).toMatch(/d="M[^"]*[CQA]/);
    }
    expect(new Set(drawings.map(([, s]) => s)).size).toBe(drawings.length);
    expect(art.standIn("enemy/beast_rats")(STAND_IN_BOX)).toBe(art.standIn("enemy/beast_rats")(STAND_IN_BOX));
    expect(["beast_chair", "beast_rats", "beast_monitor", "beast_hands", "beast_eyes"].map((id) => standInFamily(`enemy/${id}`))).toEqual(["chair", "rats", "monitor", "hands", "eyes"]);
  });

  it("sizes each thing beside the Beast as the style stood it, and a stand-in by its kind", () => {
    expect(figureScale("hero")).toBe(1);
    expect(figureScale(look.figureArt("beast_counting"))).toBeGreaterThan(0.9);
    expect(figureScale(look.figureArt("beast_moth"))).toBeLessThan(0.7);
    for (const id of THINGS) expect(figureScale(look.figureArt(id)), id).toBeGreaterThan(0.3);
  });

  it("stands every thing upright in the 3D cast, each its own rig", () => {
    const keys = [...THINGS.map((id) => look.figureArt(id)), ...Object.values(ROLE_ART)];
    const sizes = keys.map((key) => extentOf(cast(key).root).getSize(new THREE.Vector3()));
    for (const [i, s] of sizes.entries()) expect(s.y, keys[i]).toBeCloseTo(1, 3);
  });
});

/** What the 3D stage stands of a figure's height (the shell's cinema stage, `size`). */
const STAGED = 0.92;
/** How far a figure of the cast reaches at rest, for each unit of its height. */
const castReach = (key: string): number => {
  const size = new THREE.Box3().setFromObject(cast(key).root, true).getSize(new THREE.Vector3());
  return Math.round(((STAGED * size.x) / 2 / size.y) * 1000) / 1000;
};

describe("the room a figure of the cast is given", () => {
  // The line to write in skin/reach.ts for a figure whose shape changed, or a new one, is in the failure.
  it("is as wide as it stands", () => {
    expect(Object.fromEntries(Object.keys(CAST_REACH).map((key) => [key, castReach(key)]))).toEqual(CAST_REACH);
  });

  it("is its own for every figure that stands in no painted picture's place", () => {
    const keys = [...new Set([...Object.keys(game.content.enemies).map((id) => look.figureArt(id)), ...Object.values(ROLE_ART)])];
    for (const key of keys) if (["terminal", "heap"].includes(standInFamily(key))) expect({ [key]: figureReach(key) }).toEqual({ [key]: castReach(key) });
  });
});

describe("the fallen", () => {
  it("lays each fallen person on the floor in code, one drawing a role, lying wider than tall, in the skin's inks", () => {
    const drawings = ROLES.map((r) => art.standIn(ART.fallen(r))(STAND_IN_BOX));
    expect(new Set(drawings).size).toBe(ROLES.length);
    for (const [i, r] of ROLES.entries()) {
      const key = ART.fallen(r);
      expect(standInFamily(key), r).toBe("fallen");
      expect(drawings[i], r).toMatch(/^<svg [^>]*width="240" height="480"/);
      expect(figureReach(key), r).toBeGreaterThan(1);
      expect(figureScale(key), r).toBeLessThan(0.3);
      // One drawing, as they fell, under the two names the stage reads for a figure down: never leaned through a
      // fight's poses, and nothing of them goes down in a death.
      expect(stage.poses(key), r).toEqual(["idle", "defeat"]);
      expect(art.standIn(key)(STAND_IN_BOX)).toBe(drawings[i]);
      expect(stage.looks(key), r).toEqual({ hit: "flash", defeat: "stays" });
      expect(art.figure(key, "idle") !== null, r).toBe(KEPT.includes(`char.fallen_${r}.idle`));
      expect(coloursIn(drawings[i]!).filter((c) => !INKS.has(c) || redOrOrange(c)), r).toEqual([]);
    }
  });

  // Regression (the look unit, T7 r10, 2026-12-15): Codex's cast reads any key it does not know as the Counting Man, so a
  // fallen person drawn by the 3D stage stood up in the room as a second boss. The fallen are laid flat on the floor,
  // as long as the 2D stand-in is for its height, and never move.
  it("lays each fallen person flat on the floor in the 3D cast, still, and never as the Counting Man", () => {
    for (const r of ROLES) {
      const key = ART.fallen(r);
      const rig = cast(key);
      const box = extentOf(rig.root);
      const size = box.getSize(new THREE.Vector3());
      expect(size.x, r).toBeGreaterThan(size.y * 2);
      expect(box.min.y, r).toBeCloseTo(-0.5, 3);
      const before = rig.root.clone(true);
      rig.animate(3.2, 1, 1);
      expect(extentOf(rig.root).equals(extentOf(before)), r).toBe(true);
      const boss = extentOf(makeCast(key).root).getSize(new THREE.Vector3());
      expect(boss.y, `${r}: the cast's fallback stands upright`).toBeCloseTo(1, 3);
    }
  });

  // LN193, LN208: their pictures and the Site's damage belong to the 3D redo, so the art tables list each for it.
  it("lists the fallen and every fight's room, battle-damaged, in the art tables for the 3D redo", () => {
    for (const r of ROLES) {
      const f = tables.cast?.[`fallen_${r}`];
      expect(f, r).toBeDefined();
      expect(Object.keys(f!.poses ?? {}), r).toEqual(["idle"]);
      expect(f!.poses!["idle"], r).toMatch(/lying on the floor/);
      expect(f!.poses!["idle"], r).toMatch(/nothing of a wound or of blood/);
    }
    const places = tables.places ?? {};
    expect(Object.keys(places).sort()).toEqual(PIECES.map((p) => `bg/case/${PREFIX}${p.key}`).sort());
    expect(Object.keys(places).sort()).toEqual(Object.values(game.content.cases).map((c) => c.place.plate).sort());
    for (const [key, p] of Object.entries(places)) expect(p.scene, key).toMatch(/battle-damaged/);
  });
});

describe("the drawings made in code", () => {
  // Regression (the lookers, T7 r1 p1, 2026-12-11): every scene's stand-in drew the Beast alone, so Nan's, Ruth's and the
  // Director's lines read as said by his figure; and the call drew the hall though it has a painting, the intro's third.
  it("draws in a scene's stand-in the people who speak in it", () => {
    const who = (key: string): string[] => [...art.standIn(key)({ w: 640, h: 400 }).matchAll(/data-who="([a-z]+)"/g)].map((m) => m[1]!).sort();
    expect(who("scene/a1-home")).toEqual(["player", "trader"]);
    expect(who("scene/a1-shut-out")).toEqual(["keeper", "player", "speaker"]);
    expect(who("scene/a1-late")).toEqual(["keeper", "player"]);
    expect(who("scene/a1-mid")).toEqual(["player"]);
  });

  // Regression (the lookers, T7 r6, 2026-12-12; LN163): the row-6 scene's picture showed no lockers, and Cell Nine's no
  // tally marks: every scene stood on the one corridor. Each draws what its lines name, until it is painted.
  it("draws in a scene's stand-in what its lines name: the night shift's lockers, Cell Nine's tally marks", () => {
    const room = (key: string): string[] => [...art.standIn(key)({ w: 640, h: 400 }).matchAll(/data-room="([a-z]+)"/g)].map((m) => m[1]!);
    expect(room("scene/a1-mid")).toEqual(["lockers"]);
    expect(room("scene/a1-late")).toEqual(["tally"]);
    expect(room("scene/a1-home")).toEqual(["nan"]);
    expect(story.scenes.find((x) => x.key === "a1-mid")!.opening!.text).toMatch(/locker/);
    expect(story.scenes.find((x) => x.key === "a1-late")!.opening!.text).toMatch(/tally marks/);
    // Regression (a first-time player, 2026-12-22, shot 0155): Gus says "We all hid in these" through his locker's door,
    // and the picture had no locker and stood him out in the hall. He is in the room's shut locker, and nowhere else.
    expect(story.scenes.find((x) => x.key === "a1-locker")!.lines![0]!.when).toMatch(/through the locker door/);
    const locker = art.standIn("scene/a1-locker")({ w: 640, h: 400 });
    expect(room("scene/a1-locker")).toEqual(["lockers"]);
    expect(locker.match(/data-who="guard"/g)).toHaveLength(1);
    expect(locker).not.toContain('data-who-painted="beast_guard"');
    // Regression (the looker-screen and the first-timer, T7 r7, 2026-12-12): no things crowded round the shut end locker,
    // and it stood behind his head. Things stand round it, and he stands left of the row.
    for (const [w, h] of [[640, 400], [1280, 560]] as const) {
      const drawn = art.standIn("scene/a1-mid")({ w, h });
      const at = (who: string): number[] => [...drawn.matchAll(new RegExp(`data-who-painted="${who}" transform="translate\\(([\\d.]+) `, "g"))].map((m) => Number(m[1]) / w);
      expect(at("player").length).toBe(1);
      expect(at("player")[0]!).toBeLessThan(0.45);
      const things = [...at("beast_moth"), ...at("beast_hands")];
      expect(things.length).toBe(CROWD.length);
      for (const x of things) expect(Math.abs(x - 0.83)).toBeLessThan(0.12);
    }
    // Regression (ask A1-nine-crowd, G2 2026-12-17): Cell Nine's words say "rats and grey hands have moved in", and its
    // picture drew the tally marks, Ruth and him alone. The rats stand on its floor in their drawing (not painted), the
    // hands painted past them, both right of Ruth and turned toward her and him.
    expect(story.scenes.find((x) => x.key === "a1-late")!.opening!.text).toMatch(/rats and grey hands/);
    for (const [w, h] of [[640, 400], [1280, 560]] as const) {
      const drawn = art.standIn("scene/a1-late")({ w, h });
      expect([...drawn.matchAll(/data-crowd="([a-z_]+)"/g)].map((m) => m[1]).sort()).toEqual(NINE_CROWD.map((c) => c.id).sort());
      expect(drawn).toMatch(/data-who-drawn="beast_rats"/);
      expect(drawn).toMatch(/data-who-painted="beast_hands"/);
      const ruth = Number(/data-who-painted="keeper" transform="translate\(([\d.]+) /.exec(drawn)![1]) / w;
      for (const c of NINE_CROWD) expect(c.x, c.id).toBeGreaterThan(ruth + 0.1);
    }
    expect(NINE_CROWD.every((c) => c.left)).toBe(true);
  });

  // Regression (a first-time player, 2026-12-22, shots 0055, 0092 and 0155): the first three scenes after the opening stood
  // him in one pose at one place in one corridor.
  it("gives the first three scenes of Act 1 a room and a pose each of their own", () => {
    const drawn = ["a1-home", "a1-shut-out", "a1-locker"].map((k) => art.standIn(`scene/${k}`)({ w: 1200, h: 580 }));
    const of = (r: RegExp): (string | undefined)[] => drawn.map((d) => r.exec(d)?.[1]);
    expect(new Set(of(/data-room="([a-z]+)"/)).size).toBe(3);
    expect(new Set(drawn.map((d) => fileOfUrl(/data-who="player"><g data-who-painted[^>]*><image href="([^"]+)"/.exec(d)![1]!))).size).toBe(3);
  });

  // Regression (the lookers, T7 r2, 2026-12-11): the scenes drew Nan and Ruth as trapezoids and him as a code doll, and the
  // lost ending grinned behind its padlock, though each is painted.
  it("stands the painted figures in a scene's stand-in and the lost ending: Nan, Ruth, him with his camera, him sulking", () => {
    const painted = (key: string): string[] => [...art.standIn(key)({ w: 640, h: 400 }).matchAll(/data-who-painted="([a-z]+)"/g)].map((m) => m[1]!).sort();
    const named = (key: string): string[] => [...art.standIn(key)({ w: 640, h: 400 }).matchAll(/<image href="(?!data:)([^"]+)"/g)].map((m) => fileOfUrl(m[1]!)!);
    expect(painted("scene/a1-home")).toEqual(["player", "trader"]);
    expect(painted("scene/a1-late")).toEqual(["keeper", "player"]);
    // Named by their files, for the shell to write in (2026-12-22: held in the script they made its first page 858 KB more).
    expect(named("scene/a1-home").sort()).toEqual(["char.player.idle", "char.trader.idle"]);
    expect(art.standIn(ART.lost)({ w: 640, h: 400 })).toMatch(/data-who-painted="player"/);
    expect(art.standIn(ART.lost)({ w: 640, h: 400 })).toContain("data-lock");
  });

  // Regression (the looker-screen, T7 r3, 2026-12-12): Indoor Voice and the Bullhorn were one horn, and side by side in the
  // bar they read as a video player's rewind control; only their tooltips told them apart. Every trophy of the cage's
  // pack draws a picture of its own, none the plain cup.
  it("draws each trophy's stand-in as a picture of its own", () => {
    const ids = Object.keys(game.content.relics);
    expect(ids.length).toBeGreaterThan(10);
    const pics = ids.map((id) => draw(art.standIn(`relic/${id}`), 96, 96));
    expect(new Set(pics).size).toBe(ids.length);
    const cup = draw(art.standIn("relic/beast_no_such_thing"), 96, 96);
    expect(ids.filter((id) => KEPT.includes(`relic.${id}`) === false && draw(art.standIn(`relic/${id}`), 96, 96) === cup)).toEqual([]);
  });

  it("draws every stand-in, place, plan, face and mark in the skin's inks alone", () => {
    const drawn: string[] = [
      ...[...THINGS.map((id) => look.figureArt(id)), "hero", "enemy/nobody_known", ...ROLES.map((r) => ART.fallen(r))].map((k) => art.standIn(k)(STAND_IN_BOX)),
      ...["bg/offices/filing", "bg/nowhere/known", ART.plan(1), ART.plan(2), ART.plan(3), ART.face, ART.lost, ART.endCard, ART.reading, "scene/a1-home", "scene/a1-late", "scene/a2-late", "scene/a2-close", "scene/a3-boss", "scene/a3-end", SMUDGE, "card/beast_surprise", ...Object.keys(game.content.relics).map((id) => `relic/${id}`), "nothing/here"].map((k) => draw(art.standIn(k), 640, 360)),
      draw(look.cage, 300, 260),
      draw(look.cell, 160, 220),
      draw(look.tally(12), 120, 40),
      draw(look.camera, 120, 88),
      (stage.backdrop("bg/nowhere/known") as { drawn: Drawn }).drawn({ w: 1024, h: 420 }),
    ];
    // The Doorman is drawn in the paintings' own inks, to stand among the painted.
    const his = new Set(coloursIn(DOORMAN_DRAWN.body));
    const strays = [...new Set(drawn.flatMap(coloursIn))].filter((c) => !INKS.has(c) && !his.has(c));
    expect(strays).toEqual([]);
  });

  it("draws the hall where no plate is kept, the same for a size every time, and wider for a wider stage", () => {
    const b = stage.backdrop("bg/nowhere/known");
    expect("drawn" in b).toBe(true);
    const at = (w: number, h: number): string => (b as { drawn: Drawn }).drawn({ w, h });
    expect(at(1440, 520)).toBe(at(1440, 520));
    expect(at(1440, 520)).not.toBe(at(1024, 520));
    expect(at(1440, 520)).toContain(PALETTE.tile);
  });

  it("draws his tally in fives: one chalk stroke a day, the fifth across", () => {
    const strokes = (count: number): number => draw(look.tally(count), 200, 60).split(`stroke="${PALETTE.pink}"`).length - 1;
    expect([0, 1, 4, 5, 6, 12, 100].map(strokes)).toEqual([0, 1, 4, 5, 6, 12, 100]);
    expect(draw(look.tally(100), 200, 60)).toBe(draw(look.tally(100), 200, 60));
  });

  // Synthesis 2.4, packet section 9: one open cage, a frame and four thick bars standing apart (never mesh across a
  // figure), his pink tag, its gate swung open; the cell over a caught figure is the same cage shut.
  it("draws the open cage with its bars apart, its gate open and his tag, and the shut cell with its gate to, sized to its box", () => {
    const open = draw(look.cage, 300, 260);
    const shut = draw(look.cell, 160, 220);
    expect(open).toContain('width="300" height="260"');
    expect(shut).toContain('width="160" height="220"');
    expect(open).toContain('data-cage="open"');
    expect(shut).not.toContain('data-cage="open"');
    for (const s of [open, shut]) {
      expect(s.split(`fill="${PALETTE.steel}"`).length - 1).toBeGreaterThanOrEqual(5);
      expect(s).toContain(PALETTE.pink);
      expect(s).not.toMatch(/<pattern\b/);
    }
    // The gate: a leaf swung open beside the bars, in the steel's dark, on the open cage alone.
    const dark = (s: string): number => s.split(`fill="${PALETTE.steelDark}"`).length - 1;
    expect(dark(open)).toBe(dark(shut) + 1);
  });

  // LN21 to LN23, B5.27: the plan under the map is the Site's drawing, and its margin numbers the rows the map draws.
  it("numbers the plan's rows where the map draws them, for the plan the run deals", () => {
    const s = core.newRun(game, { seed: core.seed(7), difficulty: "regular", profile: core.NEW_PROFILE });
    const map = core.observe(game, s).run.map as unknown as MapFacts;
    const laid = mapLayout(map);
    const rows = Math.max(...[...laid.values()].map((p) => p.row)) + 1;
    expect(rows).toBe(PLAN_ROWS);
    const size = { w: 1000, h: 640 };
    const pad = planRowY(size, PLAN_ROWS - 1);
    for (const p of laid.values()) expect(planRowY(size, p.row), `row ${p.row}`).toBeCloseTo(pad + p.y * (size.h - 2 * pad), 6);
    const sheet = draw(art.standIn(ART.plan(1)), size.w, size.h);
    for (let r = 1; r <= PLAN_ROWS; r++) expect(sheet).toContain(`>${r}</text>`);
    for (const c of "ABCDEFG") expect(sheet).toContain(`>${c}</text>`);
    expect(sheet).toContain("THE DEEP CELLS");
  });
});

describe("what the later acts name with no picture of their own (G2), on the nearest the game has (LN193, LN200)", () => {
  const at = (key: string, w = 640, h = 400): string => art.standIn(key)({ w, h });
  const plateOf = (svg: string): string | null => /data-plate="([a-z.]+)"/.exec(svg)?.[1] ?? null;
  const smudges = (svg: string): string[] => [...svg.matchAll(/data-smudge="([a-z-]+)"/g)].map((m) => m[1]!);
  const who = (svg: string): string[] => [...svg.matchAll(/data-who="([a-z0-9-]+)"/g)].map((m) => m[1]!).sort();

  it("stands a later act's scenes on its act's plate, the style's own, and his block in a room of the Deep Cells drawn in code", () => {
    expect(plateOf(at("scene/a2-mid"))).toBe("bg.offices.filing");
    expect(plateOf(at("scene/a2-close"))).toBe("bg.offices.filing");
    expect(plateOf(at("scene/a3-open"))).toBe("bg.yard.gate");
    expect(plateOf(at("scene/a3-end"))).toBe("bg.yard.gate");
    for (const [key, room] of [["scene/a1-home", "nan"], ["scene/a1-late", "tally"], ["scene/a2-home", "shut"], ["scene/a3-home", "shut"]] as const) {
      expect(plateOf(at(key)), key).toBeNull();
      expect(at(key), key).toContain(`data-room="${room}"`);
    }
    // Each plate is held whole, as the style kept it, at the size the stand-ins measure it by.
    for (const plate of ["bg.offices.filing", "bg.yard.gate", "bg.block.home"]) {
      const png = readFileSync(join(FINAL_DIR, `${plate}.png`));
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], plate).toEqual([PLATE.w, PLATE.h]);
    }
    expect(Object.values(ACT_PLATE).every((k) => art.picture(k) !== null)).toBe(true);
  });

  it("reads an act's seam and the ending by their panels' names as their scenes", () => {
    expect(sceneOf("panel/act2_close")?.key).toBe("a2-close");
    expect(sceneOf("panel/act3_open")?.key).toBe("a3-open");
    expect(sceneOf("panel/day_one")?.key).toBe("a3-end");
    expect(sceneOf("scene/a2-late")?.key).toBe("a2-late");
    expect(sceneOf(ART.intro(1))).toBeUndefined();
    expect(groundOf(sceneOf("panel/act2_close"))).toBe("bg.offices.filing");
  });

  // Regression class (the lookers, T7 r1 p1, 2026-12-11): a scene that does not draw its speaker reads its lines as his.
  it("draws in a later act's scene who is there, painted, and a voice over the speakers", () => {
    expect(who(at("scene/a2-open"))).toEqual(["keeper", "player", "speaker"]);
    // The control room: the office security, and the Thing from the Bottom behind him ("Don't let him near me").
    expect(who(at("scene/a2-late"))).toEqual(["player", "runner", "sentry"]);
    expect(at("scene/a2-late")).toMatch(/data-who-painted="runner"/);
    // "Two of her guards" (2026-12-22): the one who speaks and one more. Caged, neither stands there, nor what hid behind them.
    expect(at("scene/a2-late")).toContain('data-crowd="beast_guard"');
    expect(at("scene/a2-late.after")).not.toContain("data-crowd");
    expect(who(at("scene/a2-late.after"))).toEqual(["player"]);
    expect(who(at("scene/a2-mid.after"))).toEqual(["keeper", "player"]);
    expect(who(at("scene/a3-late.after"))).toEqual(["keeper", "player"]);
    // The Director over the speakers, and the Doorman over her open microphone: heard, not seen.
    expect(who(at("scene/a2-call"))).toEqual(["player", "speaker"]);
    // At the close of Act 2 she is in her cell: her own drawing, the shut cell over her.
    const close = at("scene/a2-close");
    expect(who(close)).toEqual(["boss-2", "keeper", "player"]);
    expect(close).toMatch(/data-who="boss-2"><g data-who-drawn="beast_director"/);
    expect(close).toContain("data-lock");
    // A4 r3 (LN696, LN697): at the gate the Doorman, fought there; SCP-3125 speaks in its room, not over the speakers.
    expect(who(at("scene/a3-boss"))).toEqual(["keeper", "player", "villain"]);
    // Regression (2026-12-22): the Porter stood there, small and white-haired, though the Doorman is at the gate.
    expect(at("scene/a3-boss")).toMatch(/data-who="villain"><g data-who-drawn="villain"/);
  });

  // Packet "The last boss and the ending": no shot before the control room; then on his lens in every shot; standing in
  // the yard at the gate; small under a cage once beaten. It wears no ink line and no colour of its own.
  it("puts SCP-3125 where the packet puts it, with no line and no colour of its own", () => {
    for (const key of ["scene/a1-late", "scene/a1-shut-out", "scene/a2-open", "scene/a2-mid", "scene/a2-home"]) expect(smudges(at(key)), key).toEqual([]);
    for (const key of ["scene/a2-late", "scene/a2-close", "scene/a3-open", "scene/a3-home", "scene/a3-room"]) expect(smudges(at(key)), key).toEqual(["smudge-lens"]);
    expect(smudges(at("scene/a3-boss"))).toEqual(["smudge-gate"]);
    expect(smudges(at("scene/a3-end"))).toEqual(["smudge-caged"]);
    expect(at("scene/a3-end")).toContain("data-lock");
    expect(smudgeIn(sceneOf("scene/a2-late"))).toBe("lens");
    const it3125 = art.standIn(SMUDGE)(STAND_IN_BOX);
    expect(it3125).not.toContain(`stroke="${PALETTE.ink}"`);
    expect(it3125).not.toContain(PALETTE.pink);
    expect(standInFamily(SMUDGE)).toBe("smudge");
    expect(stage.poses(SMUDGE)).toEqual(["idle", "attack", "hit", "defeat"]);
    expect(figureScale(SMUDGE)).toBeGreaterThan(figureScale(look.figureArt("beast_counting")));
  });

  // The ending's moments (the coordinator, 2026-12-23): each is drawn on its own painting, with who its lines are about.
  it("draws each moment of the ending with whoever is in it, and the caged thing only where he shows it", () => {
    const plates = { "room-open": [], "room-shut": [], kept: [], gate: [], "after-you": ["player", "villain"], inside: ["villain"], waiting: ["villain"], page: [], morning: ["villain"] } as const;
    const seen = new Set<string>();
    for (const [name, there] of Object.entries(plates)) {
      const svg = at(`scene/a3-end-${name}`, 1705, 650);
      expect(svg, name).toContain("<image");
      expect(who(svg), name).toEqual(expect.arrayContaining([...there]));
      expect(smudges(svg), name).toEqual([]);
      seen.add(svg);
    }
    expect(seen.size).toBe(Object.keys(plates).length);
  });

  // The Director fights beside her office security (content/act2): drawn as the guard's picture she read as one of them.
  it("stands the Director in a drawing of her own, never a guard's, and gives each boss a distinct 3D figure", () => {
    expect(ROLE_ART["boss-2"]).toBe(DIRECTOR);
    expect(ROLE_ART["boss-2"]).not.toBe(look.figureArt("beast_guard"));
    expect(standInFamily(DIRECTOR)).toBe("director");
    expect(stage.poses(DIRECTOR)).toEqual(["idle", "attack", "hit", "defeat"]);
    expect(figureScale(DIRECTOR)).toBeGreaterThan(figureScale(look.figureArt("beast_guard")));
    expect(art.standIn(DIRECTOR)(STAND_IN_BOX)).not.toContain(PALETTE.pink);
    expect(ROLE_ART["boss-3"]).toBe(SMUDGE);
    // Neither stands up in the 3D cast as the stand-in, the cast's fallback for a key it does not know.
    const verts = (root: THREE.Object3D): number => {
      let count = 0;
      root.traverse((o) => void (o instanceof THREE.Mesh && (count += (o.geometry as THREE.BufferGeometry).getAttribute("position").count)));
      return count;
    };
    const fallback = verts(makeCast("enemy/nobody_known").root);
    for (const key of Object.values(ROLE_ART)) expect(verts(cast(key).root), key).not.toBe(fallback);
    // In 3D the Director stands as a figure of her own (beast cast-3d, 2026-12-20), no longer on the Hall Monitor's rig.
    expect(verts(cast(DIRECTOR).root)).not.toBe(verts(makeCast(look.figureArt("beast_monitor")).root));
  });

  it("finds the later acts' Director and SCP-3125 by their ids, and stands the later acts' fights on their act's ground", () => {
    expect(look.figureArt(BOSSES_LATER.enemies.director)).toBe(ROLE_ART["boss-2"]);
    expect(look.figureArt(BOSSES_LATER.enemies.scp3125)).toBe(SMUDGE);
    expect(look.figureArt("beast_nobody_known")).toBe("enemy/beast_nobody_known");
    expect(look.backdrop(BOSSES_LATER.cases.director)).toBe(ACT_PLATE[2]);
    expect(look.backdrop(BOSSES_LATER.cases.gate)).toBe(ACT_PLATE[3]);
    expect(look.backdrop("beast_moths")).toBe(ART.hall);
  });

  // Every thing and case of the pack draws: a thing with no picture of its own is listed among the stand-ins (G3 and the
  // 3D redo paint them), and a case of a later act stands on its act's ground.
  it("draws every thing of the pack on a final or a stand-in the list names, and every later act's case on its act's ground", () => {
    const g = gameAt(null);
    const listed = new Set(standIns().map((x) => x.key));
    for (const e of Object.keys(g.content.enemies)) {
      const key = look.figureArt(e);
      expect(art.figure(key, "idle") !== null || standInFamily(key) !== "heap" || listed.has(`enemy/${e}`), `${e} as ${key}`).toBe(true);
    }
    expect(look.figureArt(BOSSES_LATER.enemies.director)).toBe(DIRECTOR);
    expect(look.figureArt(BOSSES_LATER.enemies.scp3125)).toBe(SMUDGE);
    for (const c of Object.values(g.content.cases)) {
      const b = look.backdrop(c.id as string);
      expect(b, c.id).toBe(c.act === 1 ? (ROOMS[c.id] === undefined ? ART.hall : `bg/cells/${ROOMS[c.id]}`) : ACT_PLATE[c.act]);
      expect(art.picture(b), c.id).not.toBeNull();
    }
    expect(standIns().length).toBeGreaterThan(20);
  });

  // As every trophy of the pack not painted yet is drawn (`trophy`): the object it is named for, each its own, never
  // the plain cup, and none like another trophy of the pack's. A3 (2026-12-18): a boss room offers the pool's boss
  // trophies, where G2's fixture's own three (a brick, a peephole, a thermos) stood in.
  it("draws each boss trophy as what it is named for, each its own, none the plain cup", () => {
    const g = gameAt(null);
    const named = Object.values(g.content.relics).filter((d) => d.rarity === "boss").map((d) => d.id as string);
    expect(named.length).toBeGreaterThanOrEqual(3);
    const pics = named.map((id) => draw(art.standIn(`relic/${id}`), 96, 96));
    const cup = draw(art.standIn("relic/beast_no_such_thing"), 96, 96);
    const others = Object.values(game.content.relics).filter((d) => d.rarity !== "boss").map((d) => draw(art.standIn(`relic/${d.id}`), 96, 96));
    expect(new Set(pics).size).toBe(named.length);
    for (const [i, p] of pics.entries()) {
      expect(art.picture(`relic/${named[i]}`), named[i]).toBeNull();
      expect(p, named[i]).not.toBe(cup);
      expect(others, named[i]).not.toContain(p);
    }
  });

  // Regression (a first-time player, 2026-12-22): Act 1's close was told on its painting as it was made, with the
  // Counting Man in the cage, though the run's boss is The Grey Man.
  it("tells Act 1's close on its painting, with The Grey Man in the cage and the painting's own bars before him", () => {
    expect(art.picture(ART.close(1))).toBeNull();
    const close = at(ART.close(1));
    expect([...close.matchAll(/<image [^>]*href="([^"]+)"/g)].map((m) => m[1])).toEqual([art.picture("panel/act1_close")]);
    // Another boss for the act needs another drawing here.
    expect(story.cast.find((p) => p.id === "boss-1")?.name).toBe("the Grey Man");
    expect(who(close)).toEqual(["boss-1"]);
    expect(close).toMatch(/<g clip-path="url\(#between-bars\)">.*data-who="boss-1"/s);
  });

  // Regression (2026-12-22): the opening's words were the Doorman's and The Grey Man's, and its paintings showed the
  // Porter, small and white-haired, and the Counting Man.
  it("tells the opening on its paintings, with the Doorman and The Grey Man drawn on them as the fights show them", () => {
    for (const [i, people] of [[2, ["villain"]], [3, ["boss-1", "villain"]]] as const) {
      const key = ART.intro(i);
      expect(art.picture(key), key).toBeNull();
      const page = at(key);
      const files = [...page.matchAll(/<image [^>]*href="([^"]+)"/g)].map((m) => m[1]);
      expect(files, key).toEqual([expect.stringContaining(`panel.intro_${i}`)]);
      expect(who(page), key).toEqual(people);
    }
    // Regression (2026-12-22): at his desk the window is wider than the painting, and the Doorman's cap was cut off.
    const seen = (w: number, h: number) => /viewBox="([^"]+)"/.exec(at(ART.intro(2), w, h))![1]!.split(" ").map(Number);
    expect(seen(1705, 650).slice(0, 3)).toEqual([0, 0, PLATE.w]);
    expect(seen(1705, 650)[3]!).toBeLessThan(PLATE.h * 0.8);
    expect(seen(488, 340)).toEqual([0, 0, PLATE.w, PLATE.h]);
    // Another villain needs other drawings here.
    expect(story.cast.find((p) => p.id === "villain")?.name).toBe("the Doorman");
  });

  it("draws the end card as his cell with one mark on the wall, and his own reading with the book upside down", () => {
    const card = at(ART.endCard, 1280, 720);
    expect(plateOf(card)).toBe("bg.block.home");
    expect(card).toContain(`fill="${PALETTE.wallDark}"`);
    expect(card.split(`stroke="${PALETTE.pink}"`).length - 1).toBe(1);
    expect(card).toMatch(/data-who-painted="player"/);
    const reading = at(ART.reading, 1280, 720);
    expect(plateOf(reading)).toBe("bg.offices.filing");
    expect(reading).toContain('data-book="upside-down"');
    expect(reading).toMatch(/data-book="upside-down">.*rotate\(180 /s);
    expect(reading).toMatch(/data-who-painted="player"/);
  });

  // Regression (the G2 verifier, 2026-12-17): the card is drawn `xMinYMax slice`, so a window wider than the plate cuts
  // the plate's top; the mark stood at 130 to 226 and at 1440 by 900 the card showed the plate from 212 down, so only
  // the mark's foot showed (ending-card).
  it("draws the end card's one mark whole on the wall at every shape its window takes", () => {
    const shownTop = (w: number, h: number): number => PLATE.h - h / Math.max(w / PLATE.w, h / PLATE.h);
    const markOf = (svg: string): [number, number] => {
      const m = /data-tally="1"><path d="M[\d.]+ ([\d.]+)L[\d.]+ ([\d.]+)"/.exec(svg);
      if (m === null) throw new Error("no mark on the end card");
      return [Number(m[1]), Number(m[2])];
    };
    // The ending's window at each size of the grid, its picture drawn three quarters of its height (the shell's
    // SceneWindow), and every shape from square to more than three times as wide as tall.
    const grid = SIZE_GRID.map(([w, h]) => {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const r = DRESS.frame.window(b.box as DesignBox);
      return { w: Math.round(r.w), h: Math.round(r.h * 0.75) };
    });
    const sweep = Array.from({ length: 23 }, (_, i) => ({ w: 1200, h: Math.round(1200 / (1 + i * 0.1)) }));
    for (const size of [...grid, ...sweep]) {
      const [top, foot] = markOf(at(ART.endCard, size.w, size.h));
      const shown = shownTop(size.w, size.h);
      const label = `${size.w} by ${size.h}`;
      // Clear of the cut top by a twentieth of what shows, and on the tally board (106 to 561 down).
      expect(top, label).toBeGreaterThanOrEqual(shown + 0.05 * (PLATE.h - shown));
      expect(top, label).toBeGreaterThanOrEqual(106);
      expect(foot, label).toBeLessThanOrEqual(561);
      expect(foot - top, label).toBeGreaterThan(80);
    }
  });

  it("titles each later act's plan with its place and its sheet", () => {
    expect(draw(art.standIn(ART.plan(2)), 1000, 640)).toMatch(/THE OFFICES.*SHEET 2 OF 3/s);
    expect(draw(art.standIn(ART.plan(3)), 1000, 640)).toMatch(/THE YARD.*SHEET 3 OF 3/s);
  });
});

describe("the skin", () => {
  it("is the gloss, and its text reads on every fill the tokens allow", () => {
    expect(skins.skins.map((s) => s.id)).toEqual(["gloss"]);
    expect(contrastFaults(gloss)).toEqual([]);
  });

  it("is led by no red, no orange and no near-black, and no ink of it is near-black (packet section 1)", () => {
    for (const s of skins.skins) expect(leads(s).filter((c) => redOrOrange(c) || nearBlack(c)), s.id).toEqual([]);
    expect([...INKS].filter(nearBlack)).toEqual([]);
  });

  it("finds a near-black or a red planted in the skin's lead", () => {
    // Written as numbers: a colour literal outside a skin file is the colour lint's to refuse, a test's too.
    const hex = (...c: readonly number[]): string => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    const ember = hex(206, 52, 64);
    const soot = hex(22, 24, 29);
    const planted = { ...gloss, tokens: { ...gloss.tokens, ground: ember, ink: soot } };
    expect(leads(planted).filter((c) => redOrOrange(c) || nearBlack(c))).toEqual([soot, ember]);
  });

  it("gives his video its frame: the paper page, the ink's line, his pink ring and fill, plain steel, captions on green", () => {
    expect(gloss.tokens.frame).toEqual({ page: PALETTE.paper, line: PALETTE.ink, mark: PALETTE.pink, trough: PALETTE.steel, caption: { fill: PALETTE.caption, text: PALETTE.paper } });
  });

  it("draws a card's Loud number as a speaker and the number, and its rarity as a tag with one, two or three holes", () => {
    const face = (cost: number | null, rarity: "starter" | "common" | "uncommon" | "rare" | "special") => ({ uid: 1, title: "Surprise!", text: "", kind: "Scare", rarity, art: null, glyph: null, cost, upgraded: false });
    const slot = (node: unknown): string => renderToStaticMarkup(createElement("div", null, node as never));
    const loud = slot(gloss.card!.cost!(face(3, "starter")));
    expect(loud).toContain('aria-label="Loud 3"');
    expect(loud).toContain(">3</span>");
    const quiet = slot(gloss.card!.cost!(face(0, "starter")));
    expect(quiet).toContain('aria-label="Quiet"');
    expect(quiet).not.toMatch(/>0</);
    expect(slot(gloss.card!.cost!(face(null, "starter")))).toBe("<div></div>");
    // Every face hangs its tag, a starter's and a card's never offered too (G2 r2 p0, the first-timer 9, 2026-12-17).
    for (const r of ["starter", "common", "uncommon", "rare", "special"] as const) {
      const tag = slot(gloss.card!.rarity!(face(1, r)));
      expect(tag, r).toContain(`data-rarity-mark="${r}"`);
      expect(tag, r).toMatch(/aria-label="[^"]+"/);
      expect((tag.match(/<circle /g) ?? []).length, r).toBe(TAG_HOLES[r]);
    }
    expect(slot(gloss.card!.rarity!(face(1, "rare")))).toContain(PALETTE.pink);
  });

  // Regression (G1 r2, 2026-12-17; art.outline): the 2D stage drew its own 1.6 px ink keyline round every figure, an ink
  // shadow under its feet and the video's foot darkened to half the ink over them, so the pictures' one ink line met
  // ink at every foot, and the moths' slate legs met the keyline on a slate floor.
  it("keeps a figure's ink line apart from the ground its feet stand on, as the outline check reads it", () => {
    expect(gloss.tokens.stage.keyline).toBeNull();
    const refs = JSON.parse(readFileSync(join(import.meta.dirname, "../../../../../docs/yard/beast/style/references.json"), "utf8")) as { accepted: { outline: { median: number } } };
    const over = (top: RGB, alpha: number, under: RGB): RGB => top.map((v, i) => v * alpha + under[i]! * (1 - alpha)) as unknown as RGB;
    // The ground under the feet: the plate's floor, the figure's shadow over it on the stage, the video's foot over both.
    const shadow = over(rgbOf(gloss.tokens.stage.shade), SHADOW_ALPHA, rgbOf(PALETTE.floor));
    const foot = INKS_DRESS.shade;
    const ground = over(rgbOf(foot.slice(0, 7)), parseInt(foot.slice(7, 9), 16) / 255, shadow);
    expect(cie76(rgbOf(PALETTE.ink), ground)).toBeGreaterThanOrEqual(refs.accepted.outline.median);
  });
});

/** CIE76: the distance between two colours in CIELAB (D65), as tools/art/check/screen.py `outline` reads an edge. */
function cie76(a: RGB, b: RGB): number {
  const labOf = (c: RGB): readonly number[] => {
    const [r, g, bl] = c.map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    }) as unknown as RGB;
    const xyz = [(0.4124 * r + 0.3576 * g + 0.1805 * bl) / 0.95047, 0.2126 * r + 0.7152 * g + 0.0722 * bl, (0.0193 * r + 0.1192 * g + 0.9505 * bl) / 1.08883];
    const f = xyz.map((t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116));
    return [116 * f[1]! - 16, 500 * (f[0]! - f[1]!), 200 * (f[1]! - f[2]!)];
  };
  const [p, q] = [labOf(a), labOf(b)];
  return Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!);
}
