// The bodies made from the paintings (public/bodies), all of them: whole, on their painting as it is now, on the floor when
// they are beaten, and with an outline for whoever waits for his.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { expect, it } from "vitest";
import { bodyFiles, bodyOutlines, madeBodies } from "../../scripts/made-bodies.ts";
import { SHAPES } from "../../src/shared/assets/shapes.gen.ts";
import { bodyWith, JOINTS, pose, turnsOf, unpack } from "../../src/stage/body.ts";
import { GRAIN, unpackLoops } from "../../src/stage/outline.ts";

const FOLDER = join(import.meta.dirname, "../../public/bodies");
const CAST = join(import.meta.dirname, "../../src/stage/cast");
const read = async (file: string) => {
  const bin = readFileSync(join(FOLDER, `${file}.bin`));
  return unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
};
type Body = Awaited<ReturnType<typeof read>>;
const most = (xs: ArrayLike<number>): number => { let m = -Infinity; for (let i = 0; i < xs.length; i++) m = Math.max(m, xs[i]!); return m; };
/** How far a set of points reaches: left, right, top, bottom. */
const reach = (points: readonly (readonly [number, number])[]) => {
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  return [-most(xs.map((x) => -x)), most(xs), -most(ys.map((y) => -y)), most(ys)] as const;
};

/** What is wrong with a body's file: a corner on no joint or off its painting, a triangle on no corner. */
function torn(file: string, { head, mesh }: Body): boolean {
  // Regression: the Peacoat's hem was torn into teeth, its corners' weights coming to 0.98 beside 1.02.
  let [off, out] = [0, 0];
  for (let i = 0; i < head.n; i++) {
    off = Math.max(off, Math.abs(mesh.weight[i * 3]! + mesh.weight[i * 3 + 1]! + mesh.weight[i * 3 + 2]! - 1));
    out = Math.max(out, Math.abs(mesh.at[i * 3]! - head.w / 2) - head.w / 2, Math.abs(mesh.at[i * 3 + 1]! - head.h / 2) - head.h / 2);
  }
  return !(off < 1e-5 && out < 3 && head.joints.length === JOINTS.length && head.tips.length === 3 && most(mesh.bone) < JOINTS.length && most(mesh.part) < head.tiles.length && most(mesh.index) < head.n && existsSync(join(FOLDER, `${file}.webp`)));
}

/** Whether he and the outlines he was cut by lie where the painting is now. Outlines are drawn by hand, a little past its edge, and need not reach it. */
function moved(file: string, { head, mesh }: Body): boolean {
  const [width, height, top, bottom, left, right] = SHAPES[file]!, [, id, at] = file.split(".") as [string, string, string | undefined];
  const cut = (JSON.parse(readFileSync(join(CAST, `${id}.json`), "utf8")) as Record<string, { parts: Record<string, { polys?: [number, number][][] }> }>)[at ?? "stands"]!;
  const past = (points: readonly (readonly [number, number])[]) => (([l, r, t, b]) => [left - l, r - right, top - t, b - bottom])(reach(points));
  const seen = Array.from({ length: head.n }, (_, i) => i).filter((i) => mesh.hidden[i] === 0).map((i) => [mesh.at[i * 3]!, mesh.at[i * 3 + 1]!] as const);
  const drawn = Object.values(cut.parts).flatMap((p) => (p.polys ?? []).flat());
  return head.w !== width || head.h !== height || most(past(seen).map(Math.abs)) >= 0.05 * width || (drawn.length > 0 && most(past(drawn)) >= 0.05 * width);
}

it("are whole, and lie on the painting as it is now", async () => {
  const wrong: string[] = [];
  for (const file of bodyFiles()) {
    const body = await read(file);
    if (torn(file, body)) wrong.push(`${file} is torn`);
    // Regression (cast-6, 2026-12-22): Roy Dolan's canvas grew for a painting of his fall, and he was baked again with the
    // outlines of the old one: his arms bent in the air beside him. The bandsman's blow was painted larger, and his body was not.
    if (file in SHAPES && moved(file, body)) wrong.push(`${file} was painted at another size or place since: move its outlines in src/stage/cast, then bake it (tools/relief/person.sh bake ${file})`);
  }
  expect(wrong).toEqual([]);
});

// Regression (2026-12-23): one beaten man in four hung with his legs in the air, his trunk half upright. Whoever he is, he falls
// with his lowest point on the floor and lies on seat and shoulders. High with his head lies only who has a load or a chair
// under his back, and a rat, who is as long as high.
const PROPPED = /\.(deaf_lou|stitch|cap|penhallow|gus|sewer_rat)\./;
it("lie on the floor when they are beaten", async () => {
  const wrong: string[] = [];
  for (const file of bodyFiles().filter((f) => /^char\..*\.idle$/.test(f))) {
    const made = await read(file), { soles, w, h } = made.head;
    const body = bodyWith(made, new THREE.Texture(), soles.length === 0 ? { x: w / 2, y: h } : { x: (-most(soles.map((s) => -s[0])) + most(soles.map((s) => s[1]))) / 2, y: most(soles.map((s) => s[2])) });
    if (body.acts["defeat"] !== undefined) continue;
    const [p, bone, weight] = (["position", "bone", "weight"] as const).map((n) => body.geometry.getAttribute(n)) as [THREE.BufferAttribute, THREE.BufferAttribute, THREE.BufferAttribute];
    const at = JOINTS.map(() => new THREE.Matrix4()), [v, q] = [new THREE.Vector3(), new THREE.Vector3()];
    for (const since of [0.05, 0.25, 0.6]) {
      pose(body, turnsOf(body, { file, now: 0, since, lean: 0, side: -1, was: null, left: null, stride: null, does: "defeat", did: "" }), at);
      const low: Partial<Record<(typeof JOINTS)[number], number>> = {};
      let head = 0;
      for (let i = 0; i < p.count; i++) {
        q.set(0, 0, 0);
        for (let k = 0; k < 3; k++) if (weight.getComponent(i, k) > 0) q.addScaledVector(v.fromBufferAttribute(p, i).applyMatrix4(at[bone.getComponent(i, k)]!), weight.getComponent(i, k));
        const j = JOINTS[bone.getX(i)]!;
        low[j] = Math.min(low[j] ?? Infinity, q.y / body.tall);
        if (j === "head") head = Math.max(head, q.y / body.tall);
      }
      const say = (what: string) => wrong.push(`${file} ${what} ${since} s into his fall`);
      if (Math.min(...Object.values(low)) >= 0.02) say("hangs in the air");
      if (Math.min(...JOINTS.filter((j) => low[j] !== undefined && !["root", "hips", "chest", "coatA", "coatB"].includes(j)).map((j) => low[j]!)) <= -0.08) say("is under the floor");
      if (since < 0.34) continue;
      const [seat, chest] = [1, 3].map((j) => new THREE.Vector3().copy(body.joints[j]!).applyMatrix4(at[j]!)) as [THREE.Vector3, THREE.Vector3];
      if (Math.abs(chest.y - seat.y) / Math.max(1, chest.x - seat.x) >= 0.45) say("does not lie level");
      if (!PROPPED.test(file) && (Math.min(low.hips ?? 0, low.root ?? 1) >= 0.1 || head >= 0.44)) say("has his seat off the floor or his head up");
    }
  }
  expect(wrong).toEqual([]);
});

// Regression (the lead, 2026-12-22): until a fight's bodies had come, everybody in it stood there as the old paper figure. No wider
// than he is, and all of him in it but a thing as thin as the straw in a man's mouth, which no line goes round.
it("have an outline to wait in, as tall and as wide as he is, wherever somebody stands in one", async () => {
  const outlines = await bodyOutlines(), wrong: string[] = [];
  const stand = madeBodies().filter((f) => f.endsWith(".idle") || f.startsWith("person."));
  expect(Object.keys(outlines)).toEqual(stand);
  for (const f of stand) {
    const { mesh: { at, index } } = await read(f), [l, r, t, b] = reach(unpackLoops(outlines[f]!).flat());
    const his = reach(Array.from({ length: at.length / 3 }, (_, i) => [at[i * 3]!, at[i * 3 + 1]!] as const));
    let [all, out] = [0, 0];
    for (let i = 0; i < index.length; i += 3) {
      const [ax, ay, bx, by, cx, cy] = [0, 1, 2].flatMap((k) => [at[index[i + k]! * 3]!, at[index[i + k]! * 3 + 1]!]) as [number, number, number, number, number, number];
      const area = Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)), [x, y] = [(ax + bx + cx) / 3, (ay + by + cy) / 3];
      all += area;
      if (x < l - 3 * GRAIN || x > r + 3 * GRAIN || y < t - 3 * GRAIN || y > b + 3 * GRAIN) out += area;
    }
    if (Math.max(his[0] - l, r - his[1], his[2] - t, b - his[3]) >= 3 * GRAIN || out / all >= 0.01) wrong.push(f);
  }
  expect(wrong).toEqual([]);
});
