// A figure out of a file on the stage, stood from one made here: two feet and a trunk of boxes on bones, with what it
// carries, and no bones for its legs, as the first files came. What it does is read off its corners as a page draws them.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Cast } from "../../src/cinema/scene.tsx";
import type { Told } from "../../src/stage/director.ts";
import type { Falls, GoesBy } from "../../src/cinema/figure/index.ts";
import { stand } from "../../src/cinema/figure/index.ts";
import { FALLS } from "../../src/cinema/figure/falls.ts";
import { GOES } from "../../src/cinema/figure/steps.ts";
import { cornerOf, figureOf, meshesOf, settle } from "../../src/cinema/figure/read.ts";

/** 2 high, its front to +Z, its feet a little apart; `plated`: each foot a boot and a plate of its own on the shin, up over the knee. */
function file(plated = false): THREE.Group {
  const bone = (name: string, y: number, over?: THREE.Bone) => Object.assign(new THREE.Bone(), { name }).translateY(y - (over ? over.getWorldPosition(new THREE.Vector3()).y : 0));
  const scene = new THREE.Group(), root = bone("root", 0);
  scene.add(root);
  const bones = [root];
  for (const [name, y] of [["hips", 0.9], ["chest", 1.2], ["crown", 1.6], ["weapon-arm", 1.3]] as const) {
    const over = name === "weapon-arm" ? bones[2]! : bones.at(-1)!;
    scene.updateMatrixWorld(true);
    const b = bone(name, y, over);
    over.add(b);
    bones.push(b);
  }
  scene.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const part = (name: string, on: number, size: readonly [number, number, number], at: readonly [number, number, number]) => {
    const shape = new THREE.BoxGeometry(...size, 3, 6, 3).translate(...at), n = shape.getAttribute("position").count;
    shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, () => [on, 0, 0, 0]).flat(), 4));
    shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
    const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
    mesh.name = name;
    scene.add(mesh);
    mesh.bind(skeleton, new THREE.Matrix4());
  };
  for (const [name, x, z] of [["1", -0.22, 0.1], ["2", 0.22, -0.1]] as const) {
    part("foot" + name, 0, [0.2, plated ? 0.3 : 0.7, 0.3], [x, plated ? 0.15 : 0.35, z]);
    if (plated) part("plate" + name, 0, [0.18, 0.48, 0.1], [x, 0.52, z + 0.12]);
  }
  part("trunk", 2, [0.6, 0.9, 0.35], [0, 1.1, 0]);
  part("head", 3, [0.3, 0.4, 0.3], [0, 1.8, 0]);
  part("weapon-club", 4, [0.1, 0.1, 0.8], [-0.4, 1.3, 0.5]);
  return scene;
}

const HEIGHT = 1.2, GROUND = -0.6;
function body(goes: GoesBy, falls: Falls, heard: string[] = []): Cast {
  return stand(figureOf(file(), []), { height: HEIGHT, ground: GROUND, turn: -33, goes, falls, foot: (home) => heard.push(home ? "home" : "out") });
}
const told = (t: Partial<Told>): Told => ({ struck: null, walked: null, ...t });
/** The lowest and the highest corner of all but what it carries. */
function reach(cast: Cast): readonly [number, number] {
  settle(cast.root);
  const at = new THREE.Vector3(), all = meshesOf(cast.root).filter((m) => !m.name.startsWith("weapon")).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => cornerOf(m, i, at).y));
  return [Math.min(...all), Math.max(...all)];
}

describe("a figure out of a file", () => {
  it("stands at the height it is asked for, its soles on the ground", () => {
    const cast = body("runs", "fold");
    cast.animate(0, 0, 0, null, told({}));
    const [low, high] = reach(cast);
    expect(low).toBeCloseTo(GROUND, 2);
    expect(high - low).toBeCloseTo(HEIGHT, 1);
  });

  // Regression (a stranger's film, 2026-12-23): the Greedygut's boot went with his leg and most of the plate on his shin
  // stayed behind on the body, so in every stride a brown sheet was drawn out between the two.
  it("keeps a plate on its shin where it is over the boot, however far that steps out", () => {
    const cast = stand(figureOf(file(true), []), { height: HEIGHT, ground: GROUND, turn: -33, goes: "stamps", falls: "tree", strikes: { blow: "heave" } }), at = new THREE.Vector3();
    /** How tall the plate is drawn, and how far from it the boot is. */
    const seen = (name: string): readonly [number, number] => {
      settle(cast.root);
      const box = (mesh: string) => new THREE.Box3().setFromPoints(meshesOf(cast.root).filter((m) => m.name === mesh).flatMap((m) => Array.from({ length: m.geometry.getAttribute("position").count }, (_, i) => cornerOf(m, i, at).clone())));
      const plate = box("plate" + name), boot = box("foot" + name);
      return [plate.getSize(new THREE.Vector3()).length(), plate.getCenter(new THREE.Vector3()).distanceTo(boot.getCenter(new THREE.Vector3()))];
    };
    cast.animate(0, 0, 0, null, told({}));
    const stood = ["1", "2"].map(seen);
    for (const swing of [{ at: 0.5, left: 1 }, { at: 1, left: 1, held: 0 }, { at: 1, left: 1, held: 1 }, { at: 1, left: 0.4, held: 1 }]) {
      cast.animate(0, 0, 0, null, told({ swing: { ...swing, by: "blow", went: swing.at === 1 ? 0.14 : 0, gone: 0 } }));
      ["1", "2"].forEach((name, i) => {
        const [long, off] = seen(name);
        expect(long, `plate ${name} at ${swing.at}`).toBeLessThan(1.35 * stood[i]![0]);
        expect(off, `plate ${name} at ${swing.at}`).toBeLessThan(1.35 * stood[i]![1]);
      });
    }
  });

  // The Greedygut and the Trooper went over with both feet off the floor through every stride (2026-12-24).
  it("walks on its feet: one at least on the floor at every moment, never under it, and each heard once as it comes down", () => {
    for (const goes of Object.keys(GOES) as GoesBy[]) {
      const heard: string[] = [], cast = body(goes, "fold", heard);
      for (const way of [-1, 1] as const) {
        const of = way === -1 ? 3 : 4;
        for (let at = 0; at < of; at += 0.13) {
          cast.animate(at, 0, 0, null, told({ steps: { at, of, way } }));
          const low = reach(cast)[0] - GROUND;
          expect(low, `${goes} at ${at}`).toBeGreaterThan(-0.02 * HEIGHT);
          expect(low, `${goes} at ${at}`).toBeLessThan((goes === "glides" ? 0.08 : 0.01) * HEIGHT);
        }
        cast.animate(9, 0, 0, null, told({}));
      }
      expect(heard).toEqual(["out", "out", "out", "home", "home", "home", "home"]);
    }
  });

  it("ends every fall lying on the floor, whichever of its kind it is", () => {
    // `rolls` is for a body of rings on many feet (crawl.ts), which has a stand of its own: the game that has one asks it there.
    for (const falls of (Object.keys(FALLS) as Falls[]).filter((f) => f !== "rolls")) {
      const kind = figureOf(file(), []);
      for (let n = 0; n < 4; n++) {
        const cast = stand(kind, { height: HEIGHT, ground: GROUND, turn: -33, goes: "runs", falls });
        for (const ms of [0, 90, 200, 330, 2000, Number.POSITIVE_INFINITY]) {
          cast.animate(ms, 0, 0, null, told({ felled: { ms, left: 1 } }));
          const low = reach(cast)[0] - GROUND;
          expect(low, `${falls} ${n} at ${ms}`).toBeGreaterThan(-0.14 * HEIGHT);
          expect(low, `${falls} ${n} at ${ms}`).toBeLessThan(0.06 * HEIGHT);
        }
        expect(reach(cast)[1] - GROUND, `${falls} ${n} lies`).toBeLessThan(0.62 * HEIGHT);
        expect(Math.abs(cast.lies!()), `${falls} ${n}`).toBeGreaterThan(0.5);
      }
    }
  });
});
