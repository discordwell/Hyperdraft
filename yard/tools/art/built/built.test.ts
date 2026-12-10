// The built route's promises (DESIGN 7.1): a model is text whose faults are named by file and line; a figure stands on
// its feet whatever it holds; one shown facing left is the mirror of itself facing right, lit on its face; one command
// renders every final, then only what changed, into the finals the painted route makes; a height the game states is
// rendered at that size; a scene renders whole at the catalog's size.

import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { SIZE } from "../jobs.ts";
import { REPO } from "../check/game.ts";
import { MODELS_ONLY, buildStyle, figureFrame, figureScene, skippedLines } from "./build.ts";
import { recordStale } from "./record.ts";
import { parseLook, parseScene, readLook, readScene, renderScene } from "./look.ts";
import { key, loadModel, parseModel } from "./model.ts";
import { blank, decodePng, encodePng } from "./png.ts";
import { footing, posedParts, render } from "./render.ts";
import { EXAMPLE } from "./plant.ts";

const scratch = mkdtempSync(join(tmpdir(), "yard-built-test-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const palette = (): string => "colour skin #e0b090\ncolour eye #102030\ncolour wood #806040\n";
const parse = (text: string) => parseModel(text, "t.vox", palette);
const look = readLook(EXAMPLE);

describe("the model format", () => {
  it("refuses an unknown colour, naming the file and the line", () => {
    expect(() => parse("use palette\npart a\n  box 0 0 0 1 1 1 orange\n")).toThrow(/t\.vox:3: unknown colour "orange"/);
  });
  it("mirrors a part's voxels and pivot across z = 0", () => {
    const m = parse("use palette\npart a pivot 0 1 2\n  box 0 0 1 1 1 2 skin\npart b like a mirror\n");
    const b = m.parts.find((p) => p.name === "b")!;
    expect(b.pivot).toEqual([0, 1, -2]);
    expect(b.cells.has(key(0, 0, -2)) && b.cells.has(key(0, 0, -3))).toBe(true);
  });
  it("reads every model and scene of the example style", () => {
    for (const f of ["miner", "prowler", "boss"]) expect(loadModel(join(EXAMPLE, "figures", `${f}.vox`), () => readFileSync(join(EXAMPLE, "palette.vox"), "utf8")).poses.has("hit")).toBe(true);
    expect(readScene(join(EXAMPLE, "scenes", "bg.hillside.night.scene")).size).toEqual(SIZE.plate);
    expect(() => parseScene("size card\ncamera px 4\nobject a.vox\nweather rain\n", "x.scene")).toThrow(/x\.scene:4: unknown line "weather"/);
    expect(() => parseLook(JSON.stringify({ camera: {} }), "look.json")).toThrow(/"hero"/);
  });
});

describe("standing and facing", () => {
  // Regression (the raster prototype): a pick swung below the feet set the ground and lifted the figure.
  it("a loose part does not set the ground: the lowest fixed cube does", () => {
    const m = parse("use palette\npart body\n  box 0 2 0 2 4 2 skin\npart pick parent body pivot 0 2 0 loose\n  box 0 -3 0 1 5 1 wood\n");
    expect(posedParts(m, "rest", true).find((p) => p.part.name === "body")!.m[7]).toBe(-2);
  });
  // The built part's footing: what the finals would stand on the baseline below the feet (rules.ts `built`).
  it("measures how far a loose part reaches below the feet", () => {
    const m = parse("use palette\npart body\n  box 0 0 0 2 4 2 skin\npart pick parent body pivot 0 2 0 loose\n  box 2 -3 0 1 5 1 wood\n");
    const s = figureScene(m, "rest", look, 10, "right");
    expect(footing(s).below).toBeGreaterThan(25);
    const held = parse("use palette\npart body\n  box 0 0 0 2 4 2 skin\npart pick parent body pivot 0 2 0 loose\n  box 2 1 0 1 3 1 wood\n");
    expect(footing(figureScene(held, "rest", look, 10, "right")).below).toBe(0);
  });
  // Regression (the raster prototype): an eye laid over a head's face voxel z-fought with it.
  it("a later part wins the faces it shares with an earlier one", () => {
    const m = parse("use palette\npart head\n  box 0 0 0 4 4 4 skin\npart eyes parent head\n  box 1 1 3 1 1 1 eye\n");
    const scene = { objects: [{ model: m, pose: "rest", at: [0, 0, 0] as [number, number, number], scale: 1, keyline: false, creases: false, ground: false }], camera: { turn: 0, pitch: 0, px: 10, ss: 2 }, light: { ...look.light, ao: 0 }, keyline: { rgb: look.keyline.rgb, outer: 1, inner: 1, crease: 1 } };
    const img = render(scene, { w: 40, h: 40, ox: 0, oy: 40 });
    for (let y = 22; y < 29; y++) for (let x = 12; x < 19; x++) expect(img.px[(y * 40 + x) * 4]!).toBeLessThan(60);
  });
  it("shows a figure facing left as the mirror of itself facing right, so its face keeps its light", () => {
    const pal = readFileSync(join(EXAMPLE, "palette.vox"), "utf8");
    const prowler = loadModel(join(EXAMPLE, "figures", "prowler.vox"), () => pal);
    const right = figureScene(prowler, "idle", look, 3, "right");
    const left = figureScene(prowler, "idle", look, 3, "left");
    const a = render(right, figureFrame([right]));
    const fl = figureFrame([left]);
    const b = render(left, fl);
    expect([b.w, b.h]).toEqual([a.w, a.h]);
    // The frame's origin is rounded up on each side, so the mirror may sit a pixel over: the best of three shifts.
    const differ = (dx: number): number => {
      let n = 0;
      for (let y = 0; y < a.h; y++)
        for (let x = 0; x < a.w; x++) {
          const xb = b.w - 1 - x + dx;
          if (xb < 0 || xb >= b.w) continue;
          const i = (y * a.w + x) * 4;
          const j = (y * b.w + xb) * 4;
          if (Math.abs(a.px[i + 3]! - b.px[j + 3]!) > 8 || Math.abs(a.px[i]! - b.px[j]!) > 8 || Math.abs(a.px[i + 2]! - b.px[j + 2]!) > 8) n++;
        }
      return n;
    };
    // A pixel or two may land the other way on a tie of the rasterizer's edge rule.
    expect(Math.min(differ(-1), differ(0), differ(1))).toBeLessThan(a.w * a.h * 0.001);
  });
  it("writes and reads back a PNG", () => {
    const a = blank(3, 2, [10, 20, 30, 255]);
    a.px.set([200, 100, 50, 128], 4);
    expect([...decodePng(encodePng(a)).px]).toEqual([...a.px]);
  });
});

describe("one command, every final", () => {
  const style = join(scratch, "style");
  mkdirSync(join(style, "figures"), { recursive: true });
  for (const f of ["look.json", "palette.vox", "figures/miner.vox", "figures/prowler.vox"]) cpSync(join(EXAMPLE, f), join(style, f));
  const m = { id: "test", root: REPO } as unknown as Manifest;
  const raw = join(scratch, "art", "raw", "t");
  const out = join(scratch, "art", "final", "t");
  const build = (o: { stated?: Record<string, number> } = {}) => buildStyle({ m, style: "t", dir: style, raw, out, table: MODELS_ONLY, ...o });

  it("renders every picture from nothing into the finals the painted route makes, then only what changed", async () => {
    const first = await build();
    expect(first.rendered.length).toBe(10);
    const man = JSON.parse(readFileSync(join(out, "manifest.json"), "utf8")) as { characters: Record<string, { height: number; canvas: number[]; baseline: number; facing: string; poses: string[] }>; stage: { spritePxPerUnit: number } };
    expect(man.characters["miner"]!.facing).toBe("right");
    expect(man.characters["prowler"]!.facing).toBe("left");
    expect(man.characters["miner"]!.height).toBeCloseTo(0.42, 3);
    expect(man.characters["prowler"]!.poses).toEqual(["idle", "attack", "hit"]);
    // The hero's idle comes out at its stage height: the finals did not resample it.
    expect(first.finals.warnings).toEqual([]);
    for (const f of ["char.miner.idle", "char.prowler.attack"]) expect(existsSync(join(out, `${f}.webp`)) || existsSync(join(out, `${f}.png`))).toBe(true);
    // A cut-out's matte is its render, beside the raw folder, as the finals tool reads mattes.
    expect(existsSync(join(scratch, "art", "matte", "t", "char.miner.idle.png"))).toBe(true);
    expect(JSON.parse(readFileSync(join(out, "built.json"), "utf8")).hero).toBe("miner");

    const again = await build();
    expect(again.rendered).toEqual([]);
    expect(again.unchanged.length).toBe(10);

    writeFileSync(join(style, "figures", "prowler.vox"), `${readFileSync(join(style, "figures", "prowler.vox"), "utf8")}\n# a comment changes the model's text\n`);
    const changed = await build();
    expect([...changed.rendered].sort()).toEqual(["char.prowler.attack", "char.prowler.hit", "char.prowler.idle"]);
  }, 300_000);

  it("renders a figure whose height the game states at that height, its voxels another size", async () => {
    const r = await build({ stated: { prowler: 0.5 } });
    const man = JSON.parse(readFileSync(join(out, "manifest.json"), "utf8")) as { characters: Record<string, { height: number }> };
    expect(man.characters["prowler"]!.height).toBeCloseTo(0.5 * 0.42, 2);
    expect(r.scale.join("\n")).toMatch(/^prowler: the game states 0.5/);
  }, 300_000);

  // Regression (HK-B): a figure renamed in its folder left its old pictures in the raw folder and the finals, and the
  // record still named them, so the art check went looking for a model that no longer exists.
  it("drops the pictures of a figure no longer modelled from the raw folder, the finals and the record", async () => {
    rmSync(join(style, "figures", "prowler.vox"));
    const r = await build();
    expect([...r.dropped].sort()).toEqual(["char.prowler.attack", "char.prowler.hit", "char.prowler.idle"]);
    expect(existsSync(join(raw, "char.prowler.idle.png")) || existsSync(join(out, "char.prowler.idle.webp")) || existsSync(join(out, "char.prowler.idle.png"))).toBe(false);
    expect(Object.keys(JSON.parse(readFileSync(join(out, "manifest.json"), "utf8")).characters)).toEqual(["miner"]);
    expect(Object.keys(JSON.parse(readFileSync(join(out, "built.json"), "utf8")).pictures).some((f) => f.includes("prowler"))).toBe(false);
  }, 300_000);
});

// Regression (ask T6-built-skip, the second game's style stage, 2026-12-10): a scene the finals could not place was
// dropped with no line in the build's output; delve's map.house.scene built nothing, and the same scene as
// bg.house.day.scene built a place.
describe("what the build does not render", () => {
  const style = join(scratch, "skips");
  mkdirSync(join(style, "figures"), { recursive: true });
  mkdirSync(join(style, "scenes"), { recursive: true });
  for (const f of ["look.json", "palette.vox", "figures/miner.vox"]) cpSync(join(EXAMPLE, f), join(style, f));
  cpSync(join(EXAMPLE, "props"), join(style, "props"), { recursive: true });
  const scene = readFileSync(join(EXAMPLE, "scenes", "card.pick_bite.scene"), "utf8");
  writeFileSync(join(style, "scenes", "map.house.scene"), scene);
  writeFileSync(join(style, "scenes", "card.house.scene"), scene);
  writeFileSync(join(style, "scenes", "notes.txt"), "a modeller's note\n");
  const m = { id: "test", root: REPO } as unknown as Manifest;
  const raw = join(scratch, "skips-art", "raw", "t");
  const out = join(scratch, "skips-art", "final", "t");
  const lines = (r: { skipped: Parameters<typeof skippedLines>[0] }) => {
    const said: string[] = [];
    return { code: skippedLines(r.skipped, (l) => said.push(l)), said: said.join("\n") };
  };

  it("names a scene whose name the finals cannot place, and a file that is no model or scene, and exits 0", async () => {
    const r = await buildStyle({ m, style: "t", dir: style, raw, out, table: MODELS_ONLY });
    expect(r.rendered).toContain("card.house");
    expect(r.skipped.map((s) => [s.file, s.planned])).toEqual([["scenes/map.house.scene", false], ["scenes/notes.txt", false]]);
    const l = lines(r);
    expect(l.code).toBe(0);
    expect(l.said).toMatch(/scenes\/map\.house\.scene: "map\.house" names a hub picture, which the finals make nothing of: a picture of its own is named .*bg\.<place>\.<name>/);
  }, 300_000);

  it("exits non-zero when the style's own table plans the picture a skipped scene is named for", async () => {
    const row = { key: "card/house", kind: "card", contentId: "house", pose: null, file: "card.house", parent: null, facing: "right" as const };
    const table = { ...MODELS_ONLY, rows: () => [row], finish: () => null };
    const r = await buildStyle({ m, style: "t", dir: style, raw, out, table });
    expect(r.skipped.find((s) => s.file === "scenes/card.house.scene")).toEqual({ file: "scenes/card.house.scene", why: "the style's table plans card/house and makes nothing of it in style t", planned: true });
    const l = lines(r);
    expect(l.code).toBe(1);
    expect(l.said).toContain("FAIL: 1 file the style's table plans made no picture");
  }, 300_000);

  it("says a batch is older than its models when one it was made from is renamed or changed, never throws", async () => {
    const r = await buildStyle({ m, style: "t", dir: style, raw, out, table: MODELS_ONLY });
    const record = { ...r.record, models: style };
    expect(recordStale(record, "/")).toBeNull();
    writeFileSync(join(style, "scenes", "card.house.scene"), `${scene}\n# moved a block\n`);
    expect(recordStale(record, "/")).toMatch(/scenes\/card\.house\.scene changed since/);
    renameSync(join(style, "figures", "miner.vox"), join(style, "figures", "digger.vox"));
    expect(recordStale(record, "/")).toMatch(/figures\/miner\.vox is no longer in .*, and scenes\/card\.house\.scene changed since; build it again/);
    renameSync(join(style, "figures", "digger.vox"), join(style, "figures", "miner.vox"));
  }, 300_000);
});

describe("a scene", () => {
  it("renders whole at the catalog's size, a backdrop under it when it has a sky", () => {
    const spec = parseScene("size card\ncamera px 4 turn 20 pitch 24\norigin 0.5 0.7\nsky #0d1830 #2b5068\nobject a.vox keyline\n", join(scratch, "x.scene"));
    writeFileSync(join(scratch, "a.vox"), "colour stone #74879c\npart a\n  box -4 0 -4 8 8 8 stone\n");
    const img = renderScene(spec, look, (f) => loadModel(f));
    expect([img.w, img.h]).toEqual([...SIZE.card]);
    let clear = 0;
    for (let i = 3; i < img.px.length; i += 4) if (img.px[i]! < 255) clear++;
    expect(clear).toBe(0);
  });
});
