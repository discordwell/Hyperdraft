// The Beast in two bodies, a host and a beast, and the line between them (skin/body/): what can break with nobody seeing it.
// How he looks is looked at on the makers' page (skin/body/try.ts, `?him`); no test says anything of that. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/day-one.test.ts

import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { wanting } from "../../../../packages/shell/node/figures.ts";
import { figureOf, type Figure } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { ACTS, FALLS, REARS, THUMB, WON, keyOf, staying } from "../skin/acts.ts";
import { BONES } from "../skin/body/bones.ts";
import { lineClock, type Line, type LineClock } from "../skin/body/line.ts";
import { bodiesAre } from "../skin/body/man.ts";
import { makeTwo, type Two } from "../skin/body/two.ts";
import { makeCast } from "../skin/cast.ts";
import { MOTIONS } from "../skin/motions.ts";

const act = (name: string, at: number, began: number, of: number): Act => ({ name, began, at, to: { across: 1.6, up: 0, tall: 0.7 }, blows: { landed: at >= 0.5 ? of : 0, of, next: 0 } });
const BLOW = "beast_surprise", BARS = "beast_put_up_bars";
const quiet = { leans: 0, hit: 0, calm: false } as const;

/** A stage's clock that plays acts one after another, sixty pictures a second, and keeps where the line was in each. */
function stage(clock: LineClock = lineClock()) {
  let time = 1;
  const seen: Line[] = [];
  const step = (told: Partial<Parameters<LineClock["now"]>[0]>): Line => {
    time += 1 / 60;
    const line = clock.now({ ...quiet, act: null, through: 0, ...told, time });
    seen.push(line);
    return line;
  };
  return {
    seen,
    step,
    /** Plays one until `until` of it, with so many blows. */
    plays(name: string, of: number, until = 1, ms = 640): Line {
      const began = time * 1000;
      for (let at = 0; at < until; at += 1000 / 60 / ms) step({ act: act(name, at, began, of), through: at });
      return step({ act: act(name, until, began, of), through: until });
    },
    rests(seconds: number): Line {
      let line = step({});
      for (let t = 0; t < seconds; t += 1 / 60) line = step({});
      return line;
    },
  };
}

describe("the line in him", () => {
  it("has him all beast on the frame a blow lands, all host while he puts up bars, and is home as each ends", () => {
    const s = stage();
    expect(s.plays(BLOW, 1, 0.5).at).toBe(-1);
    expect(s.plays(BLOW, 1).at).toBeCloseTo(0, 5);
    expect(s.plays(BARS, 0, 0.5).at).toBe(1);
    expect(s.plays(BARS, 0).at).toBeCloseTo(0, 5);
  });

  it("is where it belongs on every card's own blow, however early the card before it was cut short", () => {
    for (const first of [[BLOW, 1], [BARS, 0]] as const) for (const cut of [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9]) {
      for (const [then, of, to] of [[BLOW, 1, -1], [BARS, 0, 1]] as const) {
        const s = stage();
        s.plays(first[0], first[1], cut);
        expect(s.plays(then, of, 0.5).at, `${then} after ${first[0]} cut at ${cut}`).toBe(to);
      }
    }
  });

  it("stays the beast from one blow to the next, and never jumps where one act takes over from another", () => {
    const s = stage();
    s.plays(BLOW, 1, 0.55);
    const from = s.seen.length;
    s.plays(BLOW, 1, 0.5);
    expect(Math.max(...s.seen.slice(from).map((l) => l.at))).toBeLessThan(-0.99);
    const mixed = stage();
    mixed.plays(BLOW, 1, 0.7);
    const at = mixed.seen.length;
    mixed.plays(BARS, 0, 0.2);
    expect(Math.abs(mixed.seen[at]!.at - mixed.seen[at - 1]!.at)).toBeLessThan(0.1);
  });

  it("goes home by itself from an act that is taken away, and at once on a page that is held", () => {
    const s = stage();
    s.plays(BLOW, 1, 0.5);
    expect(s.rests(0.05).at).toBeLessThan(-0.5);
    expect(s.rests(0.4).at).toBeCloseTo(0, 8);
    const held = lineClock();
    held.now({ ...quiet, time: 2, act: act(BLOW, 0.5, 1, 1), through: 0.5 });
    expect(held.now({ ...quiet, time: 0, act: null, through: 0 })).toEqual({ at: 0, off: 0, runs: 0 });
  });

  it("waits with him beside a thing that is to run in, leaves him as he loses, and after a boss is the beast's for a breath and then the host's", () => {
    const s = stage();
    s.plays(staying(BLOW), 1);
    expect(s.seen.at(-1)!.at).toBe(-1);
    expect(stage().plays(FALLS, 0, 1, 2400).at).toBe(1);
    // A page opened on it finds it over.
    expect(lineClock().now({ ...quiet, time: 0, act: act(FALLS, 1, -1, 0), through: 1 }).at).toBe(1);
    const won = stage();
    won.plays(THUMB, 0, 0.3, 2000);
    expect(won.seen.at(-1)!.at).toBe(-1);
    won.plays(THUMB, 0, 1, 2000);
    expect(lineClock().now({ ...quiet, time: 0, act: act(THUMB, 1, -1, 0), through: 1 }).at).toBe(1);
  });

  it("runs nowhere for whoever asked for calm pictures: he is one, or the other, or both", () => {
    const s = stage(), all = [...Object.keys(ACTS).slice(0, 12).map((k) => `beast_${k}`), REARS, FALLS, ...Object.values(WON)];
    for (const name of all) for (const of of [0, 1]) for (const at of [0, 0.2, 0.5, 0.8]) s.step({ act: act(name, at, at, of), through: at, calm: true, hit: at });
    s.step({ calm: true });
    for (const line of s.seen) {
      expect([-1, 0, 1]).toContain(line.at);
      expect(line.off).toBe(0);
      expect(line.runs).toBe(0);
    }
  });

  it("jerks as he is hit and swings back into its place", () => {
    const s = stage();
    s.rests(0.1);
    const hits = Array.from({ length: 70 }, (_, k) => s.step({ hit: Math.max(0, 1 - k / 20) }));
    expect(Math.min(...hits.map((l) => l.off))).toBeLessThan(-0.05);
    expect(hits.at(-1)!.off).toBe(0);
    expect(new Set(hits.map((l) => l.at))).toEqual(new Set([0]));
  });
});

type P = readonly [number, number, number];
/** A body as the workshop's files have one: its joints by name, and a shape on them with a nose. `wide`: how broad it is. */
function body(wide: number, without: readonly string[] = []): Figure {
  const stands: Record<string, readonly [at: P, tip: P]> = { body: [[0, 0.95, 0], [0, 0.55, 0]], crown: [[0, 1.5, 0], [0, 0.3, 0]] };
  for (const [side, s] of [["-1", -1], ["1", 1]] as const) {
    const x = s * wide;
    Object.assign(stands, {
      [`sleeve${side}`]: [[x, 1.45, 0], [s * 0.08, -0.29, -0.02]], [`fore${side}`]: [[x + s * 0.08, 1.16, -0.02], [s * 0.05, -0.24, 0.05]], [`fist${side}`]: [[x + s * 0.13, 0.92, 0.03], [0, -0.1, 0.02]],
      [`leg${side}`]: [[s * 0.1, 0.92, 0], [0, -0.42, 0.02]], [`shin${side}`]: [[s * 0.1, 0.5, 0.02], [0, -0.42, -0.03]], [`shoe${side}`]: [[s * 0.1, 0.08, -0.01], [0, -0.06, 0.12]],
    });
  }
  const scene = new THREE.Group(), all: THREE.Bone[] = [];
  for (const [name, [at, tip]] of Object.entries(stands)) {
    if (without.includes(name)) continue;
    const bone = Object.assign(new THREE.Bone(), { name });
    bone.position.set(...at);
    Object.assign(bone.userData, { joint: name, tip: [...tip] });
    scene.add(bone);
    all.push(bone);
  }
  scene.updateMatrixWorld(true);
  // Its head, and something down to the floor.
  const shape = new THREE.BoxGeometry(0.2, 0.3, 0.2, 4, 4, 4).translate(0, 1.65, 0), corners = shape.getAttribute("position"), n = corners.count;
  corners.setXYZ(0, 0, 0, 0);
  shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, (_, i) => [i === 0 ? 0 : 1, 0, 0, 0]).flat(), 4));
  shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
  const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
  mesh.name = "figure";
  scene.add(mesh);
  mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
  return figureOf(scene, []);
}

describe("his two bodies", () => {
  const dir = join(import.meta.dirname, "../skin/figures");
  it("tells which bone a body lacks", () => {
    expect(() => makeTwo({ host: body(0.18), beast: body(0.24, ["fist1"]) })).toThrow("fist1");
  });

  it("stops a build at a file that lacks a joint, or that names its block as the workshop does", () => {
    const at = mkdtempSync(join(tmpdir(), "day-one-")), file = join(at, "host.glb");
    copyFileSync(join(dir, "needs.json"), join(at, "needs.json"));
    for (const n of [1, 2, 3]) writeFileSync(join(at, `still-${n}.webp`), "");
    const glb = (joints: readonly string[], extras: object): Buffer => {
      const words = Buffer.from(JSON.stringify({ nodes: joints.map((joint) => ({ extras: { joint } })), scenes: [{ extras }], buffers: [], bufferViews: [], accessors: [] })), head = Buffer.alloc(20);
      head.write("glTF", 0, "latin1");
      for (const [n, where] of [[2, 4], [20 + words.length, 8], [words.length, 12], [0x4e4f534a, 16]] as const) head.writeUInt32LE(n, where);
      return Buffer.concat([head, words]);
    };
    try {
      expect(wanting(file, glb(BONES, { figure: {} }))).toEqual([]);
      expect(wanting(file, glb(BONES.filter((b) => b !== "shin1"), { figure: {} }))).toEqual(["it has no joint shin1"]);
      expect(wanting(file, glb(BONES, { kit: {} }))).toEqual([expect.stringContaining("`kit`")]);
      rmSync(join(at, "still-2.webp"));
      expect(wanting(file, glb(BONES, { figure: {} }))).toEqual(["still-2.webp should lie beside it"]);
    } finally {
      rmSync(at, { recursive: true });
    }
  });

  // The files themselves, where they are here.
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".glb"))) it(`${name} can stand in the game`, () => {
    expect(wanting(join(dir, name), readFileSync(join(dir, name)))).toEqual([]);
  });

  it("are both carried by every motion he has, with their hands at one place and no foot through the floor", () => {
    let two: Two | null = null;
    bodiesAre({ host: body(0.18), beast: body(0.24) }, (files) => (two = makeTwo(files)));
    try {
      const him = makeCast("hero", true), { host, beast } = two!.bodies, card = new Map(Object.keys(ACTS).map((key) => [ACTS[key]!.motion, `beast_${keyOf(key)}`]));
      for (const motion of Object.keys(MOTIONS)) {
        const name = card.get(motion as keyof typeof MOTIONS) ?? { falls: FALLS, thumb: THUMB, rears: REARS, chase: "act:chase", walksOff: "act:walks-off", leans: WON.won_leans, over_there: WON.won_there, wipes: WON.won_wipes, so_tall: WON.won_tall, counts: WON.won_3 }[motion]!;
        for (let k = 0; k <= 40; k++) {
          him.animate(1 + k / 60, 0, 0, act(name, k / 40, 1, 0));
          two!.runs({ still: 0 });
          for (const it of [host, beast]) for (const bone of BONES) {
            const at = it.at(bone);
            expect(Number.isFinite(at.x + at.y + at.z), `${motion} at ${k / 40}: ${bone}`).toBe(true);
            if (bone.startsWith("shoe")) expect(at.y, `${motion} at ${k / 40}: ${bone}`).toBeGreaterThan(it.measure.ankle - 0.02);
          }
          const [left, right] = [new THREE.Vector3(), new THREE.Vector3()];
          for (const i of [0, 1] as const) expect(host.palm(i, left).distanceTo(beast.palm(i, right)), `${motion} at ${k / 40}: hand ${i}`).toBeLessThan(0.16);
        }
      }
    } finally {
      bodiesAre(null);
    }
  });
});
