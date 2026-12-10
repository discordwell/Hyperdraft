// The model format's checks, each with a plant it must catch. Run: node --test fig.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ModelError, parseModel, parsePalette } from "./fig.ts";

const DIR = dirname(fileURLToPath(import.meta.url));
const palette = parsePalette(readFileSync(join(DIR, "models/palette.txt"), "utf8"));
const parse = (text: string) => parseModel(text, palette, "plant");
const voxels = (b: ReturnType<typeof parse>, part: string) => {
  const p = b.parts.find((q) => q.name === part)!;
  const f = new Float32Array(Uint8Array.from(Buffer.from(p.data, "base64")).buffer);
  const out: string[] = [];
  for (let i = 0; i < p.count; i++) out.push(`${f[i * 13]},${f[i * 13 + 1]},${f[i * 13 + 2]}`);
  return out.sort();
};
const fails = (text: string, pattern: RegExp) => assert.throws(() => parse(text), (e: unknown) => e instanceof ModelError && pattern.test(e.message));

// The coincident-face check found overlaps in every figure when it was first run (scarf and tail, the beast's legs,
// jaw and tail, the boss's turf and open mouth); they flickered. Every shipped model stays clean.
test("every model parses with no warnings", () => {
  const files = readdirSync(join(DIR, "models")).filter((f) => f.endsWith(".cubes"));
  assert.ok(files.length >= 5);
  for (const f of files) assert.deepEqual(parseModel(readFileSync(join(DIR, "models", f), "utf8"), palette, f).warnings, [], f);
});

test("two parts drawing the same face are named", () => {
  const b = parse("figure t\npart a\n  box 0 0 0 4 4 4 stone\npart b\n  box 2 0 0 4 4 4 stone\npose idle\n");
  assert.equal(b.warnings.length, 1);
  assert.match(b.warnings[0]!, /"a" and "b"/);
  // hidden in every pose that shows the other: no warning
  const c = parse("figure t\npart a\n  box 0 0 0 4 4 4 stone\npart b hidden\n  box 2 0 0 4 4 4 stone\npose idle\npose two\n  hide a\n  show b\n");
  assert.deepEqual(c.warnings, []);
});

test("errors name the file and line", () => {
  fails("figure t\npart a\n  box 0 0 0 1 1 1 mauve\npose idle\n", /^plant:3: unknown colour "mauve"/);
  fails("figure t\npart a on b\n  box 0 0 0 1 1 1 stone\npart b\n  box 0 0 0 1 1 1 stone\npose idle\n", /^plant:2: no part "b" above this line/);
  fails("figure t\npart a\n  box 0 0 0 1 1 1 stone\npose idle\n  arm 30\n", /^plant:5: no part "arm"/);
  fails("figure t\npart a\n  box 0 0 0 2 2 2 stone\n  paint box 5 5 5 1 1 1 moss\npose idle\n", /^plant:4: this paint touches no voxel/);
  fails("figure t\npart a unit 8\n  box 0 0 0 1.1 1 1 stone\npose idle\n", /^plant:3: box lands between voxels at unit 8/);
  fails("figure t\npart a\n  box 0 0 0 1 1 1 stone\n", /a figure needs a pose called idle/);
});

test("like mirror copies a part across z", () => {
  const b = parse("figure t\npart r\n  box 0 0 1 2 1 3 stone\npart l\n  like r mirror\npose idle\n");
  const r = voxels(b, "r").map((k) => k.split(",").map(Number));
  const l = voxels(b, "l").map((k) => k.split(",").map(Number));
  assert.deepEqual(l.map(([x, y, z]) => `${x},${y},${-1 - z!}`).sort(), r.map((v) => v.join(",")).sort());
});

test("a pose built from another keeps its joints and visibility", () => {
  const b = parse("figure t\npart a\n  box 0 0 0 1 1 1 stone\npart h hidden\n  box 3 0 0 1 1 1 stone\npose idle\n  a 10\npose hit from idle\n  show h\npose back from hit\n  a 0 0 5 @ 1 2 3\n");
  assert.deepEqual(b.poses["hit"]!.joints["a"], [10, 0, 0, 0, 0, 0]);
  assert.equal(b.poses["hit"]!.visible["h"], true);
  assert.equal(b.poses["idle"]!.visible["h"], false);
  assert.deepEqual(b.poses["back"]!.joints["a"], [0, 0, 5, 1, 2, 3]);
});

test("buried voxels are not drawn", () => {
  const b = parse("figure t\npart a\n  box 0 0 0 3 3 3 stone\npose idle\n");
  assert.equal(b.parts[0]!.count, 26);
});
