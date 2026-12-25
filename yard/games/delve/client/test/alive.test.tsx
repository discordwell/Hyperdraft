// What lives in a painted room while nobody does anything (skin/alive.ts; 2026-12-23, as asked: "The night lives. Lamps
// flicker, each in its own time. Smoke climbs in cubes, stars go out and come back, a tuft bends.").

import { afterEach, describe, expect, it, vi } from "vitest";
import { aliveIn, live } from "../skin/alive.ts";
import { bunkhouse } from "../skin/bunkhouse.ts";
import { STEP } from "../skin/lives.ts";
import { room } from "../skin/land.ts";
import type { Lives, Raster } from "../skin/voxels.ts";
import { entrance, garden, roadside } from "../skin/world.ts";

const W = 311, H = 168;
const CART = { from: 110, to: 210, shelves: [84, 58], board: 3, roof: 130, hem: 112, ground: 26 };
const ROOMS = { left: 19, pitch: 90, foot: 60 };
const PLACES: readonly (readonly [string, Raster])[] = [
  ["the title", entrance(W, H)], ["the garden", garden(W, H)], ["the bunk", bunkhouse("fell", W, H, ROOMS)], ["the bunk in the caves", bunkhouse("salt", W, H, ROOMS)],
  ["the stall", roadside("fell", W, H, CART)], ["the meadow of a fight", room("fell", 288, 88)], ["an old tunnel", room("fell", 288, 88, false, undefined, undefined, { gone: 0, round: "tunnel" })], ["the caves of a fight", room("salt", 288, 88)], ["the hall of a fight", room("hall", 288, 88)],
];
/** Two minutes of it. */
const LONG = Array.from({ length: 1440 }, (_, i) => i);

/** The picture as it is seen at a step. */
function seen(world: Raster, step: number): readonly string[] {
  const px = [...world.pixels];
  for (const { r, x, y } of aliveIn(world).at(step)) r.pixels.forEach((ink, i) => {
    const a = x + (i % r.w), b = y + Math.floor(i / r.w);
    if (ink !== "" && a >= 0 && b >= 0 && a < world.w && b < world.h) px[b * world.w + a] = ink;
  });
  return px;
}
const middle = (world: Raster, o: Lives) => (o.y + Math.floor(o.h / 2)) * world.w + o.x + Math.floor(o.w / 2);

describe("what lives in a painted room", () => {
  it.each(PLACES)("%s: something of it moves within ten seconds, and what lies over it is only patches", (_, world) => {
    const shows = new Set<object>();
    for (const step of LONG.slice(0, 120)) {
      const over = aliveIn(world).at(step);
      for (const { r } of over) shows.add(r);
      expect(over.reduce((n, { r }) => n + r.pixels.filter((ink) => ink !== "").length, 0)).toBeLessThan((world.w * world.h) / 10);
    }
    expect(shows.size).toBeGreaterThan(2);
  });

  it("each lamp flickers in its own time, and stands as it was painted more than a third of it", () => {
    const world = room("fell", 288, 88), lamps = world.living.filter((o) => o.what === "lamp");
    expect(lamps).toHaveLength(3);
    const told = LONG.map((step) => { const px = seen(world, step); return lamps.map((o) => px[middle(world, o)]!); });
    const apart = lamps.map((o, i) => told.filter((t) => t[i] !== world.pixels[middle(world, o)]).length);
    for (const n of apart) {
      expect(n).toBeGreaterThan(LONG.length / 10);
      expect(n).toBeLessThan((LONG.length * 2) / 3);
    }
    const changes = lamps.map((_, i) => told.flatMap((t, k) => (k > 0 && t[i] !== told[k - 1]![i] ? [k] : [])));
    for (const [a, b] of [[0, 1], [1, 2], [0, 2]] as const) expect(changes[a]!.filter((k) => changes[b]!.includes(k)).length).toBeLessThan(changes[a]!.length / 2);
  });

  it("a star that goes out comes back, and most stand at any time", () => {
    const world = room("fell", 288, 88), stars = world.living.filter((o) => o.what === "star" && world.pixels[o.y * world.w + o.x] !== world.pixels[o.y * world.w + o.x - 1]);
    const out = LONG.map((step) => { const px = seen(world, step); return stars.filter((o) => px[o.y * world.w + o.x] !== world.pixels[o.y * world.w + o.x]).length; });
    expect(Math.max(...out)).toBeGreaterThan(0);
    expect(Math.max(...out)).toBeLessThan(stars.length / 3);
    expect(Math.min(...out)).toBe(0);
  });

  it("a room of the bunk that can't be used tonight has no smoke, no lamp and no fire", () => {
    const kinds = (r: Raster) => r.living.map((o) => o.what).filter((o) => o === "lamp" || o === "fire" || o === "smoke").sort();
    expect(kinds(bunkhouse("fell", W, H, ROOMS))).toEqual(["fire", "fire", "lamp", "smoke", "smoke"]);
    expect(kinds(bunkhouse("fell", W, H, ROOMS, ["out", "out", "out"]))).toEqual([]);
  });
});

// Regression (2026-12-24, over a whole run on a phone): every picture a page or a fight had shown kept all the small pictures
// of its living things, and those each its cells beside its canvas: 24 MB more than before anything lived.
describe("what lives in a picture is held", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("as canvases alone once it is shown, and only for the six pictures seen last", () => {
    vi.stubGlobal("document", undefined);
    vi.stubGlobal("OffscreenCanvas", class { readonly getContext = () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: () => {} }); });
    const world = garden(W, H), was = aliveIn(world), shows = () => was.at(3).map(({ r }) => r.pixels.length);
    expect(Math.min(...shows())).toBeGreaterThan(0);
    for (const _ of was.ready(0));
    expect(Math.max(...shows())).toBe(0);
    const others = Array.from({ length: 6 }, () => garden(80, 60));
    for (const o of others.slice(1)) aliveIn(o);
    expect(aliveIn(world)).toBe(was);
    for (const o of others) aliveIn(o);
    expect(aliveIn(world)).not.toBe(was);
  });
});

describe("a page's scene that lives", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A page that shows a picture twice as large: every drawing on it, and its frames by hand. */
  function page(world: Raster, lively: boolean) {
    const drawn: { readonly w: number; readonly h: number }[] = [], frames: ((t: number) => void)[] = [], shown = { hidden: false }, made = { pictures: 0 };
    const canvas = () => ({ width: 0, height: 0, getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(4 * w * h) }), putImageData: () => void made.pictures++ }) });
    vi.stubGlobal("document", { createElement: canvas, get hidden() { return shown.hidden; } });
    vi.stubGlobal("requestAnimationFrame", (next: (t: number) => void) => frames.push(next));
    const el = { width: 2 * world.w, height: 2 * world.h, getContext: () => ctx, addEventListener: () => {}, removeEventListener: () => {} };
    const ctx = { canvas: el, setTransform: () => {}, drawImage: (...a: number[]) => drawn.push({ w: a.length > 5 ? a[7]! : a[3]!, h: a.length > 5 ? a[8]! : a[4]! }) };
    const stop = live(el as unknown as HTMLCanvasElement, world, 0, lively);
    /** So many ms of frames, 60 in a second; how many of them painted. */
    const run = (from: number, ms: number): number => {
      let painted = 0;
      for (let t = from; t < from + ms; t += 1000 / 60) {
        const had = drawn.length;
        for (const next of frames.splice(0)) next(t);
        if (drawn.length > had) painted++;
      }
      return painted;
    };
    return { drawn, frames, shown, made, stop, run };
  }

  it("paints the whole picture once and then only patches, at most twelve times a second", () => {
    const world = room("fell", 288, 88), p = page(world, true);
    expect(p.drawn[0]).toEqual({ w: 576, h: 176 });
    const whole = p.drawn.length, painted = p.run(10_000, 5000);
    expect(painted).toBeGreaterThan(10);
    expect(painted).toBeLessThanOrEqual(5000 / STEP + 1);
    for (const d of p.drawn.slice(whole)) expect(d.w * d.h).toBeLessThan((576 * 176) / 10);
    p.stop();
    p.run(20_000, 100);
    expect(p.frames).toEqual([]);
  });

  // At a map's first steps one frame in five took up to 28 ms (measured 2026-12-23).
  it("makes the pictures of a step in the frames before it, and none in the frame that paints it", () => {
    vi.stubGlobal("performance", { now: () => 0 });
    const p = page(room("fell", 288, 88), true);
    p.run(50_000, 200);
    let ahead = 0;
    for (let t = 50_200; t < 55_000; t += 1000 / 60) {
      const had = p.made.pictures, painted = p.run(t, 1);
      if (painted > 0) expect(p.made.pictures).toBe(had);
      else ahead += p.made.pictures - had;
    }
    expect(ahead).toBeGreaterThan(10);
    p.stop();
    p.run(60_000, 100);
  });

  it("paints nothing while the page is hidden", () => {
    const p = page(room("fell", 288, 88), true);
    p.run(30_000, 500);
    p.shown.hidden = true;
    expect(p.run(31_000, 5000)).toBe(0);
    p.shown.hidden = false;
    expect(p.run(37_000, 1000)).toBeGreaterThan(0);
    p.stop();
    p.run(40_000, 100);
  });

  it("stands still where nothing moves: it asks for no frame at all", () => {
    const p = page(room("fell", 288, 88), false);
    expect(p.frames).toEqual([]);
  });
});
