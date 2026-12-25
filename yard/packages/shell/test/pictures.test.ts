// The pictures a build sends (node/pictures.ts). Bug (2026-12-22): a card's painting 1536 across, 118 KB, was drawn 450
// across, and a hand of five of them stood empty for seconds on the owner's line of 60 to 90 KB a second.

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { sentCopy, sizeOf } from "../node/pictures.ts";

const able = (() => {
  try {
    return execFileSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).includes("libwebp");
  } catch {
    return false;
  }
})();

describe.skipIf(!able)("the picture a page is sent", () => {
  let dir = "";
  /** A painting `w` by `h`; a figure's stands on a clear ground, `tall` high at its foot. */
  const paint = (name: string, w: number, h: number, tall = h): string => {
    const clear = tall === h ? [] : ["-vf", `format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(gte(Y,${h - tall}),255,0)'`];
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `testsrc2=s=${w}x${h}:r=1:d=1`, "-frames:v", "1", ...clear, join(dir, name)]);
    return join(dir, name);
  };
  const ROWS = { "card.": { across: 640 }, "char.": { tall: 200 } };
  const sent = (file: string) => sentCopy(file, ROWS, join(dir, "kept"));
  beforeAll(() => void (dir = mkdtempSync(join(tmpdir(), "yard-pictures-"))));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("is no wider than it is drawn, and never larger than the painting", async () => {
    expect(sizeOf(await sent(paint("card.brace.png", 1536, 600)))).toEqual({ w: 640, h: 250 });
    expect(sizeOf(await sent(paint("card.small.png", 300, 200)))).toEqual({ w: 300, h: 200 });
  });

  it("has every pose of a figure at one scale, by how tall its idle is painted", async () => {
    const idle = sizeOf(await sent(paint("char.bull.idle.png", 400, 800, 400)))!, attack = sizeOf(await sent(paint("char.bull.attack.png", 900, 700, 600)))!;
    expect(idle.w / 400).toBeCloseTo(0.5, 1);
    expect(attack.w / 900).toBeCloseTo(idle.w / 400, 2);
  });

  // 2026-12-22: two fittings painted with one picture were written to one file at once, and the build stopped.
  it("is made for two paintings of the same picture side by side", async () => {
    const copies = await Promise.all([sent(paint("card.bell.png", 900, 900)), sent(paint("card.brass_bell.png", 900, 900))]);
    expect(copies.map((c) => basename(c))).toEqual(["card.bell.webp", "card.brass_bell.webp"]);
  });

  it("is the file itself where the painting was not fetched", async () => {
    const pointer = join(dir, "card.pointer.webp");
    writeFileSync(pointer, "version https://git-lfs.github.com/spec/v1\noid sha256:00\nsize 1\n");
    expect(await sent(pointer)).toBe(pointer);
  });
});
