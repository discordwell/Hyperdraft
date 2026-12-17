// The look unit's tests (T7, 2026-12-11; round 10 on the cage, 2026-12-15): every glyph is drawn, in the skin's inks;
// every final the art run keeps is named and loads its own file, and every final the art tables name is on disk; every
// thing of the pack draws idle, attack, hit and defeat as a final or as a stand-in that is no figure of boxes, and a
// painted thing never swaps to a drawing for a pose it lacks; the fallen lie on the floor, in code on the 2D stage and
// laid flat in the 3D cast, and the tables list them and every fight's damaged room for the 3D redo; the drawings made
// in code (a place, the plan, the host's face, the open cage, the shut cell, his tally) draw in the skin's inks; the plan
// numbers the rows the map draws; and the skin reads (its text on its fills), with no lead ink red, orange or
// near-black, and the guards' red pencil on the Hard room's mark alone. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/look.test.tsx

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import * as core from "../../../../packages/core/src/index.ts";
import type { Drawn, Skin } from "../../../../packages/shell/src/game.ts";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { mapLayout } from "../../../../packages/shell/src/ui/RunMap.tsx";
import { SHADOW_ALPHA } from "../../../../packages/shell/src/stage/effects.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { REDO_ONLY, art as tables } from "../../art/tables.ts";
import { game } from "../../content/index.ts";
import { PIECES } from "../../content/fights.ts";
import { PREFIX, THING_KEYS } from "../../content/keys.ts";
import { CROWD, FINAL_NAMES, PLAN_ROWS, ROOMS, art, figureReach, figureScale, look, planRowY, stage, standInFamily } from "../art.tsx";
import { story } from "../../bible/story.ts";
import { glyphs } from "../glyphs.tsx";
import type { FallenRole } from "../shape.tsx";
import { ART, GLYPHS, HERO_ART, THING_ART } from "../shape.tsx";
import { CHALK, PALETTE, TAG_HOLES, gloss, skins, speakerSvg } from "../skin.tsx";
import { INKS as INKS_DRESS } from "../dress.tsx";
import { makeCast } from "../skin/cast.ts";
import { cast } from "../skin/theatre.tsx";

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
const extentOf = (root: THREE.Object3D): THREE.Box3 => new THREE.Box3().setFromObject(root, true);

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
  // his thumb, the trophy's ribbon, his pin on the plan, his pick, the prize he hands out.
  it("puts his pink on his own things alone", () => {
    const pink = PALETTE.pink.toUpperCase();
    const his = ["days", "runs", "left", "play", "cage", "shut", "liked", "trophy", "map", "scare", "chalk", "pick", "gift"];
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
  it("names every final the art run keeps, and each name draws its own file (G4.wire.md, screen.wired)", () => {
    expect([...FINAL_NAMES].sort()).toEqual([...new Set(KEPT)].sort());
    for (const name of FINAL_NAMES) {
      const call = callOf(name, art.hero ?? null);
      expect(call, name).not.toBeNull();
      const url = call!.kind === "figure" ? art.figure(call!.art, call!.pose) : art.picture(call!.key);
      expect(url, name).not.toBeNull();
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

  // Regression (the look unit, T7 r10, 2026-12-15): round 1 named A Hundred Days by the pen's id, `beast_day_hundred`, so
  // on the cage's pack (`beast_hundred_days`) the owner's example card drew no picture.
  it("gives a card the picture the art run has for it, and none for a card it lacks", () => {
    const cards = Object.keys(game.content.cards);
    const pictured = cards.filter((c) => look.cardArt(c) !== null).sort();
    expect(pictured).toEqual(["beast_hundred_days", "beast_last_to_leave", "beast_prize"]);
    expect(look.cardArt("beast_hundred_days")).toBe("card/hundred_days");
    for (const c of pictured) expect(existsSync(fileOf(art.picture(look.cardArt(c)!)!)), c).toBe(true);
    expect(look.cardArt("beast_surprise")).toBe(KEPT.includes("card.beast_surprise") ? "card/beast_surprise" : null);
  });

  // Regression (the three lookers, T7 r5 to r7; LN165): every fight stood in the one corridor, the laundry, the boiler
  // room, the lockers and Cell Nine too. A fight in a room the story names stands in that room's own plate.
  it("stands each fight in the Deep Cells' hall, or in the room the story names, each a plate of the style's own", () => {
    for (const c of Object.keys(game.content.cases)) {
      const b = look.backdrop(c);
      expect(b, c).toBe(ROOMS[c] === undefined ? ART.hall : `bg/cells/${ROOMS[c]}`);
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
    for (const key of [...THINGS.map((id) => look.figureArt(id)), "hero"]) expect(stage.looks(key), key).toEqual({ hit: "flash", defeat: "stays" });
  });

  it("stands in for a figure with an organic silhouette of its own, never one built from boxes", () => {
    const keys = [...THINGS.map((id) => look.figureArt(id)), "hero", "enemy/nobody_known"];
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
    const sizes = THINGS.map((id) => extentOf(cast(look.figureArt(id)).root).getSize(new THREE.Vector3()));
    for (const [i, s] of sizes.entries()) expect(s.y, THINGS[i]).toBeCloseTo(1, 3);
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
    expect(room("scene/a1-home")).toEqual([]);
    expect(story.scenes.find((x) => x.key === "a1-mid")!.opening!.text).toMatch(/locker/);
    expect(story.scenes.find((x) => x.key === "a1-late")!.opening!.text).toMatch(/tally marks/);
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
    expect(art.standIn("scene/a1-late")({ w: 640, h: 400 })).not.toContain("data-crowd");
  });

  // Regression (the lookers, T7 r2, 2026-12-11): the scenes drew Nan and Ruth as trapezoids and him as a code doll, and the
  // lost ending grinned behind its padlock, though each is painted.
  it("stands the painted figures in a scene's stand-in and the lost ending: Nan, Ruth, him with his camera, him sulking", () => {
    const painted = (key: string): string[] => [...art.standIn(key)({ w: 640, h: 400 }).matchAll(/data-who-painted="([a-z]+)"/g)].map((m) => m[1]!).sort();
    const held = (key: string): string[] => [...art.standIn(key)({ w: 640, h: 400 }).matchAll(/<image href="data:image\/webp;base64,/g)].map((m) => m[0]);
    expect(painted("scene/a1-home")).toEqual(["player", "trader"]);
    expect(painted("scene/a1-late")).toEqual(["keeper", "player"]);
    expect(held("scene/a1-home")).toHaveLength(2);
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
      ...["bg/offices/filing", "bg/nowhere/known", ART.plan(1), ART.face, ART.intro(2), ART.lost, "scene/a1-home", "card/beast_surprise", ...Object.keys(game.content.relics).map((id) => `relic/${id}`), "nothing/here"].map((k) => draw(art.standIn(k), 640, 360)),
      draw(look.cage, 300, 260),
      draw(look.cell, 160, 220),
      draw(look.tally(12), 120, 40),
      draw(look.camera, 120, 88),
      (stage.backdrop("bg/nowhere/known") as { drawn: Drawn }).drawn({ w: 1024, h: 420 }),
    ];
    const strays = [...new Set(drawn.flatMap(coloursIn))].filter((c) => !INKS.has(c));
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
    for (const r of ["starter", "common", "uncommon", "rare", "special"] as const) {
      const tag = slot(gloss.card!.rarity!(face(1, r)));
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
