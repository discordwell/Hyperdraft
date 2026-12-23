// Scuff in the body out of her file (bodies.ts `player`), posed by every trick of the pool as the fight poses her: her soles
// are on her board and her hand is on its edge where the trick has them, and what a god has changed on her goes with her.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/scuff.test.tsx

import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as T from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { embody, figureOf } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { cornerOf, holderOf } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { makeCast } from "../skin/cast.ts";
import { given } from "../skin/given.ts";
import { trickFor } from "../skin/plays.ts";
import { type Stance, stanceOf } from "../skin/tricks.ts";
import { KINDS } from "../shape.tsx";
import { blankCanvas } from "./canvas.ts";

/** Her file without its pictures, which only a browser reads. */
function read(): Promise<Figure> {
  const glb = readFileSync(join(import.meta.dirname, "../skin/figures/scuff.glb")), long = glb.readUInt32LE(12), has = JSON.parse(glb.toString("utf8", 20, 20 + long)) as { materials: object[]; images?: unknown; textures?: unknown };
  delete has.images;
  delete has.textures;
  has.materials = has.materials.map(() => ({}));
  glb.write(JSON.stringify(has).padEnd(long), 20);
  return new Promise((ok, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(new Uint8Array(glb).buffer, "", ({ scene, animations }) => ok(figureOf(scene, animations)), no));
}

let figure: Figure;
beforeAll(async () => {
  vi.stubGlobal("document", { createElement: () => blankCanvas() });
  figure = await read();
});

/** Her, the drawn one's joints and her own bones by their names, 1 high. */
function her() {
  const rig = makeCast("player"), pose = embody(rig.root, figure, { turn: -33 }), theirs = new Map<string, T.Object3D>(), bones = new Map<string, T.Object3D>();
  rig.root.traverse((node) => void (node instanceof T.Bone ? bones : theirs).set(node.name, node));
  let time = 0;
  const draw = (stance: Stance): void => {
    rig.pose("roll", 0, 0, 0, stance);
    pose((time += 5));
    rig.root.updateMatrixWorld(true);
  };
  const at = (of: Map<string, T.Object3D>, name: string): T.Vector3 => of.get(name)!.getWorldPosition(new T.Vector3());
  /** Where a joint is as the board under it sees it. */
  const onBoard = (of: Map<string, T.Object3D>, name: string): T.Vector3 => at(of, name).sub(at(of, "board")).applyQuaternion(of.get("board")!.getWorldQuaternion(new T.Quaternion()).invert());
  return { root: rig.root, theirs, bones, draw, at, onBoard };
}
/** Upside down on the one hand that stands on the ground, she is no nearer to her board than her arm is long. */
const ON_ONE_HAND = ["handplant", "inverted_540", "say_your_prayers"];
/** On the board's own edge or its belly, whose sides her file has at places of their own. */
const ON_ITS_SIDE = ["primo", "casper"];

describe("Scuff in the body out of her file", () => {
  it("has every bone the game's own figure has a joint for, her fingers and what swings on her", () => {
    const { bones } = her(), both = (names: readonly string[]): string[] => names.flatMap((n) => [`${n}1`, `${n}-1`]);
    expect([...bones.keys()]).toEqual(expect.arrayContaining(["body", "hips", "crown", "board", "hang-bag", "hang-tail-1", "skirtb", ...both(["sleeve", "fore", "fist", "leg", "shin", "shoe", "curl0", "curl1", "thumb", "skirt"])]));
  });

  it("keeps her soles where they stand on the board and her hand where it holds it, in every trick, as long as the trick does", () => {
    const { theirs, bones, draw, at, onBoard } = her(), off: string[] = [];
    draw(stanceOf(trickFor("push"), 0));
    const stood = Object.fromEntries(["shoe1", "shoe-1"].map((shoe) => [shoe, { theirs: onBoard(theirs, shoe), hers: onBoard(bones, shoe) }]));
    for (const slug of Object.keys(POOL)) for (let i = 0; i <= 8; i++) {
      const stance = stanceOf(trickFor(slug), i / 8);
      draw(stance);
      if (!ON_ITS_SIDE.includes(slug)) for (const [shoe, was] of Object.entries(stood)) if (onBoard(theirs, shoe).distanceTo(was.theirs) < 0.02 && onBoard(bones, shoe).distanceTo(was.hers) > 0.02) off.push(`${slug} ${i}/8 ${shoe}`);
      for (const [hand, hold] of [["fist-1", stance.left], ["fist1", stance.right]] as const) {
        const apart = at(theirs, hand).sub(at(theirs, "board")).distanceTo(at(bones, hand).sub(at(bones, "board")));
        if (hold && hold.w > 0.98 && apart > (ON_ONE_HAND.includes(slug) ? 0.18 : 0.02)) off.push(`${slug} ${i}/8 ${hand} by ${apart.toFixed(3)}`);
      }
    }
    expect(off).toEqual([]);
  });

  it("has on her what each god has changed, over the body she stands in, and her fingers a joint longer in black", () => {
    const { root, bones, draw } = her();
    given(root, KINDS);
    draw(stanceOf(trickFor("indy"), 0.5));
    const changed = new Map<string, T.Object3D[]>();
    root.traverse((node) => void (node.name.startsWith("change:") && node.parent instanceof T.Bone && changed.set(node.name, [...(changed.get(node.name) ?? []), node.parent])));
    expect(Object.fromEntries([...changed].map(([name, on]) => [name, [...new Set(on.map((b) => b.name))].sort()]))).toEqual({ "change:spin": ["fore-1"], "change:grind": ["shin1", "sleeve1"], "change:flip": ["crown"], "change:hands": ["fist-1", "fist1"] });
    const skins: T.SkinnedMesh[] = [];
    root.traverse((node) => void (node instanceof T.SkinnedMesh && skins.push(node)));
    const black = skins.find((s) => s.name === "change:hands")!, hers = skins.find((s) => s !== black)!;
    const reach = (skin: T.SkinnedMesh, finger: string): number => {
      const from = bones.get(finger)!.getWorldPosition(new T.Vector3()), p = new T.Vector3();
      return Math.max(...Array.from({ length: skin.geometry.getAttribute("position").count }, (_, i) => (holderOf(skin, i) === finger ? cornerOf(skin, i, p).distanceTo(from) : 0)));
    };
    for (const finger of ["curl01", "curl11", "thumb1", "curl0-1", "curl1-1", "thumb-1"]) expect(reach(black, finger) / reach(hers, finger), finger).toBeGreaterThan(1.15);
  });
});
