// The Beast in the body that comes out of a file (skin/body/): what can break with nobody seeing it. How he looks is looked
// at on the makers' page (skin/body/try.ts, `?him`); no test says anything of that. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/beast-body.test.ts

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { open, wanting } from "../../../../packages/shell/node/figures.ts";
import { figureOf, type Figure } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { ACTS, DOZES, FALLS, REARS, SITS_THERE, THUMB, WON, keyOf } from "../skin/acts.ts";
import { BONES } from "../skin/body/bones.ts";
import { FACES, MOUTHS } from "../skin/body/faces.ts";
import { bodyIs } from "../skin/body/man.ts";
import { makeOne, paws, type One } from "../skin/body/one.ts";
import { makeCast } from "../skin/cast.ts";
import { stanced } from "../skin/foe-acts.ts";
import { MOTIONS, type MotionName } from "../skin/motions.ts";
import { markOf, plainBody, plainFiles, type Paint } from "../skin/plain/body.ts";
import { handSteps } from "../skin/hands.ts";
import { buildScenery, type SceneryName } from "../skin/scenery.ts";
import { pose } from "../skin/set.ts";

const act = (name: string, at: number, began: number, of: number): Act => ({ name, began, at, to: { across: 1.6, up: 0, tall: 0.7 }, blows: { landed: at >= 0.5 ? of : 0, of, next: 0 } });
/** The act that has each of his motions. */
const OWN: Partial<Record<MotionName, string>> = { falls: FALLS, sits: SITS_THERE, thumb: THUMB, rears: REARS, chase: "act:chase", dozes: DOZES, leans: WON.won_leans, over_there: WON.won_there, wipes: WON.won_wipes, so_tall: WON.won_tall, counts: WON.won_3 };
const nameOf = (motion: MotionName): string => OWN[motion] ?? `beast_${keyOf(Object.keys(ACTS).find((key) => ACTS[key]!.motion === motion)!)}`;

type P = readonly [number, number, number];
/** A body as the workshop's files have one, of his build: its joints by name, and boxes on them for its head and its belly. */
function body(without: readonly string[] = [], says: Record<string, unknown> = {}): Figure {
  const stands: Record<string, readonly [at: P, tip: P]> = { body: [[0, 0.84, 0], [0, 0.8, 0]], crown: [[0, 1.66, 0.06], [0, 0.8, 0]] };
  for (const [side, s] of [["-1", -1], ["1", 1]] as const) Object.assign(stands, {
    [`sleeve${side}`]: [[s * 0.58, 1.58, 0], [s * 0.16, -0.46, 0.04]], [`fore${side}`]: [[s * 0.74, 1.12, 0.04], [s * 0.02, -0.46, 0.12]], [`fist${side}`]: [[s * 0.76, 0.66, 0.16], [0, -0.26, 0.04]],
    [`leg${side}`]: [[s * 0.33, 0.82, 0], [s * 0.03, -0.3, 0.05]], [`shin${side}`]: [[s * 0.36, 0.52, 0.05], [s * 0.01, -0.3, -0.05]], [`shoe${side}`]: [[s * 0.37, 0.22, 0], [0, -0.14, 0.4]],
    [`face-eye${side}`]: [[s * 0.12, 2.1, 0.33], [0, 0, 0.1]], [`face-lid${side}`]: [[s * 0.12, 2.1, 0.33], [0, 0, 0.1]],
  });
  const scene = new THREE.Group(), all: THREE.Bone[] = [];
  for (const [name, [at, tip]] of Object.entries(stands)) {
    if (without.includes(name)) continue;
    const bone = Object.assign(new THREE.Bone(), { name });
    bone.position.set(...at);
    Object.assign(bone.userData, { joint: name, tip: [...tip] });
    scene.add(bone);
    all.push(bone);
  }
  scene.userData["figure"] = { tall: 2.5, ...says };
  scene.updateMatrixWorld(true);
  // Its head, its belly, something down to the floor, and its paws.
  for (const [name, [w, h, d], [x, y, z], on] of [["head", [0.8, 0.84, 0.8], [0, 2.08, 0.1], "crown"], ["trunk", [1.4, 1.1, 1.1], [0, 1.2, 0], "body"], ["foot", [0.3, 0.2, 0.6], [0.37, 0.1, 0.1], "shoe1"], ["paw-1", [0.16, 0.3, 0.2], [-0.76, 0.51, 0.18], "fist-1"], ["paw1", [0.16, 0.3, 0.2], [0.76, 0.51, 0.18], "fist1"]] as const) {
    const shape = new THREE.BoxGeometry(w, h, d, 6, 6, 6).translate(x, y, z), n = shape.getAttribute("position").count, index = all.findIndex((b) => b.name === on);
    shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, () => [Math.max(0, index), 0, 0, 0]).flat(), 4));
    shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
    const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
    mesh.name = name;
    scene.add(mesh);
    mesh.bind(new THREE.Skeleton(all), new THREE.Matrix4());
  }
  return figureOf(scene, []);
}
/** Him in that body, and the hero whose joints he goes by. */
function him(says: Record<string, unknown> = {}): { readonly him: ReturnType<typeof makeCast>; readonly one: One } {
  let one: One | null = null;
  bodyIs(body([], says), (file, after) => (one = makeOne(file, after)));
  return { him: makeCast("hero", true), one: one! };
}
afterEach(() => bodyIs(null));

describe("his body", () => {
  const dir = join(import.meta.dirname, "../skin/figures");
  it("tells which bone a file lacks", () => {
    expect(() => makeOne(body(["fist1"]))).toThrow("fist1");
  });

  // The file itself, where it is here: a face it lacks is one he never makes, and nobody would be told.
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".glb"))) it(`${name} can stand in the game, with every face he makes`, () => {
    const glb = readFileSync(join(dir, name)), says = open(glb).gltf.scenes?.[0]?.extras?.["figure"] as { readonly faces?: Record<string, unknown> } | undefined;
    expect(wanting(join(dir, name), glb)).toEqual([]);
    expect(FACES.filter((face) => face !== "grin" && says?.faces?.[face] === undefined)).toEqual([]);
    // The wiki draws its cards of it with colours read off it once (skin/plain/body.ts): those of this very file.
    expect((JSON.parse(readFileSync(join(dir, "plain.json"), "utf8")) as Paint).of).toBe(markOf(glb));
  });

  it("is carried by every motion he has: no joint lost, no sole in the floor, no hand further off than his arm is long", () => {
    const { him: hero, one } = him(), { body: it, pose } = one, long = it.measure.arm.reduce((a, b) => a + b, 0);
    for (const motion of Object.keys(MOTIONS) as MotionName[]) {
      const name = nameOf(motion), palm = new THREE.Vector3();
      for (let k = 0; k <= 40; k++) {
        hero.animate(1 + k / 60, 0, 0, act(name, k / 40, 1, 0));
        const where = `${motion} at ${k / 40}`;
        for (const bone of BONES) {
          const at = it.at(bone);
          expect(Number.isFinite(at.x + at.y + at.z), `${where}: ${bone}`).toBe(true);
          if (bone.startsWith("shoe")) expect(at.y, `${where}: ${bone}`).toBeGreaterThan(it.measure.ankle * 0.8);
        }
        for (const i of [0, 1] as const) expect(it.palm(i, palm).distanceTo(it.at(i === 0 ? "sleeve-1" : "sleeve1")), `${where}: hand ${i}`).toBeLessThan(1.35 * long);
        expect(MOUTHS.reduce((sum, mouth) => sum + one.shows()[mouth], 0), `${where}: his mouth`).toBeCloseTo(1, 5);
        expect(pose.spot.squash).toBeLessThan(0.2);
      }
    }
  });

  it("goes from one picture to the next with no joint jumping, act after act", () => {
    const { him: hero, one } = him();
    let time = 1, was: readonly THREE.Vector3[] | null = null;
    const step = (one_: Act | null): void => {
      time += 1 / 120;
      hero.animate(time, 0, 0, one_);
      const now = ["fist-1", "fist1", "crown", "shoe-1", "shoe1", "fore-1", "fore1"].map((bone) => one.body.at(bone).clone());
      // He is 1.12 tall. As he turns into a run a hand goes round him by a third of that in one picture; an arm that flips goes further.
      if (was !== null) now.forEach((at, i) => expect(at.distanceTo(was![i]!), `${one_?.name ?? "home"} at ${one_?.at.toFixed(2)}`).toBeLessThan(0.55));
      was = now;
    };
    for (const motion of ["pounce", "stomp", "hush", "duck", "slam", "wave"] as const) {
      const began = time;
      for (let ms = 0; ms <= 640; ms += 1000 / 120) step(act(nameOf(motion), ms / 640, began, 0));
      for (let k = 0; k < 30; k++) step(null);
    }
  });
});

describe("SCP-914's Wrong Copy, once his body is here", () => {
  const KEY = "enemy/beast_a2_copy";
  type Cast = ReturnType<typeof makeCast>;
  /** As the stage draws one: where it stands is set anew each time. */
  const draws = (it: Cast, time: number, hit = 0, copies: number | null = null): void => {
    it.root.position.set(0, 0, 0); it.root.rotation.set(0, 0, 0); it.root.scale.set(1, 1, 1);
    it.animate(time, 0, hit, copies === null ? null : { name: "copies", began: 1, at: copies, to: null, blows: { landed: 0, of: 0, next: 0 } });
    it.root.updateMatrixWorld(true);
  };
  const joint = (it: Cast, name: string): THREE.Vector3 => { let at: THREE.Object3D | null = null; it.root.traverse((n) => { if (n instanceof THREE.Bone && n.name === name) at = n; }); return at!.getWorldPosition(new THREE.Vector3()); };
  const him_ = (): One[] => { const all: One[] = []; bodyIs(body(), (file, after, once, prints) => { const one = makeOne(file, after, once, prints); all.push(one); return one; }); return all; };

  it("is the drawn one until then, and is built anew as it comes", () => {
    him_();
    bodyIs(null);
    const drawn = makeCast(KEY);
    expect(drawn.stale!()).toBe(false);
    him_();
    expect(drawn.stale!()).toBe(true);
    const here = makeCast(KEY);
    expect(here.stale!()).toBe(false);
    him_();
    expect(here.stale!()).toBe(true);
  });

  it("sits on the floor asleep, and stands on it awake", () => {
    // Regression (seen, 2026-12-24): it hung tipped in the air, asleep and awake.
    him_();
    const it_ = makeCast(KEY), low = (): number => Math.max(joint(it_, "shoe1").y, joint(it_, "shoe-1").y), upright = (): number => new THREE.Vector3(0, 1, 0).applyQuaternion(it_.root.quaternion).y;
    for (let t = 1; t < 2; t += 0.05) draws(it_, t);
    const [stood, hips] = [low(), joint(it_, "body").y];
    it_.becomes!(stanced(KEY, "sleeps"));
    for (let t = 2; t < 4; t += 0.05) draws(it_, t);
    expect(low()).toBeLessThan(stood + 0.03);
    expect(upright()).toBeGreaterThan(0.999);
    expect(joint(it_, "body").y).toBeLessThan(hips - 0.08);
    it_.becomes!(KEY);
    for (let t = 4; t < 7; t += 0.05) draws(it_, t);
    expect(low()).toBeLessThan(stood + 0.03);
    expect(upright()).toBeGreaterThan(0.999);
  });
});

describe("his paws by themselves on the cards", () => {
  const held = (name: SceneryName): THREE.Object3D => { const it = buildScenery(name), root = new THREE.Group().add(it); root.updateMatrixWorld(true); return it; };

  it("are made in pieces, for a page that goes on meanwhile, and are the same as if made at once", () => {
    const shape = (steps: boolean): readonly number[] => { bodyIs(body(), makeOne, paws); if (steps) for (const step of handSteps("wave")) step(); const all: number[] = []; held("wave").traverse((n) => { if (n instanceof THREE.SkinnedMesh) all.push(...n.geometry.getAttribute("position").array); }); return all; };
    expect(handSteps("shut_door")).toEqual([]);
    expect(shape(true)).toEqual(shape(false));
  });
});

describe("his fur as flat blades, for a page that draws no strands", () => {
  it("has each blade go with the limb it lies on", async () => {
    // Regression (seen on the wiki's cards, 2026-12-24): those under his hem had the bones of his arms, and stood out of him like brooms as he raised them.
    const files = await plainFiles();
    if (files === null) return;
    const file = await plainBody(files), tufts = file.scene.getObjectByName("tufts") as THREE.SkinnedMesh | undefined;
    expect(tufts).toBeDefined();
    const { position, skinIndex, skinWeight } = tufts!.geometry.attributes, names = tufts!.skeleton.bones.map((bone) => bone.name), hips = names.findIndex((name) => name === "leg1"), at = new THREE.Vector3();
    file.scene.updateMatrixWorld(true);
    const thigh = Math.abs(tufts!.skeleton.bones[hips]!.getWorldPosition(new THREE.Vector3()).x);
    let odd = 0;
    for (let k = 0; k < position!.count; k++) {
      // Under his hips and no further out than his own legs is no arm of his as he stands in his file.
      at.fromBufferAttribute(position!, k);
      if (at.y > 0.9 || Math.abs(at.x) > 1.6 * thigh) continue;
      for (let c = 0; c < 4; c++) if (skinWeight!.getComponent(k, c) > 0.05 && /^(sleeve|fore|fist|curl|thumb)/.test(names[skinIndex!.getComponent(k, c)]!)) odd++;
    }
    expect(odd).toBe(0);
  });
});

