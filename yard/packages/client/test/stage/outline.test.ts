// The outline somebody waits in until his body has come (src/stage/outline.ts), as the build traces it from his body.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { bodyOutlines, madeBodies } from "../../scripts/made-bodies.ts";
import { unpack } from "../../src/stage/body-file.ts";
import type { Loop } from "../../src/stage/outline.ts";
import { GRAIN, pack, traced, unpackLoops } from "../../src/stage/outline.ts";

const area = (l: Loop): number => l.reduce((s, [x, y], i) => s + x * l[(i + 1) % l.length]![1] - l[(i + 1) % l.length]![0] * y, 0) / 2;

/** How much of the picture the triangles of a mesh cover whose middle is where `here` says. */
function covered(mesh: { readonly at: Float32Array; readonly index: Uint16Array }, here: (middle: readonly [number, number]) => boolean): number {
  let all = 0;
  for (let i = 0; i < mesh.index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => [mesh.at[mesh.index[i + k]! * 3]!, mesh.at[mesh.index[i + k]! * 3 + 1]!] as const) as [readonly [number, number], readonly [number, number], readonly [number, number]];
    if (here([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3])) all += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  }
  return all;
}

it("is the line round what a mesh covers, and the gap in it the other way round", () => {
  // A square frame of 400, its opening 200 wide, as two rings of corners.
  const ring = (a: number, b: number) => [[a, a], [b, a], [b, b], [a, b]] as const;
  const at = new Float32Array([...ring(100, 500), ...ring(200, 400)].flatMap(([x, y]) => [x, y, 0]));
  const index = new Uint16Array([0, 1, 2, 3].flatMap((i) => { const n = (i + 1) % 4; return [i, n, 4 + i, n, 4 + n, 4 + i]; }));
  const loops = traced(at, index, 600, 600);
  expect(loops).toHaveLength(2);
  expect(Math.abs(area(loops[0]!))).toBeCloseTo(400 * 400, -4);
  expect(Math.abs(area(loops[1]!))).toBeCloseTo(200 * 200, -4);
  expect(Math.sign(area(loops[0]!))).toBe(-Math.sign(area(loops[1]!)));
  // As text and back: every corner is there, and a long side in steps along it.
  const back = unpackLoops(pack(loops));
  for (const [i, l] of loops.entries()) {
    expect(back[i]).toEqual(expect.arrayContaining([...l]));
    expect(Math.abs(area(back[i]!) / area(l) - 1)).toBeLessThan(0.01);
  }
});

// Regression (the lead, 2026-12-22): until a fight's bodies had come, everybody in it stood there as the old paper figure.
it("is there for every body somebody stands in, as tall and as wide as he is", async () => {
  const outlines = await bodyOutlines();
  const stand = madeBodies().filter((f) => f.endsWith(".idle") || f.startsWith("person."));
  expect(Object.keys(outlines)).toEqual(stand);
  for (const f of stand) {
    const bin = readFileSync(join(import.meta.dirname, `../../public/bodies/${f}.bin`));
    const { mesh } = await unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
    const points = unpackLoops(outlines[f]!).flat();
    for (const k of [0, 1] as const) {
      const his = Array.from({ length: mesh.at.length / 3 }, (_, i) => mesh.at[i * 3 + k]!);
      const [least, most] = [Math.min(...points.map((p) => p[k])), Math.max(...points.map((p) => p[k]))];
      // No wider than he is, and all of him in it but a thing as thin as the straw in a man's mouth, which no line goes round.
      expect(Math.min(...his) - least, `${f} ${k}`).toBeLessThan(3 * GRAIN);
      expect(most - Math.max(...his), `${f} ${k}`).toBeLessThan(3 * GRAIN);
      expect(covered(mesh, (v) => v[k] < least - 3 * GRAIN || v[k] > most + 3 * GRAIN) / covered(mesh, () => true), `${f} ${k}`).toBeLessThan(0.005);
    }
  }
});
