// node --test test/   (from the raster folder)
import { test } from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseModel, loadModel, key } from "../src/model.ts";
import { posedParts, render, type Scene } from "../src/render.ts";
import { encodePng, encodeApng, decodePng, blank } from "../src/png.ts";
import { groundScene, cardPicture } from "../src/scenes.ts";
import { LIGHT, KEYLINE } from "../src/look.ts";

const MODELS = join(dirname(fileURLToPath(import.meta.url)), "..", "models");
const palette = () => "colour skin #e0b090\ncolour eye #102030\ncolour wood #806040\n";
const parse = (text: string) => parseModel(text, "t.vox", palette);

test("an unknown colour is refused, naming the file and line", () => {
  assert.throws(() => parse("use palette\npart a\n  box 0 0 0 1 1 1 orange\n"), /t\.vox:3: unknown colour "orange"/);
});

test("a mirrored part copies its voxels and pivot across z = 0", () => {
  const m = parse("use palette\npart a pivot 0 1 2\n  box 0 0 1 1 1 2 skin\npart b like a mirror\n");
  const b = m.parts.find((p) => p.name === "b")!;
  assert.deepEqual(b.pivot, [0, 1, -2]);
  assert.ok(b.cells.has(key(0, 0, -2)) && b.cells.has(key(0, 0, -3)));
  assert.equal(b.cells.size, 2);
});

// Regression: a pick swung below the feet set the baseline and lifted the figure.
test("a loose part does not set the baseline; the lowest fixed cube sits on y = 0", () => {
  const m = parse("use palette\npart body\n  box 0 2 0 2 4 2 skin\npart pick parent body pivot 0 2 0 loose\n  box 0 -3 0 1 5 1 wood\n");
  const parts = posedParts(m, "rest", true);
  const body = parts.find((p) => p.part.name === "body")!;
  assert.equal(body.m[7], -2); // shifted down by 2: its lowest cube (y = 2) now on 0
});

function sideScene(text: string): Scene {
  const model = parse(text);
  return {
    objects: [{ model, pose: "rest", at: [0, 0, 0], scale: 1, keyline: false, creases: false, ground: false }],
    camera: { turn: 0, pitch: 0, px: 10, ss: 2 },
    light: { ...LIGHT, ao: 0 },
    keyline: KEYLINE,
  };
}

// Regression: an eye part laid over a head's face voxel z-fought with it (or vanished).
test("a later part wins the faces it shares with an earlier one", () => {
  const scene = sideScene("use palette\npart head\n  box 0 0 0 4 4 4 skin\npart eyes parent head\n  box 1 1 3 1 1 1 eye\n");
  // Side view straight on: world (x, y) lands at pixel (10x, 40 - 10y).
  const img = render(scene, { w: 40, h: 40, ox: 0, oy: 40 });
  for (let y = 22; y < 29; y++)
    for (let x = 12; x < 19; x++) {
      const i = (y * 40 + x) * 4;
      assert.ok(img.px[i] < 60 && img.px[i + 2] > img.px[i], `pixel ${x},${y} is not the eye's colour`);
    }
});

test("PNG and animated PNG round-trip", () => {
  const a = blank(3, 2, [10, 20, 30, 255]);
  a.px.set([200, 100, 50, 128], 4);
  const back = decodePng(encodePng(a));
  assert.deepEqual([back.w, back.h], [3, 2]);
  assert.deepEqual([...back.px], [...a.px]);
  const apng = encodeApng([a, a, a], 100);
  const text = apng.toString("latin1");
  assert.ok(text.includes("acTL"));
  assert.equal(text.split("fcTL").length - 1, 3);
});

// Regressions: the ground's floor stopped short of the bottom edge and let the
// sky through under it; the card's floor stopped short of a corner.
test("the ground's terrain covers the lower half of its frame", () => {
  const { scene, frame } = groundScene(loadModel, MODELS);
  const img = render(scene, frame);
  let clear = 0;
  for (let y = img.h >> 1; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.px[(y * img.w + x) * 4 + 3] < 255) clear++;
  assert.equal(clear, 0, `${clear} pixels of the lower half are not terrain`);
});

test("the card picture covers its whole frame", () => {
  const img = cardPicture(loadModel, MODELS);
  let clear = 0;
  for (let i = 3; i < img.px.length; i += 4) if (img.px[i] < 255) clear++;
  assert.equal(clear, 0, `${clear} pixels are not opaque`);
});
