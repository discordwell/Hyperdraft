// The Beast in the body that comes out of a file (skin/body/): what can break with nobody seeing it. How he looks is looked
// at on the makers' page (skin/body/try.ts, `?him`); no test says anything of that. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/beast-body.test.ts

import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { open, wanting } from "../../../../packages/shell/node/figures.ts";
import { figureOf, type Figure } from "../../../../packages/shell/src/cinema/figure/read.ts";
import type { StageFigure } from "../../../../packages/shell/src/game.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { ACTS, DOZES, FALLS, REARS, SITS, SITS_THERE, THUMB, WON, keyOf } from "../skin/acts.ts";
import { since, startled, startles, winks, winksAt } from "../skin/body/aims.ts";
import { BONES } from "../skin/body/bones.ts";
import { FACES, HOLDS, MOUTHS, blinksAt, faceClock, lipsOf, type Does, type Face } from "../skin/body/faces.ts";
import { MUCH, WINKS, looksRound, type Looked } from "../skin/body/heeds.ts";
import { bodyIs } from "../skin/body/man.ts";
import { makeOne, paws, type One } from "../skin/body/one.ts";
import { makeCast } from "../skin/cast.ts";
import { hasActed } from "../skin/aped.ts";
import { printOf } from "../skin/body/print.ts";
import { stanced } from "../skin/foe-acts.ts";
import { MOTIONS, type MotionName } from "../skin/motions.ts";
import { WIDE } from "../skin/paint.ts";
import { DULL, markOf, plainBody, plainFiles, type Paint } from "../skin/plain/body.ts";
import { plateOf } from "../skin/plain/plate.ts";
import { HANDS, handSteps } from "../skin/hands.ts";
import { buildScenery, isHeld, type SceneryName } from "../skin/scenery.ts";
import { makeSet, pose } from "../skin/set.ts";
import { shotOf } from "../skin/shots.ts";
import { inFight } from "../skin/theatre.tsx";
import { hopAt, thuds } from "../skin/thud.ts";
import { placeFor, type Body } from "../skin/places.ts";
import { signOf, takenOf, type Taken } from "../skin/plain/taken.ts";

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

  it("stops a build at a file that lacks a joint or its picture, or that names its block as the workshop does", () => {
    const at = mkdtempSync(join(tmpdir(), "beast-body-")), file = join(at, "beast.glb");
    copyFileSync(join(dir, "needs.json"), join(at, "needs.json"));
    for (const name of ["still.webp", "plain.json"]) writeFileSync(join(at, name), "");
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
      rmSync(join(at, "still.webp"));
      expect(wanting(file, glb(BONES, { figure: {} }))).toEqual(["still.webp should lie beside it"]);
    } finally {
      rmSync(at, { recursive: true });
    }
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

  it("goes on from his picture with his eyes in the camera, where they were, and breathes with his feet on the floor", () => {
    let one: One | null = null;
    bodyIs(body(), (file) => (one = makeOne(file, true)));
    const hero = makeCast("hero", true), gaze = (): number => one!.shows().aside;
    const picture = gaze();
    // A while into the page, at a moment at which he looks at those before him.
    let furthest = 0, before = picture;
    for (let t = 9; t < 10; t += 1 / 60) { hero.animate(t, 0, 0); furthest = Math.max(furthest, Math.abs(gaze() - before)); before = gaze(); }
    expect(Math.abs(gaze() - picture)).toBeGreaterThan(0.2);
    expect(furthest).toBeLessThan(0.3);
    expect(hero.planted).toBe(true);
    expect(inFight("hero")).toHaveProperty("planted", true);
    const feet = Array.from({ length: 90 }, (_, k) => { hero.animate(10 + k / 30, 0, 0); return one!.body.at("shoe1").y; });
    expect(Math.max(...feet) - Math.min(...feet)).toBeLessThan(0.003);
  });

  it("falls with his head in the window", () => {
    // Regression (seen, 2026-12-24): he went over with his feet where they were, and his face lay past the window's left edge.
    let one: One | null = null;
    bodyIs(body(), (file) => (one = makeOne(file)));
    const hero = inFight("hero"), root = new THREE.Group().add(hero.root);
    for (let t = 0; t <= 1; t += 0.02) hero.animate(1 + t * 2.4, 0, 0, act(FALLS, t, 1, 0));
    root.updateMatrixWorld(true);
    // So far left of his feet the window ends (table.tsx), and so far his hair is from his neck, in his heights.
    const edge = -0.55, hair = 0.38, at = one!.body.model.localToWorld(new THREE.Vector3());
    one!.body.model.traverse((n) => { if (n.name === "crown") n.getWorldPosition(at); });
    expect(at.x - hair).toBeGreaterThan(edge);
  });

  it("takes what he holds from behind his back, in its full size and with his paw round it", () => {
    // Regression (seen, 2026-12-24): a small door swelled on his belly with both his paws at his sides, and the popper after it hung out of him.
    const { him: hero, one } = him(), at = new THREE.Vector3(), palm = new THREE.Vector3(), size = new THREE.Vector3();
    for (const card of ["slam", "jump_scare", "put_up_bars"]) {
      const sizes: number[] = [];
      for (let k = 0; k < 60; k++) {
        hero.animate(1 + k * 0.0107, 0, 0, act(`beast_${card}`, k / 120, 1, 0));
        hero.root.updateMatrixWorld(true);
        let thing: THREE.Object3D | null = null;
        // What he holds hangs on his chest beside his head, all that is seen there: the drawn one's own shapes are not.
        hero.root.getObjectByName("head")!.parent!.traverseVisible((n) => { if (n instanceof THREE.Mesh) thing ??= n; });
        if (thing === null || (thing as THREE.Object3D).getWorldScale(size).y < 1e-4) continue;
        if (sizes.length === 0) {
          (thing as THREE.Object3D).parent!.getWorldPosition(at);
          expect(Math.min(...([0, 1] as const).map((i) => one.palm(i, palm).distanceTo(at))), card).toBeLessThan(0.1);
          expect(at.z, card).toBeLessThan(one.body.at("body").z - one.body.measure.trunk.back);
        }
        sizes.push(size.y);
      }
      expect(sizes.length, card).toBeGreaterThan(30);
      // He is squashed a little as he crouches, and it with him.
      expect(Math.max(...sizes) / Math.min(...sizes), card).toBeLessThan(1.15);
    }
  });

  it("strikes from before what is as tall as he is, and from behind the others", () => {
    // Regression (the same): SCP-914 stands between him and its Wrong Copy, and at the blow one saw a paw and half his head over its gears.
    const machine = { from: 1.6, to: 2.9, tall: 1.05 }, copy = { from: 3.3, to: 4, tall: 0.8, who: "copy" }, to = { across: 3.65, up: 0, tall: 0.8, who: "copy" };
    const from = (others: readonly Body[]): ReturnType<typeof placeFor> => placeFor("behind", { ...act("beast_surprise", 0.5, 1, 1), to }, { cage: [0.5, 1.3], end: 3.9, wide: 5, others }, false);
    const before = from([machine, copy]), behind = from([{ from: 2.3, to: 3.4, tall: 0.72 }, copy]);
    expect(before.z).toBeGreaterThan(0);
    expect(before.x).toBeLessThan(copy.from);
    expect(behind.z).toBeLessThan(0);
  });

  it("roars at what stands far up the floor from where he is", () => {
    // Regression (filmed, 2026-12-25): he stood full size before SCP-1471 with seven steps to go, and it hung on his hoodie like a key fob.
    const at = (up: number, tall: number): number => placeFor("behind", { ...act("beast_surprise", 0.5, 1, 1), to: { across: 2.6, up, tall, who: "dog" } }, { cage: [0.5, 1.3], end: 3.9, wide: 5, others: [{ from: 2.5, to: 2.7, tall, who: "dog" }] }, false).x;
    expect(at(0.43, 0.3)).toBe(0);
    expect(at(0.14, 1.07)).toBeGreaterThan(1);
  });

  it("stands in a lamp of his own, his skin and his shoes too", () => {
    // Regression (2026-12-24): the shell writes the lamps' part of a figure's surface out by itself, so a word put in where that part is named changed nothing, and nobody was told.
    const { one } = him(), { physical } = THREE.ShaderLib, seen: string[] = [];
    one.root.traverse((n) => {
      if (!(n instanceof THREE.SkinnedMesh)) return;
      const shader = { uniforms: {}, vertexShader: physical.vertexShader, fragmentShader: physical.fragmentShader };
      (n.material as THREE.Material).onBeforeCompile(shader as never, null as never);
      seen.push(n.name);
      for (const word of ["hisLight", "directLight.color = min(", "directLight.color = mix("]) expect(shader.fragmentShader, n.name).toContain(word);
    });
    expect(seen.length).toBeGreaterThan(0);
  });

  it("has his hair in every card's picture that has his feet", () => {
    // Regression (seen, 2026-12-24): a shove, a slam and a jump cut him off at his eyes.
    bodyIs(body(), makeOne, paws);
    const set = makeSet(makeCast("hero", true, true), makeCast("enemy/hall_moth"));
    for (const key of ["bump", "slam", "lean_on_it", "cut_to_black"]) {
      pose(set, key, shotOf(key));
      set.him.root.updateMatrixWorld(true);
      expect(set.him.face!.localToWorld(new THREE.Vector3(0, 0.2, 0)).project(set.eye).y, key).toBeLessThan(1);
    }
  });

  it("begins as his picture has him, and gets up from the floor of his cell without a jump", () => {
    let one: One | null = null;
    bodyIs(body(), (file) => (one = makeOne(file, true)));
    const hero = makeCast("hero", true), hand = (): THREE.Vector3 => one!.body.at("fist-1").clone(), at = hand();
    hero.animate(5, 0, 0);
    expect(hand().distanceTo(at)).toBeLessThan(0.01);
    hero.wins!(SITS);
    hero.animate(7, 0, 0);
    const sat = one!.body.at("body").y;
    expect(sat).toBeLessThan(0.6 * one!.body.measure.hips.y);
    hero.wins!(null);
    hero.animate(7.02, 0, 0);
    expect(Math.abs(one!.body.at("body").y - sat)).toBeLessThan(0.02);
    for (let t = 7.02; t < 8; t += 1 / 60) hero.animate(t, 0, 0);
    expect(one!.body.at("body").y).toBeGreaterThan(0.9 * one!.body.measure.hips.y);
  });
});

describe("his face", () => {
  const still: Does = { time: 1, motion: null, at: 0, jaw: 0.1, eyes: 1, hit: 0, fear: 0, no: 0, stares: false, startled: null, winks: null };
  /** His mouth after `seconds` of the same. */
  function after(seconds: number, does: Partial<Does>, before: Partial<Does> = {}): Face & { readonly mouth: string } {
    const clock = faceClock();
    clock({ ...still, ...before });
    let face: Face = clock({ ...still, ...does });
    for (let t = 1 / 60; t <= seconds; t += 1 / 60) face = clock({ ...still, ...does, time: 1 + t });
    return { ...face, mouth: MOUTHS.toSorted((a, b) => face[b] - face[a])[0]! };
  }

  it("grins at rest, shouts with his mouth open, and is small while he is afraid", () => {
    expect(after(0.5, {}).mouth).toBe("grin");
    expect(after(0.3, { motion: "shout", at: 0.5, jaw: 1 }).mouth).toBe("open");
    expect(after(0.5, { fear: 1 }).mouth).toBe("small");
    // Afraid, he still shouts as he strikes.
    expect(after(0.3, { fear: 1, motion: "shout", at: 0.5, jaw: 1 }).mouth).toBe("open");
  });

  it("clenches his teeth as a blow lands on him, for as long as one sees it, and then is as he was", () => {
    const clock = faceClock(), at = (t: number, hit: number): Face => clock({ ...still, time: 1 + t, hit });
    at(0, 0);
    let face = at(1 / 60, 1);
    for (let t = 2 / 60; t < 0.3; t += 1 / 60) face = at(t, Math.max(0, 1 - t * 12));
    expect(face.clenched).toBeGreaterThan(0.9);
    for (let t = 0.3; t < HOLDS.clenched + 0.5; t += 1 / 60) face = at(t, 0);
    expect(face.grin).toBeGreaterThan(0.9);
  });

  it("says oh as something bursts or comes in, and not in the middle of a move of his own", () => {
    expect(after(0.3, { startled: 1 }).mouth).toBe("oh");
    expect(after(1.4, { startled: 1 }).mouth).toBe("grin");
    expect(after(0.3, { startled: 1, motion: "shout", at: 0.5, jaw: 1 }).mouth).toBe("open");
  });

  it("winks once, with a grin, and never on a page that is held", () => {
    const face = after(0.3, { winks: 1 });
    expect([face.wink, face.blink]).toEqual([1, 0]);
    expect(face.grin).toBeGreaterThan(0.99);
    expect(after(HOLDS.wink + 0.1, { winks: 1 }).wink).toBe(0);
    expect(faceClock()({ ...still, time: 0, winks: 0 }).wink).toBe(0);
  });

  it("blinks now and then: never for long, never twice in a second, and never on a page that is held", () => {
    const shut: number[] = [];
    for (let t = 0.01; t < 120; t += 0.01) if (blinksAt(t) > 0.5) shut.push(t);
    const starts = shut.filter((t, i) => i === 0 || t - shut[i - 1]! > 0.02);
    expect(starts.length).toBeGreaterThan(20);
    for (let i = 1; i < starts.length; i++) expect(starts[i]! - starts[i - 1]!).toBeGreaterThan(1);
    expect(shut.length / 12000).toBeLessThan(0.06);
    expect(blinksAt(0)).toBe(0);
  });

  it("has his eyes on whom the player's card is over, on whichever side that is", () => {
    const { him: hero, one } = him();
    const looksAt = (across: number): number => {
      hero.heeds!({ aim: { across, up: 0.5 }, starts: null, winks: null });
      for (let k = 0; k < 40; k++) hero.animate((time += 1 / 60), 0, 0);
      const eye = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), one.shows().aside).applyQuaternion(one.pose.head);
      return Math.atan2(eye.x, eye.z);
    };
    let time = 1;
    const [right, left] = [looksAt(2), looksAt(-2)];
    expect(right).toBeGreaterThan(0.8);
    expect(left).toBeLessThan(-0.8);
  });

  it("never has his irises in the corners of his eyes, whatever he does and wherever that is", () => {
    // Regression (seen, 2026-12-24): bent over the cage, and as he began to hush it, he had two white balls for a quarter of a second. Up to half a radian to a side two thirds of an iris are seen, and up or down a little less than that.
    const { him: hero, one } = him();
    for (const motion of ["bars", "hush", "slam", "pounce", "weld", "tiptoe"] as const) for (const across of [0.6, 1.6, 3.4]) for (let k = 0; k <= 60; k++) {
      const what = act(nameOf(motion), k / 60, 1, 0);
      hero.animate(1 + k * 0.011, 0, 0, { ...what, to: what.to === null ? null : { ...what.to, across } });
      const { aside, up } = one.shows();
      expect(Math.hypot(aside / 0.5, up / 0.32), `${motion} at ${k / 60}, ${across} off`).toBeLessThanOrEqual(1);
    }
  });

  it("has one mouth at a time: what he made before is shut before his round one opens, and the other way round", () => {
    // Regression (the same): half way between his grin and his "oh" he had both, side by side, and his teeth on his moustache.
    for (let k = 0; k <= 100; k++) {
      const { others, line, ring } = lipsOf({ oh: k / 100 });
      expect(others > 0 && ring !== null, `${k} of 100`).toBe(false);
      if (ring === null) expect(others * (1 - k / 100) + line).toBeCloseTo(1, 5);
    }
    expect(lipsOf({ oh: 0 })).toEqual({ others: 1, line: 0, ring: null });
    expect(lipsOf({ oh: 1 })).toEqual({ others: 0, line: 0, ring: 1 });
  });

  it("moves the features his file names, by the faces his file has", () => {
    const { him: hero, one } = him({ faces: { blink: { "face-lid1": [0, 0, 0, 80, 0, 0], "face-lid-1": [0, 0, 0, 80, 0, 0] } } }), lid = (): THREE.Quaternion => { let q = new THREE.Quaternion(); one.body.model.traverse((n) => { if (n.name === "face-lid1") q = n.quaternion.clone(); }); return q; };
    hero.animate(0, 0, 0);
    const open_ = lid();
    one.makes!({ ...one.shows(), blink: 1 });
    expect(THREE.MathUtils.radToDeg(open_.angleTo(lid()))).toBeCloseTo(80, 0);
  });
});

describe("what of the room his face answers to", () => {
  const one = (id: string, kind = "fighter"): StageFigure => ({ id, kind, art: "enemy/x", faces: "left", feet: { x: 0, y: 0 }, height: 100, weight: "medium", dark: false }) as unknown as StageFigure;
  const room = (who: readonly string[], doors: readonly number[] = [], lights?: "low"): Looked => ({ figures: [one("hero"), ...who.map((id) => one(id))], backdrop: "cells" as Looked["backdrop"], doors, ...(lights === undefined ? {} : { lights }) });
  afterEach(() => { startles(-1e9); winksAt(-1e9); });

  it("starts at what comes in, and not at who stood there as the page was opened, nor at the first of a fight", () => {
    startles(-1e9);
    const first = looksRound(null, room(["e1", "e2"]), 1000), empty = looksRound(null, room([]), 1000);
    looksRound(empty, room(["e1"]), 1100);
    expect(since(startled()!.at, 1200)).toBeGreaterThan(1000);
    looksRound(first, room(["e1", "e2", "e3"]), 1100);
    expect(startled()).toEqual({ who: "e3", at: 1100 });
  });

  it("winks for a door that paid as much as three heads do, once, later after a boss, and not for one that was shut before", () => {
    winksAt(-1e9);
    const poor = looksRound(looksRound(null, room(["e1"]), 1000), room([], [4]), 1100);
    expect(winks()).toBe(-1e9);
    const rich = looksRound(poor, room([], [4, MUCH]), 2000);
    expect(winks()).toBe(2000 + WINKS.plain);
    looksRound(rich, room([], [4, MUCH]), 5000);
    expect(winks()).toBe(2000 + WINKS.plain);
    looksRound(rich, room([], [4, MUCH, 16], "low"), 6000);
    expect(winks()).toBe(6000 + WINKS.boss);
    winksAt(-1e9);
    looksRound(null, room([], [25]), 7000);
    expect(winks()).toBe(-1e9);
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

  it("does after him the act of the card he played last, in its own place, and stands again as it stood", () => {
    him_();
    const high = (card: string): number => { hasActed(card); const it = makeCast(KEY); draws(it, 1); for (let t = 0; t <= 0.42; t += 0.02) draws(it, 1 + t * 0.76, 0, t); expect(Math.abs(joint(it, "body").x), card).toBeLessThan(0.5); const head = joint(it, "crown").y; draws(it, 0); return head; };
    // With the bars over his head he stands upright; before he jumps out at somebody he is down on his heels.
    expect(high("beast_put_up_bars")).toBeGreaterThan(high("beast_surprise") + 0.1);
    const it = makeCast(KEY);
    draws(it, 1);
    const rest = joint(it, "fist1");
    for (let t = 0; t <= 1; t += 0.02) draws(it, 1 + t * 0.76, 0, t);
    for (let t = 1.8; t < 3.2; t += 0.02) draws(it, t);
    draws(it, 0);
    expect(joint(it, "fist1").distanceTo(rest)).toBeLessThan(0.08);
  });

  it("keeps its grin whatever befalls it, and its eyes shut while it sleeps", () => {
    const all = him_(), it = makeCast(KEY), mine = all.at(-1)!, made: Face[] = [], makes = mine.body.wears;
    (mine.body as { wears: typeof makes }).wears = (pose, face, time, late) => { made.push({ ...face }); makes(pose, face, time, late); };
    for (let t = 1; t < 1.3; t += 0.02) draws(it, t, 1);
    expect(made.at(-1)!.grin).toBe(1);
    expect(made.at(-1)!.blink).toBe(0);
    it.becomes!(stanced(KEY, "sleeps"));
    draws(it, 3);
    expect(made.at(-1)!.blink).toBe(1);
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

  it("is laid out of true, and he is not", () => {
    const file = body(), at = (f: Figure): number[] => { const all: number[] = []; f.scene.traverse((n) => { if (n instanceof THREE.Mesh && n.name === "head") all.push(...(n.geometry as THREE.BufferGeometry).getAttribute("position").array); }); return all; }, before = at(file), copy = printOf(file);
    expect(at(file)).toEqual(before);
    expect(at(copy).some((x, i) => i % 3 === 0 && Math.abs(x - before[i]!) > 0.05)).toBe(true);
    expect(at(copy).every((x, i) => i % 3 === 0 || Math.abs(x - before[i]!) < 1e-6)).toBe(true);
    expect(printOf(file)).toBe(copy);
  });
});

describe("his paws by themselves on the cards", () => {
  const held = (name: SceneryName): THREE.Object3D => { const it = buildScenery(name), root = new THREE.Group().add(it); root.updateMatrixWorld(true); return it; };
  it("are cut out of his own body, each where the picture has it and as it is held there", () => {
    bodyIs(body(), makeOne, paws);
    for (const [name, all] of Object.entries(HANDS)) {
      const it = held(name as SceneryName), boxes: THREE.Box3[] = [];
      expect(isHeld(it), name).toBe(true);
      it.traverse((n) => { if (n instanceof THREE.SkinnedMesh) boxes.push(new THREE.Box3().setFromObject(n, true)); });
      expect(boxes.length, name).toBe(all.length);
      all.forEach((at, k) => {
        // The middle of the palm that was asked for is in it, and it is about as large as asked for.
        expect(boxes[k]!.clone().expandByScalar(0.1 * at.long).containsPoint(new THREE.Vector3(...at.at)), `${name} ${k}`).toBe(true);
        const size = boxes[k]!.getSize(new THREE.Vector3()).length();
        expect(size / at.long, `${name} ${k}`).toBeGreaterThan(0.6);
        expect(size / at.long, `${name} ${k}`).toBeLessThan(2.5);
      });
    }
  });

  it("are the drawn ones until his body is here, and are never the same thing in two places", () => {
    him();
    bodyIs(null);
    expect(isHeld(held("grip"))).toBe(false);
    bodyIs(body(), makeOne, paws);
    const set = makeSet(makeCast("hero", true, true), makeCast("enemy/hall_moth"));
    pose(set, "peekaboo", shotOf("peekaboo"));
    let many = 0;
    set.crowd.traverse((n) => { if (n instanceof THREE.SkinnedMesh && n.name.startsWith("paw")) many++; });
    expect(many).toBe(2);
  });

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

describe("him on the wiki's cards", () => {
  it("is as the game drew him, while the card and his body are as they were then", () => {
    const taken: Taken = { of: "1-a", cards: { surprise: { sign: signOf("surprise"), url: "data:it" }, duck: { sign: "another", url: "data:old" } } };
    expect(takenOf(taken, "1-a", "beast_surprise")).toBe("data:it");
    // Another body, or another shot: it is drawn as the wiki is built, and is not shown as it was.
    expect(takenOf(taken, "2-b", "beast_surprise")).toBeNull();
    expect(takenOf(taken, "1-a", "beast_duck")).toBeNull();
  });

  it("stops the wiki's build at colours that are another body's", async () => {
    await expect(plainBody({ glb: new TextEncoder().encode("one body"), paint: { of: markOf(new TextEncoder().encode("another")), paint: {} } })).rejects.toThrow("another body");
  });

  it("is drawn where his bones have him, in the colours of his corners", () => {
    him();
    const set = makeSet(makeCast("hero", true, true), makeCast("enemy/hall_moth")), { eye } = pose(set, "shout_out", shotOf("shout_out"));
    set.crowd.clear();
    set.scene.traverse((n) => { if (!(n instanceof THREE.SkinnedMesh)) return; const many = n.geometry.getAttribute("position").count, red = n.name === "head"; n.geometry.setAttribute("color", new THREE.BufferAttribute(Float32Array.from({ length: many * 3 }, (_, k) => (k % 3 === (red ? 0 : 2) ? 1 : 0)), 3)); n.geometry.setAttribute("coat", new THREE.BufferAttribute(Float32Array.from({ length: many * 3 }, (_, k) => (k % 3 === 0 ? DULL : 0)), 3)); });
    const plate = plateOf(set, eye), middle = (of: 0 | 2): number => { let [sum, n] = [0, 0]; for (let i = 0; i < plate.length; i += 4) if (plate[i + 3]! > 200 && plate[i + of]! > 60 && plate[i + 2 - of]! < 30) { sum += Math.floor(i / 4 / WIDE); n++; } expect(n).toBeGreaterThan(50); return sum / n; };
    // Rows from the bottom: his head is over his belly.
    expect(middle(0)).toBeGreaterThan(middle(2));
  });
});

describe("his weight", () => {
  it("has the near hop higher than the far, a little later the further off, and nobody for long", () => {
    thuds(1000, 1);
    const most = (far: number): readonly [high: number, when: number] => Array.from({ length: 60 }, (_, i) => [hopAt(1000 + i * 10, far), i * 10] as const).reduce((a, b) => (b[0] > a[0] ? b : a));
    expect(most(0.5)[0]).toBeGreaterThan(most(1.5)[0]);
    expect(most(0.5)[1]).toBeLessThan(most(1.5)[1]);
    expect(most(6)[0]).toBe(0);
    for (const far of [0, 1, 2]) expect(hopAt(1600, far)).toBe(0);
  });
});
