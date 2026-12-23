// The pictures a build sends (node/pictures.ts): none larger than its row says, every pose of a figure at its idle's
// scale, under the painting's own name. Regression (2026-12-22): a card's painting 1536 across, 118 KB, was drawn 450
// across, and a hand of five of them stood empty for seconds on the owner's line of 60 to 90 KB a second.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { measuredBy, sentCopy, sizeOf, stillFrom } from "../node/pictures.ts";
import { SENT, sentRow } from "../src/art/sent.ts";
import { loadsFinal } from "../src/art/names.ts";

const able = (() => {
  try {
    return execFileSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).includes("libwebp");
  } catch {
    return false;
  }
})();

describe("which row a picture is under", () => {
  it("is the longest that begins its name; none sends it at its own size", () => {
    const table = { ...SENT, "char.": { tall: 400 }, "char.car_": { tall: 200 } };
    expect(sentRow(table, "char.car_coal.attack")).toEqual({ tall: 200 });
    expect(sentRow(table, "char.bull.idle")).toEqual({ tall: 400 });
    expect(sentRow(table, "card.brace")).toEqual({ across: 640 });
    expect(sentRow(table, "bg.city.rail")).toBeNull();
  });
});

describe.skipIf(!able)("the copy the page is sent", () => {
  let dir = "";
  let cache = "";
  /** A painting `w` by `h` of moving bars; a figure's stands on a clear ground, `tall` high at its foot. */
  const paint = (name: string, w: number, h: number, tall = h): string => {
    const file = join(dir, name);
    const clear = tall === h ? [] : ["-vf", `format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(gte(Y,${h - tall}),255,0)'`];
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `testsrc2=s=${w}x${h}:r=1:d=1`, "-frames:v", "1", ...clear, file]);
    return file;
  };
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-pictures-"));
    cache = join(dir, "kept");
    mkdirSync(cache);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("is no wider than its row, lighter, and kept for the next build under the painting's name", async () => {
    const card = paint("card.brace.png", 1536, 600);
    const copy = await sentCopy(card, SENT, cache);
    expect(sizeOf(copy)).toEqual({ w: 640, h: 250 });
    expect(statSync(copy).size).toBeLessThan(statSync(card).size / 2);
    expect(loadsFinal(basename(copy), "card.brace")).toBe(true);
    const made = statSync(copy).mtimeMs;
    expect(await sentCopy(card, SENT, cache)).toBe(copy);
    expect(statSync(copy).mtimeMs).toBe(made);
  });

  // Regression (2026-12-22): two fittings painted with one picture were written to one file at once, and the build stopped.
  it("is made for two paintings of the same picture side by side", async () => {
    const [one, two] = [paint("relic.bell.png", 900, 900), paint("relic.brass_bell.png", 900, 900)];
    const copies = await Promise.all([sentCopy(one, SENT, cache), sentCopy(two, SENT, cache)]);
    expect(copies.map((c) => sizeOf(c))).toEqual([sizeOf(copies[0]!), sizeOf(copies[0]!)]);
    expect(copies.map((c) => basename(c))).toEqual(["relic.bell.webp", "relic.brass_bell.webp"]);
  });

  it("is never larger than the painting", async () => {
    const small = paint("card.small.png", 300, 200);
    expect(sizeOf(await sentCopy(small, SENT, cache))).toEqual({ w: 300, h: 200 });
  });

  it("stands every pose of a figure at its idle's scale, by how tall the idle is painted", async () => {
    const idle = paint("char.bull.idle.png", 400, 800, 400);
    const attack = paint("char.bull.attack.png", 900, 700, 600);
    expect(measuredBy(attack)).toBe(idle);
    const table = { "char.": { tall: 200 } };
    const [a, b] = [sizeOf(await sentCopy(idle, table, cache))!, sizeOf(await sentCopy(attack, table, cache))!];
    expect(a.w / 400).toBeCloseTo(0.5, 1);
    expect(b.w / 900).toBeCloseTo(a.w / 400, 2);
    expect(b.h / 700).toBeCloseTo(a.h / 800, 2);
  });

  // A game's own photograph of its 3D title is a JPEG, and stands small in the page before the script as its paintings do.
  it("knows a JPEG's size, and makes its still", async () => {
    const photograph = paint("title.jpg", 1200, 500);
    expect(sizeOf(photograph)).toEqual({ w: 1200, h: 500 });
    expect(await stillFrom(photograph, 1728)).toMatch(/^data:image\/webp;base64,/);
  });

  it("is the file itself where the painting was not fetched", async () => {
    const pointer = join(dir, "card.pointer.webp");
    writeFileSync(pointer, "version https://git-lfs.github.com/spec/v1\noid sha256:00\nsize 1\n");
    expect(await sentCopy(pointer, SENT, cache)).toBe(pointer);
  });
});
