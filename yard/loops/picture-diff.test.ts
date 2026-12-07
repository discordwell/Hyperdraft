// The picture diff (picture-diff.ts; BUILD.md X2) on pictures it draws itself: PNGs read back exactly under every row
// filter a browser writes, two takes of the same pictures are clean, and a planted shift of two pixels is flagged with
// its box and named as a shift. On real builds: loops/README.md, and notes/harness-X2.md for the check as run.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateSync, crc32 } from "node:zlib";
import { afterAll, describe, expect, it } from "vitest";
import type { Picture } from "./picture-diff.ts";
import { clean, decodePng, diffLine, diffPictures, diffTakes, encodePng, playOfId } from "./picture-diff.ts";

/** A dark field with a lit card at (x, y) and some texture, so a shift has something to find. */
function scene(width: number, height: number, cardX: number, cardY: number): Picture {
  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const inCard = x >= cardX && x < cardX + 30 && y >= cardY && y < cardY + 40;
      rgba.set(inCard ? [220, 200 - ((x - cardX) % 7) * 9, 120 + ((y - cardY) % 5) * 11, 255] : [20 + ((x * 2 + y) % 4), 24, 30, 255], i);
    }
  return { width, height, rgba };
}

/** An RGB PNG whose rows use the filter given (0 to 4), as a browser's encoder chooses one a row. */
function rgbPng(p: Picture, filterOf: (row: number) => number): Buffer {
  const stride = p.width * 3;
  const px = new Uint8Array(stride * p.height);
  for (let i = 0; i < p.width * p.height; i++) px.set(p.rgba.subarray(i * 4, i * 4 + 3), i * 3);
  const raw = Buffer.alloc((stride + 1) * p.height);
  for (let y = 0; y < p.height; y++) {
    const f = filterOf(y);
    raw[y * (stride + 1)] = f;
    for (let x = 0; x < stride; x++) {
      const v = px[y * stride + x]!;
      const a = x >= 3 ? px[y * stride + x - 3]! : 0;
      const b = y > 0 ? px[(y - 1) * stride + x]! : 0;
      const c = x >= 3 && y > 0 ? px[(y - 1) * stride + x - 3]! : 0;
      const e = a + b - c;
      const paeth = Math.abs(e - a) <= Math.abs(e - b) && Math.abs(e - a) <= Math.abs(e - c) ? a : Math.abs(e - b) <= Math.abs(e - c) ? b : c;
      const pred = [0, a, b, (a + b) >> 1, paeth][f]!;
      raw[y * (stride + 1) + 1 + x] = (v - pred) & 255;
    }
  }
  const chunk = (kind: string, body: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(body.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([Buffer.from(kind, "latin1"), body])) >>> 0);
    return Buffer.concat([len, Buffer.from(kind, "latin1"), body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(p.width, 0);
  ihdr.writeUInt32BE(p.height, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const base = scene(120, 90, 40, 20);
const shifted = scene(120, 90, 42, 20);

describe("reading PNGs", () => {
  it("reads its own RGBA PNG back exactly", () => {
    expect(decodePng(encodePng(base))).toEqual(base);
  });

  it("reads an RGB PNG back exactly under each row filter, and all five mixed", () => {
    for (const f of [0, 1, 2, 3, 4]) expect(decodePng(rgbPng(base, () => f))).toEqual(base);
    expect(decodePng(rgbPng(base, (y) => y % 5))).toEqual(base);
  });
});

describe("comparing two pictures", () => {
  it("finds nothing between a picture and itself drawn again", () => {
    expect(diffPictures(base, scene(120, 90, 40, 20))).toEqual({ same: true });
  });

  it("flags a card moved two pixels right, with its box, and names the shift", () => {
    const d = diffPictures(base, shifted);
    if (d.same || "size" in d) throw new Error("not flagged");
    expect(d.box).toEqual({ x0: 40, y0: 20, x1: 71, y1: 59 });
    expect(d.pixels).toBeGreaterThan(80);
    expect(d.shift).toMatchObject({ dx: 2, dy: 0 });
    expect(diffLine("x.png", d)).toMatch(/^x\.png: \d+ pixels differ in x 40\.\.71, y 20\.\.59, by up to \d+; B is A shifted by \(2, 0\)/);
  });

  it("flags a one-channel change of one pixel, which no shift explains", () => {
    const one = { ...base, rgba: base.rgba.slice() };
    one.rgba[(50 * 120 + 10) * 4 + 1]! += 1;
    expect(diffPictures(base, one)).toEqual({ same: false, pixels: 1, box: { x0: 10, y0: 50, x1: 10, y1: 50 }, most: 1, shift: null });
  });

  it("flags a picture of another size", () => {
    expect(diffPictures(base, scene(121, 90, 40, 20))).toEqual({ same: false, size: "120x90 against 121x90" });
  });
});

describe("comparing two takes", () => {
  const dirs: string[] = [];
  /** A take's folder; `filter` writes each picture as an RGB PNG under that row filter, else as an RGBA one. */
  const takeOf = (pictures: Record<string, Picture>, filter?: number): string => {
    const d = mkdtempSync(join(tmpdir(), "x2-take-"));
    dirs.push(d);
    for (const [name, p] of Object.entries(pictures)) writeFileSync(join(d, name), filter === undefined ? encodePng(p) : rgbPng(p, () => filter));
    return d;
  };
  afterAll(() => {
    for (const d of dirs) rmSync(d, { recursive: true, force: true });
  });

  it("is clean on the same pictures, though the files were written another way", () => {
    const a = takeOf({ "hand@1440x900.png": base, "office@1440x900.png": shifted }, 1);
    const b = takeOf({ "hand@1440x900.png": base, "office@1440x900.png": shifted }, 4);
    const d = diffTakes(a, b);
    expect(clean(d)).toBe(true);
    expect(d.compared).toBe(2);
  });

  it("lists a picture a take found unsteady and does not judge it; a steady one that differs fails", () => {
    const a = takeOf({ "hand@1440x900.png": base, "office@1440x900.png": base });
    const b = takeOf({ "hand@1440x900.png": shifted, "office@1440x900.png": base });
    writeFileSync(join(b, "take.json"), JSON.stringify({ unsteady: ["hand@1440x900.png"] }));
    const d = diffTakes(a, b);
    expect(d.unjudged).toEqual(["hand@1440x900.png"]);
    expect(clean(d)).toBe(true);
    writeFileSync(join(b, "take.json"), JSON.stringify({ unsteady: ["office@1440x900.png"] }));
    expect(clean(diffTakes(a, b))).toBe(false);
  });

  it("flags the planted shift and a picture on one side only", () => {
    const a = takeOf({ "hand@1440x900.png": base, "office@1440x900.png": base, "map@1440x900.png": base });
    const b = takeOf({ "hand@1440x900.png": shifted, "office@1440x900.png": base });
    const d = diffTakes(a, b);
    expect(clean(d)).toBe(false);
    expect(d.differ.map((x) => x.file)).toEqual(["hand@1440x900.png"]);
    expect(d.onlyA).toEqual(["map@1440x900.png"]);
  });
});

describe("the play a frame's id names", () => {
  it("reads runs and sampled encounters, a case named or not", () => {
    expect(playOfId("run/expert/hard/1063045/148")).toEqual({ play: { kind: "run", skill: "expert", seed: 1063045, difficulty: "hard" }, at: 148, key: "run/expert/hard/1063045" });
    expect(playOfId("encounter/greedy/7400027/0")).toMatchObject({ play: { kind: "encounter", skill: "greedy", seed: 7400027 }, at: 0 });
    expect(playOfId("encounter/greedy/the_roofs/7400027/3")).toMatchObject({ play: { setup: { caseId: "the_roofs" } }, at: 3 });
    // A place drawn from an office frame's state (loops/frames.ts) is that state's play.
    expect(playOfId("run/expert/regular/1056045/346#district-flats")).toEqual({ play: { kind: "run", skill: "expert", seed: 1056045, difficulty: "regular" }, at: 346, key: "run/expert/regular/1056045" });
  });

  it("names none for frames no player recorded", () => {
    for (const id of ["ref/v2-boss", "ex/scry-twice/3", "made/hales_shadow/run/greedy/regular/1057074/732", "run/nobody/regular/1/2"]) expect(playOfId(id)).toBeNull();
  });
});
