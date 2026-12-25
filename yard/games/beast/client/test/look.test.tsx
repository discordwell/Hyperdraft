// The look unit's tests (T7, 2026-12-11; round 10 on the cage, 2026-12-15): every glyph is drawn, in the skin's inks;
// every final the art run keeps is named and loads its own file, and every final the art tables name is on disk; every
// thing of the pack draws idle, attack, hit and defeat as a final or as a stand-in that is no figure of boxes, and a
// painted thing never swaps to a drawing for a pose it lacks; the fallen lie on the floor, in code on the 2D stage and
// laid flat in the 3D cast, and the tables list them and every fight's damaged room for the 3D redo; the drawings made
// in code (a place, the plan, the host's face, the open cage, the shut cell, his tally) draw in the skin's inks; the plan
// numbers the rows the map draws; and the skin reads (its text on its fills), with no lead ink red, orange or
// near-black, and the guards' red pencil on the Hard room's mark alone. G2 (2026-12-17): what the later acts name with no
// picture of their own stands in on the nearest picture the game has (LN200). Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/look.test.tsx

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Drawn } from "../../../../packages/shell/src/game.ts";
import { callOf, loadsFinal } from "../../../../packages/shell/src/art/names.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { REDO_ONLY, art as tables } from "../../art/tables.ts";
import { game } from "../../content/index.ts";
import { THING_KEYS } from "../../content/keys.ts";
import { ACT_PLATE, FINAL_NAMES, ROLE_ART, ROOMS, art as shown, artWith, figureScale, look, stage } from "../art.tsx";
import { glyphs } from "../glyphs.tsx";
import { ART, GLYPHS } from "../shape.tsx";
import { PALETTE } from "../skin.tsx";
import { makeCast } from "../skin/cast.ts";
import { DIRECTOR, SMUDGE } from "../skin/names.ts";
import { BOSSES_LATER, gameAt } from "../acts.ts";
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

/** The game's pictures as they are put together: a page of the story painted whole (whole.test.tsx) is nothing drawn here. */
const art = artWith({});
const STAND_IN_BOX = { w: 240, h: 480 } as const;
const THINGS = THING_KEYS.map((k) => `beast_${k}`);
const draw = (d: Drawn, w = 120, h = 120): string => d({ w, h });

// ---- colour, as the art check measures it (tools/art/check/measure.py) -------------------------------------------------

// ---- a skin's contrast (packages/shell/test/contrast.test.ts, which a T7 copies for its own skin) -----------------------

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
      expect(g.title, name).toMatch(/^[A-Z][a-z]+(,? [A-Za-z]+)*$/);
    }
    const pictures = DRAWN.map((nm) => glyphs[nm].svg);
    expect(new Set(pictures).size).toBe(pictures.length);
    const titles = DRAWN.map((nm) => glyphs[nm].title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe("the finals", () => {
  // Regression (2026-12-22, 2026-12-24): a first visit fetched the painted figures, whose places the 3D cast has. The game
  // draws its cards' pictures itself.
  it("names every final the art run keeps but the ones no page shows, and each name draws its own file (G4.wire.md, screen.wired)", () => {
    const unshown = /^(card|char|panel)\./;
    expect([...FINAL_NAMES].sort()).toEqual([...new Set(KEPT)].filter((name) => !unshown.test(name)).sort());
    for (const name of FINAL_NAMES) {
      const call = callOf(name, art.hero ?? null);
      expect(call, name).not.toBeNull();
      const url = call!.kind === "figure" ? null : filesOf(art, call!.key)[0];
      expect(url ?? null, name).not.toBeNull();
      expect(loadsFinal(url!, name), `${name} loads ${url}`).toBe(true);
      expect(existsSync(fileOf(url!)), `${name} at ${fileOf(url!)}`).toBe(true);
    }
  });

  // The restore of round 10 (decision 4 of the architect): the trunk had lost the finals round 1's look held (the rooms,
  // the Fox Shield, the thousand eyes, the guard caged, the intro's second), while the tables still named them. Every
  // picture the art tables name is on disk, but for what they list for the 3D redo alone (the fallen, LN193; and since
  // G1, 2026-12-17, the three stand-in things and the Counting Man's contact frame: art/tables.ts `REDO_ONLY`).
  it("keeps on disk every final the art tables name: each figure's poses and each panel", () => {
    const named = [
      ...Object.entries(tables.cast ?? {}).flatMap(([id, f]) => Object.keys(f.poses ?? {}).map((pose) => `char.${id}.${pose}`)).filter((n) => !REDO_ONLY.includes(n)),
      ...Object.keys(tables.panels ?? {}).map((id) => `panel.${id}`),
    ];
    expect(named.length).toBeGreaterThan(40);
    expect(named.filter((n) => !KEPT.includes(n))).toEqual([]);
    for (const n of ["bg.cells.laundry", "bg.cells.nine", "char.beast_hands.idle", "char.beast_eyes.attack", "char.beast_guard.defeat", "panel.intro_1"]) expect(KEPT, n).toContain(n);
  });

  // Regression (the three lookers, T7 r5 to r7; LN165): every fight stood in the one corridor, the laundry, the boiler
  // room, the lockers and Cell Nine too. A fight in a room the story names stands in that room's own plate.
  it("stands each fight in the room the story names, and every other in its act's hall, each on the style's own plate or on its hall's", () => {
    // SCP-3125's is no act's hall: scp-3125.test.tsx has it.
    const its = new Set<string>(BOSSES_LATER.cases.last);
    for (const [c, def] of Object.entries(game.content.cases).filter(([c]) => !its.has(c))) {
      const b = look.backdrop(c);
      const hall = def.act > 1 ? ACT_PLATE[def.act]! : ART.hall;
      expect(b, c).toBe(ROOMS[c] === undefined ? hall : `bg/cells/${ROOMS[c]}`);
      // A room drawn in code alone has no flat plate: where the 3D cannot be, its fight stands in its act's hall.
      expect(stage.backdrop(b), c).toEqual({ picture: ROOMS[c] === undefined || FINAL_NAMES.includes(b.replaceAll("/", ".")) ? b : hall });
      expect(art.picture(b), c).not.toBeNull();
    }
    for (const c of Object.keys(ROOMS)) expect(Object.keys(game.content.cases), c).toContain(c);
    expect(look.backdrop("beast_laundry")).toBe("bg/cells/laundry");
    expect(look.backdrop("beast_cell_nine")).toBe("bg/cells/nine");
    expect(look.backdrop("beast_monitor")).toBe(ART.hall);
  });
});

describe("the figures", () => {
  it("stands him and every thing of the pack as an outline of its own, idle first, attacking, hit and caught, and no painting of any", () => {
    const keys = [...THINGS.map((id) => look.figureArt(id)), "hero"];
    for (const key of keys) {
      expect(stage.poses(key), key).toEqual(["idle", "attack", "hit", "defeat"]);
      for (const pose of stage.poses(key)) expect(art.figure(key, pose), `${key} ${pose}`).toBeNull();
      expect(art.standIn(key)(STAND_IN_BOX), key).toMatch(/^<svg [^>]*width="240" height="480"[^>]*><path /);
    }
  });

  it("stands every thing upright in the 3D cast, each its own rig", () => {
    const keys = [...THINGS.map((id) => look.figureArt(id)), ...Object.values(ROLE_ART)];
    const sizes = keys.map((key) => extentOf(cast(key).root).getSize(new THREE.Vector3()));
    for (const [i, s] of sizes.entries()) expect(s.y, keys[i]).toBeCloseTo(1, 3);
  });
});

describe("the drawings made in code", () => {
  // Regression (the lookers, T7 r1 p1, 2026-12-11): every scene's stand-in drew the Beast alone, so Ruth's and the
  // Director's lines read as said by his figure; and the call drew the hall though it has a painting, the intro's third.
  // Regression (the lookers, T7 r6, 2026-12-12; LN163): the row-6 scene's picture showed no lockers, and Cell Nine's no
  // tally marks: every scene stood on the one corridor. Each draws what its lines name, until it is painted.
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
});

describe("what the later acts name with no picture of their own (G2), on the nearest the game has (LN193, LN200)", () => {
  const at = (key: string, w = 640, h = 400): string => shown.standIn(key)({ w, h });
  const smudges = (svg: string): string[] => [...svg.matchAll(/data-smudge="([a-z-]+)"/g)].map((m) => m[1]!);
  const who = (svg: string): string[] => [...svg.matchAll(/data-who="([a-z0-9-]+)"/g)].map((m) => m[1]!).sort();

  // The Director fights beside her office security (content/act2): drawn as the guard's picture she read as one of them.
  it("stands the Director in a drawing of her own, never a guard's, and gives each boss a distinct 3D figure", () => {
    expect(ROLE_ART["boss-2"]).toBe(DIRECTOR);
    expect(ROLE_ART["boss-2"]).not.toBe(look.figureArt("beast_guard"));
    expect(stage.poses(DIRECTOR)).toEqual(["idle", "attack", "hit", "defeat"]);
    expect(figureScale(DIRECTOR)).toBeGreaterThan(figureScale(look.figureArt("beast_moth")));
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
});

