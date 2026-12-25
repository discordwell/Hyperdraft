// The room a fight was won in, with Wren in it (skin/digs.ts, slabs.tsx): where everything stands in it, that her blow opens
// the rock, and that a dig on is told in its order, the blow, what it broke, and what heard it.

import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Stamp } from "../skin/batch.ts";
import { DIG, DigScene } from "../skin/digs.ts";
import { METAL } from "../skin.tsx";
import { look } from "../art.tsx";
import { inRun, remainsOf } from "../skin/remains.ts";
import { drawLies, liesAcross } from "../skin/rock.ts";
import { edgeOf, wonPlaces } from "../slabs.tsx";
import type { Rect } from "../../../../packages/shell/src/game.ts";

// No canvas in Node: a picture is known by its own element, and holds nothing.
beforeAll(() => {
  const ctx = { createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: () => {} };
  vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
});

const SLOW = 320, WOLF = { enemy: "delve_wolf", i: 0, of: 1 };
const placesOf = (w: number, h: number, n = 3, enemy = WOLF.enemy) => wonPlaces({ w, h }, { ...WOLF, enemy }, { n, least: { w: 150, h: 210 }, most: 200, dig: true });
const apart = (a: Rect, b: Rect): boolean => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

describe("the room a fight was won in", () => {
  // 2026-12-23, asked for: "Three slabs stand in the wall where she struck ... the black opening in the rock at the right is the way on ... the hole in the floor is Dig on."
  it.each([[1024, 768], [1280, 720], [1440, 900], [1800, 900]])("on %i by %i has the slabs in the rock beside her, the dark way right of them, and the hole in the floor under them all", (w, h) => {
    const p = placesOf(w, h), all = [...p.offers, p.way, p.pit!];
    expect(p.offers).toHaveLength(3);
    for (const r of all) expect([r.x >= 0, r.y >= 0, r.x + r.w <= w, r.y + r.h <= p.ledge]).toEqual([true, true, true, true]);
    for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) expect(apart(a, b), JSON.stringify([a, b])).toBe(true);
    for (const r of p.offers) {
      expect(r.x).toBeGreaterThan(p.room.home * p.unit);
      expect(r.x + r.w).toBeLessThan(p.way.x);
      expect(r.y + r.h).toBeLessThan(p.foot);
      expect(r.w).toBeGreaterThanOrEqual(150);
    }
    expect(p.pit!.y).toBeGreaterThan(p.foot);
  });

  // Found 2026-12-23 on both sizes: the third slab cut the one she felled in two, and the bar cut the crown off a phone's dark way.
  it.each([[1024, 768], [1280, 720], [1440, 900]])("on %i by %i has the one she felled lie clear of the slabs, of the hole and of him who waits by it", (w, h) => {
    for (const enemy of ["delve_wolf", "delve_noonman", "delve_thaw", "delve_tor", "delve_badger", "delve_eel", "delve_maren", "delve_toad", "delve_geode"]) {
      const p = placesOf(w, h, 3, enemy), body = liesAcross(look.figureArt(enemy), Math.round(p.lies.tall / p.unit)), wide = body.w * p.unit, tall = body.h * p.unit;
      expect(p.lies.y - tall, enemy).toBeGreaterThanOrEqual(p.offers[0]!.y + p.offers[0]!.h);
      expect(apart({ x: p.lies.x - wide / 2, y: p.lies.y - tall, w: wide, h: tall }, p.pit!), enemy).toBe(true);
      // He stands on the control's right part and rises over it (digon.tsx).
      expect(p.lies.x - wide / 2, enemy).toBeGreaterThan(p.pit!.x + p.pit!.w - 40);
    }
  });

  // Regression (a run filmed, 2026-12-23): the Great Tor came apart into stones, and on the next page it lay there whole, on its side.
  it("has the Great Tor lie in the pieces it came apart into, low and wide about the hole it stood in, and the small one off its head by her", () => {
    const tall = 104, lies = liesAcross(look.figureArt("delve_tor"), tall), wolf = liesAcross(look.figureArt("delve_wolf"), tall);
    expect(lies.w).toBeGreaterThan(2 * tall);
    expect(lies.h).toBeLessThan(tall / 2);
    const drawn = (enemy: string) => {
      const at: { readonly x: number; readonly w: number }[] = [];
      drawLies((_, x, _y, w) => void at.push({ x, w }), { art: look.figureArt(enemy), x: 300, y: 100, tall }, { x: 60, y: 100 });
      return at;
    };
    const by = (at: { readonly x: number; readonly w: number }[]) => at.filter((d) => d.x + d.w / 2 < 200);
    expect(by(drawn("delve_tor"))).toHaveLength(1);
    expect(by(drawn("delve_wolf"))).toHaveLength(0);
    expect(wolf.w).toBeLessThan(lies.w);
  });

  // Regression (each boss's end filmed, 2026-12-24): his maul had flown out of his hands and his stones had come down after him, and here he lay with it in his hands and no stone about.
  // In a run's own picture, that is; in the room it stays up on the landing where it felled him.
  it("has the Mason lie with nothing in his hands and his stones about him, and in a run's picture his maul apart", () => {
    const art = look.figureArt("delve_maren"), r = inRun(art, 1)!, full = Array.from({ length: r.w }, (_, x) => Array.from({ length: r.h }, (_, y) => r.pixels[y * r.w + x]).some(Boolean)), gap = full.indexOf(false, full.indexOf(true));
    expect(gap).toBeGreaterThan(r.w * 0.2);
    expect(gap).toBeLessThan(r.w * 0.5);
    expect(full.slice(full.indexOf(true, gap), full.lastIndexOf(true)).every(Boolean)).toBe(true);
    expect(remainsOf(art, 1)!.raster.w).toBeLessThan(r.w - gap);
  });

  // Regression (looked at, 2026-12-24): one shadow lay between the two, and the lid hung over it.
  it("has each half of the Geode lie on a shadow of its own", () => {
    const at: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly alpha: number }[] = [];
    drawLies((_, x, y, w, h, alpha = 1) => void at.push({ x, y, w, h, alpha }), { art: look.figureArt("delve_geode"), x: 300, y: 100, tall: 60 }, { x: 60, y: 100 });
    const body = at.at(-1)!, shades = at.filter((r) => r.alpha < 1), middle = body.x + body.w / 2;
    expect(shades).toHaveLength(2);
    expect([shades[0]!.x + shades[0]!.w, shades[1]!.x].map((x) => Math.sign(x - middle))).toEqual([-1, 1]);
    for (const r of shades) expect([r.x >= body.x, r.x + r.w <= body.x + body.w, r.y < body.y + body.h]).toEqual([true, true, true]);
  });

  // 2026-12-24, as asked: "nothing of a foe's lies on what is hers".
  it.each([[1024, 768], [1280, 720], [1440, 900], [1800, 900]])("on %i by %i has the Adder's neck go over the ground's edge clear of her plate, and end over the ledge where her tiles lie", (w, h) => {
    const p = wonPlaces({ w, h }, { enemy: "delve_adder", i: 0, of: 1 }, { n: 3, least: { w: 150, h: 210 }, most: 200, dig: false }), { unit } = p, at: Rect[] = [];
    drawLies((_, x, y, w, h) => void at.push({ x: x * unit, y: y * unit, w: w * unit, h: h * unit }), { art: look.figureArt("delve_adder"), x: p.lies.x / unit, y: p.lies.y / unit, tall: p.lies.tall / unit, edge: edgeOf(p) }, { x: 0, y: 0 });
    const body = at.at(-1)!;
    expect(body.x).toBeGreaterThan(p.plate.x + p.plate.w);
    expect(body.y + body.h).toBeGreaterThan(p.high + 26 * unit);
    expect(body.y + body.h).toBeLessThanOrEqual(p.ledge);
  });

  it("opens the rock as her blow lands, and is still soon after", () => {
    const scene = new DigScene(placesOf(1440, 900).room);
    scene.breaks(0, 400, true);
    expect([scene.open(399), scene.open(400), scene.moving(500), scene.moving(3000)]).toEqual([false, true, true, false]);
    // It has come up out of the ground by then, and does so once.
    expect([scene.risen(0), scene.risen(350)]).toEqual([0, 1]);
    scene.breaks(3000, 110, false);
    expect(scene.risen(3000)).toBe(1);
  });

  it("is heard as she digs on: what hears her comes after the blow, turns, and is gone at the end", () => {
    const { room } = placesOf(1440, 900), scene = new DigScene(room), ink = METAL.bluesilver;
    scene.dig(0, SLOW, 1, ink);
    const at = (slow: number) => {
      const drawn: { readonly x: number; readonly turned: boolean }[] = [];
      const to = (turned: boolean): Stamp => (_, x) => void drawn.push({ x, turned });
      scene.draw(to(false), () => to(true), slow * SLOW, { ink, who: "enemy/delve_wolf" }, false);
      return { far: drawn.filter((d) => d.x > room.w / 2 && d.x < room.w).length, turned: drawn.some((d) => d.turned) };
    };
    const alone = at(DIG.blow).far;
    expect(at(DIG.out).far).toBeGreaterThan(alone);
    expect([at(DIG.out).turned, at(DIG.turns + 0.5).turned]).toEqual([false, true]);
    expect(at(DIG.gone).far).toBe(alone);
    expect(scene.moving((DIG.gone + 1) * SLOW)).toBe(false);
  });

  it("has nobody but her where nothing moves", () => {
    const { room } = placesOf(1440, 900), scene = new DigScene(room), far: number[] = [];
    scene.draw((_, x) => void (x > room.w / 2 && far.push(x)), () => () => { throw new Error("nobody runs"); }, 0, { ink: METAL.bluesilver, who: "enemy/delve_wolf" }, true);
    expect(far).toEqual([]);
  });
});
