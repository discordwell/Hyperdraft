import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { madeBodies } from "../../scripts/made-bodies.ts";
import * as THREE from "three";
import { buildCatalog } from "../../src/shared/assets/catalog.ts";
import { SHAPES } from "../../src/shared/assets/shapes.gen.ts";
import { paintingFile } from "../../src/stage/actors.ts";
import { bodyWith, canAct, JOINTS, planted, pose, reachIn, turnsOf, unpack } from "../../src/stage/body.ts";
import { REELS } from "../../src/stage/rig.ts";

const FOLDER = join(import.meta.dirname, "../../public/bodies");
const CAST = join(import.meta.dirname, "../../src/stage/cast");
const files = madeBodies();
const paintings = (JSON.parse(readFileSync(join(import.meta.dirname, "../../art/paintings.json"), "utf8")) as { files: object }).files;
/** Every pose with cuts, by its painting's name. */
const cuts = readdirSync(CAST)
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => Object.keys(JSON.parse(readFileSync(join(CAST, f), "utf8")) as object).map((pose) => (pose === "stands" ? `person.${f.slice(0, -5)}` : `char.${f.slice(0, -5)}.${pose}`)));

describe("the bodies made from the paintings", () => {
  it("are the ones the cast has cuts for", () => {
    expect(files).toEqual(cuts.sort());
  });

  // Regression: Ashworth's first blow is painted under another name (`attack`), and the stage asked for `attack1`.
  // A pose with no painting is no fault where his standing body does it by its joints.
  it("are there in every painted pose of whoever has one at rest", () => {
    const poses = buildCatalog(noir.content).flatMap((r) => (r.kind === "char" && r.pose !== null ? [[r.contentId, r.pose] as const] : []));
    const missing = poses.filter(([id, pose]) => files.includes(paintingFile(id, "", "idle")) && !files.includes(paintingFile(id, "", pose)) && !(canAct(pose) && !(`${paintingFile(id, "", pose)}.webp` in paintings)));
    expect(missing.map((p) => p.join("."))).toEqual([]);
  });

  it.each(files)("%s is whole: every corner on a joint and a part, every triangle on a corner", async (file) => {
    const bin = readFileSync(join(FOLDER, `${file}.bin`));
    const { head, mesh } = await unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
    expect(head.joints).toHaveLength(JOINTS.length);
    expect(head.tips).toHaveLength(3);
    expect(Math.max(...new Set(mesh.bone))).toBeLessThan(JOINTS.length);
    expect(Math.max(...new Set(mesh.part))).toBeLessThan(head.tiles.length);
    // Regression: the Peacoat's hem was torn into teeth, its corners' weights coming to 0.98 beside 1.02.
    let off = 0;
    for (let i = 0; i < head.n; i++) off = Math.max(off, Math.abs(mesh.weight[i * 3]! + mesh.weight[i * 3 + 1]! + mesh.weight[i * 3 + 2]! - 1));
    expect(off).toBeLessThan(1e-5);
    // Every corner lies in its painting, a little way past its edge at most.
    for (const [k, most] of [[0, head.w], [1, head.h]] as const) for (let i = 0; i < head.n; i++) expect(Math.abs(mesh.at[i * 3 + k]! - most / 2)).toBeLessThan(most / 2 + 3);
    expect(Math.max(...new Set(mesh.index))).toBeLessThan(head.n);
    expect(existsSync(join(FOLDER, `${file}.webp`))).toBe(true);
  });

  // Regression (cast-6, 2026-12-22): Roy Dolan's canvas grew for a painting of his fall, and he was baked again with the
  // outlines of the old one: his arms bent in the air beside him. The bandsman's blow was painted larger, and his body was not.
  it.each(files.filter((f) => f in SHAPES))("%s and its cuts lie on the painting as it is now", async (file) => {
    const [width, height, top, bottom, left, right] = SHAPES[file]!;
    const again = `${file} was painted at another size or place since: move its outlines in src/stage/cast, then bake it (tools/relief/person.sh bake ${file})`;
    const bin = readFileSync(join(FOLDER, `${file}.bin`));
    const { head, mesh } = await unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
    expect([head.w, head.h], again).toEqual([width, height]);
    const [, id, pose] = file.split(".") as [string, string, string | undefined];
    const cut = (JSON.parse(readFileSync(join(CAST, `${id}.json`), "utf8")) as Record<string, { parts: Record<string, { polys?: [number, number][][] }> }>)[pose ?? "stands"]!;
    const seen = Array.from({ length: head.n }, (_, i) => i).filter((i) => mesh.hidden[i] === 0).map((i) => [mesh.at[i * 3]!, mesh.at[i * 3 + 1]!] as const);
    const drawn = Object.values(cut.parts).flatMap((p) => (p.polys ?? []).flat());
    // A body ends where its painting does. Outlines are drawn by hand, a little past the edge, and need not reach it.
    const past = (of: readonly (readonly [number, number])[]) => {
      const xs = of.map((p) => p[0]);
      const ys = of.map((p) => p[1]);
      return [left - Math.min(...xs), Math.max(...xs) - right, top - Math.min(...ys), Math.max(...ys) - bottom];
    };
    expect(Math.max(...past(seen).map(Math.abs)), again).toBeLessThan(0.05 * width);
    if (drawn.length > 0) expect(Math.max(...past(drawn)), again).toBeLessThan(0.05 * width);
  });

  const bodyIn = async (file: string) => {
    const bin = readFileSync(join(FOLDER, `${file}.bin`));
    const read = await unpack(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength) as ArrayBuffer);
    const { soles, w, h } = read.head;
    return bodyWith(read, new THREE.Texture(), soles.length === 0 ? { x: w / 2, y: h } : { x: (Math.min(...soles.map((s) => s[0])) + Math.max(...soles.map((s) => s[1]))) / 2, y: Math.max(...soles.map((s) => s[2])) });
  };

  // Who has only been painted standing (cast/<id>.json `acts`) strikes toward the man he fights by his joints.
  const alone = cuts.filter((f) => f.endsWith(".idle") && (JSON.parse(readFileSync(join(CAST, `${f.split(".")[1]}.json`), "utf8")) as { idle: { acts?: object } }).idle.acts !== undefined);
  it.each(alone)("%s strikes to the left by his joints", async (file) => {
    const body = await bodyIn(file);
    // One who slaps from his chair or shoves with his shoulder reaches the least; he stops that much nearer (director.ts `contact`).
    for (const pose of Object.keys(body.acts).filter((p) => p.startsWith("attack"))) expect(-reachIn(body, pose, -1).left, pose).toBeGreaterThan(0.17 * body.tall);
  });

  // Regression (2026-12-24): the mark of a punch was looked for at his shoe, as if the blow were a kick.
  it("his punch ends at his fist, with either hand", async () => {
    for (const [file, side] of [["char.augie.boot", "right"], ["char.augie.boot.left", "left"]] as const) {
      const body = await bodyIn(file);
      const end = reachIn(body, "boot", 1, true).strikes[side];
      expect(end.up / body.tall, file).toBeGreaterThan(0.6);
      expect(Math.abs(end.x) / body.tall, file).toBeGreaterThan(0.2);
    }
  });

  // Regression (2026-12-23): one beaten man in four hung with his legs in the air, his trunk half upright, for the fall was
  // one set of turns added to however he stood at rest. Whoever he is, he falls with his lowest point on the floor and lies
  // on seat and shoulders. High with his head lies only who has a load or a chair under his back, and a rat, who is as long as high.
  const PROPPED = /\.(deaf_lou|stitch|cap|penhallow|gus|sewer_rat)\./;
  it.each(files.filter((f) => /^char\..*\.idle$/.test(f)))("%s, beaten, lies on the floor", async (file) => {
    const body = await bodyIn(file);
    if (body.acts["defeat"] !== undefined) return;
    const [p, bone, weight] = (["position", "bone", "weight"] as const).map((n) => body.geometry.getAttribute(n)) as [THREE.BufferAttribute, THREE.BufferAttribute, THREE.BufferAttribute];
    const at = JOINTS.map(() => new THREE.Matrix4());
    const v = new THREE.Vector3();
    const q = new THREE.Vector3();
    for (const since of [0.05, 0.15, 0.25, 0.34, 0.6]) {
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
      const all = Object.values(low);
      expect(Math.min(...all), `hangs in the air ${since} s into his fall`).toBeLessThan(0.02);
      const limbs = JOINTS.filter((j) => low[j] !== undefined && !["root", "hips", "chest", "coatA", "coatB"].includes(j)).map((j) => low[j]!);
      expect(Math.min(...limbs), `is under the floor ${since} s into his fall`).toBeGreaterThan(-0.08);
      if (since < 0.34) continue;
      const trunk = [at[1]!, at[3]!].map((m, i) => new THREE.Vector3().copy(body.joints[i === 0 ? 1 : 3]!).applyMatrix4(m));
      expect(Math.abs(trunk[1]!.y - trunk[0]!.y) / Math.max(1, trunk[1]!.x - trunk[0]!.x), "his trunk is not level").toBeLessThan(0.45);
      if (PROPPED.test(file)) continue;
      expect(Math.min(low.hips ?? 0, low.root ?? 1), "his seat is off the floor").toBeLessThan(0.1);
      expect(head, "his head is up").toBeLessThan(0.44);
    }
  });

  // Regression (a film of a whole run, 2026-12-24): Royce, struck down, stood upright and sat on the floor in the next frame.
  // Who is painted beaten goes down into that painting. Not Strake, who stands beside his horse there, nor Hale of 1909, who
  // is paint and runs off his picture.
  const beaten = files.filter((f) => f.endsWith(".defeat"));
  it("has everyone painted beaten go down into it", async () => {
    const without: string[] = [];
    for (const file of beaten) if ((await bodyIn(file)).falls === null) without.push(file);
    expect(without).toEqual(["char.captain_strake.defeat", "char.hale_1909.defeat"]);
  });
  it.each(beaten)("%s: on his own legs he comes down to where he is painted, and no frame of it is a jump", async (file) => {
    const [last, body] = [await bodyIn(file), await bodyIn(file.replace("defeat", "idle"))];
    if (last.falls === null) return;
    const at = JOINTS.map(() => new THREE.Matrix4());
    const seat = (does: string, did: string, since: number): THREE.Vector3 => {
      pose(body, turnsOf(body, { file: file.replace("defeat", "idle"), now: 0, since, lean: 0, side: -1, was: null, left: null, stride: null, does, did, last }), at);
      return new THREE.Vector3().copy(body.joints[1]!).applyMatrix4(at[1]!);
    };
    for (const did of ["", "hit", "reels"]) {
      let from = did === "reels" ? seat("reels", "", REELS.ms / 1000) : seat("goes", did, 0);
      for (let s = 0; s <= 0.34; s += 1 / 60) {
        const to = seat("goes", did, s);
        expect(to.distanceTo(from) / body.tall, `${s} s into it, after ${did}`).toBeLessThan(0.06);
        from = to;
      }
      expect(Math.abs(from.y - last.joints[1]!.y) / body.tall, "how high his seat is at the end").toBeLessThan(0.06);
    }
  });

  // Regression (cast-1, 2026-12-22): a leg painted all but straight was bent the other way at rest, and his trousers
  // came apart at the coat's hem.
  it.each([-8, -1, 0, 1, 8])("stands on his painted legs at rest, his knee %i px to one side", (off) => {
    const at: Partial<Record<(typeof JOINTS)[number], readonly [number, number]>> = { hips: [0, 400], legA: [-40, 400], shinA: [-40 + off, 200], legB: [40, 400], shinB: [40 + off, 200] };
    const body = { tall: 800, joints: JOINTS.map((j) => new THREE.Vector3(...(at[j] ?? [0, 500]), 0)), ankles: [new THREE.Vector3(-40, 40, 0), new THREE.Vector3(40, 40, 0)] };
    for (const dir of [-1, 1] as const) {
      const legs = planted(body, {}, null, dir);
      for (const j of ["legA", "shinA", "legB", "shinB"] as const) expect(Math.abs(legs[j]?.z ?? 0)).toBeLessThan(0.02);
    }
  });
});
